import { FormItemInstance } from '../types/form-types';

/** 在失焦时进行表单节点验证 */
export function blurToValidateItem(instances: WechatMiniprogram.Component.TrivialInstance[]) {
  const formItems = instances as unknown as FormItemInstance[];
  const formItem = formItems[0];
  if (!formItem) {
    return;
  }

  return formItem.validateFormItem();
}

/** 在聚焦时移除表单节点异常提示 */
export function focusToRemoveError(instances: WechatMiniprogram.Component.TrivialInstance[]) {
  const formItems = instances as unknown as FormItemInstance[];
  const formItem = formItems[0];
  if (!formItem) {
    return;
  }

  return formItem.removeErrorMessage();
}
