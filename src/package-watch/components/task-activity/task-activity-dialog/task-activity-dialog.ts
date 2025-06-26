import { appEvents, eventBus } from '@/app-events/use-app-events';
import { DATE_FORMAT_COMPLETE } from '@/assets/constants/date-format';
import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { getWatchCore } from '@/core/watch-sdk';
import { useInteractReceiveStore } from '@/store/interact-receive-store';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import {
  TaskActivityData,
  TaskActivityItem,
  TaskActivityStatus,
  TaskActivityType,
  TaskRewardStatus,
} from '@polyv/live-watch-miniprogram-sdk';
import { formatDate } from '@polyv/utils/es/date';
import { useTaskActivityEvent } from '../hooks/use-task-activity-event';
import { getTaskReachText, getTaskRewardText } from '../hooks/utils';

let unlisten: () => unknown | undefined;

interface TaskActivityRenderItem extends TaskActivityItem {
  renderTitle: string;
  renderEndTime: string;
  renderProgressSign: string;
  renderShowBtn: boolean;
  renderButtonText: string;
  renderCountdown: number;
}

SuperComponent({
  globalOptions: {
    useLang: true,
  },

  options: {
    styleIsolation: 'shared',
  },

  data: {
    TaskActivityType,
    TaskActivityStatus,

    visible: false,
    /** 当前任务活动数据 */
    currentActivityData: defType<TaskActivityData>(),
    /** 渲染列表 */
    renderList: defType<TaskActivityRenderItem[]>([]),
  },

  lifetimes: {
    attached() {
      unlisten = useTaskActivityEvent(() => {
        const watchCore = getWatchCore();

        const activityData = watchCore.taskActivity.getActivityData();
        this.setData({
          currentActivityData: activityData,
        });
        if (!activityData) {
          this.close();
        }
      });

      eventBus.on(appEvents.taskActivity.OpenTaskActivityDialog, this.open, this);
      eventBus.on(appEvents.interaction.CheckInSuccess, this.refreshActivityData, this);

      // const watchCore = getWatchCore();
      // watchCore.taskActivity.eventEmitter.on(TaskActivityEvents.StartTask, () => {
      //   this.open();
      // });
    },

    detached() {
      unlisten && unlisten();

      eventBus.off(appEvents.taskActivity.OpenTaskActivityDialog, this.open);
      eventBus.off(appEvents.interaction.CheckInSuccess, this.refreshActivityData);
    },
  },

  methods: {
    async open() {
      await this.refreshActivityData();
      this.setData({
        visible: true,
      });
    },

    close() {
      this.setData({
        visible: false,
      });
    },

    /**
     * 刷新任务奖励数据
     */
    async refreshActivityData() {
      const watchCore = getWatchCore();

      await watchCore.taskActivity.refreshActivityData();
      const activityData = watchCore.taskActivity.getActivityData();

      const renderList: TaskActivityRenderItem[] = [];
      if (activityData?.tasks) {
        activityData.tasks.forEach(data => {
          const renderItem = this.getRenderItem(data);
          renderList.push(renderItem);
        });
      }

      this.setData({
        currentActivityData: activityData,
        renderList,
      });
    },

    getRenderItem(data: TaskActivityItem) {
      const renderItem: TaskActivityRenderItem = {
        ...data,
        renderTitle: this.getTaskTitle(data),
        renderEndTime: translate('taskActivity.end', {
          endTime: formatDate(data.endTime, DATE_FORMAT_COMPLETE),
        }),
        renderProgressSign: translate('taskActivity.signProgress', {
          amount: data.reachCondition.amount,
          schedule: data.reachCondition.currentSchedule || 0,
        }),
        renderShowBtn: this.showBtn(data),
        renderButtonText: this.getButtonText(data),
        renderCountdown: this.getSurplusTime(data),
      };

      return renderItem;
    },

    /**
     * 获取任务标题
     * @param taskItem 任务节点
     */
    getTaskTitle(taskItem: TaskActivityItem): string {
      let title = '';

      // 达成条件
      title += getTaskReachText(taskItem.reachCondition);

      // 奖励
      const rewardContent = getTaskRewardText(taskItem.rewardSetting);
      if (rewardContent) {
        title += translate('taskActivity.reward1', { content: rewardContent });
      }

      return title;
    },

    /**
     * 获取按钮文案
     * @param item 任务节点
     */
    getButtonText(item: TaskActivityItem): string {
      let btnText = '';

      if (item.status === TaskActivityStatus.NotStart) {
        btnText = translate('taskActivity.lockedBtn');
      }

      if (item.status === TaskActivityStatus.InProgress) {
        switch (item.reachCondition.type) {
          case TaskActivityType.Sign:
            btnText = translate('taskActivity.signBtn');
            break;
          case TaskActivityType.Online:
            btnText = translate('taskActivity.onlineBtn');
            break;
        }
      }

      if (item.status === TaskActivityStatus.Finish) {
        btnText = translate('taskActivity.viewReward');
      }

      return btnText;
    },

    /** 是否显示按钮 */
    showBtn(item: TaskActivityItem): boolean {
      // 已完成的任务但没有奖励时不显示按钮
      if (item.status === TaskActivityStatus.Finish) {
        if (item.rewardStatus === TaskRewardStatus.IssuedLimit) {
          return false;
        }

        const rewardContent = getTaskRewardText(item.rewardSetting);
        return !!rewardContent;
      }

      return true;
    },

    getSurplusTime(item: TaskActivityItem): number {
      return item.reachCondition.amount * 60 - (item.reachCondition.currentSchedule || 0) / 1000;
    },

    onCountDownFinish() {
      setTimeout(() => {
        this.refreshActivityData();
      }, 1000);
    },

    onClickBtn(event: WechatMiniprogram.CustomEvent<{}, {}, { item: TaskActivityItem }>) {
      const item = event.currentTarget.dataset.item;
      const interactReceiveStore = useInteractReceiveStore();

      // 未解锁
      if (item.status === TaskActivityStatus.NotStart) {
        toast.error(translate('taskActivity.notStartToast'));
      }
      // 进行中
      if (item.status === TaskActivityStatus.InProgress) {
        // 签到任务
        if (item.reachCondition.type === TaskActivityType.Sign) {
          if (interactReceiveStore.$state.hasCheckIn) {
            eventBus.emit(appEvents.interaction.OpenCheckIn);
          } else {
            toast.error(translate('taskActivity.signError'));
          }
        }
        this.setData({
          visible: false,
        });
      }
      // 已完成
      if (item.status === TaskActivityStatus.Finish) {
        this.openReward();
      }
    },

    openReward() {
      eventBus.emit(appEvents.taskActivity.OpenTaskRewardDialog);
    },
  },
});
