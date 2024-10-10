import { getWatchCore } from '@/core/watch-sdk';
import { tryParseJSON } from '@polyv/utils/es/json';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getAssetsUrl } from '@/config/mini-config';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import {
  ProductData,
  ProductEvents,
  ProductEventsRelation,
  ProductType,
  ProductPushRule,
} from '@polyv/live-watch-miniprogram-sdk';
import { useProductBuyButton } from '../../hooks/use-product';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    popperVisible: false,
    good: defType<ProductData>(),
    labels: defType<string[]>(),
    buttonDisabled: false,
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
    modalBg() {
      return getAssetsUrl('/interactive-receive/product/product-big-card-bg.png');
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
  },

  observers: {
    good() {
      this.parseFeatures();
    },
  },

  lifetimes: {
    attached() {
      const watchCore = getWatchCore();
      watchCore.product.eventEmitter.on(ProductEvents.PushProduct, this.handlePushProduct, this);
    },

    detached() {
      const watchCore = getWatchCore(false);
      watchCore?.product.eventEmitter.off(ProductEvents.PushProduct, this.handlePushProduct);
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
      const { buttonIsDisabled } = useProductBuyButton(data.productData);
      if (data.productData.productPushRule === ProductPushRule.BigCard) {
        this.setData({
          good: data.productData,
          popperVisible: true,
          buttonDisabled: buttonIsDisabled(),
        });
      }
    },

    openJobDetail() {
      eventBus.emit(appEvents.interaction.OpenProductJobDetail, this.data.good);
    },

    closeBigCard() {
      this.setData({ popperVisible: false });
    },
  },
});
