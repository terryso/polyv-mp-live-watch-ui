import { AuthSettingItemCode } from '@polyv/live-watch-miniprogram-sdk';
import { translate } from '@/assets/lang/enter';
import { FormSubmitData } from '@/components/base/form/types/form-types';
import { getWatchCore } from '@/core/watch-sdk';
import { ValidatorRules } from '@/plugins/async-validator/async-validator';
import { SuperComponent, Prop } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import {
  handleAuthVerifyFail,
  handleAuthVerifySuccess,
  useAuthProtocol,
} from '../_common/auth-common-handler';

SuperComponent({
  properties: {
    authItem: Prop.object<AuthSettingItemCode>(),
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
      code: '',
      checkProtocol: false,
    },
    /** 表单验证 */
    formRules: defType<ValidatorRules>({}),
    /** 隐私协议内容 */
    protocolContent: '',
    /** 二维码图片地址 */
    qrcodeImg: '',
    /** 二维码提示文案 */
    qrcodeTips: '',
  },

  methods: {
    /**
     * 设置表单验证
     */
    initAuthItem(authItem: AuthSettingItemCode) {
      const { getProtocolFormRules, getProtocolContent } = useAuthProtocol(authItem);
      const formRules: ValidatorRules = {
        code: { type: 'string', message: translate('auth.error.codeEmpty'), required: true },
        ...getProtocolFormRules(),
      };

      this.setData({
        formRules,
        protocolContent: getProtocolContent(),
        popupTitle: authItem.codeAuthTips,
        qrcodeImg: authItem.qcodeImg,
        qrcodeTips: authItem.qcodeTips,
      });
    },

    async onClickAuthButton() {
      this.setData({
        formData: {
          code: '',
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
      const result = await watchCore.auth.verifyCodeAuth({
        code: this.data.formData.code,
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
