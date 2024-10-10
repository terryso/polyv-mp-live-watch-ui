import { AuthSettingItem } from '@polyv/live-watch-miniprogram-sdk';

export interface AuthCommonMethod<T extends AuthSettingItem = AuthSettingItem> {
  /** 初始化节点 */
  initAuthItem?: (authItem: T) => void;
  /** 点击授权按钮回调方法 */
  onClickAuthButton?: (authItem: T) => Promise<void>;
}
