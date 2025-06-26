import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import {
  LotteryWinnerGroupItem,
  LotteryWinnerItem,
  WelfareLotteryCustomGroupType,
  WelfareLotteryDetail,
  WelfareLotteryRange,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  data: {
    winnersVisible: false,
    pageNumber: 1,
    isLoading: false,
    isNoMore: false,
    lotteryId: '',
    // 是否为分组
    isGroup: false,
    // 分组抽奖下的分组列表
    groupList: defType<LotteryWinnerGroupItem[]>([]),
    currentGroupId: defType<number>(),

    // 显示的获奖列表
    winnerGroups: defType<LotteryWinnerItem[][]>([]),
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenWelfareLotteryWinnersDialog, this.openWinners, this);
      eventBus.on(appEvents.interaction.CloseWelfareLotteryWinnersDialog, this.closeWinners, this);
      eventBus.on(appEvents.interaction.CloseWelfareAllDialog, this.closeWinners, this);
    },
    detached() {
      eventBus.off(appEvents.interaction.OpenWelfareLotteryWinnersDialog, this.openWinners);
      eventBus.off(appEvents.interaction.CloseWelfareLotteryWinnersDialog, this.closeWinners);
      eventBus.off(appEvents.interaction.CloseWelfareAllDialog, this.closeWinners);
    },
  },

  methods: {
    onAfterLeave() {
      this.setData({
        winnersVisible: false,
      });
    },
    async openWinners(data: { lotteryId: string; lotteryDetail: WelfareLotteryDetail }) {
      const { lotteryDetail } = data;

      this.setData({
        pageNumber: 1,
        lotteryId: data.lotteryId,
        isLoading: false,
        winnerGroups: [],
        groupList: [],
        currentGroupId: null,
        isGroup:
          lotteryDetail.lotteryRange === WelfareLotteryRange.CustomGroup &&
          lotteryDetail.customGroupLotteryType === WelfareLotteryCustomGroupType.Average,
        isNoMore: false,
      });

      if (this.data.isGroup) {
        await this.getWinnersGroup();
        await this.getWinnersByGroup();
      } else {
        await this.getWinners();
      }

      this.setData({
        winnersVisible: true,
      });
    },

    closeWinners() {
      this.setData({
        winnersVisible: false,
      });
    },

    onClickGroup(event: WechatMiniprogram.TouchEvent<{ groupId: number }>) {
      const groupId = event.currentTarget.dataset.groupId;
      this.setData({
        currentGroupId: groupId,
        pageNumber: 1,
        isLoading: false,
        isNoMore: false,
        winnerGroups: [],
      });
      this.getWinnersByGroup();
    },

    async getWinnersGroup() {
      const watchCore = getWatchCore();
      const data = await watchCore.welfareLottery.getLotteryWinnersGroup({
        lotteryId: this.data.lotteryId,
      });
      this.setData({
        groupList: data,
        currentGroupId: data[0].id,
      });
    },

    async getWinnersByGroup() {
      if (this.data.isLoading || !this.data.currentGroupId) {
        return;
      }
      const watchCore = getWatchCore();

      this.setData({
        isLoading: true,
      });
      try {
        const data = await watchCore.welfareLottery.getLotteryWinnersByGroup({
          pageNumber: this.data.pageNumber,
          lotteryId: this.data.lotteryId,
          groupId: this.data.currentGroupId,
        });

        const winnerGroups = [...this.data.winnerGroups].concat(this.setArrGroup(data.contents));
        this.setData({
          isLoading: false,
          winnerGroups,
          isNoMore: data.pageNumber >= data.totalPages,
          pageNumber: data.pageNumber,
        });
      } catch (e) {
        this.setData({
          isLoading: false,
        });
      }
    },

    async getWinners() {
      if (this.data.isLoading) {
        return;
      }
      const watchCore = getWatchCore();

      this.setData({
        isLoading: true,
      });
      try {
        const data = await watchCore.welfareLottery.getLotteryWinners({
          pageNumber: this.data.pageNumber,
          lotteryId: this.data.lotteryId,
        });

        const winnerGroups = [...this.data.winnerGroups].concat(this.setArrGroup(data.contents));
        this.setData({
          isLoading: false,
          winnerGroups,
          isNoMore: data.pageNumber >= data.totalPages,
          pageNumber: data.pageNumber,
        });
      } catch (e) {
        this.setData({
          isLoading: false,
        });
      }
    },

    // 将数组进一步整理成n个一组
    setArrGroup(arr: LotteryWinnerItem[] = [], groupLen = 3) {
      const groups: LotteryWinnerItem[][] = [];
      arr.forEach((item, index) => {
        let group;
        if (groups.length > 0) {
          group = groups[groups.length - 1];
        } else {
          groups.push([]);
          group = groups[0];
        }
        if ((index + 1) % groupLen === 0) {
          group.push(item);
          if (index + 1 < arr.length) {
            groups.push([]);
          }
        } else {
          group.push(item);
        }
      });
      return groups;
    },

    backToResult() {
      this.closeWinners();
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryResultDialog, {
        lotteryId: this.data.lotteryId,
      });
    },

    onScrolltolower() {
      if (this.data.isLoading || this.data.isNoMore) {
        return;
      }
      this.setData({
        pageNumber: this.data.pageNumber + 1,
      });
      if (this.data.isGroup) {
        this.getWinnersByGroup();
      } else {
        this.getWinners();
      }
    },
  },
});
