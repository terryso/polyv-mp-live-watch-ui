import { ChatMsgType } from '@polyv/live-watch-miniprogram-sdk';
import { VirtualList, InitialResponse } from '@/package-watch/plugins/virtual-list/exports';

/** 虚拟列表对象类型 */
export type VirtualListInstance = VirtualList<ChatMsgType>;

export type GetVirtualListFn = () => VirtualListInstance;

export interface ChatMsgListHookOptions {
  /** 获取虚拟列表实例 */
  getVirtualList: GetVirtualListFn;
}

export interface RequestHistoryCommonResult {
  loadInitialData(): Promise<InitialResponse<ChatMsgType>>;
  loadNextData(ref: unknown): Promise<ChatMsgType[]>;
  loadPreviousData(ref: unknown): Promise<ChatMsgType[]>;
}
