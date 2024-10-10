import { RouterUrl } from '@/router/enum';
import { generateRedirectRouteUrl } from '@/router/utils';
import { defType } from '@/utils/types';
import { ErrorPageChannelData, ErrorPageQuery, PageErrorType } from './error-page-types';

Page({
  data: {
    PageErrorType,
    type: PageErrorType.UnknownError,
    channelData: defType<ErrorPageChannelData>(),
    tipsTitle: '未知错误',
    tipsDesc: '小程序发生了未知错误',
  },

  initText() {
    let tipsTitle = '未知错误';
    let tipsDesc = '小程序发生了未知错误';

    switch (this.data.type) {
      case PageErrorType.ViewerRelogin:
        tipsTitle = '当前账号已在异地登录';
        tipsDesc = '如需继续直播，请重新登录';
        break;
      case PageErrorType.KickViewer:
        tipsTitle = '访问异常';
        tipsDesc = '您未被授权观看本直播';
        break;
    }

    this.setData({
      tipsTitle,
      tipsDesc,
    });
  },

  onClickRelogin() {
    wx.reLaunch({
      url: `${generateRedirectRouteUrl(RouterUrl.ChannelLogin)}`,
    });
  },

  onLoad(_query: unknown) {
    const query = _query as ErrorPageQuery;
    if (!query || !query.type) {
      this.initText();
      return;
    }

    let channelData = defType<ErrorPageChannelData>();
    if (query.channelTitle && query.channelCoverImg && query.channelPublisher) {
      channelData = {
        title: query.channelTitle,
        coverImg: query.channelCoverImg,
        publisher: query.channelPublisher,
      };
    }

    this.setData({
      type: query.type,
      channelData,
    });
    this.initText();
  },
});
