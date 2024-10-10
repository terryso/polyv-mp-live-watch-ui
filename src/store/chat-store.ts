import { ChatSetting } from '@polyv/live-watch-miniprogram-sdk';
import { defineStore } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { getWatchCore } from '@/core/watch-sdk';

export const useChatStore = defineStore('chat', {
  state: () => ({
    /** 聊天室设置信息 */
    chatSetting: defType<ChatSetting>({
      watchChatEnabled: true,
      showCustomMessageEnabled: false,
      quoteReplyEnabled: false,
      chatTranslateEnabled: false,
      chatRobotEnabled: false,
      restrictChatEnabled: false,
      maxViewers: Infinity,
      likeEnabled: false,
      filterManagerMsgEnabled: false,
      viewerSendImgEnabled: false,
      welcomeEnabled: false,
      emotionalFeedbackEnabled: false,
      chatOnlineNumberEnable: false,
    }),
    /** 实时的在线人数 */
    onlineUserCount: 0,
    /** 实时的点赞数 */
    realtimeLikes: 0,
    /** 聊天室是否连接失败 */
    connectError: false,
    /** 只看特殊角色的消息（包括我本地发的） */
    onlySpecialMsg: false,
  }),

  actions: {
    syncChatStore() {
      const watchCore = getWatchCore();
      const chatSetting = watchCore.chat.getChatSetting();
      this.$patch({
        chatSetting,
      });
    },
  },
});
