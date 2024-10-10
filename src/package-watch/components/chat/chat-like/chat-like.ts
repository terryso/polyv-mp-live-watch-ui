import { ChatEvents, ChatEventsRelations } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { useChatStore } from '@/store/chat-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { useLikeAnimationAction } from './hooks/use-like-animation-action';
import { LikeAnimationInstance } from './like-animation/like-animation-types';
import { getAssetsUrl } from '@/config/mini-config';
import { useInteractReceiveStore } from '@/store/interact-receive-store';

/** 发送点赞数计时器 */
let sendLikeTimer: number | undefined;

const likeIcons = [
  getAssetsUrl('/like/icon-like-crown.png'),
  getAssetsUrl('/like/icon-like-diamond.png'),
  getAssetsUrl('/like/icon-like-donuts.png'),
  getAssetsUrl('/like/icon-like-gift.png'),
  getAssetsUrl('/like/icon-like-heart.png'),
  getAssetsUrl('/like/icon-like-rocket.png'),
  getAssetsUrl('/like/icon-like-star.png'),
  getAssetsUrl('/like/icon-like-thumb.png'),
  getAssetsUrl('/like/icon-like-trophy.png'),
  getAssetsUrl('/like/icon-like-watermelon.png'),
];

const { initLikeAnimation, destroyLikeAnimation, joinLikeAnimationCount } =
  useLikeAnimationAction();

SuperComponent({
  mapStores: tupleDefinition(useChatStore, useInteractReceiveStore),

  data: {
    /** 上一刻的点击时间 */
    _lastClickTime: Date.now(),
    /** 待发送的点赞数 */
    _waitSendLikes: 0,
    likeIcons,
  },

  lifetimes: {
    attached() {
      this.startSendLikeTimer();
      const animationInstance = this.selectComponent(
        '.c-chat-like__animation__comp',
      ) as unknown as LikeAnimationInstance;
      initLikeAnimation(animationInstance);

      const watchCore = getWatchCore();
      watchCore.chat.eventEmitter.on(ChatEvents.ChatLike, this.onChatLikeEvent, this);
    },
    detached() {
      this.closeSendLikeTimer();
      destroyLikeAnimation();

      const watchCore = getWatchCore(false);
      watchCore?.chat.eventEmitter.off(ChatEvents.ChatLike, this.onChatLikeEvent);
    },
  },

  computed: {
    appearMode() {
      const hasOtherPendant = this.data.interactReceiveState.pushCardPendantVisible;
      return hasOtherPendant ? 'bottom-right' : 'bottom-center';
    },
  },

  methods: {
    /** 处理点击事件 */
    onClickLike() {
      const chatStore = useChatStore();
      const now = Date.now();
      const { _lastClickTime, _waitSendLikes } = this.data;

      if (now - _lastClickTime > 200) {
        this.setData({
          _waitSendLikes: _waitSendLikes + 1,
          _lastClickTime: now,
        });
        chatStore.$patch({
          realtimeLikes: chatStore.$state.realtimeLikes + 1,
        });
      }

      joinLikeAnimationCount(1);
    },

    /** 将待发送的点赞数发送到服务端 */
    async sendLikes() {
      const { _waitSendLikes } = this.data;
      if (!_waitSendLikes) {
        return;
      }

      const watchCore = getWatchCore();
      try {
        watchCore.chat.sendLike(_waitSendLikes);
      } finally {
        this.setData({
          _waitSendLikes: 0,
        });
      }
    },

    /** 开启发送点赞数定时器 */
    startSendLikeTimer() {
      sendLikeTimer = setInterval(() => {
        this.sendLikes();
      }, 5000);
    },

    /** 关闭发送点赞数定时器 */
    closeSendLikeTimer() {
      if (sendLikeTimer) {
        clearInterval(sendLikeTimer);
        sendLikeTimer = undefined;
      }
    },

    /** 处理点赞事件 */
    onChatLikeEvent(evt: ChatEventsRelations[ChatEvents.ChatLike]) {
      if (evt.isSelf) {
        return;
      }
      const count = evt.count;
      joinLikeAnimationCount(count);
    },
  },
});
