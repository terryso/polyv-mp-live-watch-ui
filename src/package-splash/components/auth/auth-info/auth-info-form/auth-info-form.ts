import {
  AuthInfoPropValKey,
  AuthInfoPropValType,
  AuthInfoType,
  AuthSettingItemInfo,
  SmsScene,
  YN,
} from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';
import { translate } from '@/assets/lang/enter';
import { FormSubmitData } from '@/components/base/form/types/form-types';
import { getWatchCore } from '@/core/watch-sdk';
import { ValidatorRules } from '@/plugins/async-validator/async-validator';
import { useAuthStore } from '@/store/auth-store';
import { Prop, SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { validateCnAndEn, validatePhoneNumber } from '@/utils/validate';
import {
  handleAuthVerifyFail,
  handleAuthVerifySuccess,
  useAuthProtocol,
} from '../../_common/auth-common-handler';

interface AuthInfoFormData extends AuthInfoPropValType {
  /** 手机号 */
  phoneNumber: string;
  /** 手机区号 */
  areaCode: string;
  /** 短信验证码 */
  smsCode: string;
  /** 隐私协议勾选 */
  checkProtocol: boolean;
}

SuperComponent({
  globalOptions: {
    useLang: true,
  },

  properties: {
    authItem: Prop.object<AuthSettingItemInfo>(),
  },

  data: {
    /** 登记观看表单类型枚举 */
    AuthInfoType,
    /** 表单数据 */
    formData: defType<AuthInfoFormData>({
      phoneNumber: '',
      areaCode: '',
      smsCode: '',
      checkProtocol: false,
    }),
    /** 表单验证 */
    formRules: defType<ValidatorRules>({}),
    /** 是否初始化完成 */
    inited: false,
    /** 隐私协议内容 */
    protocolContent: '',
    /** 提示信息 */
    infoDesc: '',
    /** 是否需要短信验证 */
    smsVerifyEnabled: false,
    /** 是否具有手机选项 */
    hasMobileField: false,
    /** 验证码场景 */
    SmsScene: SmsScene,
  },

  mapStores: tupleDefinition(useAuthStore),

  methods: {
    onClickLogined() {
      this.triggerEvent('click-logined');
    },

    initAuthInfoAction() {
      this.initOther();
      this.initFromData();
      this.initFormRules();
      this.setData({
        inited: true,
      });
    },

    /**
     * 通过索引生成表单字段
     * @param index 索引，从 0 开始
     */
    generateFormField(index: number): AuthInfoPropValKey {
      /** 表单字段前缀 */
      const fieldPrefix = 'propValue' as const;
      return `${fieldPrefix}${index + 1}`;
    },

    /** 初始化表单数据 */
    initFromData() {
      const authStore = useAuthStore();
      const authInfoFields = authStore.$state.authInfoFields;

      const data: AuthInfoPropValType = {};

      authInfoFields.forEach((_option, index) => {
        data[this.generateFormField(index)] = '';
      });

      const newFormData: AuthInfoFormData = {
        ...data,
        // 手机号
        phoneNumber: '',
        // 手机区号
        areaCode: '+86',
        // 短信验证码
        smsCode: '',
        // 隐私协议勾选
        checkProtocol: false,
      };
      this.setData({
        formData: newFormData,
      });
    },

    /** 初始化表单验证 */
    initFormRules() {
      const { getProtocolFormRules } = useAuthProtocol(this.data.authItem);

      const authStore = useAuthStore();
      const authInfoFields = authStore.$state.authInfoFields;
      const rules: ValidatorRules = {
        ...getProtocolFormRules(),
      };

      authInfoFields.forEach((option, index) => {
        const type = option.type;
        const field = this.generateFormField(index);

        switch (type) {
          case AuthInfoType.Name: {
            rules[field] = [
              { type: 'string', message: translate('auth.error.improveInfo'), required: true },
              {
                validator: () => {
                  const formData = this.data.formData;
                  const name = formData[field];

                  if (validateCnAndEn(name)) {
                    return [];
                  }

                  return [translate('form.error.onlyCnAnEn')];
                },
              },
            ];
            break;
          }
          case AuthInfoType.Text:
          case AuthInfoType.Option: {
            rules[field] = [
              { type: 'string', message: translate('auth.error.improveInfo'), required: true },
            ];
            break;
          }
          case AuthInfoType.Number: {
            rules[field] = [
              { type: 'number', message: translate('auth.error.improveInfo'), required: true },
            ];
            break;
          }
          case AuthInfoType.Mobile: {
            rules[field] = [
              {
                type: 'string',
                message: translate('form.error.phoneNumberRequired'),
                required: true,
              },
              {
                validator: () => {
                  const formData = this.data.formData;
                  const phoneNumber = formData[field];
                  const areaCode = formData.areaCode;

                  if (validatePhoneNumber(phoneNumber, areaCode)) {
                    return [];
                  }

                  return [translate('form.error.phoneNumberError')];
                },
              },
            ];
            if (this.data.smsVerifyEnabled) {
              rules.smsCode = [
                {
                  type: 'string',
                  message: translate('form.error.smsVerifyRequired'),
                  required: true,
                },
              ];
            }
            break;
          }
        }
      });

      this.setData({
        formRules: rules,
      });
    },

    /**
     * 是否需要短信验证
     */
    initOther() {
      const authInfoFields = this.data.authState.authInfoFields;

      // 是否需要短信验证
      let smsVerifyEnabled = false;
      authInfoFields.forEach(option => {
        if (option.type === AuthInfoType.Mobile) {
          smsVerifyEnabled = ynToBool(option.sms, YN.N);
        }
      });

      // 隐私协议内容
      const { getProtocolContent } = useAuthProtocol(this.data.authItem);

      // 提示信息
      const { infoDesc } = this.data.authItem;

      // 是否具有手机选项
      const hasMobileField =
        authInfoFields.findIndex(option => option.type === AuthInfoType.Mobile) !== -1;

      this.setData({
        smsVerifyEnabled,
        protocolContent: getProtocolContent(),
        infoDesc,
        hasMobileField,
      });
    },

    /**
     * 提交授权表单
     */
    async submitAuth(event: WechatMiniprogram.CustomEvent<FormSubmitData>) {
      const { startSubmit, finishSubmit } = event.detail;

      startSubmit();
      const watchCore = getWatchCore();

      const formValues: string[] = [];
      const formData = this.data.formData;
      const authInfoFields = this.data.authState.authInfoFields;
      authInfoFields.forEach((_option, index) => {
        const field = this.generateFormField(index);
        if (typeof formData[field] !== 'undefined') {
          formValues.push(formData[field]);
        }
      });

      const result = await watchCore.auth.verifyInfoAuth({
        phoneNumber: formData.phoneNumber,
        areaCode: formData.areaCode,
        smsCode: formData.smsCode,
        formValues,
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
