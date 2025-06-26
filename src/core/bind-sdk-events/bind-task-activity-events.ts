import { useTaskActivityStore } from '@/store/task-activity-store';
import { TaskActivityEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';

export function bindTaskActivityEvents() {
  const watchCore = getWatchCore();
  const taskActivityStore = useTaskActivityStore();

  watchCore.taskActivity.eventEmitter.on(TaskActivityEvents.StartTask, () => {
    taskActivityStore.$actions.syncTaskActivityStore();
  });
  watchCore.taskActivity.eventEmitter.on(TaskActivityEvents.EndTask, () => {
    taskActivityStore.$actions.syncTaskActivityStore();
  });
  watchCore.taskActivity.eventEmitter.on(TaskActivityEvents.TaskActivityDataUpdate, () => {
    taskActivityStore.$actions.syncTaskActivityStore();
  });
}
