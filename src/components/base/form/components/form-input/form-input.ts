import { Prop, SuperComponent } from '@/super-mini/exports';
import { FormItemEventRelation, FormItemEvents } from '../../structure/form-item/form-item-event';
import { BasicInputChangeEventDetail, FormItemInstance } from '../../types/form-types';
import { InputValueType } from '../../types/value-type';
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
    value: Prop.customType<InputValueType>([String, Number]).def(''),
    /** 输入框占位符 */
    placeholder: Prop.string,
    /** 是否显示清空 */
    clearabled: Prop.bool.def(true),
    /** 是否禁用 */
    disababled: Prop.bool.def(false),
    /** 主题 */
    theme: Prop.string,
    /** 尺寸 */
    size: Prop.string,
    /** 左侧图标 */
    prefixIcon: Prop.string,
  },

  data: {
    /** 表单节点是否异常 */
    isError: false,
  },

  methods: {
    setInputValue(value: InputValueType) {
      this.setData({
        value,
      });
      this.triggerEvent<BasicInputChangeEventDetail<InputValueType>>('change', {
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
      event: WechatMiniprogram.CustomEvent<BasicInputChangeEventDetail<InputValueType>>,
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
