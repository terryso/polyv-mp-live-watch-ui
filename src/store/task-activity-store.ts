import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { TaskActivityData, TaskActivityItem } from '@polyv/live-watch-miniprogram-sdk';

export const useTaskActivityStore = defineStore('taskActivity', {
  state: () => {
    return {
      /** 当前任务活动数据 */
      currentActivityData: defType<TaskActivityData>(),
      /** 当前任务列表 */
      taskList: defType<TaskActivityItem[]>([]),
    };
  },
  actions: {
    syncTaskActivityStore() {
      const watchCore = getWatchCore();

      const activityData = watchCore.taskActivity.getActivityData();
      this.$patch({
        currentActivityData: activityData || null,
        taskList: activityData?.tasks || [],
      });
    },
  },
});
