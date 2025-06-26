import { SuperComponent, Prop } from '@/super-mini/exports';
import { getAssetsUrl } from '@/config/mini-config';
import { ProductData, ProductType } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    good: Prop.object<ProductData>(),
    hotTimes: Prop.number.def(0),
    lastHotTimes: Prop.number.def(0),
    hotEffectTipOption: Prop.object().def({}),
    labelMode: Prop.bool.def(false),
    /** 热卖标签有两个场景：小卡片和商品列表，默认是小卡片样式 */
    scene: Prop.string.def(''),
  },

  data: {
    popperVisible: false,
    animate: false,
  },

  observers: {
    good(val, oldVal) {
      if (oldVal && val.productId !== oldVal.productId) {
        this.selectComponent('#countTo').reset();
      }
    },
    hotTimes(val) {
      if (val > 9999) {
        return;
      }
      this.setData({ animate: true });
      if (this.selectComponent('#countTo')) {
        this.selectComponent('#countTo').start();
      }

      setTimeout(() => {
        this.setData({ animate: false });
      }, 1200);
    },
  },

  computed: {
    hotClickIconImg() {
      if (this.data.good.productType === ProductType.Normal) {
        return getAssetsUrl('/interactive-receive/product/icon-product-normal.png');
      }
      if (this.data.good.productType === ProductType.Finance) {
        return getAssetsUrl('/interactive-receive/product/icon-product-finance.png');
      }
      return getAssetsUrl('/interactive-receive/product/icon-product-job.png');
    },
    hotEffectTip() {
      const hotEffectConstant: Record<'normal' | 'position' | 'finance', string> = {
        normal: 'normalProductTips',
        position: 'jobProductTips',
        finance: 'financeProductTips',
      };

      const productType = this.data.good.productType;

      if (productType === 'normal' || productType === 'position' || productType === 'finance') {
        const field = hotEffectConstant[productType];

        return (this.data.hotEffectTipOption as Record<string, string>)[field] || '热卖中';
      }

      return '热卖中';
    },
  },

  methods: {},
});
