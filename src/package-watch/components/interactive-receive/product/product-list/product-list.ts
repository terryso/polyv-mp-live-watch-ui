import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { randomSecond, sleep } from '@/utils/util';
import {
  ProductData,
  ProductEvents,
  ProductEventsRelation,
  ProductClickTimesData,
} from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    popupVisible: false,

    /** 当前选中的标签 */
    currentTagId: defType<string | number>(''),
    /** 标签是否展开 */
    tagExpand: false,
    /** 搜索的关键词 */
    keyword: '',
    isKeywordSearch: false,
    /** 请求中 */
    isLoading: false,
    // 第一次请求是否完毕，完毕之后才能显示 blank 页
    isFirstLoadDone: false,
    /** 是否获取完所有的商品 */
    isNoMore: false,
    /** 商品列表 */
    products: defType<ProductData[]>([]),
    /** 商品推送点击次数信息 */
    productClickTimesData: defType<ProductClickTimesData>(),
    /** 当前正在推送的商品 id */
    currentPushProductId: defType<number>(),
    /** 商品总数 */
    total: 0,
    pageNumber: 1,
    pageSize: 10,

    scrollTop: 0,
  },

  lifetimes: {
    attached() {
      this.init();
      this.listenProductEvents();

      eventBus.on(appEvents.interaction.OpenPortraitProductList, this.showProduct, this);
    },

    detached() {
      this.unlistenProductEvents();
      eventBus.off(appEvents.interaction.OpenPortraitProductList, this.showProduct);
    },
  },

  methods: {
    listenProductEvents() {
      const watchCore = getWatchCore();
      watchCore.product.eventEmitter.on(
        ProductEvents.OnShelfProduct,
        this.handleOnShelfProduct,
        this,
      );
      watchCore.product.eventEmitter.on(
        ProductEvents.OffShelfProduct,
        this.handleOffShelfAndDel,
        this,
      );
      watchCore.product.eventEmitter.on(
        ProductEvents.DeleteProduct,
        this.handleOffShelfAndDel,
        this,
      );
      watchCore.product.eventEmitter.on(ProductEvents.AddProduct, this.handleAddProduct, this);
      watchCore.product.eventEmitter.on(
        ProductEvents.ChangeProduct,
        this.handleChangeProduct,
        this,
      );
      watchCore.product.eventEmitter.on(ProductEvents.MoveProduct, this.handleMoveProduct, this);
      watchCore.product.eventEmitter.on(
        ProductEvents.ChangeRankProduct,
        this.handleChangeRank,
        this,
      );
      watchCore.product.eventEmitter.on(
        ProductEvents.RefreshProductList,
        this.sleepRefreshCurrentList,
        this,
      );
      watchCore.product.eventEmitter.on(ProductEvents.PushProduct, this.handlePushProduct, this);
      watchCore.product.eventEmitter.on(
        ProductEvents.ProductClickTimes,
        this.handleProductClickTimes,
        this,
      );
    },

    unlistenProductEvents() {
      const watchCore = getWatchCore();
      watchCore.product.eventEmitter.off(ProductEvents.OnShelfProduct, this.handleOnShelfProduct);
      watchCore.product.eventEmitter.off(ProductEvents.OffShelfProduct, this.handleOffShelfAndDel);
      watchCore.product.eventEmitter.off(ProductEvents.DeleteProduct, this.handleOffShelfAndDel);
      watchCore.product.eventEmitter.off(ProductEvents.AddProduct, this.handleAddProduct);
      watchCore.product.eventEmitter.off(ProductEvents.ChangeProduct, this.handleChangeProduct);
      watchCore.product.eventEmitter.off(ProductEvents.MoveProduct, this.handleMoveProduct);
      watchCore.product.eventEmitter.off(ProductEvents.ChangeRankProduct, this.handleChangeRank);
      watchCore.product.eventEmitter.off(
        ProductEvents.RefreshProductList,
        this.sleepRefreshCurrentList,
      );
      watchCore.product.eventEmitter.off(ProductEvents.PushProduct, this.handlePushProduct);
      watchCore.product.eventEmitter.off(
        ProductEvents.ProductClickTimes,
        this.handleProductClickTimes,
      );
    },

    onKeywordChange() {
      this.setData({
        products: [],
      });
      this.getProductList(true);
    },

    showProduct() {
      this.setData({
        popupVisible: true,
      });
      this.init();
    },

    init() {
      this.setData({
        isLoading: false,
        isNoMore: false,
        isFirstLoadDone: false,
        keyword: '',
        currentTagId: '',
        isKeywordSearch: false,
      });

      this.getProductList(true);
    },

    onClickTagItem() {
      this.getProductList(true);
    },

    async getProductList(isFirst = false) {
      if (isFirst) {
        this.setData({
          pageNumber: 1,
          isNoMore: false,
          isLoading: false,
        });
      }

      if (this.data.currentTagId || this.data.keyword) {
        if (!isFirst) {
          this.setData({
            pageNumber: this.data.pageNumber + 1,
          });
        }
        await this.getProductListByTagId(isFirst);
      } else {
        await this.getProductListByNormal(isFirst);
      }

      if (isFirst) {
        this.setData({
          scrollTop: 0,
        });
      }

      this.setData({
        isLoading: false,
        isKeywordSearch: !!this.data.keyword,
      });
    },

    async getProductListByNormal(isFirst = false) {
      if (this.data.isNoMore || this.data.isLoading) {
        return;
      }

      const watchCore = getWatchCore();

      const products = this.data.products;
      let showId: number | undefined;
      if (products.length && !isFirst) {
        showId = products[products.length - 1].showId;
      }

      this.setData({ isLoading: true });
      try {
        const res = await watchCore.product.getProductListByShowId({ showId });
        const { total = 0, content = [] } = res;
        console.info('getProductListByNormal 商品列表', res);

        this.setData({ total });
        if (isFirst) {
          this.setData({
            products: this.handleProducts(content),
            isFirstLoadDone: true,
          });
        } else {
          this.setData({
            products: this.handleProducts([...this.data.products, ...content]),
          });
        }

        if (content.length < 10) {
          this.setData({
            isNoMore: true,
          });
        }
      } catch (e) {}

      this.checkScrollList();
    },

    /**
     * 获取商品列表
     */
    async getProductListByTagId(isFirst = false) {
      if (this.data.isNoMore || this.data.isLoading) {
        return;
      }

      const watchCore = getWatchCore();
      const keyword = this.data.keyword;
      this.setData({
        isLoading: true,
      });
      let tagId = this.data.currentTagId;

      if (keyword) {
        tagId = '';
      }

      try {
        const res = await watchCore.product.getProductListByTagId({
          tagId,
          keyword,
          pageNumber: this.data.pageNumber,
          pageSize: this.data.pageSize,
        });
        const { totalItems = 0, contents = [], totalPages, pageNumber } = res;
        console.info('getProductListByTagId 商品列表', res);

        this.setData({
          total: totalItems,
          pageNumber,
        });
        if (isFirst) {
          this.setData({
            products: this.handleProducts(contents),
          });
        } else {
          this.setData({
            products: this.handleProducts([...this.data.products, ...contents]),
          });
        }

        this.setData({
          isNoMore: pageNumber >= totalPages,
        });
      } catch (e) {}

      if (isFirst) {
        this.setData({
          scrollTop: 0,
        });
      }

      this.setData({
        isLoading: false,
      });

      this.checkScrollList();
    },

    /**
     * 0.5-5 秒内随机延迟后刷新当前整个列表
     */
    async sleepRefreshCurrentList() {
      const sleepSeond = Number(randomSecond(500, 5000).toFixed(0));
      await sleep(sleepSeond);
      this.setData({
        isLoading: true,
        isNoMore: false,
      });
      const watchCore = getWatchCore();

      if (this.data.currentTagId || this.data.keyword) {
        try {
          let tagId = this.data.currentTagId;
          if (this.data.keyword) {
            tagId = '';
          }
          const pageSize = this.data.products.length < 10 ? 10 : this.data.products.length;
          const res = await watchCore.product.getProductListByTagId({
            tagId,
            keyword: this.data.keyword,
            pageNumber: 1,
            pageSize,
          });
          const { totalItems = 0, contents = [] } = res;
          console.info('sleepRefreshCurrentList tag 商品列表', res);
          this.setData({
            total: totalItems,
            products: contents,
          });
        } catch (e) {}
      } else {
        try {
          const count = this.data.products.length <= 0 ? 10 : this.data.products.length;
          const res = await watchCore.product.getProductListByShowId({
            count,
          });
          console.info('sleepRefreshCurrentList normal 商品列表', res);
          const { content, total } = res;
          this.setData({
            total: total,
            products: content,
          });
        } catch (e) {}
      }

      this.setData({
        isKeywordSearch: !!this.data.keyword,
      });

      this.setData({
        isLoading: false,
      });

      this.checkScrollList();
    },

    needSleepRefresh() {
      return !!(this.data.currentTagId || this.data.keyword);
    },

    async checkScrollList() {
      // 滚动条消失时需要获取下一批数据，避免无法滚动
      const wrapRes = await this.getSizeInfo('.c-product-list__scroll-view');
      const contentRes = await this.getSizeInfo('.c-product-list__product-list');

      const canScroll = wrapRes.height < contentRes.height;
      if (!canScroll) {
        this.getProductList();
      }
    },

    getSizeInfo(selector: string): Promise<any> {
      return new Promise<any>(resolve => {
        this.createSelectorQuery()
          .select(selector)
          .fields(
            {
              size: true,
              scrollOffset: true,
            },
            res => {
              resolve(res);
            },
          )
          .exec();
      });
    },

    /**
     * 处理列表排序、去重
     * @param {Array} products 商品列表
     */
    handleProducts(products: ProductData[] = []) {
      let newProducts = [...products];
      const pIds: Record<number, boolean> = {};
      newProducts = newProducts.filter(good => {
        // 去重
        if (pIds[good.productId]) {
          return false;
        }
        pIds[good.productId] = true;
        // 去除不在架的商品
        return Number(good.status) === 1;
      });
      // 排序
      newProducts.sort((good1, good2) => {
        return good1.showId > good2.showId ? -1 : 1;
      });
      return newProducts;
    },

    // 操作1 - 上架商品
    handleOnShelfProduct(data: ProductEventsRelation[ProductEvents.OnShelfProduct]) {
      if (this.needSleepRefresh()) {
        this.sleepRefreshCurrentList();
        return;
      }

      const productData = data.productData;

      this.setData({
        total: this.data.total + 1,
      });
      const products = this.data.products;
      let newProducts = [...products];
      const len = products.length;

      if (len === 0) {
        newProducts.push(productData);
        this.setData({
          products: newProducts,
        });
        return;
      }
      // 上架的商品 showId 小于最后一个
      let pushInList = true;
      if (productData.showId < products[len - 1].showId) {
        this.setData({
          isNoMore: false,
        });
        pushInList = false;
      }

      newProducts = products.map(item => {
        return {
          ...item,
          showId: item.showId >= productData.showId ? item.showId + 1 : item.showId,
        };
      });

      if (pushInList) {
        newProducts = [productData, ...products];
      }
      this.setData({
        products: this.handleProducts(newProducts),
      });
    },

    // 操作2 - 下架商品
    // 操作3 - 删除商品
    handleOffShelfAndDel(
      data:
        | ProductEventsRelation[ProductEvents.OffShelfProduct]
        | ProductEventsRelation[ProductEvents.DeleteProduct],
    ) {
      if (this.needSleepRefresh()) {
        this.sleepRefreshCurrentList();
        return;
      }
      const productData = data.productData;

      this.setData({
        total: this.data.total - 1,
      });
      const products = this.data.products;
      let newProducts = [...products];
      const inProducts = this.isInProducts(productData);
      if (inProducts) {
        const gindex = products.findIndex(item => item.productId === productData.productId);
        newProducts = products.map((item, index) => {
          return {
            ...item,
            showId: index < gindex ? item.showId - 1 : item.showId,
          };
        });
        this.setData({
          products: newProducts.filter(item => item.productId !== productData.productId),
        });
      } else {
        this.setData({
          products: products.map(item => {
            return {
              ...item,
              showId: item.showId - 1,
            };
          }),
        });
      }

      this.checkScrollList();
    },

    // 操作4 - 添加商品
    handleAddProduct(data: ProductEventsRelation[ProductEvents.AddProduct]) {
      if (this.needSleepRefresh()) {
        this.sleepRefreshCurrentList();
        return;
      }
      this.setData({
        total: this.data.total + 1,
        products: [data.productData, ...this.data.products],
      });
    },

    // 操作5 - 修改商品
    handleChangeProduct(data: ProductEventsRelation[ProductEvents.ChangeProduct]) {
      if (this.needSleepRefresh()) {
        this.sleepRefreshCurrentList();
        return;
      }
      const productData = data.productData;
      const index = this.data.products.findIndex(item => item.productId === productData.productId);
      // 在列表里，直接更新
      if (index !== -1) {
        const products = [...this.data.products];
        products[index] = productData;
        this.setData({
          products,
        });
      }
    },

    // 操作6 - 上移商品
    // 操作7 - 下移商品
    handleMoveProduct(data: ProductEventsRelation[ProductEvents.MoveProduct]) {
      if (this.needSleepRefresh()) {
        this.sleepRefreshCurrentList();
        return;
      }
      let index1 = -1;
      let index2 = -1;
      const productDatas = data.productData;
      for (let i = 0; i < this.data.products.length; i++) {
        const item = this.data.products[i];
        if (item.productId === productDatas[0].productId) {
          index1 = i;
        }
        if (item.productId === productDatas[1].productId) {
          index2 = i;
        }
        if (index1 !== -1 && index2 !== -1) {
          break;
        }
      }
      const isInProducts = index1 !== -1 || index2 !== -1;
      if (!isInProducts) {
        return;
      }
      const newList = this.handleProducts([...productDatas, ...this.data.products]);
      this.setData({
        products: newList,
      });
    },

    // 操作15 - 修改排序
    handleChangeRank(data: ProductEventsRelation[ProductEvents.ChangeRankProduct]) {
      if (this.needSleepRefresh()) {
        this.sleepRefreshCurrentList();
        return;
      }
      const productData = data.productData;
      const isInProduct = this.data.products.some(item => {
        // 改动的商品在当前列表
        if (item.productId === productData.productId) {
          return true;
        }

        // 改动的商品之后就在当前列表
        if (item.showId <= productData.showId) {
          return true;
        }
        return false;
      });

      if (isInProduct) {
        this.sleepRefreshCurrentList();
      }
    },

    // 推送商品
    handlePushProduct(data: ProductEventsRelation[ProductEvents.PushProduct]) {
      // 切换商品推送时，清空热卖中的显示
      this.setData({
        productClickTimesData: {
          productId: data.productData.productId,
          times: 0,
        } as ProductClickTimesData,
        currentPushProductId: data.productData.productId,
      });
    },
    // 聊天室商品点击次数
    handleProductClickTimes(data: ProductEventsRelation[ProductEvents.ProductClickTimes]) {
      if (data.productId === this.data.currentPushProductId) {
        this.setData({
          productClickTimesData: data,
        });
      }
    },

    isInProducts(good: ProductData) {
      return this.data.products.some(item => item.productId === good.productId);
    },

    onScrolltolower() {
      this.getProductList();
    },
  },
});
