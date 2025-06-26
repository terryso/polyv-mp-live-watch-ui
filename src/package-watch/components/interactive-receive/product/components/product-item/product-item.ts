import { SuperComponent, Prop, tupleDefinition } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { ProductData, ProductType, ProductClickTimesData } from '@polyv/live-watch-miniprogram-sdk';
import { useProductBuyButton } from '../../hooks/use-product';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { useInteractReceiveStore } from '@/store/interact-receive-store';

SuperComponent({
  mapStores: tupleDefinition(useInteractReceiveStore),

  options: {
    styleIsolation: 'shared',
  },

  properties: {
    good: Prop.object<ProductData>(),
    number: Prop.number,
    hideNumber: Prop.bool.def(false),
    showButton: Prop.bool.def(true),
    productClickTimesData: Prop.object<ProductClickTimesData>(),
  },

  data: {
    labels: defType<string[]>([]),
    oldPrice: '',
    realPrice: '',
    buttonText: '',
    buttonDisabled: false,
    isPositionProduct: false,
  },

  lifetimes: {
    attached() {
      this.initData();
    },
  },

  observers: {
    good() {
      this.initData();
    },
  },

  methods: {
    initData() {
      const good = this.data.good;
      if (good.features) {
        try {
          this.setData({
            labels: (JSON.parse(good.features) as string[]).filter(item => !!item),
          });
        } catch (e) {
          console.error(e);
        }
      }

      this.setData({
        isPositionProduct: good.productType === ProductType.Job,
      });

      this.initProductPrice();
      this.initBuyButton();
    },

    initProductPrice() {
      const good = this.data.good;

      if (good.productType === ProductType.Normal) {
        this.setData({
          oldPrice: good.price ? `￥${good.price}` : '',
          realPrice: good.realPrice ? `￥${good.realPrice}` : '免费',
        });
      }

      if (good.productType === ProductType.Finance) {
        this.setData({
          oldPrice: '',
          realPrice: good.yield,
        });
      }

      if (good.productType === ProductType.Job) {
        try {
          this.setData({
            oldPrice: '',
            realPrice: JSON.parse(good.params).treatment,
          });
        } catch (e) {
          console.error(e);
        }
      }
    },

    initBuyButton() {
      const good = this.data.good;
      const { buttonIsDisabled, getButtonText } = useProductBuyButton(good);

      this.setData({
        buttonText: getButtonText(),
        buttonDisabled: buttonIsDisabled(),
      });
    },

    onClickPosition() {
      eventBus.emit(appEvents.interaction.OpenProductJobDetail, this.data.good);
    },
  },
});
