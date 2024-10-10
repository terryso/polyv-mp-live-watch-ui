import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { randomStr } from '@/utils/util';
import { getZIndex } from '@/utils/z-index';
import { removeToastInstance, saveToastInstance } from './script';
import { ToastOptins, ToastTarget } from './toast-types';

SuperComponent({
  data: {
    toastTargets: defType<ToastTarget[]>([]),
    showMask: false,
  },

  lifetimes: {
    attached() {
      saveToastInstance(this);
    },
    detached() {
      this.clearToast();
      removeToastInstance(this);
    },
  },

  options: {
    styleIsolation: 'shared',
  },

  pageLifetimes: {
    show() {
      saveToastInstance(this);
    },
    hide() {
      this.clearToast();
    },
  },

  methods: {
    checkMask() {
      const index = this.data.toastTargets.findIndex(
        target => target.mask || target.type === 'loading',
      );
      this.setData({
        showMask: index !== -1,
      });
    },

    /**
     * 清空所有的 toast
     */
    clearToast() {
      const toastIds = this.data.toastTargets.map(target => target.id);
      toastIds.forEach(toastId => {
        this.closeToast(toastId);
      });
    },

    /**
     * 关闭某个 toast
     */
    closeToast(toastId: string) {
      const newTargets = this.data.toastTargets.filter(target => {
        if (target.id === toastId) {
          target.closeTimer && clearTimeout(target.closeTimer);
          return false;
        }

        return true;
      });
      this.setData({
        toastTargets: newTargets,
      });
      this.checkMask();
    },

    /**
     * 显示一个提示
     * @param options
     */
    showToast(options: ToastOptins) {
      const toastId = randomStr();

      let duration = 1500;
      const defMask = options.type === 'loading' ? true : false;
      options.mask = options.mask ?? defMask;
      options.zIndex = getZIndex();

      if (options.type === 'loading') {
        duration = 0;
      }

      const toastTarget: ToastTarget = {
        ...options,
        id: toastId,
        changeMsg: (msg: string) => {
          this.changeMsg(toastId, msg);
        },
      };

      if (duration !== 0) {
        toastTarget.closeTimer = setTimeout(() => {
          this.closeToast(toastId);
        }, duration);
      }

      const newTargets = [...this.data.toastTargets, toastTarget];
      this.setData({
        toastTargets: newTargets,
      });
      this.checkMask();

      return toastTarget;
    },

    changeMsg(toastId: string, newMsg: string) {
      const newTargets = this.data.toastTargets.map(target => {
        let msg = target.msg;
        if (target.id === toastId) {
          msg = newMsg;
        }
        return {
          ...target,
          msg,
        };
      });
      this.setData({
        toastTargets: newTargets,
      });
    },

    closeLoading() {
      const targets = this.data.toastTargets.filter(target => target.type === 'loading');
      targets.forEach(target => {
        this.closeToast(target.id);
      });
    },
  },
});
