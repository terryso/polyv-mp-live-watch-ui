import { EventEmitter } from '@polyv/utils/es/event';
import { ValidatorRules } from '@/plugins/async-validator/async-validator';
import { FormItemEventRelation, FormItemEvents } from '../structure/form-item/form-item-event';

export interface FormChangeDetail<T = unknown> {
  value: T;
  formField?: string;
}

export interface BasicInputChangeEventDetail<T = unknown> {
  value: T;
}

/**
 * 表单验证选项
 */
export interface FormValidateOptions {
  /** 是否显示异常消息，默认：true */
  showErrorMessage?: boolean;
}

export interface FormWrapInstance {
  /** 获取表单数据 */
  getFormData(): Record<string, any>;
  /** 获取验证规则 */
  getFormRules(): ValidatorRules;
}

export interface FormItemInstance {
  /** 是否 <form-item> */
  isFormItemInstance?: () => boolean;
  /** 获取事件触发器 */
  getEventEmitter(): EventEmitter<FormItemEventRelation, FormItemEvents>;
  /** 设置异常信息 */
  setErrorMessage(message: string | undefined): void;
  /** 移除异常信息 */
  removeErrorMessage(): void;
  /** 验证当前表单节点 */
  validateFormItem(options?: FormValidateOptions): Promise<FormValidateResult>;
}

export interface FormValidateResult {
  success: boolean;
  message?: string;
}

export interface FormSubmitData<D = object> {
  formData: D;
  /**
   * 开始提交，将表单设为提交中
   * @param loading 是否显示 loading，传入字符串则为 loading 标题，默认：true
   */
  startSubmit: (loading?: boolean | string) => void;
  /** 提交完成，将表单取消提交中状态 */
  finishSubmit: () => void;
}
