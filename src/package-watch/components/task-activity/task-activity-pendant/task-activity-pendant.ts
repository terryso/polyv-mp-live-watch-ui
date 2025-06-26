import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { TaskActivityData } from '@polyv/live-watch-miniprogram-sdk';
import { useTaskActivityEvent } from '../hooks/use-task-activity-event';

let unlisten: () => unknown | undefined;

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    /** 当前任务活动数据 */
    currentActivityData: defType<TaskActivityData>(),
  },

  lifetimes: {
    attached() {
      unlisten = useTaskActivityEvent(() => {
        const watchCore = getWatchCore();

        const activityData = watchCore.taskActivity.getActivityData();
        this.setData({
          currentActivityData: activityData || null,
        });
      });
    },

    detached() {
      unlisten && unlisten();
    },
  },

  methods: {
    onClickPendant() {
      eventBus.emit(appEvents.taskActivity.OpenTaskActivityDialog);
    },
  },
});
