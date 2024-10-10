import { PageErrorType } from '@/pages-other/pages/error-page/error-page-types';
import { relaunchToError } from '@/pages-other/pages/error-page/error-page-utils';
import { useChatStore } from '@/store/chat-store';
import { ChatEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';

export function bindChatModuleEvent() {
  const watchCore = getWatchCore();
  const chatStore = useChatStore();

  // 聊天室连接失败
  watchCore.chat.eventEmitter.on(ChatEvents.ChatConnectFail, () => {
    chatStore.$patch({
      connectError: true,
    });
  });

  // 聊天室信息更新
  watchCore.chat.eventEmitter.on(ChatEvents.ChatInfoChange, () => {
    chatStore.$actions.syncChatStore();
  });

  // 重复登录，页面跳走
  watchCore.chat.eventEmitter.on(ChatEvents.CurrentUserRelogin, () => {
    relaunchToError({
      type: PageErrorType.ViewerRelogin,
    });
  });

  // 点赞数修改
  watchCore.chat.eventEmitter.on(ChatEvents.ChatLikeCountChange, () => {
    const realtimeLikes = watchCore.chat.getRealtimeLikes();
    chatStore.$patch({
      realtimeLikes,
    });
  });

  // 在线人数修改
  watchCore.chat.eventEmitter.on(ChatEvents.OnlineUserCountChange, () => {
    const onlineUserCount = watchCore.chat.getOnlineUserCount();
    chatStore.$patch({
      onlineUserCount,
    });
  });
}
