/**
 * @file 用于请求历史消息 hook
 */

import { ChatMsgType, ChatMsgSource } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { InitialResponse } from '@/package-watch/plugins/virtual-list/types';
import { useChatMsgStore } from '@/store/chat-msg-store';
import { useChatStore } from '@/store/chat-store';
import { isString } from '@/utils/string';
import { useContractHistory } from './contract-history-hook';
import { ChatMsgListHookOptions, RequestHistoryCommonResult } from './types';

export const useRequestHistory = (
  hookOptions: ChatMsgListHookOptions,
): RequestHistoryCommonResult => {
  const chatStore = useChatStore();
  const chatMsgStore = useChatMsgStore();
  const { contractHistoryData } = useContractHistory(hookOptions);

  /**
   * 过滤特殊角色的消息
   */
  function filterSpecialMsg(data: ChatMsgType[]) {
    if (!chatStore.$state.onlySpecialMsg) return data;

    return data.filter(chatMsg => {
      const msgSource = chatMsg.msgSource;
      if (
        [ChatMsgSource.Speak, ChatMsgSource.Image, ChatMsgSource.Emotion].includes(msgSource) &&
        !chatMsgStore.$actions.isSpecialUserMsg(chatMsg) &&
        !chatMsgStore.$actions.isSelfMsg(chatMsg)
      ) {
        return false;
      } else {
        return true; // 获取特殊角色和自身发言的消息
      }
    });
  }

  /**
   * 请求聊天室历史消息
   */
  async function requestChatHistory(start = 0, end?: number) {
    const reqStart = start;
    const reqEnd = end ?? start + chatMsgStore.$staticState.batchCount - 1;
    const watchCore = getWatchCore();

    let data = await watchCore.chat.getChatHistory({
      start: reqStart,
      end: reqEnd,
    });

    chatMsgStore.$patch({
      historyEnd: data.length < chatMsgStore.$staticState.batchCount,
    });

    // 存储数据的下标
    data.forEach((chatMsg, index) => {
      const realIndex = start + index;
      chatMsgStore.$actions.setRealIndexById(chatMsg.id, realIndex);
    });

    // 反转列表
    data = data.reverse();

    return {
      data,
      realStartIndex: start,
      realEndIndex: start + data.length - 1,
    };
  }

  /**
   * 加载初始数据
   */
  async function loadInitialData(): Promise<InitialResponse<ChatMsgType>> {
    chatMsgStore.$actions.resetChatMsgStore();
    const result = await requestChatHistory();
    const data = result.data;
    chatMsgStore.$actions.resetHistoryData(data);

    if (data.length) {
      chatMsgStore.$actions.setRealStartIndex(result.realStartIndex);
      chatMsgStore.$actions.setRealEndIndex(result.realEndIndex);
    }

    return {
      data: filterSpecialMsg(data),
      reachedFootBoundary: true,
      reachedHeadBoundary: data.length < chatMsgStore.$staticState.batchCount,
    };
  }

  /**
   * 加载最新的数据
   */
  async function loadNextData(ref: unknown): Promise<ChatMsgType[]> {
    // console.log('loadNextData', ref);
    if (!isString(ref)) {
      throw new Error('loadNextData fail, ref is not string');
    }
    const historyLength = chatMsgStore.$actions.getHistoryData().length;
    if (historyLength === 0) {
      return [];
    }

    const id = ref;
    let data: ChatMsgType[] = [];

    // ref 对应的 historyData 下标
    let refIndex = chatMsgStore.$actions.findHistoryIndex(id);
    if (refIndex === -1) {
      return [];
    }

    // 从 historyData 中截取数据返回
    let sliceStart = refIndex + 1;
    if (sliceStart > historyLength - 1) {
      sliceStart = historyLength - 1;
    }

    let sliceEnd = refIndex + chatMsgStore.$staticState.batchCount + 1;
    if (sliceEnd > historyLength - 1) {
      sliceEnd = historyLength - 1;
    }

    let needRequest = false;
    // 此时如果是数组尾部的一批，且 realStartIndex 非 0，则请求接口获取
    if (
      sliceEnd - sliceStart < chatMsgStore.$staticState.batchCount &&
      chatMsgStore.$actions.getRealStartIndex() !== 0
    ) {
      needRequest = true;
    }

    if (needRequest && chatMsgStore.$actions.getRealStartIndex() !== 0) {
      const reqEnd = chatMsgStore.$actions.getRealStartIndex() - 1;
      let reqStart = reqEnd - chatMsgStore.$staticState.batchCount;
      reqStart = reqStart < 0 ? 0 : reqStart;
      const result = await requestChatHistory(reqStart, reqEnd);
      chatMsgStore.$actions.concatHistoryData(result.data, 'tail');
      chatMsgStore.$actions.setRealStartIndex(result.realStartIndex);
      // 数据新增，refIndex 需要重新获取
      refIndex = chatMsgStore.$actions.findHistoryIndex(id);
    }

    sliceStart = refIndex + 1;
    sliceEnd = refIndex + chatMsgStore.$staticState.batchCount + 1;

    data = chatMsgStore.$actions.getHistoryData().slice(sliceStart, sliceEnd);

    setTimeout(() => {
      contractHistoryData();
    }, 50);

    return filterSpecialMsg(data);
  }

  /**
   * 加载更旧的数据
   */
  async function loadPreviousData(ref: unknown): Promise<ChatMsgType[]> {
    // console.log('loadPreviousData', ref);
    if (!isString(ref)) {
      throw new Error('loadPreviousData fail, ref is not string');
    }

    const batchCount = chatMsgStore.$staticState.batchCount;
    const id = ref;
    let data: ChatMsgType[] = [];

    // ref 对应的 historyData 下标
    let refIndex = chatMsgStore.$actions.findHistoryIndex(id);

    // ref 下标小于页数，需要请求一批历史消息
    if (refIndex < batchCount) {
      const result = await requestChatHistory(chatMsgStore.$actions.getRealEndIndex() + 1);
      chatMsgStore.$actions.concatHistoryData(result.data, 'header');
      chatMsgStore.$actions.setRealEndIndex(result.realEndIndex);
      // 数据新增，refIndex 需要重新获取
      refIndex = chatMsgStore.$actions.findHistoryIndex(id);
    }

    // 从 historyData 中截取数据返回
    const sliceStart = refIndex - batchCount < 0 ? 0 : refIndex - batchCount;
    const sliceEnd = refIndex;
    data = chatMsgStore.$actions.getHistoryData().slice(sliceStart, sliceEnd);

    setTimeout(() => {
      contractHistoryData();
    }, 50);

    return filterSpecialMsg(data);
  }

  return {
    loadInitialData,
    loadNextData,
    loadPreviousData,
  };
};
