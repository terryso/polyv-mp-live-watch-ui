import { getChatMsgAvatar } from '@/package-watch/components/chat/hooks/msg-item-hook/msg-user-hook';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { ChatMsgType } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  properties: {
    chatMsg: Prop.object<ChatMsgType>(),
  },

  data: {
    avatarUrl: '',
  },

  lifetimes: {
    attached() {
      this.init();
    },
  },

  methods: {
    init() {
      this.setData({
        avatarUrl: getChatMsgAvatar(this.data.chatMsg),
      });
    },
  },
});
