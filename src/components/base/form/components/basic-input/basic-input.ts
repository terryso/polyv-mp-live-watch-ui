import { Prop, SuperComponent } from '@/super-mini/exports';
import { BasicInputChangeEventDetail } from '../../types/form-types';
import { InputValueType } from '../../types/value-type';
import { inputNativeTypes } from '../form-input/form-input-types';

SuperComponent({
  properties: {
    /** 输入框绑定值 */
    value: Prop.customType<InputValueType>([String, Number]).def(''),
    /** 输入框占位符 */
    placeholder: Prop.string,
    /** 是否禁用 */
    disabled: Prop.bool.def(false),
    /** 是否显示清空 */
    clearabled: Prop.bool.def(true),
    /** 原生类型 */
    nativeType: Prop.oneOf(inputNativeTypes).def('text'),
    /** 表单节点是否异常 */
    isError: Prop.bool.def(false),
    /** 显示右侧箭头 */
    rightArrow: Prop.bool.def(false),
    /** 输入框 class */
    inputClass: Prop.string,
    /** 主题 */
    theme: Prop.string,
    /** 大小 */
    size: Prop.string,
    /** 左侧图标 */
    prefixIcon: Prop.string,
  },

  options: {
    styleIsolation: 'shared',
    multipleSlots: true,
  },

  data: {
    /** 输入框是否聚焦中 */
    isFocus: false,
  },

  computed: {
    inputWrapClass() {
      const { theme, size } = this.data;
      const cls: string[] = [];

      if (theme) {
        cls.push(`c-basic-input--theme-${theme}`);
      }

      if (size) {
        cls.push(`c-basic-input--size-${size}`);
      }

      return cls.join(' ');
    }
  },

  methods: {
    setInputValue(value: InputValueType) {
      this.setData({
        value,
      });
      this.triggerEvent<BasicInputChangeEventDetail>('change', {
        value,
      });
    },

    /** 处理点击 */
    onClickEvent() {
      this.triggerEvent('click-input');
    },

    /** 处理输入事件 */
    onInputEvent(event: WechatMiniprogram.Input) {
      const value = event.detail.value;
      this.setInputValue(value);
    },

    /** 处理聚焦事件 */
    onFocusEvent() {
      this.setData({
        isFocus: true,
      });

      this.triggerEvent('focus-input');
    },

    /** 处理失焦事件 */
    onBlurEvent() {
      this.setData({
        isFocus: false,
      });

      this.triggerEvent('blur-input');
    },

    /** 处理点击清空 */
    onClickClear() {
      this.setInputValue('');
    },
  },
});
