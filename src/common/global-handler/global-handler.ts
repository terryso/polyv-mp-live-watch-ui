/**
 * @file 一些全局处理的方法
 */
import { useChannelInfoStore } from '@/store/channel-info-store';

/**
 * 设置导航栏的标题
 */
export function setNavigationBarTitle() {
  const channelInfoStore = useChannelInfoStore();

  wx.setNavigationBarTitle({
    title: channelInfoStore.$state.channelInfo.title,
  });
}
