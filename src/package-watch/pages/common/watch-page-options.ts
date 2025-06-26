import { loadDinBlodFont, setNavigationBarTitle } from '@/common/global-handler/global-handler';
import { checkBrowseOnly } from '@/core/handle-browse-only';
import { destroyWatchCore } from '@/core/watch-sdk';
import { ChannelLoginQuery } from '@/pages-other/pages/channel-login/channel-login-types';
import { useConnectMicStore } from '@/store/connect-mic-store';
import { useGlobalStore } from '@/store/global-store';
import { useShareStore } from '@/store/share-store';
import { useSystemStore } from '@/store/system-store';
import { useInteractReceiveStore } from '@/store/interact-receive-store';
import { useWatchAppStore } from '@/store/watch-app-store';
import { SuperPageOptions, tupleDefinition } from '@/super-mini/exports';

const shareStore = useShareStore();
const useShare = shareStore.$state.shareEnabled;

export const watchPageOptions = SuperPageOptions({
  mapStores: tupleDefinition(
    useGlobalStore,
    useConnectMicStore,
    useWatchAppStore,
    useSystemStore,
    useInteractReceiveStore,
  ),

  globalOptions: {
    useLang: true,
    useShare,
  },

  onLoad(_query) {
    const query = _query as ChannelLoginQuery;

    const needReturn = checkBrowseOnly(query);
    if (needReturn) {
      return;
    }

    setNavigationBarTitle();

    const watchAppStore = useWatchAppStore();
    watchAppStore.$actions.setupLiveWatch();

    loadDinBlodFont();
  },

  onUnload() {
    setTimeout(() => {
      destroyWatchCore();
    }, 50);
  },

  onShareAppMessage() {
    return shareStore.$getter.shareSetting;
  },

  onShareTimeline() {
    return shareStore.$actions.getShareTimelineConfig();
  },
});
