import { MobileSplashLayout, MobileWatchLayout } from '@polyv/live-watch-miniprogram-sdk';
import { defineStore } from '@/super-mini/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { computedPopupMaxHeight } from '@/components/base/popup/popup-utils';

export const useLayoutStore = defineStore('layout', {
  state: () => ({
    /** 移动端引导页布局 */
    mobileSplashLayout: MobileSplashLayout.Normal,
    /** 观看页移动端布局 */
    mobileWatchLayout: MobileWatchLayout.Normal,
    /** 弹层最大高度 */
    popupMaxHeight: computedPopupMaxHeight(),
  }),

  getter: {
    /** 是否为竖屏观看页布局 */
    isPortraitWatchLayout() {
      // return this.$state.mobileWatchLayout === MobileWatchLayout.Portrait;
      return true;
    },
  },

  actions: {
    syncLayoutStore() {
      const watchCore = getWatchCore();
      const layoutSetting = watchCore.channel.getLayoutSetting();

      this.$patch({
        mobileSplashLayout: layoutSetting.mobileSplashLayout,
        mobileWatchLayout: layoutSetting.mobileWatchLayout,
      });
    },
  },
});
