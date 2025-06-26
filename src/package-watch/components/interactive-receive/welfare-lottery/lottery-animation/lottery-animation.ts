import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getAssetsUrl } from '@/config/mini-config';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import {
  WelfareLotteryEvents,
  WelfareLotteryEventsRelation,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  data: {
    lotteryBoxSvgaUrl: getAssetsUrl('/interactive-receive/welfare-lottery/lotterying-box.svga'),
    // 播放动画
    playAnimation: true,
    // 是否显示抽奖动画
    animationVisible: false,
    // 当前抽奖 id
    currentLotteryId: '',
  },

  lifetimes: {
    attached() {
      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.on(
        WelfareLotteryEvents.EndLottery,
        this.onEndLottery,
        this,
      );
    },
    detached() {
      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.off(WelfareLotteryEvents.EndLottery, this.onEndLottery);
    },
  },

  methods: {
    onEndLottery(data: WelfareLotteryEventsRelation[WelfareLotteryEvents.EndLottery]) {
      this.setData({
        currentLotteryId: data.lotteryId,
      });
      this.openAnimation();
    },
    openAnimation() {
      this.setData({
        animationVisible: true,
      });
    },
    closeAnimation() {
      this.setData({
        animationVisible: false,
      });
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryResultDialog, {
        lotteryId: this.data.currentLotteryId,
      });
    },
    onAnimationStart() {
      setTimeout(() => {
        this.closeAnimation();
      }, 3000);
    },
  },
});
