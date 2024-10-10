import { getWatchCore } from '@/core/watch-sdk';
import { useChannelStore } from '@/store/channel-store';
import { useViewerStore } from '@/store/viewer-store';
import { ProductData, ProductType } from '@polyv/live-watch-miniprogram-sdk';
import { concat } from '@just4/querystring';

export const useProductBuyButton = (good: ProductData) => {
  function buttonIsDisabled() {
    if (!good.wxMiniprogramAppId) {
      return true;
    }
    return false;
  }

  function getButtonText() {
    let text = '去购买';

    switch (good.productType) {
      case ProductType.Finance:
        text = '立即了解';
        break;
      case ProductType.Job:
        text = '投递简历';
        break;
    }

    return good.btnShow || text;
  }

  function formatProductLink(url: string) {
    const viewerStore = useViewerStore();
    const channelStore = useChannelStore();

    const linkInfo = {
      openId: viewerStore.$state.openId,
      unionId: viewerStore.$state.unionId,
      userId: viewerStore.$state.viewerId,
      nickname: viewerStore.$state.nickname,
      channelId: channelStore.$state.channelId,
    };

    return concat(url, linkInfo);
  }

  function onClickButton() {
    const isDisabled = buttonIsDisabled();
    if (isDisabled) {
      return;
    }

    const watchCore = getWatchCore();
    watchCore.product.sendClickBuy(good);

    let link = good.wxMiniprogramLink;
    if (link) {
      link = formatProductLink(link);
    }

    wx.openEmbeddedMiniProgram({
      appId: good.wxMiniprogramAppId,
      path: link,
    });
  }

  return {
    buttonIsDisabled,
    getButtonText,
    onClickButton,
  };
};
