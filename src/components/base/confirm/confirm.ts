import { translate } from '@/assets/lang/enter';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { removeConfirmInstance, saveConfirmInstance } from './script';
import { ConfirmCallOptions } from './types';
import { ButtonType } from '../normal-button/types';

SuperComponent({
  data: {
    content: '',
    confirmText: '',
    confirmType: defType<ButtonType>('aggravate'),
    cancelText: '',
    cancelType: defType<ButtonType>('cancel'),
    _options: defType<ConfirmCallOptions>(),

    confirmVisible: false,
  },

  lifetimes: {
    attached() {
      saveConfirmInstance(this);
    },
    detached() {
      this.closeConfirm();
      removeConfirmInstance(this);
    },
  },

  options: {
    styleIsolation: 'shared',
  },

  pageLifetimes: {
    show() {
      saveConfirmInstance(this);
    },
    hide() {
      this.closeConfirm();
    },
  },

  methods: {
    openConfirm() {
      this.setData({
        confirmVisible: true,
      });
    },
    closeConfirm() {
      this.setData({
        confirmVisible: false,
      });
    },

    showConfirm(options: ConfirmCallOptions) {
      const { confirmText = translate('base.confirm'), cancelText = translate('base.cancel') } =
        options;
      this.setData({
        content: options.content,
        confirmText,
        cancelText,
        _options: options,
      });
      this.openConfirm();
    },

    onClickConfirm() {
      if (this.data._options?.onConfirm) {
        this.data._options.onConfirm();
      }
      this.closeConfirm();
    },

    onClickCancel() {
      if (this.data._options?.onCancel) {
        this.data._options.onCancel();
      }
      this.closeConfirm();
    },
  },
});
