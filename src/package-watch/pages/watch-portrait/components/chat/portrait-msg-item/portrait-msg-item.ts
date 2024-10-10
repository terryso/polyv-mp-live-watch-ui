import { ChatMsgType, ChatMsgSource } from '@polyv/live-watch-miniprogram-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { useChatMsgStore } from '@/store/chat-msg-store';

SuperComponent({
  properties: {
    chatMsg: Prop.object<ChatMsgType>(),
  },
  data: {
    msgVisible: true,
    ChatMsgSource,
  },
  lifetimes: {
    attached() {
      const chatMsgStore = useChatMsgStore();
      const chatMsg = this.data.chatMsg;
      if (chatMsgStore.$state.hideChatMsgSources.includes(chatMsg.msgSource)) {
        this.setData({
          msgVisible: false,
        });
      }
    },
  },
});
