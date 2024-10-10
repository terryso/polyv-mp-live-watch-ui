export interface WxInfo {
  /** 头像 */
  avatar: string;
  /** 昵称 */
  nickname: string;
}

export interface GetWxUserInfoOptions {
  success?: (info: WxInfo) => void;
  fail?: () => void;
}

export interface WxInfoInstance {
  /** 获取微信信息 */
  getWxUserInfo(options?: GetWxUserInfoOptions): void;
}
