import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { getCountdown } from '@/utils/number';
import {
  WelfareLotteryDetail,
  WelfareLotteryEvents,
  WelfareLotteryFinishData,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    lotteryDetail: Prop.object<WelfareLotteryDetail>(),
    finishData: Prop.object<WelfareLotteryFinishData>(),
  },

  data: {
    // 当前观看时间
    currentWatchTime: 0,
    // 剩余观看时间
    surplusWatchTime: 0,
    // 是否已完成
    isCompleted: false,
    // 能否符合条件
    eligible: true,
  },

  computed: {
    buttonText() {
      if (this.data.isCompleted) {
        return '您已参与，等待开奖中';
      }
      if (!this.data.eligible) {
        return '您达不到抽奖条件，请期待更多福利';
      }

      return '继续观看';
    },
  },

  lifetimes: {
    attached() {
      this.getWatchTime();
      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.on(
        WelfareLotteryEvents.WatchTimeChange,
        this.getWatchTime,
        this,
      );
    },

    detached() {
      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.off(
        WelfareLotteryEvents.WatchTimeChange,
        this.getWatchTime,
      );
    },
  },

  methods: {
    getWatchTime() {
      const watchCore = getWatchCore();
      const currentWatchTime = watchCore.welfareLottery.getLotteryWatchTime();
      const surplusWatchTime = this.data.lotteryDetail.duration * 60 - currentWatchTime;

      const lotterySuplusTime = getCountdown(this.data.lotteryDetail.endTime);
      const eligible = lotterySuplusTime >= surplusWatchTime;

      this.setData({
        currentWatchTime,
        surplusWatchTime: surplusWatchTime < 0 ? 0 : surplusWatchTime,
        isCompleted: surplusWatchTime <= 0,
        eligible,
      });
    },

    async onClickButton() {
      eventBus.emit(appEvents.interaction.CloseWelfareLotteryTaskDialog);
    },
  },
});
