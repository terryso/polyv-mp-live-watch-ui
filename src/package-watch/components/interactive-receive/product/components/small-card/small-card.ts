import { getWatchCore } from '@/core/watch-sdk';
import { tryParseJSON } from '@polyv/utils/es/json';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getAssetsUrl } from '@/config/mini-config';
import { SuperComponent, Prop } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { useInteractReceiveStore } from '@/store/interact-receive-store';
import { useProductBuyButton } from '../../hooks/use-product';

import {
  ProductData,
  ProductEvents,
  ProductEventsRelation,
  ProductType,
  ProductPushRule,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    hotEffectTipOption: Prop.object().def({}),
    hotEffectEnabled: Prop.bool.def(false),
  },

  data: {
    bubbleVisible: false,
    good: defType<ProductData>(),
    labels: defType<string[]>(),
    disabledStatus: false,
    animation: defType<{}>(),
    animationInstance: defType<WechatMiniprogram.Animation>(),
    hotTimes: defType<number>(0),
    lastHotTimes: defType<number>(0),
  },

  computed: {
    isJobType() {
      if (!this.data.good) return false;
      return this.data.good.productType === 'position';
    },
    primaryBtnText() {
      if (!this.data.good) return '';
      if (this.data.good.btnShow) {
        return this.data.good.btnShow;
      }
      return this.data.isJobType ? '投递简历' : '去购买';
    },
    bubbleBg() {
      return getAssetsUrl('/interactive-receive/product/bubble-bg.png');
    },
    btnNormalBg() {
      return getAssetsUrl('/interactive-receive/product/icon-buy.png');
    },
    btnDisbaledBg() {
      return getAssetsUrl('/interactive-receive/product/icon-bubble-disabled.png');
    },
    closeIcon() {
      return getAssetsUrl('/interactive-receive/product/icon-bubble-close.png');
    },
    oldPrice() {
      if (!this.data.good || this.data.good.productType !== ProductType.Normal) return '';
      return this.data.good.price ? `￥${this.data.good.price}` : '';
    },
    params() {
      if (!this.data.good || this.data.good.productType !== ProductType.Job) return {};
      try {
        return JSON.parse(this.data.good.params);
      } catch (e) {
        return {};
      }
    },

    treatment() {
      return this.data.params.treatment;
    },

    realPrice() {
      if (!this.data.good || this.data.good.productType !== ProductType.Normal) return;
      return this.data.good.realPrice ? `￥${this.data.good.realPrice}` : '免费';
    },
  },

  observers: {
    good() {
      this.parseFeatures();
    },
    hotTimes(_, oldVal) {
      if (oldVal !== undefined) {
        this.setData({ lastHotTimes: oldVal });
      }
    },
  },

  lifetimes: {
    attached() {
      const watchCore = getWatchCore();
      watchCore.product.eventEmitter.on(ProductEvents.PushProduct, this.handlePushProduct, this);
      watchCore.product.eventEmitter.on(
        ProductEvents.ProductClickTimes,
        this.handleProductClickTimes,
        this,
      );
    },

    detached() {
      const watchCore = getWatchCore(false);
      watchCore?.product.eventEmitter.off(ProductEvents.PushProduct, this.handlePushProduct);
      watchCore?.product.eventEmitter.off(
        ProductEvents.ProductClickTimes,
        this.handleProductClickTimes,
      );
    },
  },

  methods: {
    parseFeatures() {
      if (!this.data.good?.features) {
        return;
      }
      const features = (tryParseJSON(this.data.good.features) || []) as string[];
      const labels = features.filter(text => text);
      this.setData({ labels });
    },
    handlePushProduct(data: ProductEventsRelation[ProductEvents.PushProduct]) {
      const interactReceiveStore = useInteractReceiveStore();
      if (data.productData.productPushRule === ProductPushRule.SmallCard) {
        interactReceiveStore.$patch({ productBubbleVisible: true });
        this.setData({ good: data.productData, bubbleVisible: true });
        this.enterAnimation();
      }
    },

    handleProductClickTimes(data: ProductEventsRelation[ProductEvents.ProductClickTimes]) {
      if (this.data.good && this.data.good.productId === data.productId) {
        this.setData({
          hotTimes: data.times,
        });
      }
    },

    openJobDetail() {
      eventBus.emit(appEvents.interaction.OpenProductJobDetail, this.data.good);
    },

    closeSmallCard() {
      const interactReceiveStore = useInteractReceiveStore();
      interactReceiveStore.$patch({ productBubbleVisible: false });
      this.leaveAnimation();
      setTimeout(() => {
        this.setData({ bubbleVisible: false, hotTimes: 0, lastHotTimes: 0 });
      }, 500);
    },

    disabledStatusChange(status: any) {
      this.setData({ disabledStatus: status });
    },

    onClick() {
      if (this.data.isJobType) {
        this.openJobDetail();
      } else {
        this.onBtnClick();
      }
    },

    onBtnClick() {
      const { onClickButton } = useProductBuyButton(this.data.good as ProductData);
      onClickButton();
    },

    enterAnimation() {
      const animation = wx.createAnimation({
        duration: 500,
        timingFunction: 'ease',
      });
      animation.translateX(-64).step();
      this.setData({
        animationInstance: animation,
        animation: animation.export(),
      });
    },

    leaveAnimation() {
      // if (!this.data.animationInstance) return;
      // this.data.animationInstance.translateX(0).step();
      const animation = wx.createAnimation({
        duration: 500,
        timingFunction: 'ease',
      });
      animation.translateX(100).step();
      // animation.scale(2, 2).step();
      this.setData({
        animation: animation.export(),
      });
    },
  },
});
