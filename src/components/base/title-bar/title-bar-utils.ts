import { getSystemInfo } from '@/utils/weapp';

/** 计算自定义导航栏高度 */
export function computedTitleBarHeight() {
  const systemInfo = getSystemInfo();
  const menuButtonRect = wx.getMenuButtonBoundingClientRect();

  const statusBarHeight = systemInfo.statusBarHeight;
  // 总高度
  const titleBarMainHeight =
    statusBarHeight + menuButtonRect.height + (menuButtonRect.top - statusBarHeight) * 2;

  return {
    statusBarHeight,
    titleBarMainHeight,
  };
}
