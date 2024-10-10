import { formatSeconds } from '@polyv/utils/es/date';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { tupleString } from '@/utils/util';
import { PendantCountdownChangeData } from './types';

const tooltipsPositions = tupleString('left', 'right');

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    /** 挂件图标图 */
    iconUrl: Prop.string.def(''),
    /** 挂件图标下方文案，与倒计时互斥 */
    content: Prop.string.def(''),
    /** 倒计时事件，单位：秒 */
    time: Prop.number.def(0),
    /** 段数 */
    segments: Prop.number.def(3),
    /** 侧边提示文案 */
    tooltip: Prop.string.def(''),
    /** 侧边提示文案位置 */
    tooltipPosition: Prop.oneOf(tooltipsPositions).def('left'),
    /** 提示显示时间 */
    tooltipHideTime: Prop.number.def(3),
    /** 点击时显示提示 */
    showTooltipByClick: Prop.bool.def(true),
    /** 自动隐藏提示 */
    autoHideTooltip: Prop.bool.def(true),
  },

  data: {
    /** 提示是否显示 */
    tooltipVisible: false,
    /** 提示隐藏定时器 */
    _tooltipHideTimer: defType<number>(),
    /** 倒计时剩余时间 */
    countdownTime: 0,
    /** 倒计时定时器 */
    _countdownTimer: defType<number>(),
  },

  lifetimes: {
    attached() {
      this.checkTooltipVisible();
      this.startCountTime();
    },
    detached() {
      this.removeCountTime();
      this.removeTooltipHideTimer();
    },
  },

  observers: {
    tooltip() {
      this.checkTooltipVisible();
    },
    time() {
      this.startCountTime();
    },
  },

  computed: {
    countdownText() {
      return formatSeconds(this.data.countdownTime, {
        segments: this.data.segments,
      });
    },
  },

  methods: {
    startCountTime() {
      if (!this.data.time) {
        this.removeCountTime();
        return;
      }

      this.setData({
        countdownTime: this.data.time,
      });
      if (this.data._countdownTimer) {
        return;
      }

      const _countdownTimer = setInterval(() => {
        this.setData({
          countdownTime: this.data.countdownTime - 1,
        });
        this.triggerEvent<PendantCountdownChangeData>('countdown-change', {
          time: this.data.countdownTime,
        });
        if (this.data.countdownTime === 0) {
          this.triggerEvent('countdown-finish');
          this.removeCountTime();
        }
      }, 1000);
      this.setData({
        _countdownTimer,
      });
    },

    /** 关闭倒计时 */
    removeCountTime() {
      if (this.data._countdownTimer) {
        clearInterval(this.data._countdownTimer);
        this.setData({
          _countdownTimer: null,
        });
      }
      this.setData({
        countdownTime: 0,
      });
    },

    onClickPendant() {
      if (this.data.showTooltipByClick) {
        this.checkTooltipVisible();
      }
    },

    checkTooltipVisible() {
      if (this.data.tooltip) {
        this.showTooltip();
      } else {
        this.hideTooltip();
      }
    },

    /** 显示提示 */
    showTooltip() {
      this.setData({
        tooltipVisible: true,
      });
      if (this.data.autoHideTooltip) {
        this.startTooltipHideTimer();
      }
    },

    /** 隐藏提示 */
    hideTooltip() {
      this.setData({
        tooltipVisible: false,
      });
      this.removeTooltipHideTimer();
    },

    startTooltipHideTimer() {
      this.removeTooltipHideTimer();
      const _tooltipHideTimer = setTimeout(() => {
        this.hideTooltip();
      }, this.data.tooltipHideTime * 1000);
      this.setData({
        _tooltipHideTimer,
      });
    },

    removeTooltipHideTimer() {
      if (this.data._tooltipHideTimer) {
        clearTimeout(this.data._tooltipHideTimer);
        this.setData({
          _tooltipHideTimer: null,
        });
      }
    },
  },
});
