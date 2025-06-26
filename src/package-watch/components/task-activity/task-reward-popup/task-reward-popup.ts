import { appEvents, eventBus } from '@/app-events/use-app-events';
import { translate } from '@/assets/lang/enter';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import {
  OutTradeErrorCode,
  RewardAcceptType,
  TaskActivityRewardType,
  TaskRewardItem,
  TaskRewardStatus,
} from '@polyv/live-watch-miniprogram-sdk';
import { getTaskReachText, getTaskRewardText } from '../hooks/utils';
import { formatDate } from '@polyv/utils/es/date';
import { DATE_FORMAT_COMPLETE } from '@/assets/constants/date-format';
import { toast } from '@/components/base/toast/script';

interface TaskRewardRendenItem extends TaskRewardItem {
  rendenTitle: string;
  rendenCondition: string;
  rendenGetTime: string;
  rendenStatusText: string;
  rendenShowButton: boolean;
  rendenButtonText: string;
}

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    TaskActivityRewardType,
    TaskRewardStatus,

    visible: false,
    pageNumber: 1,
    isNoMore: false,
    loading: false,
    rewardRendenList: defType<TaskRewardRendenItem[]>([]),
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.taskActivity.OpenTaskRewardDialog, this.open, this);
      eventBus.on(appEvents.taskActivity.RefreshTaskRewardList, this.refresh, this);
    },
    detached() {
      eventBus.off(appEvents.taskActivity.OpenTaskRewardDialog, this.open);
      eventBus.off(appEvents.taskActivity.RefreshTaskRewardList, this.refresh);
    },
  },

  methods: {
    open() {
      this.setData({
        visible: true,
      });
      this.refresh();
    },

    close() {
      this.setData({
        visible: false,
      });
    },

    refresh() {
      this.setData({
        pageNumber: 1,
        isNoMore: false,
        loading: false,
      });
      this.getRewardList();
    },

    async getRewardList() {
      if (this.data.loading || this.data.isNoMore) {
        return;
      }
      const watchCore = getWatchCore();
      try {
        this.setData({
          loading: true,
        });
        const data = await watchCore.taskActivity.getTaskRewardList({
          pageNumber: this.data.pageNumber,
        });
        const contents = data.contents.map(item => {
          return this.getRendenItem(item);
        });
        let rewardRendenList = this.data.rewardRendenList;
        if (data.pageNumber === 1) {
          rewardRendenList = contents;
        } else {
          rewardRendenList = [...rewardRendenList, ...contents];
        }
        this.setData({
          rewardRendenList,
          loading: false,
          isNoMore: data.pageNumber >= data.totalPages,
        });
      } catch (e) {
        this.setData({
          loading: false,
        });
      }
    },

    scrollNearBottom() {
      if (this.data.loading || this.data.isNoMore) {
        return;
      }

      this.setData({
        pageNumber: this.data.pageNumber + 1,
      });
      this.getRewardList();
    },

    getRendenItem(data: TaskRewardItem): TaskRewardRendenItem {
      return {
        ...data,
        rendenTitle: translate('taskActivity.rewardGeted', {
          content: getTaskRewardText(data.taskReward),
        }),
        rendenCondition: translate('taskActivity.rewardGetCondition', {
          content: getTaskReachText(data.taskReach),
        }),
        rendenGetTime: translate('taskActivity.rewardGetTime', {
          content: formatDate(data.finishTime, DATE_FORMAT_COMPLETE),
        }),
        rendenStatusText: this.getRewardStatusText(data.rewardStatus),
        rendenShowButton: data.acceptInfo?.activeAcceptEnabled === 'Y',
        rendenButtonText:
          data.acceptInfo?.received === 'N'
            ? translate('taskActivity.rewardReceive.receive')
            : translate('taskActivity.rewardReceive.look'),
      };
    },

    /**
     * 获取奖励状态文本
     * @param status 状态
     */
    getRewardStatusText(status: TaskRewardStatus): string {
      let txt = translate('taskActivity.rewardStatus.notIssued');
      switch (status) {
        case TaskRewardStatus.Issued:
          txt = translate('taskActivity.rewardStatus.issued');
          break;
        case TaskRewardStatus.IssuedFail:
          txt = translate('taskActivity.rewardStatus.issuedFail');
          break;
      }
      return txt;
    },

    openErrorTips(event: WechatMiniprogram.CustomEvent<{}, {}, { item: TaskRewardItem }>) {
      const item = event.currentTarget.dataset.item;

      if (!item.outTradeErrCode) {
        return;
      }
      let text = translate('taskActivity.rewardError.msg');

      switch (item.outTradeErrCode) {
        case OutTradeErrorCode.NotWechatUser:
          text = translate('taskActivity.rewardError.msg1');
          break;
        case OutTradeErrorCode.WxPayAccountError:
          text = translate('taskActivity.rewardError.msg2');
          break;
        case OutTradeErrorCode.SystemError:
          text = translate('taskActivity.rewardError.msg3');
          break;
      }

      wx.showModal({
        content: text,
        confirmText: translate('base.popup.understood'),
        showCancel: false,
      });
    },

    openReceive(event: WechatMiniprogram.CustomEvent<{}, {}, { item: TaskRewardItem }>) {
      const item = event.currentTarget.dataset.item;

      switch (item.acceptInfo?.acceptType) {
        case RewardAcceptType.Form:
        case RewardAcceptType.QrCode:
          eventBus.emit(appEvents.taskActivity.OpenTaskRewardReceiveDialog, item);
          break;
        case RewardAcceptType.Link:
          if (item.acceptInfo.prizeUrl) {
            wx.setClipboardData({
              data: item.acceptInfo.prizeUrl,
              success: () => {
                /**
                 * setClipboardData 复制成功后会自动提示“内容已复制”
                 * 这里调用 hideToast 强制隐藏自带的提示
                 */
                wx.hideToast();

                toast.info({
                  msg: translate('base.copy.linkSuccess'),
                  desc: translate('base.copy.linkDesc'),
                });
              },
            });
          }
          break;
      }
    },
  },
});
