import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { useChannelStore } from '@/store/channel-store';
import { ChannelScene, SetupFailReason, SetupResult } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from './watch-sdk';

/**
 * 获取核心实例拦截
 * @param setupResult setup 结果
 */
export async function getCoreIntercept(setupResult: SetupResult): Promise<boolean> {
  const channelStore = useChannelStore();
  const watchCore = getWatchCore();

  if (!setupResult.success) {
    const failReason = setupResult.failReason;
    // 频道号不存在
    if (failReason === SetupFailReason.ChannelNotFound) {
      toast.error(translate('channel.channelNotFound'));
    } else {
      toast.error(translate('base.unknownError'));
    }
    return true;
  }

  // 不支持三分屏频道
  if (channelStore.$state.channelScene === ChannelScene.Ppt) {
    toast.error(translate('channel.notSupportPpt'));
    return true;
  }

  // 不支持研讨会频道
  if (channelStore.$state.channelScene === ChannelScene.Seminar) {
    toast.error(translate('channel.notSupportSeminar'));
    return true;
  }

  const watchSetting = watchCore.channel.getWatchSetting();
  // 观看页被关闭
  if (!watchSetting.watchEnabled) {
    toast.error(translate('channel.channelIsClosed'));
    return true;
  }

  // 移动端观看页被关闭
  if (!watchSetting.mobileWatchEnabled) {
    toast.error(translate('channel.mobileNotAllow'));
    return true;
  }

  return false;
}
