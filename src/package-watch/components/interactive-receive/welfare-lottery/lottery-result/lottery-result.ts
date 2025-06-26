import { eventBus, appEvents } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { WelfareLotteryDetail, WelfareLotteryPrize, YN } from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';

SuperComponent({
  data: {
    resultVisible: false,
    lotteryDetail: defType<WelfareLotteryDetail>(),
    lotteryPrize: defType<WelfareLotteryPrize>(),
    // 参与人数
    viewerSize: 0,
    // 是否显示参数人数
    showViewerSize: false,
    // 是否获奖
    isWinner: false,
    // 中奖人数
    winnerCount: 0,
  },

  lifetimes: {
    attached() {
      eventBus.on(
        appEvents.interaction.OpenWelfareLotteryResultDialog,
        this.openLotteryResult,
        this,
      );
      eventBus.on(
        appEvents.interaction.CloseWelfareLotteryResultDialog,
        this.closeLotteryResult,
        this,
      );
      eventBus.on(appEvents.interaction.CloseWelfareAllDialog, this.closeLotteryResult, this);
    },

    detached() {
      eventBus.off(appEvents.interaction.OpenWelfareLotteryResultDialog, this.openLotteryResult);
      eventBus.off(appEvents.interaction.CloseWelfareLotteryResultDialog, this.closeLotteryResult);
      eventBus.off(appEvents.interaction.CloseWelfareAllDialog, this.closeLotteryResult);
    },
  },

  methods: {
    onAfterLeave() {
      this.setData({
        resultVisible: false,
      });
    },
    async openLotteryResult(data: { lotteryId: string }) {
      await this.getLotteryResult(data.lotteryId);
      await this.getLotteryPrize(data.lotteryId);
      this.setData({
        resultVisible: true,
      });
    },

    closeLotteryResult() {
      this.setData({
        resultVisible: false,
      });
    },

    async getLotteryResult(lotteryId: string) {
      const watchCore = getWatchCore();
      const lotteryDetail = await watchCore.welfareLottery.getLotteryDetail(lotteryId);
      const userId = watchCore.user.requiredUserId();
      const isWinner = this.binarySearch(lotteryDetail.winnerIds, userId) !== -1;

      this.setData({
        lotteryDetail,
        viewerSize: lotteryDetail.viewerSize ?? 0,
        showViewerSize: !ynToBool(lotteryDetail.hiddenAttendeeNumber, YN.N),
        isWinner,
        winnerCount: lotteryDetail.winnerIds.length,
      });
    },

    async getLotteryPrize(lotteryId: string) {
      if (!this.data.isWinner) {
        return;
      }
      const watchCore = getWatchCore();
      const lotteryPrize = await watchCore.welfareLottery.getLotteryPrize(lotteryId);
      this.setData({
        lotteryPrize,
      });
    },

    binarySearch(arr: string[] = [], target: string) {
      let left = 0;
      let right = arr.length - 1;
      while (left <= right) {
        const mid = Math.floor((right + left) / 2);
        if (arr[mid] === target) {
          return mid;
        } else if (arr[mid] < target) {
          left = mid + 1;
        } else {
          right = mid - 1;
        }
      }
      return -1;
    },

    openWinners() {
      this.closeLotteryResult();
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryWinnersDialog, {
        lotteryId: this.data.lotteryDetail?.lotteryId,
        lotteryDetail: this.data.lotteryDetail,
      });
    },

    openRecord() {
      this.closeLotteryResult();
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryRecordDialog, {
        backType: 'result',
        backLotteryId: this.data.lotteryDetail?.lotteryId,
      });
    },

    openReceive() {
      this.closeLotteryResult();
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryReceiveDialog, {
        backType: 'result',
        lotteryId: this.data.lotteryDetail?.lotteryId,
      });
    },
  },
});
