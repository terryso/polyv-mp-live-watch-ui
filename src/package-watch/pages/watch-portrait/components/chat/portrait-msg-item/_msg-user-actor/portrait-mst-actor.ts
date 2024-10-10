import {
  getChatMsgActor,
  getChatMsgActorColor,
} from '@/package-watch/components/chat/hooks/msg-item-hook/msg-user-hook';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { ChatMsgType } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  properties: {
    chatMsg: Prop.object<ChatMsgType>(),
  },

  data: {
    actor: defType<string>(),
    actorColor: defType<string>(),
  },

  lifetimes: {
    attached() {
      this.init();
    },
  },

  methods: {
    init() {
      const chatMsg = this.data.chatMsg;
      const actor = getChatMsgActor(chatMsg);
      const actorColor = getChatMsgActorColor(chatMsg);
      this.setData({
        actor,
        actorColor,
      });
    },
  },
});
