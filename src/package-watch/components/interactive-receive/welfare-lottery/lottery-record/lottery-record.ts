import { eventBus, appEvents } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { LotteryRecordItem } from '@polyv/live-watch-miniprogram-sdk';
import { lotteryBack, LotteryDialogType } from '../hooks/use-lottery-back';

SuperComponent({
  data: {
    recordVisible: false,
    pageNumber: 1,
    isLoading: false,
    isNoMore: false,
    // 纪录列表
    recordList: defType<LotteryRecordItem[]>([]),

    backType: defType<LotteryDialogType>(),
    backLotteryId: '',
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenWelfareLotteryRecordDialog, this.openRecord, this);
      eventBus.on(appEvents.interaction.CloseWelfareLotteryRecordDialog, this.closeRecord, this);
      eventBus.on(appEvents.interaction.CloseWelfareAllDialog, this.closeRecord, this);
    },
    detached() {
      eventBus.off(appEvents.interaction.OpenWelfareLotteryRecordDialog, this.openRecord);
      eventBus.off(appEvents.interaction.CloseWelfareLotteryRecordDialog, this.closeRecord);
      eventBus.off(appEvents.interaction.CloseWelfareAllDialog, this.closeRecord);
    },
  },

  methods: {
    onAfterLeave() {
      this.setData({
        recordVisible: false,
      });
    },

    async openRecord(data?: { backType: LotteryDialogType; backLotteryId: string }) {
      this.setData({
        pageNumber: 1,
        isLoading: false,
        isNoMore: false,
        recordList: [],
      });

      if (data) {
        this.setData({
          backType: data.backType,
          backLotteryId: data.backLotteryId,
        });
      }

      await this.getLotteryRecord();

      this.setData({
        recordVisible: true,
      });
    },

    closeRecord() {
      this.setData({
        recordVisible: false,
      });
    },

    onClickBack() {
      this.closeRecord();
      lotteryBack(this.data.backType, this.data.backLotteryId);
    },

    async getLotteryRecord() {
      if (this.data.isLoading) {
        return;
      }
      const watchCore = getWatchCore();

      this.setData({
        isLoading: true,
      });
      try {
        const data = await watchCore.welfareLottery.getLotteryRecord({
          pageNumber: this.data.pageNumber,
        });

        const recordList = [...this.data.recordList].concat(data.contents);
        this.setData({
          isLoading: false,
          recordList,
          isNoMore: data.pageNumber >= data.totalPages,
          pageNumber: data.pageNumber,
        });
      } catch (e) {
        this.setData({
          isLoading: false,
        });
      }
    },

    onScrolltolower() {
      if (this.data.isLoading || this.data.isNoMore) {
        return;
      }
      this.setData({
        pageNumber: this.data.pageNumber + 1,
      });
      this.getLotteryRecord();
    },

    onClickButton(event: WechatMiniprogram.BaseEvent<{}, { item: LotteryRecordItem }>) {
      this.closeRecord();
      const recordItem = event.currentTarget.dataset.item;
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryReceiveDialog, {
        lotteryId: recordItem.lotteryId,
        backType: 'record',
      });
    },
  },
});
