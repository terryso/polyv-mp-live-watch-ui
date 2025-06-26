import { ChatMsgListHookOptions } from './types';
import { ChatMsgType, ChatEvents } from '@polyv/live-watch-miniprogram-sdk';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { translate } from '@/assets/lang/enter';
import { getWatchCore } from '@/core/watch-sdk';
import { useChatMsgStore } from '@/store/chat-msg-store';
import { isUndefined } from '@/utils/types';
import { AnyFunc } from '@/interfaces/common';
import { VirtualListEvent } from '@/package-watch/plugins/virtual-list/events';
import { useSendMsg } from '@/package-watch/components/chat/hooks/send-msg-hook/send-msg-hook';

/**
 * 聊天室消息处理 hook
 */
export const useChatMsgHandle = (hookOptions: ChatMsgListHookOptions) => {
  const initCallbacks: Array<AnyFunc> = [];
  function onHandleInit(callback: () => void) {
    initCallbacks.push(callback);
  }

  const beforeDestroyCallabcks: Array<AnyFunc> = [];
  function onBeforeDestroy(callback: () => void) {
    beforeDestroyCallabcks.push(callback);
  }

  function initChatMsgHandle() {
    initCallbacks.forEach(callback => {
      callback();
    });

    const virtualList = hookOptions.getVirtualList();
    virtualList.eventEmitter.on(VirtualListEvent.BeforeDestroy, () => {
      beforeDestroyCallabcks.forEach(callback => {
        callback();
      });
    });
  }

  const watchCore = getWatchCore();
  const chatMsgStore = useChatMsgStore();
  const { sendSystemMsg, sendSpeakMsg } = useSendMsg();

  /**
   * 替换消息对象
   * @param id 消息 id
   * @param chatMsg 新的消息对象
   */
  function replaceChatMsg(id: string, chatMsg: ChatMsgType): void {
    // 替换消息列表
    const historyIndex = chatMsgStore.$actions.findHistoryIndex(id);
    if (historyIndex !== -1) {
      chatMsgStore.$actions.setHistoryData(historyIndex, chatMsg);
    }

    // 替换 realIndex
    const targetRealIndex = chatMsgStore.$actions.getRealIndexById(id);
    if (!isUndefined(targetRealIndex) && chatMsg.id !== id) {
      chatMsgStore.$actions.setRealIndexById(chatMsg.id, targetRealIndex);
      chatMsgStore.$actions.deleteRealIndexById(id);
    }

    // 通知虚拟列表替换消息并重新渲染消息节点，确保消息的 id 为服务端消息
    const virtualList = hookOptions.getVirtualList();
    virtualList.updateItem(chatMsg, id);
  }

  /** -------------- 处理聊天室消息更新 -------------- */
  /**
   * 处理聊天消息替换
   */
  function onReplaceChatMessage(evt: { id: string; chatMsg: ChatMsgType }) {
    replaceChatMsg(evt.id, evt.chatMsg);
  }

  onHandleInit(() => {
    watchCore.chat.eventEmitter.on(ChatEvents.ReplaceChatMessage, onReplaceChatMessage);
  });

  onBeforeDestroy(() => {
    watchCore.chat.eventEmitter.off(ChatEvents.ReplaceChatMessage, onReplaceChatMessage);
  });

  /** -------------- 处理清空聊天室 -------------- */
  function onClearMsgHistory() {
    chatMsgStore.$actions.resetChatMsgStore();
    const virtualList = hookOptions.getVirtualList();
    virtualList.clear();
  }

  onHandleInit(() => {
    watchCore.chat.eventEmitter.on(ChatEvents.ClearMsgHistory, onClearMsgHistory);
  });

  onBeforeDestroy(() => {
    watchCore.chat.eventEmitter.off(ChatEvents.ClearMsgHistory, onClearMsgHistory);
  });

  /** -------------- 处理删除消息 -------------- */
  function onRemoveChatMsg(evt: { id: string }) {
    chatMsgStore.$actions.removeHistoryData(evt.id);
    const virtualList = hookOptions.getVirtualList();
    virtualList.removeItem(evt.id);
  }

  onHandleInit(() => {
    watchCore.chat.eventEmitter.on(ChatEvents.RemoveChatMsg, onRemoveChatMsg);
  });

  onBeforeDestroy(() => {
    watchCore.chat.eventEmitter.off(ChatEvents.RemoveChatMsg, onRemoveChatMsg);
  });

  /** -------------- 聊天室开关 -------------- */
  function onOpenChatRoom() {
    sendSystemMsg(translate('chat.roomReopened'));
  }

  function onCloseChatRoom() {
    sendSystemMsg(translate('chat.roomClosed'));
  }

  onHandleInit(() => {
    watchCore.chat.eventEmitter.on(ChatEvents.OpenChatRoom, onOpenChatRoom);
    watchCore.chat.eventEmitter.on(ChatEvents.CloseChatRoom, onCloseChatRoom);
  });

  onBeforeDestroy(() => {
    watchCore.chat.eventEmitter.off(ChatEvents.OpenChatRoom, onOpenChatRoom);
    watchCore.chat.eventEmitter.off(ChatEvents.CloseChatRoom, onCloseChatRoom);
  });

  /** -------------- 发送聊天消息 -------------- */
  function onSendMessageToChat(content: string): void {
    sendSpeakMsg({
      content,
    });
  }
  // useEventBusListener(appEvents.chat.SendMessageToChat, onSendMessageToChat);
  onHandleInit(() => {
    eventBus.on(appEvents.chat.SendMessageToChat, onSendMessageToChat as any);
  });

  onBeforeDestroy(() => {
    eventBus.off(appEvents.chat.SendMessageToChat, onSendMessageToChat as any);
  });

  return {
    initChatMsgHandle,
  };
};
