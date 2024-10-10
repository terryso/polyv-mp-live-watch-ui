import { UserEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';
import { useViewerStore } from '@/store/viewer-store';
import { relaunchToError } from '@/pages-other/pages/error-page/error-page-utils';
import { PageErrorType } from '@/pages-other/pages/error-page/error-page-types';

export function bindUserModuleEvent() {
  const watchCore = getWatchCore();
  const viewerStore = useViewerStore();

  watchCore.user.eventEmitter.on(UserEvents.UserInfoChange, () => {
    viewerStore.$actions.syncViewerStore();
  });

  watchCore.user.eventEmitter.on(UserEvents.WxMiniUserInfoChange, () => {
    viewerStore.$actions.syncViewerStore();
  });

  watchCore.user.eventEmitter.on(UserEvents.KickCurrentUser, () => {
    relaunchToError({
      type: PageErrorType.KickViewer,
    });
  });
}
