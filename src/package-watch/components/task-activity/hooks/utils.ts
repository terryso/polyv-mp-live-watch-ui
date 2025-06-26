import { translate } from '@/assets/lang/enter';
import {
  TaskActivityReachCondition,
  TaskActivityRewardSetting,
  TaskActivityRewardType,
  TaskActivityType,
} from '@polyv/live-watch-miniprogram-sdk';

/**
 * 获取任务达成条件文案
 * @param reachCondition 达到条件
 */
export function getTaskReachText(reachCondition: TaskActivityReachCondition): string {
  let txt = '';

  // 达成条件
  switch (reachCondition.type) {
    case TaskActivityType.Sign:
      txt = translate('taskActivity.signCondition', {
        amount: `${reachCondition.amount}`,
      });
      break;
    case TaskActivityType.Online:
      txt = translate('taskActivity.onlineCondition', {
        amount: `${reachCondition.amount}`,
      });
      break;
  }

  return txt;
}

/**
 * 获取任务奖励文案
 * @param rewardSetting 任务奖励设置
 */
export function getTaskRewardText(rewardSetting: TaskActivityRewardSetting): string {
  let txt = '';

  switch (rewardSetting.type) {
    case TaskActivityRewardType.Cash:
      txt = translate('taskActivity.redpackReward', {
        amount: rewardSetting.amount,
      });
      break;
    case TaskActivityRewardType.Point:
      txt = translate('taskActivity.pointReward', {
        amount: Math.trunc(rewardSetting.amount),
      });
      break;
    case TaskActivityRewardType.Custom:
      txt = rewardSetting.customReward;
      break;
  }

  return txt;
}
