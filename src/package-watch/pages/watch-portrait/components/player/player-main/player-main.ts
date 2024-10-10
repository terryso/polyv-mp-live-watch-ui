/**
 * @file 竖屏播放器
 */

import { SuperComponent } from '../../../../../../super-mini/super/exports';
import { useResolutionSize } from '../common/use-resolution-size';
import { tupleDefinition } from '../../../../../../super-mini/store/utils';
import { usePlayerStore } from '@/store/player-store';
import { usePortraitPlayerSize } from '../common/use-portrait-player-size';
import { usePortraitLayoutStore } from '@/store/portrait-layout-store';

SuperComponent({
  data: {
    /** 纯视频播放器位置 */
    computedStyle: '',
    /** 本地分辨率宽度, 用作记录对比差异 */
    localResolutionWidth: 0,
  },

  mapStores: tupleDefinition(usePlayerStore),

  lifetimes: {
    attached() {
      useResolutionSize().onAttached();
    },

    detached() {
      useResolutionSize().onDetached();
    },
  },

  observers: {
    'playerState.resolutionWidth': function () {
      const playerStore = usePlayerStore();
      const rWidth = playerStore.$state.resolutionWidth;
      if (this.data.localResolutionWidth !== rWidth) {
        const sizeData = usePortraitPlayerSize();
        if (sizeData && sizeData.width) {
          this.setData({
            computedStyle: `width: ${sizeData.width}px; height: ${sizeData.height}px; top: ${sizeData.top}px; left: ${sizeData.left}px;`,
          });

          playerStore.$patch({
            containerSize: sizeData,
          });

          // 根据播放器位置计算底部聊天室距离顶部高度
          const portraitLayoutStore = usePortraitLayoutStore();
          portraitLayoutStore.$actions.computedLayoutPaddingTop();
        }
        this.data.localResolutionWidth = rWidth;
      }
    },
  },
});
