import { ChatMsgQuoteType, ChatMsgSource, TextSplitResultItem } from '@polyv/live-watch-miniprogram-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { defType } from '@/utils/types';

SuperComponent({
  properties: {
    quote: Prop.object<ChatMsgQuoteType>(),
  },

  data: {
    quoteHtmlContentArr: defType<TextSplitResultItem[]>([]),
  },

  lifetimes: {
    attached() {
      const quote = this.data.quote;
      let quoteHtmlContentArr: TextSplitResultItem[] = [];
      if (quote) {
        const watchCore = getWatchCore();
        if (quote.msgSource === ChatMsgSource.Image) {
          quoteHtmlContentArr = [
            {
              isImage: true,
              content: quote.imageUrl,
            },
          ];
        } else {
          quoteHtmlContentArr = watchCore.chat.splitTextAndEmotion(quote.content);
        }
      }
      this.setData({
        quoteHtmlContentArr,
      });
    },
  },
});
