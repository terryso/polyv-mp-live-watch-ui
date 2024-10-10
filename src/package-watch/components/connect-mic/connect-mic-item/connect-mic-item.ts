import { ConnectMicItemData } from '@polyv/live-watch-miniprogram-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';

interface DataType {
  nickname: string;
  avatar: string;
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
    nickname: '',
    avatar: '',
    isVideoMuted: false,
    isAudioMuted: false,
    currentVolume: 0,
  }),

  observers: {
    micItem: function () {
      this.refreshMicItemData();
    },
  },

  methods: {
    refreshMicItemData() {
      const micItem = this.data.micItem;
      if (!micItem) {
        return;
      }

      const newData: Partial<DataType> = {};

      const data = this.data;

      if (micItem.isVideoMuted !== data.isVideoMuted) {
        newData.isVideoMuted = micItem.isVideoMuted;
      }
      if (micItem.isAudioMuted !== data.isAudioMuted) {
        newData.isAudioMuted = micItem.isAudioMuted;
      }
      if (micItem.currentVolume !== data.currentVolume) {
        newData.currentVolume = micItem.currentVolume;
      }

      if (micItem.nickname !== data.nickname) {
        newData.nickname = micItem.nickname;
      }
      if (micItem.avatar !== data.avatar) {
        newData.avatar = micItem.avatar;
      }

      if (Object.keys(newData).length) {
        this.setData(newData);
      }
    },
  },
});
