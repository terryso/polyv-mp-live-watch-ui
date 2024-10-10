/**
 * @file 竖屏布局 store
 */
import { usePlayerStore } from '@/store/player-store';
import { useSystemStore } from '@/store/system-store';
import { computedRealPx } from '@/utils/px/px2rpx';
import { getSystemInfo } from '@/utils/weapp';
import { ConnectMicStatus, LiveStatus } from '@polyv/live-watch-miniprogram-sdk';
import { defineStore } from '../super-mini/store/define-store';
import { useChannelStore } from './channel-store';
import { useConnectMicStore } from './connect-mic-store';

/** 计算聊天室默认高度 */
function computedDefaultLayoutPaddingTop() {
  const systemInfo = wx.getSystemInfoSync();
  const ratio = 9 / 16;
  return computedRealPx(44) + ratio * systemInfo.windowWidth + systemInfo.windowHeight * 0.039;
}

export const usePortraitLayoutStore = defineStore('portraitLayout', {
  state: () => ({
    /** 竖屏文档容器渲染高度 */
    portraitDocWrapHeight: 0,
    /** 底部聊天室距离顶部高度 */
    layoutBottomPaddingTop: computedDefaultLayoutPaddingTop(),
    /** 连麦列表是否显示滚动条 */
    connectMicListScroll: false,
  }),

  actions: {
    /**
     * 计算连麦是否需要滚动条
     * @param len 连麦人数
     */
    computedConnectMicListScroll(count: number) {
      const { windowWidth, windowHeight } = getSystemInfo();
      // 列数
      const cellCount = count <= 4 ? 2 : 3;
      // 行数
      const rowCount = Math.ceil(count / cellCount);
      // 节点高度
      const itemHeight = Math.ceil(((windowWidth / cellCount) * 16) / 9);
      // 所有行的总高度
      const totalHeight = itemHeight * rowCount;
      const needScroll = windowHeight < totalHeight;
      this.$patch({
        connectMicListScroll: needScroll,
      });
    },

    /**
     * 计算布局 pt（播放器）
     */
    computedLayoutPaddingTopByPlayer() {
      const systemStore = useSystemStore();
      const playerStore = usePlayerStore();
      const { windowHeight, customTitleBarHeight } = systemStore.$state;

      const sizeData = playerStore.$state.containerSize;
      if (!sizeData) {
        return;
      }

      let _top = 0;
      if (sizeData.isFullscreen) {
        // 竖屏视频流
        _top = windowHeight * 0.609 - customTitleBarHeight;
      } else {
        // 横屏视频流
        _top = sizeData.height + sizeData.top - customTitleBarHeight + windowHeight * 0.039;
      }

      return _top;
    },

    /**
     * 计算布局 pt（连麦）
     */
    computedLayoutPaddingTopByConnectMic() {
      const systemStore = useSystemStore();
      const connectMicStore = useConnectMicStore();
      const { windowWidth, windowHeight } = systemStore.$state;

      const len = connectMicStore.$state.micDatasLen;

      if (len === 0) {
        return;
      }

      let _top = 0;

      if (len === 1 || len === 2 || len === 3) {
        _top = computedRealPx(44) + windowWidth * 0.89 + windowHeight * 0.039;
      }

      return _top;
    },

    /**
     * 计算布局 pt
     */
    computedLayoutPaddingTop() {
      const playerStore = usePlayerStore();
      const connectMicStore = useConnectMicStore();
      const channelStore = useChannelStore();

      let _top: number | undefined = 0;

      if (
        connectMicStore.$state.connectMicStatus === ConnectMicStatus.Connected &&
        connectMicStore.$state.micDatasLen
      ) {
        // 连麦中，使用连麦的计算方式
        _top = this.$actions.computedLayoutPaddingTopByConnectMic();
      } else if (
        channelStore.$state.liveStatus === LiveStatus.Live ||
        playerStore.$state.isPlaybacking
      ) {
        // 直播中 / 回放中，使用播放器的计算方式
        _top = this.$actions.computedLayoutPaddingTopByPlayer();
      }

      if (!_top) {
        _top = computedDefaultLayoutPaddingTop();
      }

      if (_top !== this.$state.layoutBottomPaddingTop) {
        this.$patch({
          layoutBottomPaddingTop: _top,
        });
      }
    },
  },
});
