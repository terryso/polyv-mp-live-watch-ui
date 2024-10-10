import { RouterUrl } from '@/router/enum';
import { generateRedirectRouteUrl } from '@/router/utils';
import { useChannelInfoStore } from '@/store/channel-info-store';
import { useThemeStore } from '@/store/theme-store';
import { ErrorPageQuery } from './error-page-types';

/**
 * 跳转到异常错误页
 * @param type 页面类型
 */
export function relaunchToError(query: ErrorPageQuery) {
  const channelInfoStore = useChannelInfoStore();
  const themeStore = useThemeStore();
  const channelInfo = channelInfoStore.$state.channelInfo;

  query.channelTitle = query.channelTitle || channelInfo.title;
  query.channelPublisher = query.channelPublisher || channelInfo.publisher;
  query.channelCoverImg = query.channelCoverImg || themeStore.$state.channelCoverImg;

  let url = generateRedirectRouteUrl(RouterUrl.ErrorPage) + `?type=${query.type}`;

  if (query.channelCoverImg) {
    url += `&channelCoverImg=${query.channelCoverImg}`;
  }
  if (query.channelPublisher) {
    url += `&channelPublisher=${query.channelPublisher}`;
  }
  if (query.channelTitle) {
    url += `&channelTitle=${query.channelTitle}`;
  }

  wx.reLaunch({
    url: url,
  });
}
