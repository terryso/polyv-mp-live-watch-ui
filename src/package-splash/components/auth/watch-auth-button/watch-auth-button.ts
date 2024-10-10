import { AuthSettingItem, AuthType, LiveStatus } from '@polyv/live-watch-miniprogram-sdk';
import { translate } from '@/assets/lang/enter';
import { useChannelStore } from '@/store/channel-store';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { AuthCommonMethod } from '../_types/auth-type';

SuperComponent({
  /**
   * 组件的属性列表
   */
  properties: {
    authItem: Prop.object<AuthSettingItem>(),
  },

  /**
   * 组件的初始数据
   */
  data: {
    /** 按钮文本 */
    buttonText: '',
    /** 观看条件类型枚举 */
    AuthType,
    /** 授权类型 */
    currentAuthType: '' as '' | AuthType,
  },

  lifetimes: {
    attached() {
      this.setData({
        currentAuthType: this.data.authItem.authType,
      });
      this.setButtonText();
      // 触发初始化
      const actionCtx = this.selectComponent('.c-auth-action') as unknown as AuthCommonMethod;
      if (actionCtx && actionCtx.initAuthItem) {
        actionCtx.initAuthItem(this.data.authItem);
      }
    },
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 获取默认按钮文本
     */
    getDefaultButtonText() {
      const authItem = this.data.authItem;
      const authType = authItem.authType;

      const defaultTexts: Record<AuthType, string> = {
        [AuthType.None]: translate('auth.button.none'),
        [AuthType.Phone]: translate('auth.button.phone'),
        [AuthType.Pay]: translate('auth.button.pay'),
        [AuthType.Info]: translate('auth.button.info'),
        [AuthType.Code]: translate('auth.button.code'),
        [AuthType.Custom]: translate('auth.button.login'),
        [AuthType.External]: translate('auth.button.login'),
        [AuthType.Direct]: translate('auth.button.login'),
        [AuthType.EnterpriseWeChat]: translate('auth.button.workWx'),
      };

      return defaultTexts[authType];
    },

    /**
     * 设置按钮文本
     */
    setButtonText() {
      const channelStore = useChannelStore();
      const authItem = this.data.authItem;
      const authType = authItem.authType;
      let text = this.getDefaultButtonText();

      // 白名单观看入口文本
      if (
        authType === AuthType.Phone &&
        authItem.whiteListEntryText &&
        !['会员观看', '会员入口'].includes(authItem.whiteListEntryText)
      ) {
        text = authItem.whiteListEntryText;
      }

      // 付费观看入口文本
      if (
        authType === AuthType.Pay &&
        authItem.payEntryText &&
        !['付费观看'].includes(authItem.payEntryText)
      ) {
        text = authItem.payEntryText;
      }

      // 验证码观看入口文本
      if (
        authType === AuthType.Code &&
        authItem.codeEntryText &&
        !['验证码观看'].includes(authItem.codeEntryText)
      ) {
        text = authItem.codeEntryText;
      }

      // 登记观看入口文本
      if (
        authType === AuthType.Info &&
        authItem.infoEntryText &&
        !['登记观看'].includes(authItem.infoEntryText)
      ) {
        text = authItem.infoEntryText;
      }

      // 外部授权入口文本
      if (authType === AuthType.External && authItem.externalEntryText) {
        text = authItem.externalEntryText;
      }

      // 无条件入口文本
      if (authType === AuthType.None && channelStore.$state.liveStatus === LiveStatus.Playback) {
        text = translate('auth.button.playback');
      }

      this.setData({
        buttonText: text,
      });
    },

    onClickAuthButton() {
      const actionCtx = this.selectComponent('.c-auth-action') as unknown as AuthCommonMethod;
      if (actionCtx && actionCtx.onClickAuthButton) {
        const authItem = this.data.authItem;
        actionCtx.onClickAuthButton(authItem);
      }
    },
  },
});
