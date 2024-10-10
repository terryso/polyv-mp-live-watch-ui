import { initWatchCore } from '@/core/watch-sdk';
import { useChannelStore } from '@/store/channel-store';
import { useDebugStore } from '@/store/debug-store';
import { SuperPage, tupleDefinition } from '@/super-mini/exports';
import { ChannelLoginQuery } from './channel-login-types';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { useSystemStore } from '@/store/system-store';
import { useWatchAppStore } from '@/store/watch-app-store';

SuperPage({
  data: {
    channelId: '',
  },

  globalOptions: {
    useLang: true,
  },

  mapStores: tupleDefinition(useChannelStore, useDebugStore, useSystemStore, useWatchAppStore),

  /** 前往频道 */
  async toEnterChannel() {
    const { channelId } = this.data;
    if (!channelId) {
      return;
    }

    initWatchCore(channelId);
  },

  onClickLogo() {
    const debugStore = useDebugStore();
    if (debugStore.$state.enableDebug) {
      eventBus.emit(appEvents.global.OpenDebugPanel);
    }
  },

  onLoad(_query) {
    const systemStore = useSystemStore();

    const query = _query as ChannelLoginQuery;
    // 如果打开的参数带有 channelId，则直接打开页面
    if (query.channelId && !systemStore.$state.isBrowseOnly) {
      this.setData({
        channelId: query.channelId,
      });
      this.toEnterChannel();
    }
  },
});
