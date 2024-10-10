import {
  ChatMsgType,
  ChatMsgSpeakType,
  ChatMsgQuoteType,
  TextSplitResultItem,
} from '@polyv/live-watch-miniprogram-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { defType } from '@/utils/types';
// import { useChatMsgUserBasic } from "../../_hooks/chat-msg-user-hook";
import { useSystemStore } from '@/store/system-store';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    speakHtmlContentArr: defType<TextSplitResultItem[]>([]),
    msgQuote: defType<ChatMsgQuoteType>(),
    isIOS: false,
  },

  properties: {
    chatMsg: Prop.object<ChatMsgType>(),
  },

  lifetimes: {
    attached() {
      const systemStore = useSystemStore();
      this.setData({
        isIOS: systemStore.$state.platform === 'ios',
      });
      this.useSpeakMsgContent();
    },
  },

  methods: {
    useSpeakMsgContent() {
      const chatMsg = this.data.chatMsg as ChatMsgSpeakType;
      const watchCore = getWatchCore();

      /** 原始的发言内容 */
      let speakContent = chatMsg.content;
      if (chatMsg.isOverLength && this.data.isIOS) {
        speakContent = speakContent.slice(0, 197).concat('...');
      }
      const speakHtmlContentArr = watchCore.chat.splitTextAndEmotion(speakContent);

      this.setData({
        speakHtmlContentArr,
        msgQuote: chatMsg.quote || null,
      });
    },
  },
});
