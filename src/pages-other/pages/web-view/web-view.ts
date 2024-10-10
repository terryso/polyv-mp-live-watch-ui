import { initWatchCore } from '@/core/watch-sdk';
import { useChannelStore } from '@/store/channel-store';
import { SuperPage } from '@/super-mini/exports';

SuperPage({
  data: {
    webviewUrl: '',
  },

  onLoad(query: { url: string }) {
    this.setData({
      webviewUrl: query.url,
    });
  },

  onUnload() {
    const channelStore = useChannelStore();
    if (channelStore.$state.channelId) {
      initWatchCore(channelStore.$state.channelId);
    }
  },
});
