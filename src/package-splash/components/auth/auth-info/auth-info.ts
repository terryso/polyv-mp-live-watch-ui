import { AuthSettingItemInfo } from '@polyv/live-watch-miniprogram-sdk';
import { translate } from '@/assets/lang/enter';
import { SuperComponent, Prop } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { AuthInfoActionInstance } from './types';

type AuthInfoDialogModel = 'form' | 'login';

SuperComponent({
  properties: {
    authItem: Prop.object<AuthSettingItemInfo>(),
  },

  options: {
    styleIsolation: 'shared',
  },

  data: {
    popupVisible: false,
    /** 弹层模式 */
    popupModel: defType<AuthInfoDialogModel>('form'),
    /** 弹层标题 */
    popupTitle: '',
  },

  methods: {
    closePopup() {
      this.setData({
        popupVisible: false,
      });
    },

    initAuthItem() {
      this.initAuthInfo();
      this.openInfoForm();
    },

    async onClickAuthButton() {
      this.setData({
        popupVisible: true,
      });
      this.openInfoForm();
    },

    initAuthInfo() {
      const { authItem, popupModel } = this.data;
      const popupTitle =
        popupModel === 'login' ? translate('auth.info.registered.title') : authItem.infoAuthTips;

      this.setData({
        popupTitle,
      });

      const actionInstance = this.selectComponent('.c-auth-info__content') as unknown as AuthInfoActionInstance;
      if (actionInstance && actionInstance.initAuthInfoAction) {
        actionInstance.initAuthInfoAction();
      }
    },

    /** 打开表单 */
    openInfoForm() {
      this.setData({
        popupModel: 'form',
      });
      this.initAuthInfo();
    },

    /** 打开登录 */
    openInfoLogin() {
      this.setData({
        popupModel: 'login',
      });
      this.initAuthInfo();
    },
  },
});
