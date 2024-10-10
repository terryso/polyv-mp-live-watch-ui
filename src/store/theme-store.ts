import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '../super-mini/store/exports';
import { DEFAULT_SPLASH_FULL_IMG, DEFAULT_SPLASH_IMG } from '@polyv/live-watch-miniprogram-sdk';

export const useThemeStore = defineStore('theme', {
  state: () => ({
    /** 频道图标 */
    channelCoverImg: '',
    /** 频道引导页封面图 */
    splashImg: '',
    /** 移动端引导页大图 */
    mobileSplashLargeImg: '',
    /** 移动端聊天室背景图 */
    mobileChatBackgroundImage: '',
    /** 移动端聊天室背景图模糊度 */
    mobileChatBackgroundImageAmbiguity: 0,
    /** 竖屏背景图 */
    portraitBackgroundImage: '',
    /** 竖屏背景图模糊度 */
    portraitBackgroundImageAmbiguity: 0,
  }),

  actions: {
    syncThemeStore() {
      const watchCore = getWatchCore();
      const setting = watchCore.channel.getThemeSetting();

      this.$patch({
        channelCoverImg: setting.channelCoverImg,
        splashImg: setting.splashImg || DEFAULT_SPLASH_IMG,
        mobileSplashLargeImg: setting.mobileSplashLargeImg || DEFAULT_SPLASH_FULL_IMG,
        mobileChatBackgroundImage: setting.mobileChatBackgroundImage,
        mobileChatBackgroundImageAmbiguity: setting.mobileChatBackgroundImageAmbiguity,
        portraitBackgroundImage: setting.portraitBackgroundImage,
        portraitBackgroundImageAmbiguity: setting.portraitBackgroundImageAmbiguity,
      });
    },
  },
});
