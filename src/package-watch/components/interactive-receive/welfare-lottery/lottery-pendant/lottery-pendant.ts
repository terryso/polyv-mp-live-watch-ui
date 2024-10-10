import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getAssetsUrl } from '@/config/mini-config';
import { getWatchCore } from '@/core/watch-sdk';
import { PendantCountdownChangeData } from '@/package-watch/components/basic-pendant/types';
import { SuperComponent } from '@/super-mini/exports';
import { getCountdown } from '@/utils/number';
import { defType } from '@/utils/types';
import {
  InteractPendantType,
  WelfareLotteryDetail,
  WelfareLotteryEvents,
  WelfareLotteryEventsRelation,
  WelfareLotteryStatus,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    lotteryDetail: defType<WelfareLotteryDetail>(),
    // 挂架是否显示
    pendantVisible: false,
    // 挂件图标
    iconUrl: getAssetsUrl('/interactive-receive/welfare-lottery/pendant.png'),
    // 挂件 tips
    pendantTips: '',
    pendantContent: '已开奖',
    // 当前倒计时
    countdownTime: 0,
    countdownSegments: 3,
  },

  lifetimes: {
    attached() {
      this.getPendantData();
      this.bindEvents();
    },
    detached() {
      this.unbindEvent();
    },
  },

  methods: {
    bindEvents() {
      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.on(
        WelfareLotteryEvents.StartLottery,
        this.onStartLottery,
        this,
      );
      watchCore.welfareLottery.eventEmitter.on(
        WelfareLotteryEvents.EndLottery,
        this.onEndLottery,
        this,
      );
    },

    unbindEvent() {
      const watchCore = getWatchCore();
      watchCore.welfareLottery.eventEmitter.off(
        WelfareLotteryEvents.StartLottery,
        this.onStartLottery,
      );
      watchCore.welfareLottery.eventEmitter.off(WelfareLotteryEvents.EndLottery, this.onEndLottery);
    },

    async getPendantData() {
      const watchCore = getWatchCore();
      const pendantList = await watchCore.interactReceive.getPendantList();
      const pendant = pendantList.find(item => item.type === InteractPendantType.WelfareLottery);
      if (pendant) {
        // await this.initLottery(pendant.pandantId);
      }
    },

    async initLottery(lotteryId: string) {
      const watchCore = getWatchCore();
      const lotteryDetail = await watchCore.welfareLottery.initLottery(lotteryId);
      this.setLotteryDetail(lotteryDetail);
    },

    /**
     * 设置抽奖详情
     * @param lotteryDetail 抽奖详情
     */
    setLotteryDetail(lotteryDetail: WelfareLotteryDetail) {
      const watchCore = getWatchCore();

      let countdownTime = getCountdown(lotteryDetail.endTime);
      if (lotteryDetail.status === WelfareLotteryStatus.End) {
        countdownTime = 0;
      }

      if (!watchCore.welfareLottery.supportCondition.includes(lotteryDetail.lotteryCondition)) {
        this.setData({
          lotteryDetail: null,
          pendantVisible: false,
        });
        return;
      }

      this.setData({
        lotteryDetail,
        pendantVisible: true,
        countdownTime,
        countdownSegments: countdownTime > 3600 ? 3 : 2,
      });
    },

    onStartLottery(data: WelfareLotteryEventsRelation[WelfareLotteryEvents.StartLottery]) {
      this.setLotteryDetail(data.lotteryDetail);
    },

    onEndLottery(data: WelfareLotteryEventsRelation[WelfareLotteryEvents.EndLottery]) {
      this.setLotteryDetail(data.lotteryDetail);
      this.setData({
        countdownTime: 0,
        pendantTips: '',
      });
    },

    onCountdownChange(event: WechatMiniprogram.CustomEvent<PendantCountdownChangeData>) {
      const time = event.detail.time;
      // 倒计时小于 3 秒时显示提示
      this.setData({
        pendantTips: time > 0 && time <= 3 ? '福利抽奖即将开始' : '',
      });
    },

    onClickPendant() {
      const lotteryDetail = this.data.lotteryDetail;
      if (!lotteryDetail) {
        return;
      }
      if (lotteryDetail.status === WelfareLotteryStatus.End) {
        // 已结束
        eventBus.emit(appEvents.interaction.OpenWelfareLotteryResultDialog, {
          lotteryId: lotteryDetail.lotteryId,
        });
      } else {
        eventBus.emit(appEvents.interaction.OpenWelfareLotteryTaskDialog, {
          lotteryId: lotteryDetail.lotteryId,
        });
      }
    },
  },
});
