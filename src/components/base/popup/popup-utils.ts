import { computedRealPx } from '@/utils/px/px2rpx';
import { getSystemInfo } from '@/utils/weapp';

/**
 * 计算弹层最大高度
 */
export function computedPopupMaxHeight() {
  const systemInfo = getSystemInfo();
  const ratio = 16 / 9;
  const topHeight = systemInfo.windowWidth / ratio;
  const headerHeight = computedRealPx(62);
  const maxHeight = systemInfo.windowHeight - topHeight - headerHeight;

  return maxHeight;
}
