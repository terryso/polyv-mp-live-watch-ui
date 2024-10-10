import { Prop, SuperComponent } from '@/super-mini/exports';
import { resetImageProtocol } from '@/utils/image';
import { ChatMsgImageType } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  data: {
    isLoaded: false,
    imageUrl: '',
  },

  properties: {
    chatMsg: Prop.object<ChatMsgImageType>(),
  },

  lifetimes: {
    attached() {
      const chatMsg = this.data.chatMsg;
      this.setData({
        imageUrl: resetImageProtocol(chatMsg.imageUrl),
      });
    },
  },

  methods: {
    // preview image
    onClickImage() {
      const url = this.data.imageUrl;
      wx.previewImage({
        current: url,
        urls: [url],
      });
    },

    onImageLoad() {
      this.setData({
        isLoaded: true,
      });
    },
  },
});
