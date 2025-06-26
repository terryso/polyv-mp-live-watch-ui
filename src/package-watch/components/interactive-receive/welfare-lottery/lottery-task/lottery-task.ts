import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import {
  WelfareLotteryDetail,
  WelfareLotteryFinishData,
  WelfareLotteryCondition,
  WelfareLotteryEvents,
  WelfareLotteryEventsRelation,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  data: {
    // 是否显示抽奖任务
    taskVisible: false,

    lotteryDetail: defType<WelfareLotteryDetail>(),
    finishData: defType<WelfareLotteryFinishData>(),
    WelfareLotteryCondition,
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenWelfareLotteryTaskDialog, this.openLotteryTask, this);
      eventBus.on(appEvents.interaction.CloseWelfareLotteryTaskDialog, this.closeLotteryTask, this);
      eventBus.on(appEvents.interaction.CloseWelfareAllDialog, this.closeLotteryTask, this);

      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.on(
        WelfareLotteryEvents.StartLottery,
        this.onLotteryStart,
        this,
      );
      watchCore.welfareLottery.eventEmitter.on(
        WelfareLotteryEvents.EndLottery,
        this.closeLotteryTask,
        this,
      );
    },

    detached() {
      eventBus.off(appEvents.interaction.OpenWelfareLotteryTaskDialog, this.openLotteryTask);
      eventBus.off(appEvents.interaction.CloseWelfareLotteryTaskDialog, this.closeLotteryTask);
      eventBus.off(appEvents.interaction.CloseWelfareAllDialog, this.closeLotteryTask);

      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.off(
        WelfareLotteryEvents.StartLottery,
        this.onLotteryStart,
      );
      watchCore.welfareLottery.eventEmitter.off(
        WelfareLotteryEvents.EndLottery,
        this.closeLotteryTask,
      );
    },
  },

  methods: {
    onAfterLeave() {
      this.setData({
        taskVisible: false,
      });
    },

    onLotteryStart(data: WelfareLotteryEventsRelation[WelfareLotteryEvents.StartLottery]) {
      eventBus.emit(appEvents.interaction.CloseWelfareAllDialog);
      this.openLotteryTask({
        lotteryId: data.lotteryId,
        lotteryDetail: data.lotteryDetail,
      });
    },

    /**
     * 打开抽奖任务
     */
    async openLotteryTask(data?: { lotteryId: string; lotteryDetail?: WelfareLotteryDetail }) {
      const watchCore = getWatchCore();

      let lotteryId = data?.lotteryId;
      if (!lotteryId) {
        lotteryId = watchCore.welfareLottery.currentLotteryDetail?.lotteryId;
      }

      if (!lotteryId) {
        console.error('缺少 lotteryId');
        return;
      }

      let lotteryDetail = data?.lotteryDetail;
      if (!lotteryDetail) {
        lotteryDetail = await watchCore.welfareLottery.getLotteryDetail(lotteryId);
      }

      const finishData = await watchCore.welfareLottery.getLotteryFinishData(lotteryId);

      this.setData({
        lotteryDetail,
        finishData,
        taskVisible: true,
      });
    },

    /**
     * 关闭抽奖任务
     */
    closeLotteryTask() {
      this.setData({
        taskVisible: false,
      });
    },
  },
});
