import { SuperComponent, Prop } from '@/super-mini/exports';
import { ProductData } from '@polyv/live-watch-miniprogram-sdk';
import { useProductBuyButton } from '../../hooks/use-product';

SuperComponent({
  properties: {
    good: Prop.object<ProductData>(),
  },

  methods: {
    handleClick() {
      const { onClickButton } = useProductBuyButton(this.data.good);
      onClickButton();
    },
  },
});