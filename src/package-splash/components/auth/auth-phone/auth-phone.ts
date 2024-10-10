import { AuthSettingItemPhone } from '@polyv/live-watch-miniprogram-sdk';
import { translate } from '@/assets/lang/enter';
import { FormSubmitData } from '@/components/base/form/types/form-types';
import { getWatchCore } from '@/core/watch-sdk';
import { ValidatorRules } from '@/plugins/async-validator/async-validator';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import {
  handleAuthVerifyFail,
  handleAuthVerifySuccess,
  useAuthProtocol,
} from '../_common/auth-common-handler';

SuperComponent({
  properties: {
    authItem: Prop.object<AuthSettingItemPhone>(),
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    /** 弹层是否显示 */
    popupVisible: false,
    /** 弹层标题 */
    popupTitle: '',

    /** 表单数据 */
    formData: {
      phone: '',
      checkProtocol: false,
    },
    /** 表单验证 */
    formRules: defType<ValidatorRules>({}),
    /** 隐私协议内容 */
    protocolContent: '',
    /** 输入框占位文本 */
    inputPlaceholder: '',
  },

  methods: {
    /**
     * 设置表单验证
     */
    initAuthItem(authItem: AuthSettingItemPhone) {
      const { getProtocolFormRules, getProtocolContent } = useAuthProtocol(authItem);
      const formRules: ValidatorRules = {
        phone: { type: 'string', message: translate('auth.error.phoneEmpty'), required: true },
        ...getProtocolFormRules(),
      };

      this.setData({
        formRules,
        protocolContent: getProtocolContent(),
        popupTitle: authItem.authTips,
        inputPlaceholder: authItem.whiteListInputTips,
      });
    },

    async onClickAuthButton() {
      this.setData({
        formData: {
          phone: '',
          checkProtocol: false,
        },
        popupVisible: true,
      });
    },

    /**
     * 提交授权表单
     */
    async submitAuth(event: WechatMiniprogram.CustomEvent<FormSubmitData>) {
      const { startSubmit, finishSubmit } = event.detail;

      startSubmit();
      const watchCore = getWatchCore();
      const result = await watchCore.auth.verifyPhoneAuth({
        phone: this.data.formData.phone,
      });
      finishSubmit();

      if (result.success) {
        this.setData({ popupVisible: false });
        handleAuthVerifySuccess(result);
      } else {
        handleAuthVerifyFail(result, true);
      }
    },
  },
});
