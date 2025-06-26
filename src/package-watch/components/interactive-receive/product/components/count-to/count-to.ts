import { SuperComponent, Prop } from '@/super-mini/exports';
import { defType } from '@/utils/types';

SuperComponent({
  properties: {
    startVal: Prop.customType<number | string>([Number, String]).def(0),
    endVal: Prop.customType<number | string>([Number, String]).def(0),
    duration: Prop.customType<number | string>([Number, String]).def(500),
    autoplay: Prop.bool.def(true),
    decimals: Prop.customType<number | string>([Number, String]).def(0),
    useEasing: Prop.bool.def(false),
    decimal: Prop.customType<number | string>([Number, String]).def('.'),
    separator: Prop.string.def(''),
  },
  data: {
    localStartVal: 0,
    displayValue: '',
    printVal: defType<number | null>(),
    paused: false,
    localDuration: 10000,
    startTime: defType<number | null>(),
    timestamp: null,
    remaining: defType<number | null>(),
    rAF: defType<number | null>(),
    lastTime: 0,
  },
  lifetimes: {
    attached() {
      if (this.data.autoplay) this.start();
    },
    detached() {
      this.cancelAnimationFrame(this.data.rAF as number);
    },
  },
  methods: {
    easingFn(t: number, b: number, c: number, d: number) {
      return (c * (-Math.pow(2, (-10 * t) / d) + 1) * 1024) / 1023 + b;
    },
    requestAnimationFrame(callback: any) {
      const currTime = new Date().getTime();
      const timeToCall = Math.max(0, 16 - (currTime - this.data.lastTime));
      const id = setTimeout(() => {
        callback(currTime + timeToCall);
      }, timeToCall);
      this.setData({
        lastTime: currTime + timeToCall,
      });
      return id;
    },
    cancelAnimationFrame(id: number) {
      clearTimeout(id);
    },
    start() {
      this.setData({
        localStartVal:
          typeof this.data.localStartVal === 'string'
            ? Number(this.data.localStartVal)
            : this.data.localStartVal,
        localDuration: Number(this.data.duration),
        paused: false,
        startTime: null,
      });
      this.setData({
        rAF: this.requestAnimationFrame(this.count.bind(this)),
      });
    },
    reset() {
      this.cancelAnimationFrame(this.data.rAF as number);
      this.setData({
        startTime: null,
        displayValue: this.formatNumber(this.data.startVal),
      });
    },
    count(timestamp: number) {
      if (!this.data.startTime) this.setData({ startTime: timestamp });
      const progress = timestamp - (this.data.startTime || 0);
      this.setData({ remaining: this.data.localDuration - progress });
      let printVal;
      if (this.data.useEasing) {
        printVal =
          this.data.localStartVal +
          (Number(this.data.endVal) - this.data.localStartVal) *
            (progress / this.data.localDuration);
      } else {
        printVal =
          this.data.localStartVal +
          (Number(this.data.endVal) - this.data.localStartVal) *
            (progress / this.data.localDuration);
      }
      this.setData({
        printVal: Math.min(printVal, Number(this.data.endVal)),
        displayValue: this.formatNumber(Number(this.data.printVal)),
      });
      if (progress < this.data.localDuration) {
        this.setData({
          rAF: this.requestAnimationFrame(this.count.bind(this)),
        });
      } else {
        this.triggerEvent('end');
      }
    },
    formatNumber(num: string | number) {
      num = Number(num).toFixed(Number(this.data.decimals));
      const x = num.split('.');
      let x1 = x[0];
      const x2 = x.length > 1 ? this.data.decimal + x[1] : '';
      const rgx = /(\d+)(\d{3})/;
      if (this.data.separator) {
        while (rgx.test(x1)) {
          x1 = x1.replace(rgx, '$1' + this.data.separator + '$2');
        }
      }
      return x1 + x2;
    },
  },
});
