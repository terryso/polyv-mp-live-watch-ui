let systemInfoCache: WechatMiniprogram.SystemInfo | undefined;

/**
 * 获取系统信息
 */
export function getSystemInfo() {
  if (!systemInfoCache) {
    systemInfoCache = wx.getSystemInfoSync();
  }
  return systemInfoCache;
}

let accountInfoCache: WechatMiniprogram.AccountInfo | undefined;

export function getAccountInfo() {
  if (!accountInfoCache) {
    accountInfoCache = wx.getAccountInfoSync();
  }
  return accountInfoCache;
}
