import { Prop, SuperComponent } from '@/super-mini/exports';
import { FormItemEventRelation, FormItemEvents } from '../../structure/form-item/form-item-event';
import { BasicInputChangeEventDetail, FormItemInstance } from '../../types/form-types';
import { NumberInputValueType } from '../../types/value-type';
import { formRelationBehavior } from '../../utils/form-behavior';
import { focusToRemoveError, blurToValidateItem } from '../../utils/form-utils';

SuperComponent({
  behaviors: [formRelationBehavior],

  relations: {
    '../../structure/form-item/form-item': {
      type: 'ancestor',
      linked(target) {
        const formItem = target as unknown as FormItemInstance;
        const eventEmitter = formItem.getEventEmitter();
        eventEmitter.on(FormItemEvents.ErrorStatusChange, this.onFormItemErrorStatus, this);
      },
      unlinked(target) {
        const formItem = target as unknown as FormItemInstance;
        const eventEmitter = formItem.getEventEmitter();
        eventEmitter.off(FormItemEvents.ErrorStatusChange, this.onFormItemErrorStatus);
      },
    },
  },

  options: {
    // 取消样式隔离，否则全局样式无法在自定义组件中使用
    styleIsolation: 'shared',
  },

  properties: {
    /** 表单字段 */
    formField: Prop.string,
    /** 输入框绑定值 */
    value: Prop.customType<NumberInputValueType>([String, Number]).def(''),
    /** 输入框占位符 */
    placeholder: Prop.string,
    /** 是否显示清空 */
    clearabled: Prop.bool.def(true),
    /** 最大值 */
    max: Prop.number.def(Infinity),
    /** 最小值 */
    min: Prop.number.def(-Infinity),
    /** 主题 */
    theme: Prop.string,
    /** 尺寸 */
    size: Prop.string,
  },

  data: {
    /** 表单节点是否异常 */
    isError: false,
  },

  methods: {
    /**
     * 格式化值
     */
    formatValue(val: string | number): NumberInputValueType {
      if (val === '') {
        return val;
      }
      return Number(val);
    },

    /**
     * 检查最大值和最小值
     */
    checkMaxMin(val: NumberInputValueType): NumberInputValueType {
      if (val === '') {
        return val;
      }

      const _val = Number(val);
      if (_val > this.data.max) {
        return this.data.max;
      }
      if (_val < this.data.min) {
        return this.data.min;
      }
      return val;
    },

    setInputValue(value: NumberInputValueType) {
      value = this.formatValue(value);
      value = this.checkMaxMin(value);
      this.setData({
        value,
      });
      this.triggerModelValueEvent(this.data.formField, value);
    },

    onFormItemErrorStatus(status: FormItemEventRelation[FormItemEvents.ErrorStatusChange]) {
      this.setData({
        isError: status,
      });
    },

    /** 处理输入事件 */
    onInputChange(
      event: WechatMiniprogram.CustomEvent<BasicInputChangeEventDetail<NumberInputValueType>>,
    ) {
      const value = event.detail.value;
      this.setInputValue(value);
    },

    /** 处理聚焦事件 */
    onFocusInput() {
      const formItems = this.getRelationNodes('../../structure/form-item/form-item');
      focusToRemoveError(formItems);
    },

    /** 处理失焦事件 */
    onBlurInput() {
      const formItems = this.getRelationNodes('../../structure/form-item/form-item');
      blurToValidateItem(formItems);
    },
  },
});
