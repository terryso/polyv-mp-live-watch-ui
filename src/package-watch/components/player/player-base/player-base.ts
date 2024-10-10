/**
 * @file 播放器hook
 */
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { usePlayerStore } from '@/store/player-store';
import { usePlaybackStore } from '@/store/playback-store';
import { useChannelStore } from '@/store/channel-store';
import { usePlayerEvent } from '../common/use-player-event';
import {
  PlayerBridgeInstance,
  SetupPlayerOptions,
  LiveStatus,
  ChannelEvents,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  mapStores: tupleDefinition(usePlayerStore, useChannelStore),

  lifetimes: {
    attached() {
      // 疑惑，为什么这里要再调用一次判断supportLowLatency。页面beforeInit的时候已经调用过了
      const watchCore = getWatchCore();
      const supportLowLatency = watchCore.player.supportLowLatency().support;

      const playerStore = usePlayerStore();
      playerStore.$patch({
        supportLowLatency,
        isLowLatency: supportLowLatency,
      });

      this.initPlayer();
      this.bindPlayerEvents();
    },
  },

  methods: {
    async initPlayer() {
      const watchCore = getWatchCore();
      const playerStore = usePlayerStore();
      const playbackStore = usePlaybackStore();

      const updatePlaybacking = (isPlaybacking: boolean) => {
        playbackStore.$patch({ isPlaybacking });
        playerStore.$patch({ isPlaybacking });
      };

      playerStore.$patch({
        playerInited: false,
        isPlayStarted: false,
      });

      updatePlaybacking(false);

      const playerOptions: SetupPlayerOptions = {
        lowLatency: playerStore.$state.isLowLatency,
        showController: false,
      };

      // 获取回放参数
      const playbackOptions = await this.getPlayerPaybackOptions();
      if (playbackOptions) {
        playerOptions.playbackOptions = playbackOptions;
      } else {
        await this.getPushStreamInfo();
      }

      const playerCtx = this.selectComponent('#player-bridging');
      if (playerCtx) {
        playerOptions.playerContext = playerCtx as PlayerBridgeInstance;
      }

      await watchCore.player.setupPlayer(playerOptions);

      const { bindPlayerEvents } = usePlayerEvent();
      bindPlayerEvents();

      if (playerOptions.playbackOptions) {
        updatePlaybacking(true);
      }
    },

    /**
     * 获取推流信息
     */
    async getPushStreamInfo() {
      const channelStore = useChannelStore();
      const playerStore = usePlayerStore();
      if (channelStore.$state.liveStatus !== LiveStatus.Live) {
        return;
      }

      try {
        const watchCore = getWatchCore();
        const pushInfo = await watchCore.channel.getPushInfo();
        if (pushInfo.resolutionWidth && pushInfo.resolutionHeight) {
          playerStore.$patch({
            resolutionWidth: pushInfo.resolutionWidth,
            resolutionHeight: pushInfo.resolutionHeight,
          });
        }
      } catch (error) {
        console.error('getPushStreamInfo', error);
      }
    },

    bindPlayerEvents() {
      const watchCore = getWatchCore();
      const eventEmitter = watchCore.channel.eventEmitter;
      eventEmitter.on(ChannelEvents.LiveStatusChange, () => {
        this.initPlayer();
      });
    },

    /**
     * 获取播放器的回放参数
     * @warn 副作用：修改回放视频尺寸，非回放状态清空 currentPlaybackTarget
     */
    async getPlayerPaybackOptions() {
      const channelStore = useChannelStore();
      const playbackStore = usePlaybackStore();

      if (channelStore.$state.liveStatus !== LiveStatus.Playback) {
        playbackStore.$patch({
          currentPlaybackTarget: undefined,
        });
        return;
      }

      if (!playbackStore.$state.currentPlaybackTarget) {
        console.error('处于回放状态，但不存在回放对象');
        return;
      }

      return playbackStore.$state.currentPlaybackTarget.playbackOptions;
    },
  },
});
