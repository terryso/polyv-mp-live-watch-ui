import { Prop, SuperComponent } from '@/super-mini/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { CheckInEvents } from '@polyv/live-watch-miniprogram-sdk';
import { Countdown, IRemaining } from '@polyv/utils/es/countdown';
import { setStorage } from '@/utils/storage';

let timer: Countdown | null;

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    /** 倒计时，单位秒 */
    seconds: Prop.number,
  },

  computed: {
    // 切割单位, 99 -> [9, 9]
    displayRemainingTime() {
      const remainingTime = this.data.seconds;
      if (!remainingTime) return [];
      return String(remainingTime).split('');
    },
  },

  lifetimes: {
    attached() {
      this.startCountDown();
    },

    detached() {
      if (timer) {
        this.clearCountDown();
      }
    },
  },

  methods: {
    startCountDown() {
      timer = new Countdown(this.data.seconds, this.updateTimer.bind(this));
      timer?.start();
    },

    clearCountDown() {
      timer?.stop();
      timer = null;
    },

    updateTimer(res: IRemaining) {
      const watchCore = getWatchCore();
      this.setData({
        seconds: Math.round(res.totalMsecs / 1000),
      });
      setStorage('check-in-left-time', Math.round(res.totalMsecs / 1000));
      if (this.data.seconds <= 0) {
        watchCore.checkIn.eventEmitter.emit(CheckInEvents.STOP_SIGN_IN);
        this.clearCountDown();
      }
    },
  },
});
