import { SuperComponent } from '@/super-mini/exports';
import { eventBus, appEvents } from '@/app-events/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { defType } from '@/utils/types';
import { CheckInData } from '@polyv/live-watch-miniprogram-sdk';
import { getStorage, setStorage } from '@/utils/storage';
import { translate } from '@/assets/lang/enter';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    popperVisible: false,
    checkInData: defType<CheckInData>(),
    checkInSuccess: false,
    seconds: 0,
  },

  computed: {
    tips() {
      if (this.data.checkInSuccess) return translate('interact.checkIn.signInSuccess');
      return this.data.checkInData?.message || translate('interact.checkIn.startSignIn');
    },
    /**
     * 签到文案最多 50 个字，根据字数来决定使用背景图
     */
    bgClass() {
      if (this.data.checkInSuccess || this.data.tips.length < 18)
        return 'c-check-in__popper__content__bg--xs';
      return 'c-check-in__popper__content__bg--xl';
    },
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenCheckInPopper, this.showPopper as any, this);
      eventBus.on(appEvents.interaction.CloseCheckInPopper, this.closePopper, this);
      eventBus.on(appEvents.interaction.CheckInSuccess, this.setCheckInStatus, this);
    },
    detached() {
      eventBus.off(appEvents.interaction.OpenCheckInPopper, this.showPopper);
      eventBus.off(appEvents.interaction.CloseCheckInPopper, this.closePopper);
      eventBus.off(appEvents.interaction.CheckInSuccess, this.setCheckInStatus);
    },
  },

  methods: {
    /**
     * 优先从缓存里拿签到倒计时，然后展示签到弹窗
     */
    showPopper(data?: CheckInData) {
      const checkInLeftTimeStorage = getStorage<number>('check-in-left-time');
      const checkInData = data || this.data.checkInData;

      let seconds = data?.limitTime;
      if (typeof checkInLeftTimeStorage === 'number') {
        seconds = checkInLeftTimeStorage < this.data.seconds ? checkInLeftTimeStorage : seconds;
      }

      this.setData({ popperVisible: true, checkInData, seconds });
    },

    closePopper() {
      this.setData({ popperVisible: false });
      this.clear();
    },

    checkIn() {
      eventBus.emit(appEvents.interaction.CheckIn);
    },

    setCheckInStatus() {
      this.setData({ checkInSuccess: true });
    },

    clear() {
      this.setData({
        checkInData: null,
        checkInSuccess: false,
        seconds: 0,
      });
      setStorage('check-in-left-time', null);
    },
    /**
     * 从聊天室获取签到记录
     * 200 即为展示签到列表
     */
    async showCheckList() {
      this.closePopper();
      const watchCore = getWatchCore();
      const res = await watchCore.checkIn.getCheckInInfo();
      if (res.code === 200) {
        eventBus.emit(appEvents.interaction.ShowCheckInList, res.data);
      }
    },
  },
});
