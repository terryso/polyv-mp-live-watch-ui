import { ConfirmCompInstance, ConfirmOptions, ConfirmResult } from './types';

let confirmInstance: ConfirmCompInstance | undefined;

/** 保存组件实例 */
export function saveConfirmInstance(instance: ConfirmCompInstance) {
  confirmInstance = instance;
}

/** 移除组件实例 */
export function removeConfirmInstance(instance: ConfirmCompInstance) {
  if (confirmInstance === instance) {
    confirmInstance = undefined;
  }
}

/** 获取组件实例 */
export function getConfirmInstance() {
  return confirmInstance;
}

export function showConfirm(options: ConfirmOptions): Promise<ConfirmResult> {
  return new Promise<ConfirmResult>(resolve => {
    if (!confirmInstance) {
      resolve({
        confirm: false,
        cancel: true,
      });
      return;
    }

    confirmInstance.showConfirm({
      ...options,
      onConfirm() {
        resolve({
          confirm: true,
          cancel: false,
        });
      },
      onCancel() {
        resolve({
          confirm: false,
          cancel: true,
        });
      },
    });
  });
}
