import { loadDinBlodFont, setNavigationBarTitle } from '@/common/global-handler/global-handler';
import { useChannelInfoStore } from '@/store/channel-info-store';
import { useGlobalStore } from '@/store/global-store';
import { useThemeStore } from '@/store/theme-store';
import { SuperPage, tupleDefinition } from '@/super-mini/exports';
import { useShareStore } from '@/store/share-store';
import { useSystemStore } from '@/store/system-store';
import { useWatchAppStore } from '@/store/watch-app-store';
import { ChannelLoginQuery } from '@/pages-other/pages/channel-login/channel-login-types';
import { checkBrowseOnly } from '@/core/handle-browse-only';

const shareStore = useShareStore();
const useShare = shareStore.$state.shareEnabled;

SuperPage({
  globalOptions: {
    useLang: true,
    useShare,
  },

  mapStores: tupleDefinition(
    useGlobalStore,
    useChannelInfoStore,
    useThemeStore,
    useSystemStore,
    useWatchAppStore,
  ),

  async onLoad(_query) {
    const query = _query as ChannelLoginQuery;

    const needReturn = checkBrowseOnly(query);
    if (needReturn) {
      return;
    }

    setNavigationBarTitle();

    loadDinBlodFont();
  },

  onShareAppMessage() {
    return shareStore.$getter.shareSetting;
  },

  onShareTimeline() {
    return shareStore.$actions.getShareTimelineConfig();
  },
});
