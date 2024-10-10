export function computedRpx(px: number): number {
  const rpxNum = RPX_RATIO * px;
  return rpxNum;
}

export function getRpx(px: number): string {
  return computedRpx(px) + 'rpx';
}

const systemInfo = wx.getSystemInfoSync();
// 用于计算的 windowWidth
const computedWindowWidth = systemInfo.windowWidth;

/**
 * 计算实际渲染像素
 * @param px 设计稿尺寸
 */
export function computedRealPx(px: number): number {
  const rpx = computedRpx(px);
  return (rpx * computedWindowWidth) / RPX_REFERENCE_WIDTH;
}
