import { AuthInfoType, AuthSettingItemInfo } from '@polyv/live-watch-miniprogram-sdk';
import { Prop, SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { DEFAULT_PHONE_NUMBER_AREA_CODE } from '../../../../../assets/constants/defaults';
import { defType } from '@/utils/types';
import { ValidatorRules } from '@/plugins/async-validator/async-validator';
import { translate } from '@/assets/lang/enter';
import { validatePhoneNumber } from '@/utils/validate';
import { useAuthStore } from '@/store/auth-store';
import { getWatchCore } from '@/core/watch-sdk';
import { FormSubmitData } from '@/components/base/form/types/form-types';
import { handleAuthVerifySuccess, handleAuthVerifyFail } from '../../_common/auth-common-handler';

SuperComponent({
  properties: {
    authItem: Prop.object<AuthSettingItemInfo>(),
  },

  globalOptions: {
    useLang: true,
  },

  mapStores: tupleDefinition(useAuthStore),

  data: {
    /** 登记观看表单类型枚举 */
    AuthInfoType,
    /** 是否初始化完成 */
    inited: false,
    /** 表单数据 */
    formData: {
      phoneNumber: '',
      areaCode: DEFAULT_PHONE_NUMBER_AREA_CODE,
    },
    /** 表单验证 */
    formRules: defType<ValidatorRules>({}),
  },

  methods: {
    initAuthInfoAction() {
      this.initFormRules();
      this.setData({
        inited: true,
      });
    },

    initFormRules() {
      const formRules: ValidatorRules = {
        phoneNumber: [
          {
            type: 'string',
            message: translate('form.error.phoneNumberRequired'),
            required: true,
          },
          {
            validator: () => {
              const formData = this.data.formData;
              const phoneNumber = formData.phoneNumber;
              const areaCode = formData.areaCode;

              if (validatePhoneNumber(phoneNumber, areaCode)) {
                return [];
              }

              return [translate('form.error.phoneNumberError')];
            },
          },
        ],
      };

      this.setData({ formRules });
    },

    /**
     * 提交授权表单
     */
    async submitAuth(event: WechatMiniprogram.CustomEvent<FormSubmitData>) {
      const { startSubmit, finishSubmit } = event.detail;

      startSubmit();
      const watchCore = getWatchCore();

      const formData = this.data.formData;

      const result = await watchCore.auth.loginInfoAuth({
        phoneNumber: formData.phoneNumber,
        areaCode: formData.areaCode,
      });
      finishSubmit();

      if (result.success) {
        this.triggerEvent('close-popup');
        handleAuthVerifySuccess(result);
      } else {
        handleAuthVerifyFail(result, true);
      }
    },
  },
});
