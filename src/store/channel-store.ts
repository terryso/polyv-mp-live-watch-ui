/**
 * @file 频道模块 Store
 */

import { ChannelScene, LiveStatus } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '@/super-mini/exports';

export const useChannelStore = defineStore('channel', {
  state: () => ({
    /** 频道号 */
    channelId: '',
    /** 直播状态 */
    liveStatus: LiveStatus.End,
    /** 最新的直播场次号 */
    currentSessionId: '',
    /** 频道场景 */
    channelScene: ChannelScene.Alone,
  }),

  actions: {
    syncChannelStore() {
      const watchCore = getWatchCore();

      this.$patch({
        liveStatus: watchCore.channel.getLiveStatus(),
        currentSessionId: watchCore.channel.getCurrentSessionId(),
        channelScene: watchCore.channel.getChannelScene(),
      });
    },
  },
});
