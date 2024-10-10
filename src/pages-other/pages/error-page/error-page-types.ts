/**
 * 异常页面类型
 */
export enum PageErrorType {
  /** 重复登录 */
  ViewerRelogin = 'ViewerRelogin',
  /** 被踢出 */
  KickViewer = 'KickViewer',
  /** 未知错误 */
  UnknownError = 'UnknownError',
}

export interface ErrorPageChannelData {
  /** 频道图标 */
  coverImg: string;
  /** 频道标题 */
  title: string;
  /** 主持人 */
  publisher: string;
}

export interface ErrorPageQuery {
  /** 异常类型 */
  type: PageErrorType;
  /** 频道图标 */
  channelCoverImg?: string;
  /** 频道标题 */
  channelTitle?: string;
  /** 主持人 */
  channelPublisher?: string;
}
