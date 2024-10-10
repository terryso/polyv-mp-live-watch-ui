import { Prop, SuperComponent } from '@/super-mini/exports';

SuperComponent({
  properties: {
    /** 表单字段 */
    formField: Prop.looseString,
    /** 绑定值 */
    value: Prop.bool.def(false),
    /** 隐私协议内容 */
    content: Prop.string,
  },

  data: {
    checkValue: false,
  },

  observers: {
    checkValue() {
      if (this.data.value !== this.data.checkValue) {
        this.setData({
          value: this.data.checkValue,
        });
        this.triggerModelValueEvent(this.data.formField, this.data.checkValue);
      }
    },
    value() {
      if (this.data.value !== this.data.checkValue) {
        this.setData({
          checkValue: this.data.value,
        });
      }
    },
  },
});
