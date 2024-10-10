/**
 * @file 播放器模块 store
 */
import { LiveStatus, PlayerWarmUpSetting } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { PlayerContainerSize } from '@/package-watch/pages/watch-portrait/components/player/common/use-portrait-player-size';

export const usePlayerStore = defineStore('player', {
  state: () => ({
    // 同步其他store状态, 用于跨store实现computed。start
    // channel
    /** 直播状态 */
    liveStatus: LiveStatus.End,
    // playback
    /** 当前播放的回放对象 */
    isPlaybacking: false,
    // 同步其他store状态, 用于跨store实现computed。end

    /** 播放器是否已初始化 */
    playerInited: false,
    /** 是否已开始播放 */
    isPlayStarted: false,
    /** 是否支持低延迟 */
    isLowLatency: false,
    /** 是否支持低延迟 */
    supportLowLatency: false,
    /** 播放器暖场设置 */
    warmUpSetting: defType<PlayerWarmUpSetting>(),
    /** 暂无直播是否显示 */
    isNoneLiveVisible: false,
    /** 当前播放时长 */
    currentTime: 0,
    /** 当前播放总时长 */
    durationTime: 0,
    /** 视频流宽度，仅用作比例计算 */
    resolutionWidth: 0,
    /** 视频流高度，仅用作比例计算 */
    resolutionHeight: 0,
    /** 播放器容器尺寸 */
    containerSize: defType<PlayerContainerSize>(),
    /** 当前播放器延迟时间 */
    delayTime: 0,
  }),

  getter: {
    isNoneLiveVisible(): boolean {
      // 直播中
      if (this.$state.liveStatus === LiveStatus.Live) {
        return false;
      }

      // 回放中
      if (this.$state.isPlaybacking) {
        return false;
      }

      // 非直播中但存在暖场视频
      if (this.$state.warmUpSetting?.warmUpType) {
        return false;
      }

      return true;
    },
  },

  actions: {
    // 同步其他store状态, 用于跨store实现computed。start
    /** 更新当前是否回放中 */
    updateIsPlaybacking(isPlaybacking: boolean) {
      this.$patch({
        isPlaybacking,
      });
    },
    // 同步其他store状态, 用于跨store实现computed。end

    syncLiveStatus() {
      const watchCore = getWatchCore();
      const liveStatus = watchCore.channel.getLiveStatus();

      this.$patch({
        liveStatus,
      });
    },

    syncPlayerStore() {
      const watchCore = getWatchCore();
      const isLowLatency = watchCore.player.supportLowLatency().support;
      const liveStatus = watchCore.channel.getLiveStatus();

      this.$patch({
        isLowLatency,
        liveStatus,
      });

      this.$actions.syncWarmUpSetting();

      const playerInfo = watchCore.player.getPlayerInfo();
      this.$patch({
        delayTime: playerInfo.delayTime,
      });
    },

    syncWarmUpSetting() {
      const watchCore = getWatchCore();
      const warmUpSetting = watchCore.player.getPlayerWarmUpSetting();

      this.$patch({
        warmUpSetting,
      });
    },
  },
});
