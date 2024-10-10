import { Prop, SuperComponent } from '@/super-mini/exports';
import { DEFAULT_PHONE_NUMBER_AREA_CODE } from '../../../../../assets/constants/defaults';
import { FormItemEventRelation, FormItemEvents } from '../../structure/form-item/form-item-event';
import { BasicInputChangeEventDetail, FormItemInstance } from '../../types/form-types';
import { PhoneInputValueType } from '../../types/value-type';
import { formRelationBehavior } from '../../utils/form-behavior';
import { blurToValidateItem, focusToRemoveError } from '../../utils/form-utils';
import { PhoneCodeInstance, SelectCodeEventData } from './phone-code/phone-code-types';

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
    formField: Prop.looseString,
    /** 输入框绑定值 */
    value: Prop.customType<PhoneInputValueType>([String]).def(''),
    /** 输入框占位符 */
    placeholder: Prop.string,
    /** 是否显示清空 */
    clearabled: Prop.bool.def(true),
    /** 是否禁用 */
    disabled: Prop.bool.def(false),
    /** 区号 */
    areaCode: Prop.string.def(DEFAULT_PHONE_NUMBER_AREA_CODE),
    /** 区号表单字段 */
    areaCodeFormField: Prop.looseString,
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
    setValue(value: PhoneInputValueType) {
      this.setData({
        value,
      });
      this.triggerEvent<BasicInputChangeEventDetail<PhoneInputValueType>>('change', {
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
      event: WechatMiniprogram.CustomEvent<BasicInputChangeEventDetail<PhoneInputValueType>>,
    ) {
      const value = event.detail.value;
      this.setValue(value);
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

    onClickAreaCode() {
      const phoneCodeInstance = this.selectComponent(
        '.c-form-phone-input__code',
      ) as unknown as PhoneCodeInstance;
      if (phoneCodeInstance) {
        phoneCodeInstance.openPopup();
      }
    },

    onSelectCode(event: WechatMiniprogram.CustomEvent<SelectCodeEventData>) {
      const code = event.detail.code;
      this.triggerModelValueEvent(this.data.areaCodeFormField, code);
    },
  },
});
