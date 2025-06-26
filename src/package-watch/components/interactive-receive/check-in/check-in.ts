import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { eventBus, appEvents } from '@/app-events/exports';
import { defType } from '@/utils/types';
import {
  CheckInData,
  CheckInEvents,
  CheckInEventsRelation,
  CheckInStatusData,
} from '@polyv/live-watch-miniprogram-sdk';
import { useInteractReceiveStore } from '@/store/interact-receive-store';
import { toast } from '@/components/base/toast/script';
import { computedRealPx } from '@/utils/px/px2rpx';
import { getSystemInfo } from '@/utils/weapp';
import { translate } from '@/assets/lang/enter';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    /** 签到数据 */
    checkInData: defType<CheckInData>(),
    /** 签到记录弹层是否显示 */
    popupVisible: false,
    /** 签到弹层高度相关  */
    popupMinHeight: defType<number | null>(),
    popupMaxHeight: defType<number | null>(),
    /** 签到记录列表 */
    checkInLogList: defType<CheckInStatusData[]>([]),
    /** 防止按钮过多点击 */
    disabled: false,
  },

  lifetimes: {
    attached() {
      const watchCore = getWatchCore();
      watchCore.checkIn.eventEmitter.on(CheckInEvents.ON_SLICE_ID, this.onSliceId, this);
      watchCore.checkIn.eventEmitter.on(CheckInEvents.SIGN_IN, this.onSignIn, this);
      watchCore.checkIn.eventEmitter.on(CheckInEvents.STOP_SIGN_IN, this.onStopSignIn, this);
      watchCore.checkIn.eventEmitter.on(CheckInEvents.SIGN_IN_SUCCESS, this.onSignInSuccess, this);
      watchCore.checkIn.eventEmitter.on(CheckInEvents.SIGN_IN_FAIL, this.onSignInFail, this);

      eventBus.on(appEvents.interaction.CheckIn, this.checkIn, this);
      eventBus.on(appEvents.interaction.ShowCheckInList, this.showCheckInList as any, this);

      this.setPagePopupHeight();
    },

    detached() {
      const watchCore = getWatchCore(false);
      watchCore?.checkIn.eventEmitter.off(CheckInEvents.SIGN_IN, this.onSignIn);
      watchCore?.checkIn.eventEmitter.off(CheckInEvents.STOP_SIGN_IN, this.onStopSignIn);
      watchCore?.checkIn.eventEmitter.off(CheckInEvents.SIGN_IN_SUCCESS, this.onSignInSuccess);
      watchCore?.checkIn.eventEmitter.off(CheckInEvents.SIGN_IN_FAIL, this.onSignInFail);

      eventBus.off(appEvents.interaction.CheckIn, this.checkIn);
      eventBus.off(appEvents.interaction.ShowCheckInList, this.showCheckInList);
    },
  },

  methods: {
    /**
     * 初始化获取聊天室签到状态
     */
    onSliceId(data: CheckInEventsRelation[CheckInEvents.ON_SLICE_ID]) {
      const interactReceiveStore = useInteractReceiveStore();
      if (data.inSignIn) {
        interactReceiveStore.$patch({ checkInEntryVisible: data.inSignIn });
      }
    },

    /**
     * 处理开始签到
     */
    onSignIn(data: CheckInEventsRelation[CheckInEvents.SIGN_IN]) {
      const interactReceiveStore = useInteractReceiveStore();
      this.setData({
        checkInData: data.checkInData,
      });
      this.openCheckInPopper(data.checkInData);
      interactReceiveStore.$patch({ checkInEntryVisible: true });

      if (data.checkInData.soundEnabled !== 'N') {
        this.playSoundEffects();
      }

      interactReceiveStore.$patch({
        hasCheckIn: true,
      });
    },

    /**
     * 处理签到
     */
    async checkIn(): Promise<void> {
      if (this.data.disabled) return;

      this.setData({ disabled: true });
      const watchCore = getWatchCore();
      await watchCore.checkIn.toCheckIn();
      this.setData({ disabled: false });
    },

    /**
     * 处理停止签到
     */
    onStopSignIn() {
      this.setData({
        checkInData: null,
      });
      this.closeCheckInPopper();
      console.log('onStopSignIn');

      const interactReceiveStore = useInteractReceiveStore();
      interactReceiveStore.$patch({
        hasCheckIn: false,
      });
    },

    /**
     * 处理签到成功
     */
    onSignInSuccess() {
      eventBus.emit(appEvents.interaction.CheckInSuccess);
      const interactReceiveStore = useInteractReceiveStore();
      interactReceiveStore.$patch({
        hasCheckIn: false,
      });
    },

    /**
     * 处理签到失败
     */
    onSignInFail() {
      eventBus.emit(appEvents.interaction.CloseCheckInPopper);
      toast.error(translate('interact.checkIn.endSignIn'));
    },

    /**
     * 播放签到提示音
     */
    playSoundEffects() {
      const innerAudioContext = wx.createInnerAudioContext();
      innerAudioContext.autoplay = true;
      innerAudioContext.src =
        'https://s1.videocc.net/live-plus-mp/20230629/sounds/check-in-sound-effects.mp3';
    },

    openCheckInPopper(data: CheckInData) {
      eventBus.emit(appEvents.interaction.OpenCheckInPopper, data);
    },

    closeCheckInPopper() {
      eventBus.emit(appEvents.interaction.CloseCheckInPopper);
    },

    /** 打开签到记录弹层 */
    showCheckInList(list: CheckInStatusData[]) {
      this.setData({ popupVisible: true, checkInLogList: list });
    },

    setPagePopupHeight() {
      const popupMinHeight = this.computedPopupMinHeight();
      const popupMaxHeight = this.computedPopupMaxHeight();
      this.setData({ popupMinHeight, popupMaxHeight });
    },

    /**
     * 签到记录弹层最小高度为屏幕高度的 27%
     */
    computedPopupMinHeight() {
      const systemInfo = getSystemInfo();
      const percent27Height = (systemInfo.windowHeight * 0.27).toFixed(2);
      const headerHeight = computedRealPx(62);
      return Number(percent27Height) - headerHeight;
    },
    /**
     * 签到记录弹层最大高度为屏幕高度的 60%
     */
    computedPopupMaxHeight() {
      const systemInfo = getSystemInfo();
      const percent60Height = (systemInfo.windowHeight * 0.6).toFixed(2);
      const headerHeight = computedRealPx(62);
      return Number(percent60Height) - headerHeight;
    },
  },
});
