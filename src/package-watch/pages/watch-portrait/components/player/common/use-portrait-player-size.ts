/**
 * 计算播放器位置 hook
 */
import { useSystemStore } from '@/store/system-store';
import { usePortraitLayoutStore } from '@/store/portrait-layout-store';
import { usePlayerStore } from '@/store/player-store';
import { computedRealPx } from '@/utils/px/px2rpx';

export interface PlayerContainerSize {
  width: number;
  height: number;
  top: number;
  left: number;
  /** 是否全屏 */
  isFullscreen: boolean;
}

export interface PlayerSizeData {
  width: number;
  height: number;
}

/**
 * 计算纯直播下的播放器的尺寸位置
 */
export function computedPlayerSize(targetSize: PlayerSizeData): PlayerContainerSize | undefined {
  const systemStore = useSystemStore();

  const { width: targetWidth, height: targetHeight } = targetSize;

  const pageClientWidth = systemStore.$state.windowWidth;
  const pageClientHeight = systemStore.$state.windowHeight;

  if (!targetWidth || !targetHeight) {
    return;
  }

  let sizeData: PlayerContainerSize | undefined;

  // 视频宽度占满屏宽的等比高度
  const _videoHeight = (targetHeight / targetWidth) * pageClientWidth;
  // 视频高度占满屏高的等比宽度
  const _videoWidth = (targetWidth / targetHeight) * pageClientHeight;

  // 等比高度超出屏幕高度，宽度占满，上下裁边
  if (_videoHeight >= pageClientHeight) {
    sizeData = {
      width: pageClientWidth,
      height: _videoHeight,
      top: (pageClientHeight - _videoHeight) / 2,
      left: 0,
      isFullscreen: true,
    };
    return sizeData;
  }

  // 横向尺寸
  if (targetWidth >= targetHeight) {
    sizeData = {
      width: pageClientWidth,
      height: _videoHeight,
      top: systemStore.$state.customTitleBarHeight + computedRealPx(44),
      left: 0,
      isFullscreen: false,
    };
    return sizeData;
  }

  // 高度占满，左右裁边
  sizeData = {
    width: _videoWidth,
    height: pageClientHeight,
    top: 0,
    left: (pageClientWidth - _videoWidth) / 2,
    isFullscreen: true,
  };

  return sizeData;
}

/**
 * 计算显示文档下播放器的尺寸位置
 */
export function computedDocPlayerSize(targetSize: PlayerSizeData): PlayerContainerSize | undefined {
  const systemStore = useSystemStore();

  const { width: targetWidth, height: targetHeight } = targetSize;

  const pageClientWidth = systemStore.$state.windowWidth;

  if (!targetWidth || !targetHeight) {
    return;
  }

  // 视频宽度占满屏宽的等比高度
  const _videoHeight = (targetHeight / targetWidth) * pageClientWidth;

  return {
    width: pageClientWidth,
    height: _videoHeight,
    top: 0,
    left: 0,
    isFullscreen: false,
  };
}

/**
 * 竖屏播放器尺寸 hook
 */
export const usePortraitPlayerSize = (targetSize?: PlayerSizeData | undefined) => {
  const playerStore = usePlayerStore();
  const portraitLayoutStore = usePortraitLayoutStore();

  /** 播放器容器样式 */
  const playerContainerStyle = () => {
    let sizeData: PlayerContainerSize | undefined;

    const targetSizeVal: PlayerSizeData = targetSize || {
      width: playerStore.$state.resolutionWidth,
      height: playerStore.$state.resolutionHeight,
    };

    if (portraitLayoutStore.$state.portraitDocWrapHeight !== 0) {
      sizeData = computedDocPlayerSize(targetSizeVal);
    } else {
      sizeData = computedPlayerSize(targetSizeVal);
    }

    return sizeData;
  };

  return playerContainerStyle();
};
