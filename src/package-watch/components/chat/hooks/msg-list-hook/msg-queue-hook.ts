import { useContractHistory, useContractQueue } from './contract-history-hook';
import { ChatMsgListHookOptions } from './types';
import { ChatMsgType, ChatMsgSource, ChatEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { RenderPosition } from '@/package-watch/plugins/virtual-list/types';
import { useChatMsgStore } from '@/store/chat-msg-store';
import { useChatStore } from '@/store/chat-store';
import { VirtualListEvent } from '@/package-watch/plugins/virtual-list/events';

export const useChatMsgQueue = (hookOptions: ChatMsgListHookOptions) => {
  const chatStore = useChatStore();
  const chatMsgStore = useChatMsgStore();

  const { contractHistoryData } = useContractHistory(hookOptions);
  const { contractMsgQueue } = useContractQueue();

  let joinTimer: number | undefined;

  /**
   * 插入一条新消息到队列中
   * @param chatMsg 消息
   */
  function pushMsgQueue(chatMsg: ChatMsgType): void {
    const virtualList = hookOptions.getVirtualList();

    if (chatMsgStore.$actions.getRealStartIndex() > 0) {
      if (chatMsgStore.$actions.isChatServiceMsg(chatMsg)) {
        chatMsgStore.$actions.increaseRealIndex();
      }
      chatMsgStore.$actions.showMoreMsg();
      virtualList.resetBoundaryState(RenderPosition.Foot);
      return;
    }

    chatMsgStore.$actions.pushMsgQueue(chatMsg);
    contractMsgQueue();

    // 服务端的消息才更新 realIndex
    if (chatMsgStore.$actions.isChatServiceMsg(chatMsg)) {
      chatMsgStore.$actions.increaseRealIndex();
      chatMsgStore.$actions.setRealIndexById(chatMsg.id, 0);
      chatMsgStore.$actions.setRealStartIndex(0);
    }

    // 插入到是本地消息
    if (chatMsgStore.$actions.isLocalMsg(chatMsg)) {
      // 直接将队列消息插入，不需要延迟
      const addList = chatMsgStore.$actions.concatQueueToHistoryData(true);
      contractHistoryData();

      virtualList.addBoundaryItems(addList, RenderPosition.Foot, true);
    }

    checkJoinTimer();
  }

  /**
   * 检查定时器
   */
  function checkJoinTimer() {
    // 消息队列为空，则关闭定时器
    if (chatMsgStore.$actions.getMsgQueue().length === 0) {
      removeJoinTimer();
      return;
    }

    // 已有定时器则不再创建
    if (joinTimer) {
      return;
    }

    // 启动定时器用于消息出队进行渲染
    startJoinTimer();
  }

  /**
   * 开启插入定时器
   */
  function startJoinTimer() {
    removeJoinTimer();

    joinTimer = setInterval(async () => {
      const virtualList = hookOptions.getVirtualList();
      if (chatMsgStore.$actions.getRealStartIndex() === 0) {
        const renderData = chatMsgStore.$actions.concatQueueToHistoryData(true);
        if (renderData.length === 0) {
          return;
        }

        const result = await virtualList.addBoundaryItems(renderData, RenderPosition.Foot, true);
        if (!result.isAdd || !result.isKeepDefaultView) {
          chatMsgStore.$actions.showMoreMsg();
        }

        // // 是否在底部(50为误差值)
        // const isBottom = virtualList.isNearBottom();
        // if (isBottom && renderData.length) {
        //   virtualList.addBoundaryItems(renderData, RenderPosition.Foot, true);
        // } else {
        //   /**
        //    * 重置滚动列表的状态
        //    * 如果当前在最底部往上滚一点点，此时收到消息时如果不重置，重新滚到下方不会加载新消息
        //    */
        //   virtualList.resetBoundaryState(RenderPosition.Foot);
        //   chatMsgStore.$actions.showMoreMsg();
        // }
      } else {
        chatMsgStore.$actions.showMoreMsg();
      }

      contractHistoryData();
      checkJoinTimer();
    }, 300);
  }

  /**
   * 销毁插入定时器
   */
  function removeJoinTimer() {
    if (joinTimer) {
      clearInterval(joinTimer);
      joinTimer = undefined;
    }
  }

  function onChatMsg(evt: { chatMsg: ChatMsgType }) {
    const chatMsg = evt.chatMsg;
    const msgSource = chatMsg.msgSource;

    // 对于仅看主持人，非特殊身份，非自己发言的全部过滤掉
    if (
      chatStore.$state.onlySpecialMsg &&
      [ChatMsgSource.Speak, ChatMsgSource.Image, ChatMsgSource.Emotion].includes(msgSource) &&
      !chatMsgStore.$actions.isSpecialUserMsg(chatMsg) &&
      !chatMsgStore.$actions.isSelfMsg(chatMsg)
    ) {
      return;
    }

    pushMsgQueue(chatMsg);
  }

  /**
   * 监听聊天室消息
   */
  function listenChatMsg() {
    unlistenChatMsg();
    const watchCore = getWatchCore();
    watchCore.chat.eventEmitter.on(ChatEvents.ChatMessage, onChatMsg);
  }

  function unlistenChatMsg() {
    const watchCore = getWatchCore(false);
    watchCore?.chat.eventEmitter.off(ChatEvents.ChatMessage, onChatMsg);
  }

  function listenVirtualEvent() {
    const virtualList = hookOptions.getVirtualList();
    virtualList.eventEmitter.on(VirtualListEvent.BeforeDestroy, () => {
      removeJoinTimer();
      unlistenChatMsg();
    });
  }

  function initMsgQueue() {
    listenChatMsg();
    listenVirtualEvent();
  }

  return {
    initMsgQueue,
  };
};
