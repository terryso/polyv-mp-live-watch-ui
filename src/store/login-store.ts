import { defineStore } from '@/super-mini/store/define-store';
import { getStorage, setStorage } from '@/utils/storage';

const CHANNEL_LIST = 'login-channel-list';

export const useLoginStore = defineStore('login', {
  state: () => ({
    /** 历史频道列表 */
    historyList: getStorage<string[]>(CHANNEL_LIST) || [],
  }),

  actions: {
    /**
     * 从本地存储获取历史频道列表
     */
    getHistoryListFromStorage() {
      this.$patch({
        historyList: getStorage<string[]>(CHANNEL_LIST) || [],
      });
    },

    /**
     * 更新本地存储的历史频道列表
     */
    renewHistoryListInStorage() {
      setStorage(CHANNEL_LIST, this.$state.historyList);
    },

    /**
     * 列表新增频道号
     * @param channelId
     */
    pushChannelId(channelId: string) {
      if (!channelId || this.$state.historyList.includes(channelId)) {
        return;
      }

      // 限制最多记录10条
      const newestList = [channelId, ...this.$state.historyList].slice(0, 10);
      this.$patch({
        historyList: newestList,
      });
      this.$actions.renewHistoryListInStorage();
    },

    /**
     * 列表删除频道号
     * @param channelId
     */
    deleteChannelId(channelId: string) {
      const newestList = this.$state.historyList.filter((item) => item !== channelId);
      this.$patch({
        historyList: newestList,
      });
      this.$actions.renewHistoryListInStorage();
    }
  }
});
