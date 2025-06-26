import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    time: Prop.number.def(0),
    useClock: Prop.bool.def(true),
    hideZeroHour: Prop.bool.def(false),
  },

  data: {
    countdownTime: 0,
    _timer: defType<number>(),
    hours: 0,
    hoursText: '',
    minutesText: '',
    secondsText: '',
  },

  lifetimes: {
    detached() {
      this.clearClock();
    },
  },

  observers: {
    time() {
      this.initClock();
    },
  },

  methods: {
    clearClock() {
      if (this.data._timer) {
        clearInterval(this.data._timer);
        this.setData({
          _timer: null,
          countdownTime: 0,
        });
      }

      this.triggerEvent('count-down-finish');
    },
    initClock() {
      this.setData({
        countdownTime: this.data.time,
      });
      this.computedText();

      if (this.data._timer || !this.data.useClock) {
        return;
      }

      const time = setInterval(() => {
        this.setData({
          countdownTime: this.data.countdownTime - 1,
        });

        if (this.data.countdownTime <= 0) {
          this.clearClock();
        }

        this.computedText();
      }, 1000);

      this.setData({
        _timer: time,
      });
    },

    computedText() {
      const countdownTime = this.data.countdownTime;
      const hours = Math.floor(countdownTime / 3600);
      const minutes = Math.floor((countdownTime % 3600) / 60);
      const seconds = Math.floor((countdownTime % 3600) % 60);

      this.setData({
        hours,
        hoursText: hours >= 10 ? hours.toString() : `0${hours}`,
        minutesText: minutes >= 10 ? minutes.toString() : `0${minutes}`,
        secondsText: seconds >= 10 ? seconds.toString() : `0${seconds}`,
      });
    },
  },
});
