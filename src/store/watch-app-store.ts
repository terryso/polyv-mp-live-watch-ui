import { syncStoreBeforeWatchPageInited } from '@/core/sync-stores/sync-stores';
import { getWatchCore } from '@/core/watch-sdk';
import {
  getSplashRouterUrl,
  getWatchRouterUrl,
  isRouterUrl,
  isSplashRouterUrl,
} from '@/router/utils';
import { defineStore } from '../super-mini/store/exports';
import { useAuthStore } from './auth-store';
import { usePlaybackStore } from './playback-store';
import { useViewerStore } from './viewer-store';
import { RouterUrl } from '@/router/enum';

export const useWatchAppStore = defineStore('watchApp', {
  state: () => ({
    /** 当前显示的页面路径 */
    currentPageRouterUrl: undefined as string | undefined,
    /** 观看页应用是否初始化完毕 */
    watchAppInited: false,
    /** 直播观看页是否初始化完毕 - 直播观看页渲染标识位 */
    watchPageInited: false,
  }),

  actions: {
    /** 是否需要显示引导页 */
    shouldShowSplash() {
      const authStore = useAuthStore();
      const viewerStore = useViewerStore();
      return !authStore.$state.isAuthorized || !viewerStore.$state.wxUserInfo;
    },

    /** 重新安装核心实例 */
    async resetUpWatchCore() {
      const watchCore = getWatchCore();
      return watchCore.setup();
    },

    /** 设置观看页 */
    async setupLiveWatch() {
      syncStoreBeforeWatchPageInited();

      const playbackStore = usePlaybackStore();
      await playbackStore.$actions.initCurrentPlaybackTarget();

      const watchCore = getWatchCore();
      await watchCore.connect();
      this.$patch({
        watchPageInited: true,
      });
    },

    /** 根据流程跳转页面 */
    redirectProcedurePage() {
      const currentPageRouterUrl = this.$state.currentPageRouterUrl;

      const isEnterPage =
        currentPageRouterUrl && isRouterUrl(currentPageRouterUrl, RouterUrl.EnterPage);

      if (this.$actions.shouldShowSplash()) {
        // 跳入引导页
        if (isEnterPage) {
          wx.redirectTo({
            url: getSplashRouterUrl(),
          });
        } else {
          wx.navigateTo({
            url: getSplashRouterUrl(),
          });
        }
      } else {
        // 跳入观看页，如果当前是引导页，则关掉当前页面
        if (currentPageRouterUrl && isSplashRouterUrl(currentPageRouterUrl)) {
          wx.redirectTo({
            url: getWatchRouterUrl(),
          });
        } else {
          if (isEnterPage) {
            wx.redirectTo({
              url: getWatchRouterUrl(),
            });
          } else {
            wx.navigateTo({
              url: getWatchRouterUrl(),
            });
          }
        }
      }
    },
  },
});
