import { getWatchCore } from '@/core/watch-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { BasicInputChangeEventDetail } from '../../types/form-types';
import { ImageVerifyInputValueType } from '../../types/value-type';
import { uuidV4 } from '@polyv/utils/es/string';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  properties: {
    /** 输入框绑定值 */
    value: Prop.customType<ImageVerifyInputValueType>([String]).def(''),
    /** 图片 id */
    imageId: Prop.string,
    /** 输入框占位符 */
    placeholder: Prop.string,
    /** 是否完成输入 */
    isFinish: Prop.bool.def(false),
    /** 主题 */
    theme: Prop.string,
    /** 尺寸 */
    size: Prop.string,
  },

  data: {
    /** 图片地址 */
    imageUrl: '',
    strLength: 0,
  },

  lifetimes: {
    attached() {
      if (!this.data.imageId) {
        this.refreshImageId();
      }
    },
  },

  observers: {
    imageId() {
      this.initVerifyImage();
    },
  },

  methods: {
    setInputValue(value: ImageVerifyInputValueType) {
      this.setData({
        value,
      });
      this.checkFinish();
    },

    /** 处理输入事件 */
    onInputChange(
      event: WechatMiniprogram.CustomEvent<BasicInputChangeEventDetail<ImageVerifyInputValueType>>,
    ) {
      const value = event.detail.value;
      this.setInputValue(value);
    },

    refreshImageId() {
      this.setData({
        imageId: uuidV4(),
      });
    },

    async initVerifyImage() {
      const watchCore = getWatchCore();
      const data = await watchCore.sms.generateImageVerifyCode(this.data.imageId);
      this.setData({
        imageUrl: data.url,
        strLength: data.length,
      });
      this.checkFinish();
    },

    checkFinish() {
      const { value, strLength, imageId } = this.data;
      const isFinish = value.length >= strLength && imageId.length > 0;
      this.setData({
        isFinish,
      });
    },
  },
});
