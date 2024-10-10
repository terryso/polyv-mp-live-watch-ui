import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { CheckPrivacyContractOptions } from './types';
import { removePrivacyContractInstance, savePrivacyContractInstance } from './script';

SuperComponent({
  globalOptions: {
    useLang: true,
  },

  options: {
    styleIsolation: 'shared',
  },

  data: {
    popupVisible: false,
    currentOptions: defType<CheckPrivacyContractOptions>(),
  },

  lifetimes: {
    attached() {
      savePrivacyContractInstance(this);
    },
    detached() {
      removePrivacyContractInstance(this);
    },
  },

  pageLifetimes: {
    show() {
      savePrivacyContractInstance(this);
    },
  },

  methods: {
    showPopup() {
      this.setData({
        popupVisible: true,
      });
    },

    closePopup() {
      this.setData({
        popupVisible: false,
      });
    },

    checkPrivacyContract(options?: CheckPrivacyContractOptions): void {
      this.setData({
        currentOptions: options || null,
      });

      this.showPopup();
    },

    triggerCallback() {
      if (this.data.currentOptions && this.data.currentOptions.success) {
        this.data.currentOptions.success();
      }
    },

    openPrivacyContract() {
      wx.openPrivacyContract({});
    },

    onClickAgree() {
      this.triggerCallback();
      this.closePopup();
    },
  },
});
