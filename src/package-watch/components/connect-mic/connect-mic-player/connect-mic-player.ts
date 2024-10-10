import { ConnectMicItemData, PusherAttributes, PlayerAttributes } from '@polyv/live-watch-miniprogram-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { getWatchCore } from '@/core/watch-sdk';

interface DataType {
  pusher: PusherAttributes | null;
  player: PlayerAttributes | null;
  isLocal: boolean;
  isVideoMuted: boolean;
  isAudioMuted: boolean;
  currentVolume: number;
}

SuperComponent({
  properties: {
    micItem: Prop.object<ConnectMicItemData>(),
  },

  options: {
    styleIsolation: 'shared',
  },

  data: defType<DataType>({
    pusher: defType<PusherAttributes>(),
    player: defType<PlayerAttributes>(),
    isLocal: false,
    isVideoMuted: false,
    isAudioMuted: false,
    currentVolume: 0,
  }),

  lifetimes: {
    attached() {
      this.initAttributes();
    },
  },

  observers: {
    micItem: function () {
      this.refreshMicItemData();
    },
  },

  methods: {
    async initAttributes() {
      await this.refreshMicItemData();
      const watchCore = getWatchCore();
      if (this.data.isLocal) {
        watchCore.connectMic.startStream();
      }
    },

    refreshMicItemData() {
      return new Promise<void>(resolve => {
        const micItem = this.data.micItem;
        if (!micItem) {
          return;
        }

        const newData: Partial<DataType> = {};

        const data = this.data;
        if (micItem.isLocal) {
          newData.isLocal = true;
          if (micItem.pusherAttributes) {
            newData.pusher = micItem.pusherAttributes;
          } else {
            newData.pusher = null;
          }
        } else {
          newData.isLocal = false;
          if (micItem.playerAttributes) {
            newData.player = micItem.playerAttributes;
          } else {
            newData.player = null;
          }
        }

        if (micItem.isVideoMuted !== data.isVideoMuted) {
          newData.isVideoMuted = micItem.isVideoMuted;
        }
        if (micItem.isAudioMuted !== data.isAudioMuted) {
          newData.isAudioMuted = micItem.isAudioMuted;
        }

        this.setData(newData, () => {
          resolve();
        });
      });
    },

    _pusherStateChangeHandler(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.pusherEventHandler(event);
    },
    _pusherNetStatusHandler(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.pusherNetStatusHandler(event);
    },
    _pusherErrorHandler(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.pusherErrorHandler(event);
    },
    _pusherBGMStartHandler(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.pusherBGMStartHandler(event);
    },
    _pusherBGMProgressHandler(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.pusherBGMProgressHandler(event);
    },
    _pusherBGMCompleteHandler(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.pusherBGMCompleteHandler(event);
    },
    _pusherAudioVolumeNotify(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.pusherAudioVolumeNotify(event);
    },
    _playerStateChange(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.playerEventHandler(event);
    },
    _playerFullscreenChange(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.playerFullscreenChange(event);
    },
    _playerNetStatus(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.playerNetStatus(event);
    },
    _playerAudioVolumeNotify(event: unknown) {
      const watchCore = getWatchCore();
      watchCore.connectMic.playerAudioVolumeNotify(event);
    },
  },
});
