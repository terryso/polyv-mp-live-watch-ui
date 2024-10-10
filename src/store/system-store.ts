import { computedTitleBarHeight } from '@/components/base/title-bar/title-bar-utils';
import { defineStore } from '@/super-mini/exports';
import { getSystemInfo, getAccountInfo } from '@/utils/weapp';

export const useSystemStore = defineStore('system', {
  state: () => {
    const systemInfo = getSystemInfo();
    const accountInfo = getAccountInfo();
    const launchOptions = wx.getLaunchOptionsSync();

    return {
      /** 可用窗口宽度 */
      windowWidth: systemInfo.windowWidth,
      /** 可用窗口高度 */
      windowHeight: systemInfo.windowHeight,
      /** 自定义标题栏高度 */
      customTitleBarHeight: computedTitleBarHeight().titleBarMainHeight,
      /** 小程序环境 */
      envVersion: accountInfo.miniProgram.envVersion,
      /** 小程序显隐状态 */
      miniprogramVisible: true,
      /** 平台 */
      platform: systemInfo.platform,
      /** 是否为仅浏览页（如朋友圈的快照页） */
      isBrowseOnly:
        launchOptions.apiCategory === 'browseOnly' || [1154].includes(launchOptions.scene),
    };
  },
});
