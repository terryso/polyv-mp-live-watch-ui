/**
 * @file 回放 store
 */
import { PlaybackMode, LiveStatus, PlaybackTarget } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '@/super-mini/exports';
import { defType } from '@/utils/types';

export const usePlaybackStore = defineStore('playback', {
  state: () => ({
    /** 当前是否正在播放回放 */
    isPlaybacking: false,
    /** 回放方式 */
    playbackMode: defType<PlaybackMode | undefined>(),
    /** 当前播放的回放对象 */
    currentPlaybackTarget: defType<PlaybackTarget | undefined>(),
    /** 已加载的列表 */
    playbackList: defType<PlaybackTarget[]>([]),
    /** 当前已加载的回放页数，默认：0 */
    pageNumber: defType<number>(0),
    /** 每页数量 */
    pageSize: defType<number>(12),
    /** 总页数 */
    totalPages: defType<number>(1),
    /** 是否正在加载中 */
    isLoading: false,
    /** 是否已加载完毕 */
    isNoMore: false,
  }),

  actions: {
    /**
     * 同步 Store 数据
     */
    syncPlaybackStore() {
      const watchCore = getWatchCore();
      const playbackMode = watchCore.playback.getCurrentPlaybackMode();

      this.$patch({
        playbackMode,
      });
    },

    /** 初始化回放列表 */
    async initPlaybackList() {
      this.$patch({
        pageNumber: 0,
        isLoading: false,
        isNoMore: false,
        playbackList: [],
      });
      await this.$actions.loadNextPlaybackList();
    },

    /**
     * 初始化当前回放对象
     * @warn 副作用：如果为列表回放，会初始化一次回放列表数据
     * */
    async initCurrentPlaybackTarget() {
      const watchCore = getWatchCore();
      const liveStatus = watchCore.channel.getLiveStatus();

      if (liveStatus !== LiveStatus.Playback) {
        this.$patch({
          currentPlaybackTarget: undefined,
        });
        return;
      }

      // 列表回放时，则先获取一次回放列表并设置回放对象
      if (this.$state.playbackMode === PlaybackMode.List) {
        await this.$actions.initPlaybackList();
        if (this.$state.playbackList.length) {
          this.$patch({
            currentPlaybackTarget: this.$state.playbackList[0],
          });
        }
        return;
      }

      // 单个回放时使用的回放数据
      if (this.$state.playbackMode === PlaybackMode.Single) {
        const watchCore = getWatchCore();
        const playbackTarget = watchCore.playback.getSinglePlaybackTarget();
        this.$patch({
          currentPlaybackTarget: playbackTarget,
        });
      }
    },

    /** 加载下一批回放 */
    async loadNextPlaybackList() {
      const { isNoMore, isLoading, pageNumber, pageSize } = this.$state;
      if (isNoMore || isLoading) {
        return;
      }

      this.$patch({
        isLoading: true,
      });

      try {
        const watchCore = getWatchCore();
        const data = await watchCore.playback.getPlaybackList({
          pageNumber: pageNumber + 1,
          pageSize: pageSize,
        });

        this.$patch({
          pageNumber: data.pageNumber,
          isNoMore: data.pageNumber >= data.totalPages,
          totalPages: data.totalPages,
          playbackList: [...this.$state.playbackList, ...data.contents],
          isLoading: false,
        });
      } catch (e) {
        this.$patch({
          isLoading: false,
        });
      }
    },
  },
});
