import { EventEmitter } from '@polyv/utils/es/event';
import Schema from '@/plugins/async-validator/async-validator';
import { FormValidateOptions, FormValidateResult, FormWrapInstance } from '../../types/form-types';
import { FormItemEventRelation, FormItemEvents } from './form-item-event';
import { randomStr } from '@/utils/util';
import { SuperComponent, Prop } from '@/super-mini/exports';
import { formRelationBehavior } from '../../utils/form-behavior';

const eventEmitterRecord: Record<string, EventEmitter<FormItemEventRelation, FormItemEvents>> = {};

SuperComponent({
  relations: {
    '../form-wrap/form-wrap': {
      type: 'parent',
    },
    formRelationBehavior: {
      type: 'descendant',
      target: formRelationBehavior,
    },
  },

  options: {
    // 取消样式隔离，否则全局样式无法在自定义组件中使用
    styleIsolation: 'apply-shared',
  },

  properties: {
    /** 该节点属于表单数据中的哪个字段 */
    formField: Prop.looseString,
    /** 节点标签 */
    label: Prop.looseString,
    /** 是否显示异常信息 */
    showErrorMessage: Prop.bool.def(true),
    /** 是否显示必填星号 */
    required: Prop.bool.def(false),
  },

  data: {
    formItemId: '',
    /** 节点异常信息 */
    itemErrorMessage: '',
  },

  lifetimes: {
    attached() {
      this.setData({
        formItemId: randomStr(),
      });
      this.createEventEmitter();
    },
    detached() {
      this.destroyEventEmitter();
    },
  },

  methods: {
    isFormItemInstance() {
      return true;
    },

    createEventEmitter() {
      this.destroyEventEmitter();
      eventEmitterRecord[this.data.formItemId] = new EventEmitter();
    },

    destroyEventEmitter() {
      const eventEmitter = this.getEventEmitter();
      if (eventEmitter) {
        eventEmitter.destroy();
        delete eventEmitterRecord[this.data.formItemId];
      }
    },

    /** 获取事件触发器 */
    getEventEmitter() {
      return eventEmitterRecord[this.data.formItemId];
    },

    /** 广播异常状态 */
    emitErrorStatus() {
      const eventEmitter = this.getEventEmitter();
      eventEmitter.emit(FormItemEvents.ErrorStatusChange, !!this.data.itemErrorMessage);
    },

    /** 设置异常信息 */
    setErrorMessage(message: string) {
      if (message === this.data.itemErrorMessage) {
        return;
      }
      this.setData({
        itemErrorMessage: message || '',
      });
      this.emitErrorStatus();
    },

    /** 移除异常信息 */
    removeErrorMessage() {
      this.setErrorMessage('');
    },

    /** 验证当前表单节点 */
    validateFormItem(validateOptions: FormValidateOptions = {}): Promise<FormValidateResult> {
      const showErrorMessage = validateOptions.showErrorMessage ?? true;

      // 获取 form-wrap
      const formWrapNodes = this.getRelationNodes('../form-wrap/form-wrap');
      if (!formWrapNodes || formWrapNodes.length === 0) {
        return Promise.resolve({ success: true });
      }
      const formWrapInstance = formWrapNodes[0] as unknown as FormWrapInstance;

      // 当前节点验证的字段名
      const validateField = this.data.formField;
      const formDataVal = formWrapInstance.getFormData();
      const formRulesVal = formWrapInstance.getFormRules();

      /**
       * 没有传验证字段
       * <form-wrap> 中没有 formData
       * 以上条件满足其一则不进行验证，默认通过验证
       */
      if (!validateField || !formDataVal || !formRulesVal || !formRulesVal[validateField]) {
        return Promise.resolve({ success: true });
      }

      // 创建验证对象
      const descriptor = {
        [validateField]: formRulesVal[validateField],
      };
      const validateVal = {
        [validateField]: formDataVal[validateField],
      };
      const validator = new Schema(descriptor);

      // 执行验证
      let message = '';
      validator.validate(validateVal, errors => {
        if (errors && errors.length) {
          message = errors[0].message || '';
        }
      });

      // 验证失败则提示
      if (showErrorMessage && this.data.showErrorMessage) {
        this.setErrorMessage(message);
      }

      return new Promise(resolve => {
        if (!message) {
          resolve({ success: true });
        } else {
          resolve({
            success: false,
            message,
          });
        }
      });
    },
  },
});
