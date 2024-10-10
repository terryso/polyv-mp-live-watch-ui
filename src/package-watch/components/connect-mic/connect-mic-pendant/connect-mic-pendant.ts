import { ConnectMicStatus } from '@polyv/live-watch-miniprogram-sdk';
import { translate } from '@/assets/lang/enter';
import { useConnectMicStore } from '@/store/connect-mic-store';
import { useSystemStore } from '@/store/system-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { useConnectMicApply, useConnectMicControl } from '../hooks/use-connect-mic';
import { eventBus, appEvents } from '@/app-events/use-app-events';

/** 挂件收起时的宽度 */
const PENDANT_CLOSE_WIDTH = 56;

let prevStatus: ConnectMicStatus | undefined;

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  mapStores: tupleDefinition(useSystemStore, useConnectMicStore),

  data: {
    ConnectMicStatus: ConnectMicStatus,
    /** 挂件宽度 */
    pendantWidth: PENDANT_CLOSE_WIDTH,
    /** 挂件是否展开 */
    pendantOpened: false,
    /** 收起定时器 */
    _closeTimer: defType<number>(),
  },

  lifetimes: {
    attached() {
      this.openPendant();
    },
    detached() {
      this._removeCloseTimer();
    },
  },

  computed: {
    /** 拖拽范围高度 */
    movableAreaHeight() {
      return this.data.systemState.windowHeight - this.data.systemState.customTitleBarHeight;
    },

    /** 取消申请文案 */
    cancelText() {
      const { currentMicIndex, showJoinQueueNumberEnabled, maxMicIndex } =
        this.data.connectMicState;
      const realIndex = currentMicIndex + 1;

      if (!showJoinQueueNumberEnabled || realIndex === 0) {
        return translate('connectMic.applying2') + '...';
      }

      const maxCount = maxMicIndex;
      const suffixText = realIndex > maxCount ? `${maxCount}+` : realIndex;
      return `${translate('connectMic.applying3')} ${suffixText}`;
    },
  },

  observers: {
    'connectMicState.connectMicStatus': function () {
      wx.nextTick(() => {
        if (prevStatus !== this.data.connectMicState.connectMicStatus) {
          prevStatus = this.data.connectMicState.connectMicStatus;

          wx.nextTick(() => {
            this.openPendant();
          });
        }
      });
    },
  },

  methods: {
    /** 展开挂件 */
    openPendant() {
      this.setData(
        {
          pendantOpened: true,
        },
        () => {
          this.computedPendantWidth();
          this._startCloseTimer();
        },
      );
    },

    /** 收起挂件 */
    closePendant() {
      this.setData(
        {
          pendantOpened: false,
        },
        () => {
          this.computedPendantWidth();
        },
      );
    },

    /** 计算挂件宽度 */
    computedPendantWidth() {
      if (!this.data.pendantOpened) {
        this.setData({
          pendantWidth: PENDANT_CLOSE_WIDTH,
        });
        return;
      }
      const query = this.createSelectorQuery();
      query.select('.c-connect-mic-pendant__content').fields(
        {
          size: true,
        },
        res => {
          this.setData({
            pendantWidth: res.width,
          });
        },
      );
      query.exec();
    },

    _startCloseTimer() {
      this._removeCloseTimer();
      const _closeTimer = setTimeout(() => {
        const connectMicStatus = this.data.connectMicState.connectMicStatus;
        if ([ConnectMicStatus.NotConnect, ConnectMicStatus.Connected].includes(connectMicStatus)) {
          this.closePendant();
        }
      }, 5000);
      this.setData({
        _closeTimer,
      });
    },

    _removeCloseTimer() {
      if (this.data._closeTimer) {
        clearTimeout(this.data._closeTimer);
        this.setData({
          _closeTimer: null,
        });
      }
    },

    onClickPendant() {
      this.openPendant();
    },

    onClickCancelApply() {
      const { cancelApplyConnectMic } = useConnectMicApply();
      cancelApplyConnectMic();
    },

    onClickCutoff() {
      const { endConnectMic } = useConnectMicControl();
      endConnectMic();
    },

    onClickVideo() {
      const { toggleVideo } = useConnectMicControl();
      toggleVideo();
    },

    onClickAudio() {
      const { toggleAudio } = useConnectMicControl();
      toggleAudio();
    },

    onClickFrontCamera() {
      const { toggleFrontCamera } = useConnectMicControl();
      toggleFrontCamera();
    },

    /** 打开连麦提示 */
    openConnectMicTips() {
      eventBus.emit(appEvents.connectMic.OpenConnectMicTips);
    },
  },
});
