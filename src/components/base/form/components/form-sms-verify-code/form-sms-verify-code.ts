import {
  SendSmsVerifyCodeFail,
  SendSmsVerifyResult,
  SmsScene,
  SmsValidType,
} from '@polyv/live-watch-miniprogram-sdk';
import { uuidV4 } from '@polyv/utils/es/string';
import { translate } from '@/assets/lang/enter';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { validatePhoneNumber } from '@/utils/validate';
import { FormItemEventRelation, FormItemEvents } from '../../structure/form-item/form-item-event';
import { BasicInputChangeEventDetail, FormItemInstance } from '../../types/form-types';
import { SmsVerifyCodeValueType } from '../../types/value-type';
import { getWatchCore } from '@/core/watch-sdk';
import { toast } from '../../../toast/script';
import { formRelationBehavior } from '../../utils/form-behavior';
import { focusToRemoveError, blurToValidateItem } from '../../utils/form-utils';

SuperComponent({
  behaviors: [formRelationBehavior],

  relations: {
    '../../structure/form-item/form-item': {
      type: 'ancestor',
      linked(target) {
        const formItem = target as unknown as FormItemInstance;
        const eventEmitter = formItem.getEventEmitter();
        eventEmitter.on(FormItemEvents.ErrorStatusChange, this.onFormItemErrorStatus, this);
      },
      unlinked(target) {
        const formItem = target as unknown as FormItemInstance;
        const eventEmitter = formItem.getEventEmitter();
        eventEmitter.off(FormItemEvents.ErrorStatusChange, this.onFormItemErrorStatus);
      },
    },
  },

  options: {
    // 取消样式隔离，否则全局样式无法在自定义组件中使用
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  properties: {
    /** 表单字段 */
    formField: Prop.looseString,
    /** 输入框绑定值 */
    value: Prop.customType<SmsVerifyCodeValueType>([String]).def(''),
    /** 是否禁用 */
    disababled: Prop.bool.def(false),
    /** 手机号 */
    phoneNumber: Prop.looseString,
    /** 区号 */
    areaCode: Prop.looseString,
    /** 验证方式 */
    validType: Prop.enum<SmsValidType>().def(SmsValidType.Image),
    /** 短信场景 */
    smsScene: Prop.enum<SmsScene>(),
    /** 主题 */
    theme: Prop.string,
    /** 尺寸 */
    size: Prop.string,
  },

  data: {
    /** 表单节点是否异常 */
    isError: false,
    /** 图片验证码 id */
    imageId: '',
    /** 图片验证码 */
    imageCaptcha: '',
    /** 是否完成图片验证码输入 */
    isFinishImageCaptcha: false,
    /** 剩余时间 */
    surplusTime: 0,
    /** 倒计时时间 */
    countdown: 60,
    /** 定时器 */
    _countdownTimer: defType<number>(),
  },

  computed: {
    /** 发送文本按钮 */
    sendText() {
      const surplusTime = this.data.surplusTime;
      if (surplusTime !== 0) {
        return `${translate('form.resend')}${surplusTime}${translate('unit.second')}`;
      }
      return translate('form.getSmsVerify');
    },
    /** 发送按钮是否禁用 */
    sendDisabled() {
      let isDisabled = false;
      const { phoneNumber, areaCode, validType, isFinishImageCaptcha, smsScene } = this.data;
      if (!smsScene) {
        isDisabled = true;
      }

      // 手机号不规范
      if (!validatePhoneNumber(phoneNumber, areaCode)) {
        isDisabled = true;
      }

      // 存在倒计时
      if (this.data.surplusTime !== 0) {
        isDisabled = true;
      }

      // 如果是图片验证码则验证长度
      if (validType === SmsValidType.Image && !isFinishImageCaptcha) {
        isDisabled = true;
      }

      return isDisabled;
    },
  },

  lifetimes: {
    detached() {
      this.removeCountdown();
    },
  },

  methods: {
    setInputValue(value: SmsVerifyCodeValueType) {
      this.setData({
        value,
      });
      this.triggerModelValueEvent(this.data.formField, value);
    },

    onFormItemErrorStatus(status: FormItemEventRelation[FormItemEvents.ErrorStatusChange]) {
      this.setData({
        isError: status,
      });
    },

    /** 处理输入事件 */
    onInputChange(
      event: WechatMiniprogram.CustomEvent<BasicInputChangeEventDetail<SmsVerifyCodeValueType>>,
    ) {
      const value = event.detail.value;
      this.setInputValue(value);
    },

    /** 处理聚焦事件 */
    onFocusInput() {
      const formItems = this.getRelationNodes('../../structure/form-item/form-item');
      focusToRemoveError(formItems);
    },

    /** 处理失焦事件 */
    onBlurInput() {
      const formItems = this.getRelationNodes('../../structure/form-item/form-item');
      blurToValidateItem(formItems);
    },

    /** 处理点击发送 */
    onClickSend() {
      if (this.data.sendDisabled) {
        return;
      }

      if (this.data.validType === SmsValidType.Image) {
        this.toSendImageSmsCode();
      }
    },

    /**
     * 发送短信验证码（图片验证）
     */
    async toSendImageSmsCode() {
      const watchCore = getWatchCore();
      const { validType, phoneNumber, areaCode, imageId, imageCaptcha, smsScene } = this.data;
      if (!smsScene) {
        return;
      }

      let result: SendSmsVerifyResult | undefined;

      if (validType === SmsValidType.Image) {
        result = await watchCore.sms.sendSmsVerifyCode({
          phoneNumber,
          areaCode,
          validType,
          scene: smsScene,
          imageId,
          imageCaptcha,
        });
      }

      if (!result) {
        return;
      }

      if (result.success) {
        this.onSendSuccess();
        return;
      }

      const failReason = result.failReason;
      if (failReason === SendSmsVerifyCodeFail.ImageCaptchaError) {
        toast.error(translate('form.error.imageCaptchaError'));
        this.refreshImageVerify();
      } else {
        toast.error(result.failMessage || '未知错误！');
      }
    },

    /** 刷新图片验证码 */
    refreshImageVerify() {
      this.setData({
        imageId: uuidV4(),
      });
    },

    /**
     * 处理发送成功
     */
    onSendSuccess() {
      // 开始倒计时
      this.initCountdown();
    },

    /** 初始化倒计时 */
    initCountdown() {
      if (this.data._countdownTimer) {
        return;
      }

      this.setData({
        surplusTime: this.data.countdown,
      });
      const countdownTimer = setInterval(() => {
        const surplusTime = this.data.surplusTime - 1;
        this.setData({
          surplusTime,
        });
        if (surplusTime === 0) {
          this.removeCountdown();
        }
      }, 1000);
      this.setData({
        _countdownTimer: countdownTimer,
      });
    },

    /** 移除倒计时 */
    removeCountdown() {
      if (this.data._countdownTimer) {
        clearInterval(this.data._countdownTimer);
        this.setData({
          _countdownTimer: null,
          surplusTime: 0,
        });
      }
    },
  },
});
