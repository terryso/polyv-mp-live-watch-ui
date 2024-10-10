import { ChannelLoginQuery } from '@/pages-other/pages/channel-login/channel-login-types';
import { useSystemStore } from '@/store/system-store';
import { initWatchCore } from './watch-sdk';
import { toast } from '@/components/base/toast/script';
import { RouterUrl } from '@/router/enum';
import { generateRedirectRouteUrl } from '@/router/utils';

const launchOptions = wx.getLaunchOptionsSync();
// 是否需要跳转到登录页
let needToChannelLogin = launchOptions.scene === 1155;

/**
 * 检查快照页相关处理
 * @param query 页面参数
 * @returns 返回 true，则终止程序的执行
 */
export function checkBrowseOnly(query: ChannelLoginQuery): boolean {
  const systemStore = useSystemStore();
  // 当前处于快照页
  if (systemStore.$state.isBrowseOnly) {
    if (query.channelId) {
      initWatchCore(query.channelId);
    } else {
      toast.error('缺少频道号');
    }
    return true;
  }

  // 从快照页打开
  if (needToChannelLogin) {
    if (query.channelId) {
      needToChannelLogin = false;
      wx.reLaunch({
        url: `${generateRedirectRouteUrl(RouterUrl.ChannelLogin)}?channelId=${query.channelId}`,
      });
    } else {
      toast.error('缺少频道号');
    }
    return true;
  }

  return false;
}
