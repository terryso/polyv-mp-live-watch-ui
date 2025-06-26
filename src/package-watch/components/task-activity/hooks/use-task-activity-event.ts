import { getWatchCore } from '@/core/watch-sdk';
import { TaskActivityEvents } from '@polyv/live-watch-miniprogram-sdk';

/**
 * 监听任务奖励事件
 * @param eventCallback 回调方法
 */
export const useTaskActivityEvent = (eventCallback: () => unknown) => {
  const watchCore = getWatchCore();

  watchCore.taskActivity.eventEmitter.on(TaskActivityEvents.StartTask, eventCallback);
  watchCore.taskActivity.eventEmitter.on(TaskActivityEvents.EndTask, eventCallback);
  watchCore.taskActivity.eventEmitter.on(TaskActivityEvents.TaskActivityDataUpdate, eventCallback);

  return () => {
    watchCore.taskActivity.eventEmitter.off(TaskActivityEvents.StartTask, eventCallback);
    watchCore.taskActivity.eventEmitter.off(TaskActivityEvents.EndTask, eventCallback);
    watchCore.taskActivity.eventEmitter.off(
      TaskActivityEvents.TaskActivityDataUpdate,
      eventCallback,
    );
  };
};
