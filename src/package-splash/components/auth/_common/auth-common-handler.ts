import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { useWatchAppStore } from '@/store/watch-app-store';
import {
  AuthSettingItem,
  AuthVerifyError,
  AuthVerifyResultFail,
  AuthVerifyResultSuccess,
  YN,
} from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';
import { ValidatorRules } from '@/plugins/async-validator/async-validator';
import { checkWxUserInfo } from '@/components/business/get-user-info/script';

/**
 * 处理观看条件验证成功
 * @param successResult 成功结果
 */
export async function handleAuthVerifySuccess(
  successResult: AuthVerifyResultSuccess,
): Promise<void> {
  if (!successResult.success) return;

  const watchAppStore = useWatchAppStore();
  await watchAppStore.$actions.resetUpWatchCore();

  // 处理微信用户信息获取
  await checkWxUserInfo();

  watchAppStore.$actions.redirectProcedurePage();
}

/**
 * 获取默认的失败信息
 */
export function getDefaultFailMessage(): string {
  return translate('auth.error.unknown');
}

/**
 * 处理观看条件验证失败
 * @param failResult 失败结果
 * @param toToast 是否提示错误，默认：false
 */
export async function handleAuthVerifyFail(
  failResult: AuthVerifyResultFail,
  toToast = false,
): Promise<string> {
  let failMessage = getDefaultFailMessage();

  switch (failResult.failReason) {
    case AuthVerifyError.PhoneNotExist:
      failMessage = translate('auth.error.phoneNotExistent');
      break;
    case AuthVerifyError.CodeError:
      failMessage = translate('auth.error.codeError');
      break;
    case AuthVerifyError.SmsCodeError:
      failMessage = translate('auth.error.smsCodeError');
      break;
    case AuthVerifyError.PhoneNotRegister:
      failMessage = translate('auth.error.phoneNotRegister');
      break;
    case AuthVerifyError.RedirectUrl:
      if (failResult.getRedirectUrl) {
        const redirectUrl = failResult.getRedirectUrl();
        console.warn('todo redirectUrl', redirectUrl);
      }
      break;
    case AuthVerifyError.Unknown:
    default:
      failMessage = failResult.failMessage || getDefaultFailMessage();
      break;
  }

  toToast && toast.error(failMessage);

  return failMessage;
}

export const useAuthProtocol = (authItem: AuthSettingItem) => {
  /**
   * 获取隐私协议内容
   */
  function getProtocolContent() {
    let privacyStatus = YN.N;
    let privacyContent = '';

    if ('privacyStatus' in authItem && authItem.privacyStatus) {
      privacyStatus = authItem.privacyStatus;
    }
    if ('privacyContent' in authItem && authItem.privacyContent) {
      privacyContent = authItem.privacyContent;
    }

    if (!ynToBool(privacyStatus)) {
      return '';
    }

    return privacyContent;
  }

  /**
   * 获取隐私协议的验证规则
   */
  function getProtocolFormRules() {
    const rules: ValidatorRules = {};

    const protocolContent = getProtocolContent();
    if (protocolContent) {
      rules.checkProtocol = {
        type: 'enum',
        enum: [true],
        message: translate('auth.error.checkProtocol'),
      };
    }

    return rules;
  }

  return {
    getProtocolContent,
    getProtocolFormRules,
  };
};
