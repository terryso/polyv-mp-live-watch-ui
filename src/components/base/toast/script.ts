import { translate } from '@/assets/lang/enter';
import { ToastBaseOptions, ToastCompInstance } from './toast-types';

let toastInstance: ToastCompInstance | undefined;

/** 保存提示组件实例 */
export function saveToastInstance(instance: ToastCompInstance) {
  toastInstance = instance;
}

/** 移除提示组件实例 */
export function removeToastInstance(instance: ToastCompInstance) {
  if (toastInstance === instance) {
    toastInstance = undefined;
  }
}

/** 强制获取提示组件实例 */
export function getToastInstance() {
  return toastInstance;
}

function formatOptions(options: string | ToastBaseOptions): ToastBaseOptions {
  if (typeof options === 'string') {
    return {
      msg: options,
    };
  }

  return options;
}

export const toast = {
  info: (options: string | ToastBaseOptions) => {
    const newOpt = formatOptions(options);
    return getToastInstance()?.showToast({ ...newOpt, type: 'info' });
  },

  success: (options: string | ToastBaseOptions) => {
    const newOpt = formatOptions(options);
    return getToastInstance()?.showToast({ ...newOpt, type: 'success' });
  },

  warning: (options: string | ToastBaseOptions) => {
    const newOpt = formatOptions(options);
    return getToastInstance()?.showToast({ ...newOpt, type: 'warning' });
  },

  error: (options: string | ToastBaseOptions) => {
    const newOpt = formatOptions(options);
    return getToastInstance()?.showToast({ ...newOpt, type: 'error' });
  },

  loading: (msg = translate('base.loading')) => {
    return getToastInstance()?.showToast({ msg, type: 'loading' });
  },

  closeLoading: () => {
    return getToastInstance()?.closeLoading();
  },
};
