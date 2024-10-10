import { useSystemStore } from '@/store/system-store';
import { LikeAnimationInstance } from '../like-animation/like-animation-types';

/**
 * 点赞动画 hook
 */
export const useLikeAnimationAction = () => {
  const systemStore = useSystemStore();

  let animationInstance: LikeAnimationInstance | undefined;

  /** 点赞动画队列 */
  let likeAnimationQueue: {}[] = [];

  /**
   * 插入点赞动画
   * @param count 数量
   */
  function joinLikeAnimationCount(count = 1) {
    for (let i = 0; i < count; i++) {
      if (likeAnimationQueue.length <= 500) {
        likeAnimationQueue.push({});
        checkLikeAnimationTimer();
      } else {
        break;
      }
    }
  }

  /** 点赞动画定时器 */
  let likeAnimationTimer: number | undefined;

  /** 设置点赞气泡动画 */
  function setLikeAnimationTimer() {
    likeAnimationTimer = setInterval(() => {
      // 页面正在显示、没进行红包雨
      if (systemStore.$state.miniprogramVisible) {
        const popedLike = likeAnimationQueue.pop();
        if (popedLike && animationInstance) {
          animationInstance.pushAnimation();
        }
        checkLikeAnimationTimer();
      }
    }, 200);
  }

  /**
   * 清楚动画定时器
   */
  function clearLikeAnimationTimer() {
    if (likeAnimationTimer) {
      clearInterval(likeAnimationTimer);
      likeAnimationTimer = undefined;
    }
  }

  /** 检查点赞动画 */
  function checkLikeAnimationTimer() {
    // 动画队列为空，清空定时器
    if (likeAnimationQueue.length === 0) {
      clearLikeAnimationTimer();
      return;
    }

    // 动画队列不为空且没有定时器，则设置点赞气泡动画
    if (!likeAnimationTimer) {
      setLikeAnimationTimer();
    }
  }

  function initLikeAnimation(_instance: LikeAnimationInstance) {
    animationInstance = _instance;
  }

  function destroyLikeAnimation() {
    animationInstance = undefined;
    likeAnimationQueue = [];
    clearLikeAnimationTimer();
  }

  return {
    joinLikeAnimationCount,
    initLikeAnimation,
    destroyLikeAnimation,
  };
};
