import {
  getChatMsgNick,
  getChatMsgNickColor,
} from '@/package-watch/components/chat/hooks/msg-item-hook/msg-user-hook';
import { useChatMsgStore } from '@/store/chat-msg-store';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { ChatMsgType } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  properties: {
    chatMsg: Prop.object<ChatMsgType>(),
  },

  data: {
    nickname: defType<string>(),
    textBgColor: defType<string>(),
    isSpecial: false,
  },

  lifetimes: {
    attached() {
      this.init();
    },
  },

  methods: {
    init() {
      const chatMsgStore = useChatMsgStore();
      const chatMsg = this.data.chatMsg;
      this.setData({
        nickname: getChatMsgNick(chatMsg),
        textBgColor: getChatMsgNickColor(chatMsg),
        isSpecial: chatMsgStore.$actions.isSpecialUserMsg(chatMsg),
      });
    },
  },
});
