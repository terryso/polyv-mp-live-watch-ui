import { appEvents, eventBus } from '@/app-events/use-app-events';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { ProductData } from '@polyv/live-watch-miniprogram-sdk';
import { useProductBuyButton } from '../hooks/use-product';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    good: defType<ProductData>(),
    popupVisible: false,
    buttonText: '',
    buttonDisabled: false,
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenProductJobDetail, this.onOpenDetail, this);
    },
  },

  methods: {
    onOpenDetail(good: any) {
      const { buttonIsDisabled, getButtonText } = useProductBuyButton(good);
      this.setData({
        popupVisible: true,
        good,
        buttonDisabled: buttonIsDisabled(),
        buttonText: getButtonText(),
      });
    },
  },
});
