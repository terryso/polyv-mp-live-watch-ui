import { setNavigationBarTitle } from '@/common/global-handler/global-handler';
import { toast } from '@/components/base/toast/script';
import { useChannelStore } from '@/store/channel-store';
import { useLoginStore } from '@/store/login-store';
import { useShareStore } from '@/store/share-store';
import { useSystemStore } from '@/store/system-store';
import { useWatchAppStore } from '@/store/watch-app-store';
import { getCoreIntercept } from './core-intercept';
import { getWatchCore } from './watch-sdk';
import { checkPrivacyContract } from '@/components/business/privacy-contract/script';

export function asyncWxLogin() {
  return new Promise<string>((resolve, reject) => {
    wx.login({
      success: result => {
        resolve(result.code);
      },
      fail: result => {
        reject(result);
      },
    });
  });
}

/**
 * 执行核心流程，仅在创建核心实例后执行一次
 */
export async function toWatchCoreProcedure(): Promise<void> {
  const watchAppStore = useWatchAppStore();
  const shareStore = useShareStore();
  const loginStore = useLoginStore();
  const channelStore = useChannelStore();
  const systemStore = useSystemStore();

  const watchCore = getWatchCore();

  const result = await watchAppStore.$actions.resetUpWatchCore();

  // 处理拦截
  const isIntercept = await getCoreIntercept(result);
  if (isIntercept) {
    toast.closeLoading();
    return;
  }

  // 隐私协议
  await checkPrivacyContract();

  toast.loading('加载中');

  if (!systemStore.$state.isBrowseOnly) {
    try {
      await Promise.all([
        // 获取 openId、unionId
        (async () => {
          const loginCode = await asyncWxLogin();
          // 微信用户的 openId
          let openId = '';
          // 微信用户的 unionId
          let unionId = '';

          // TODO: 通过 code 获取 openId 和 unionId，这里暂时使用 code 作为这两个值
          openId = loginCode;
          unionId = loginCode;

          
          // 保存到观看页核心实例
          watchCore.user.setWxMiniBaseInfo({
            openId,
            unionId,
          });
        })(),

        // 初始化分享信息
        shareStore.$actions.initShareStore(),
      ]);
    } catch (e) {
      toast.error('请求失败');
    }
  }

  toast.closeLoading();

  setNavigationBarTitle();

  watchAppStore.$patch({
    watchAppInited: true,
  });

  loginStore.$actions.pushChannelId(channelStore.$state.channelId);

  // 快照页无法进行页面跳转
  if (!systemStore.$state.isBrowseOnly) {
    watchAppStore.$actions.redirectProcedurePage();
  }
}
