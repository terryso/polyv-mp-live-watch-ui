import { defineStore } from '@/super-mini/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { changeProtocol } from '@polyv/utils/es/net';
import { generateRedirectRouteUrl } from '@/router/utils';
import { RouterUrl } from '@/router/enum';
import { useChannelStore } from '@/store/channel-store';
import { resizeOSSImg } from '@/utils/image';

export const useShareStore = defineStore('share', {
  state: () => ({
    shareEnabled: false,
    shareImageUrl: '',
    shareTitle: '',
  }),

  getter: {
    shareSetting() {
      const channelStore = useChannelStore();
      return {
        title: this.$state.shareTitle,
        imageUrl: this.$state.shareImageUrl
          ? changeProtocol(resizeOSSImg(this.$state.shareImageUrl, 750, 600, 'fill'), 'https')
          : undefined,
        path:
          generateRedirectRouteUrl(RouterUrl.ChannelLogin) +
          `?channelId=${channelStore.$state.channelId}`,
      };
    },
  },

  actions: {
    /** 初始化 store */
    async initShareStore() {
      const watchCore = getWatchCore();
      const shareInfo = await watchCore.channel.getShareInfo();
      this.$patch({
        shareEnabled: shareInfo.shareEnabled,
        shareImageUrl: shareInfo.shareImageUrl,
        shareTitle: shareInfo.shareTitle,
      });
      return shareInfo;
    },

    getShareTimelineConfig(): WechatMiniprogram.Page.ICustomTimelineContent {
      const channelStore = useChannelStore();
      return {
        title: this.$state.shareTitle,
        imageUrl: this.$state.shareImageUrl
          ? changeProtocol(this.$state.shareImageUrl, 'https')
          : undefined,
        query: `channelId=${channelStore.$state.channelId}`,
      };
    },
  },
});
