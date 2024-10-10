import { SuperInstance } from '../exports';
import { DefineSuperComponentOptions } from '../super/super-component';
import { DefineSuperPageOptions } from '../super/super-page';

export interface ModelValueEventData<T = unknown> {
  value: T;
  field?: string;
}

/**
 * 触发 model-value 事件
 * @param this 上下文
 * @param field 字段名
 * @param value 绑定值
 */
export function triggerModelValueEvent<T = unknown>(
  this: SuperInstance,
  field: string,
  value: T,
): void {
  if (field) {
    this.triggerEvent<ModelValueEventData<T>>('model-value', {
      field: field,
      value,
    });
  }
}

/**
 * 根据 change 事件设置 formData
 */
export function setModelValue(
  this: SuperInstance,
  event: WechatMiniprogram.CustomEvent<ModelValueEventData>,
) {
  const formField = event.detail.field;
  if (formField) {
    const fields = formField.split(',');
    const newData: Record<string, any> = {};
    fields.forEach(field => {
      newData[field] = event.detail.value;
    });
    this.setData(newData);
  }
}

/** 设置组件的全局方法 */
export function useSetupComponentGlobalMethod(options: DefineSuperComponentOptions) {
  const originMethods = options.methods || {};
  options.methods = {
    ...originMethods,
    setModelValue,
    triggerModelValueEvent,
  };
}

/** 设置页面的全局方法 */
export function useSetupPageGlobalMethod(options: DefineSuperPageOptions) {
  options.setModelValue = setModelValue;
  options.triggerModelValueEvent = triggerModelValueEvent;
}
