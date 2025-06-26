import { getWatchCore } from '@/core/watch-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { ProductLabelItem } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    currentTagId: Prop.customType<string | number>([String, Number]).def(''),
    tagExpand: Prop.bool.def(false),
  },

  data: {
    scrollIntoViewId: '',
    labelList: defType<ProductLabelItem[]>([]),
    pageNumber: 1,
    pageSize: 50,
    totalPages: 1,
    totalItems: 0,
    isLoading: false,
    defaultLabelItem: {
      id: '',
      name: '全部',
    },
  },

  observers: {
    currentTagId() {
      this.setData({
        scrollIntoViewId: `product-label-${this.data.currentTagId}`,
      });
    },
  },

  lifetimes: {
    attached() {
      this.getLabelList(true);
    },
  },

  methods: {
    async getLabelList(isFirst = false) {
      if (this.data.isLoading || this.data.pageNumber > this.data.totalPages) {
        return;
      }
      const watchCore = getWatchCore();

      this.setData({
        isLoading: true,
      });
      try {
        const data = await watchCore.product.getProductLabelList({
          pageNumber: this.data.pageNumber,
          pageSize: this.data.pageSize,
        });
        if (isFirst) {
          this.setData({
            labelList: [this.data.defaultLabelItem as ProductLabelItem, ...data.contents],
          });
        } else {
          this.setData({
            labelList: [...this.data.labelList, ...data.contents],
          });
        }
        this.setData({
          totalItems: data.totalItems,
          totalPages: data.totalPages,
        });
      } catch (e) {}

      this.setData({
        isLoading: false,
      });
    },

    onScrollTolower() {
      this.setData({
        pageNumber: this.data.pageNumber + 1,
      });
      this.getLabelList();
    },

    onClickItem(event: WechatMiniprogram.TouchEvent<{}, {}, { item: ProductLabelItem }>) {
      this.setData({
        currentTagId: event.currentTarget.dataset.item.id,
      });
      this.triggerEvent('click-item');
    },

    onClickExpand() {
      this.setData({
        tagExpand: !this.data.tagExpand,
      });
    },
  },
});
