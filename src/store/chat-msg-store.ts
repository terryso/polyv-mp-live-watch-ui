import {
  ChatMessageUser,
  ChatMsgSource,
  ChatMsgType,
  UniversalParams,
} from '@polyv/live-watch-miniprogram-sdk';
import { defineStore } from '@/super-mini/exports';
import { defType, isUndefined } from '@/utils/types';
import { useViewerStore } from './viewer-store';
import { getWatchCore } from '@/core/watch-sdk';
import { useChatStore } from './chat-store';

export type HistoryDataPosition = 'header' | 'tail';

export const useChatMsgStore = defineStore('chatMsg', {
  state: () => ({
    /** 不显示的消息来源 */
    hideChatMsgSources: defType<ChatMsgSource[]>([]),
    /** 是否已加载完聊天历史消息 */
    historyEnd: false,

    /** 是否显示更多消息 */
    moreMsgVisible: false,
  }),

  staticState: {
    /** 一批消息的数量 */
    batchCount: 35,

    /** 服务端聊天消息下标 */
    msgRealIndex: defType<UniversalParams<number | undefined>>({}),
    /** 服务端最新消息的下标 */
    realStartIndex: -1,
    /** 服务端最旧消息的下标 */
    realEndIndex: -1,

    /** 消息列表 */
    historyData: defType<ChatMsgType[]>([]),

    /** 等待插入的消息队列 */
    msgQueue: defType<ChatMsgType[]>([]),
  },

  actions: {
    /** 显示更多消息 */
    showMoreMsg() {
      this.$patch({
        moreMsgVisible: true,
      });
    },

    /** 隐藏更多消息 */
    hideMoreMsg() {
      this.$patch({
        moreMsgVisible: false,
      });
    },

    /** ---------- realIndex - start ---------- */
    /** 根据 id 获取下标 */
    getRealIndexById(id: string): number | undefined {
      const { msgRealIndex } = this.$staticState;
      return msgRealIndex[id];
    },

    /** 根据 id 设置下标 */
    setRealIndexById(id: string, index: number): void {
      this.$staticState.msgRealIndex[id] = index;
    },

    /** 根据 id 删除下表 */
    deleteRealIndexById(id: string): void {
      delete this.$staticState.msgRealIndex[id];
    },

    /**
     * 递增所有的 realIndex
     */
    increaseRealIndex(): void {
      this.$staticState.realStartIndex += 1;
      this.$staticState.realEndIndex += 1;
      const { msgRealIndex } = this.$staticState;
      const msgRealIndexVal = msgRealIndex as UniversalParams<number>;
      Object.keys(msgRealIndexVal).forEach(key => {
        if (!isUndefined(msgRealIndexVal[key])) {
          msgRealIndexVal[key] += 1;
        }
      });
    },

    /** 获取服务端最新消息的下标 */
    getRealStartIndex(): number {
      return this.$staticState.realStartIndex;
    },

    /** 设置服务端最新消息的下标 */
    setRealStartIndex(index: number): void {
      this.$staticState.realStartIndex = index;
    },

    /** 获取服务端最旧消息的下标 */
    getRealEndIndex(): number {
      return this.$staticState.realEndIndex;
    },

    /** 设置服务端最旧消息的下标 */
    setRealEndIndex(index: number): void {
      this.$staticState.realEndIndex = index;
    },
    /** ---------- realIndex - end ---------- */

    /** ---------- historyData - start ---------- */
    /** 获取消息列表 */
    getHistoryData<T extends ChatMsgType = ChatMsgType>(): T[] {
      return this.$staticState.historyData as T[];
    },

    /** 设置消息列表 */
    resetHistoryData(list: ChatMsgType[]): void {
      this.$staticState.historyData = list;
    },

    /**
     * 设置历史列表的消息对象
     * @param index 下标
     * @param chatMsg 消息对象
     */
    setHistoryData(index: number, chatMsg: ChatMsgType) {
      this.$staticState.historyData[index] = chatMsg;
    },

    /**
     * 从 historyData 中寻找下标索引
     * @param id 消息 id
     */
    findHistoryIndex(id: string): number {
      return this.$staticState.historyData.findIndex(chatMsg => chatMsg.id === id);
    },

    /**
     * 根据 id 从 historyData 中寻找消息对象
     * @param id 消息 id
     * @param msgSource 消息类型
     */
    findHistoryById<T extends ChatMsgType = ChatMsgType>(
      id: string,
      msgSource?: ChatMsgSource,
    ): T | undefined {
      const historyList = this.$staticState.historyData;
      const index = historyList.findIndex(chatMsg => {
        if (!msgSource) {
          return chatMsg.id === id;
        }
        return chatMsg.id === id && chatMsg.msgSource === msgSource;
      });
      return historyList[index] as T;
    },

    /**
     * 根据 id 移除历史数据
     * @param id 消息 id
     */
    removeHistoryData(id: string) {
      const { msgRealIndex } = this.$staticState;
      // 从 realIndex 记录中删除，并将目标 id 之后的消息递减
      const refRealIndex = msgRealIndex[id];
      if (!isUndefined(refRealIndex)) {
        Object.keys(msgRealIndex).forEach(realKey => {
          const realIndex = msgRealIndex[realKey];
          if (!isUndefined(realIndex) && realIndex > refRealIndex) {
            msgRealIndex[realKey] = realIndex - 1;
          }
        });

        this.$actions.deleteRealIndexById(id);

        const _realEndIndex = this.$actions.getRealEndIndex();
        if (_realEndIndex >= refRealIndex) {
          this.$actions.setRealEndIndex(_realEndIndex - 1);
        }

        const _realStartIndex = this.$actions.getRealStartIndex();
        if (_realStartIndex > refRealIndex) {
          this.$actions.setRealStartIndex(_realStartIndex - 1);
        }
      }

      // 删除消息列表中的值
      const historyIndex = this.$actions.findHistoryIndex(id);
      if (historyIndex !== -1) {
        this.$staticState.historyData.splice(historyIndex, 1);
      }
    },

    /**
     * 合并到消息列表
     * @param data 合并到消息列表
     * @param position 位置
     */
    concatHistoryData(data: ChatMsgType[], position: HistoryDataPosition) {
      const { historyData } = this.$staticState;
      if (position === 'header') {
        this.$staticState.historyData = data.concat(historyData);
      } else {
        this.$staticState.historyData = historyData.concat(data);
      }
    },
    /** ---------- historyData - end ---------- */

    /** ---------- msgQueue - start ---------- */
    /** 获取消息等待队列 */
    getMsgQueue(): ChatMsgType[] {
      return this.$staticState.msgQueue;
    },

    /** 插入消息等待队列 */
    pushMsgQueue(chatMsg: ChatMsgType): void {
      this.$staticState.msgQueue.push(chatMsg);
    },

    /** 设置等待队列 */
    resetMsgQueue(list: ChatMsgType[]): void {
      this.$staticState.msgQueue = list;
    },

    /**
     * 合并 queue 数据到 historyData 中
     * @param isAll 是否将所有消息插入
     */
    concatQueueToHistoryData(isAll = false): ChatMsgType[] {
      const { msgQueue, batchCount } = this.$staticState;
      const queueLength = msgQueue.length;
      let spliceCount = batchCount;

      if (isAll) {
        spliceCount = queueLength;
      } else if (queueLength / 2 > spliceCount) {
        spliceCount = Math.round(queueLength / 2);
      }

      const concatData = msgQueue.splice(0, spliceCount);
      if (concatData.length) {
        this.$actions.concatHistoryData(concatData, 'tail');
      }
      return concatData;
    },
    /** ---------- msgQueue - end ---------- */

    /** ---------- chatMsg - start ---------- */
    /**
     * 获取消息对象中的用户信息
     * @param chatMsg 消息对象
     */
    getChatMsgUser(chatMsg: ChatMsgType): ChatMessageUser | undefined {
      if ('user' in chatMsg) {
        return chatMsg.user;
      }
      return undefined;
    },

    /**
     * 是否本地发送的消息
     * @param chatMsg 消息
     */
    isLocalMsg(chatMsg: ChatMsgType): boolean {
      if ('isLocal' in chatMsg) {
        return !!chatMsg.isLocal;
      }
      return false;
    },

    /**
     * 是否自己发送到消息
     * @param chatMsg 消息
     */
    isSelfMsg(chatMsg: ChatMsgType): boolean {
      const viewerStore = useViewerStore();
      return this.$actions.getChatMsgUser(chatMsg)?.userId === viewerStore.$state.viewerId;
    },

    /**
     * 是否为特殊用户发送的消息
     * @param chatMsg 消息
     */
    isSpecialUserMsg(chatMsg: ChatMsgType): boolean {
      const user = this.$actions.getChatMsgUser(chatMsg);
      const userType = user?.userType;
      if (!userType) return false;
      const watchCore = getWatchCore();
      return watchCore.user.isSpecialUserType(userType);
    },

    /**
     * 判断聊天消息是否为服务端中存在的消息
     * @param chatMsg 聊天消息
     */
    isChatServiceMsg(chatMsg: ChatMsgType): boolean {
      const chatStore = useChatStore();
      let isServiceMsg = true;

      const msgSource = chatMsg.msgSource;
      // 特殊角色消息
      const isSpecial = this.$actions.isSpecialUserMsg(chatMsg);

      // 系统消息、红包领取消息
      const otherSource = [ChatMsgSource.System, ChatMsgSource.RedpaperReceive];
      if (otherSource.includes(msgSource)) {
        isServiceMsg = false;
      }

      // 只看我和主持人
      if (chatStore.$state.onlySpecialMsg && !isSpecial) {
        isServiceMsg = false;
      }

      return isServiceMsg;
    },
    /** ---------- chatMsg - end ---------- */

    /**
     * 重置聊天消息 store
     */
    resetChatMsgStore() {
      this.$patch({
        historyEnd: false,
      });
      this.$staticState.msgRealIndex = {};
      this.$actions.resetMsgQueue([]);
      this.$actions.resetHistoryData([]);
      this.$actions.setRealStartIndex(-1);
      this.$actions.setRealEndIndex(-1);
      this.$actions.hideMoreMsg();
    },
  },
});
