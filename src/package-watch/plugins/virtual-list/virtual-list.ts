import { EventEmitter } from '@polyv/utils/es/event';
import { ItemList } from './item-list';
import {
  AddBoundaryResult,
  BoundaryPosition,
  InitialResponse,
  RenderPosition,
  ScrollViewAttributes,
  VirtualListOptions,
} from './types';
import { VirtualSize } from './virtual-size';
import { VirtualState } from './virtual-state';
import { VirtualListEvent, VirtualListEventRelations } from './events';
import { debounce, idPrefix } from './utils';

export class VirtualList<
  ItemType extends object = Record<string, any>,
  ItemKey extends keyof ItemType = keyof ItemType,
> {
  /**
   * 组件选项
   */
  public options: VirtualListOptions<ItemType, ItemKey>;

  /**
   * 事件触发器
   */
  public readonly eventEmitter = new EventEmitter<
    VirtualListEventRelations<ItemType>,
    VirtualListEvent
  >();

  /**
   * 本组件存在清空数据这个操作。
   * 如果在清空前，某些请求已经发出，并且在清空后才响应，
   * 响应回来的数据就不应该再渲染到界面上。
   * 所以每次清空数据之后都生成新的批次 id，去区分是不是同一批数据。
   */
  protected _batchId = Date.now();

  /**
   * 是否已销毁，销毁后不能再次初始化。
   */
  protected _destroyed = false;

  /**
   * 是否正在加载数据。
   * 由于性能上的考虑，除非数据加载完，否则不会移除 loading 的状态和节点，
   * 所以需要有一个字段记录是否确实正在加载数据。
   */
  private __isLoading?: boolean;

  /**
   * 内部数据项的访问器。
   */
  public readonly items = new ItemList(() => this);

  public get _itemList() {
    return this.items.getItems();
  }

  /**
   * 状态控制器
   */
  public readonly state = new VirtualState(() => this);

  /**
   * 尺寸控制器
   */
  public readonly size = new VirtualSize(() => this);

  constructor(options: VirtualListOptions<ItemType, ItemKey>) {
    this.options = options;
    this.changeScrollViewAttributes();
  }

  /**
   * 回调滚动事件
   */
  public scrollEvent(event: WechatMiniprogram.ScrollViewScroll) {
    this.size.recordScrollData({
      scrollTop: event.detail.scrollTop,
      scrollHeight: event.detail.scrollHeight,
    });
    this.checkPositionDebounce();
  }

  /**
   * 安装组件
   */
  public setup(): void {
    this._init();
  }

  /**
   * 最大渲染的数据项节点数。
   */
  protected get _maxItemCount() {
    return this.options.maxItemCount ?? 100;
  }

  /**
   * 销毁组件
   */
  public destroy(): void {
    if (this._destroyed) {
      return;
    }
    this.eventEmitter.emit(VirtualListEvent.BeforeDestroy);
    this._destroyed = true;
    this.eventEmitter.destroy();
  }

  /**
   * 获取 <scroll-view> 数据
   */
  public getScrollViewData(): Promise<{
    clientHeight: number;
    scrollTop: number;
    scrollHeight: number;
  }> {
    return new Promise(resolve => {
      const query = wx.createSelectorQuery().in(this.options.componentInstance);
      query.select(this.options.scrollViewId).fields(
        {
          size: true,
          scrollOffset: true,
        },
        result => {
          this.size.recordContainerRect({
            height: result.height,
          });
          this.size.recordScrollData({
            scrollTop: result.scrollTop,
            scrollHeight: result.scrollHeight,
          });

          resolve({
            clientHeight: result.height,
            scrollTop: result.scorllTop,
            scrollHeight: result.scrollHeight,
          });
        },
      );
      query.exec();
    });
  }

  private __currentScrollViewAttributes: ScrollViewAttributes = {
    scrollTop: null,
    scrollIntoView: null,
  };

  /**
   * 设置 <scroll-view> 的属性参数
   * @param attributes 新的属性参数
   */
  public changeScrollViewAttributes(attributes: Partial<ScrollViewAttributes> = {}): void {
    if (this.options.scrollViewAttributesChange) {
      const newAttributes = Object.assign({}, this.__currentScrollViewAttributes, attributes);
      this.options.scrollViewAttributesChange(newAttributes);
      this.__currentScrollViewAttributes = newAttributes;
    }
  }

  /**
   * 滚动到列表头部。
   */
  public scrollToHead(): void {
    this._gotoScrollTop(0);
  }

  /**
   * 滚到最底部
   */
  public async scrollToFoot(): Promise<void> {
    const { clientHeight, scrollHeight } = await this.getScrollViewData();
    this._gotoScrollTop(scrollHeight - clientHeight);
  }

  /**
   * 设置滚动距离
   * @param scorllTop
   */
  protected _gotoScrollTop(scrollTop: number): void {
    this.changeScrollViewAttributes({
      scrollTop,
    });
  }

  /**
   * 设置 scroll-into-view
   * @param id 节点 id，不带前缀
   */
  protected _gotoScrollIntoView(id: string): void {
    this.changeScrollViewAttributes({
      scrollIntoView: idPrefix + id,
    });
  }

  /**
   * 获取节点数据中的 id
   * @param itemData 节点数据
   */
  protected _getItemId(itemData: ItemType): ItemType[ItemKey] {
    const itemKey = this.options.itemKey;
    return itemData[itemKey];
  }

  /**
   * 加载并渲染初始数据。
   */
  protected async _init(): Promise<void> {
    if (this._destroyed) {
      throw new Error('This component has been destroyed.');
    }

    // 加载初始数据，显示主位置 loading
    await this.state.setPositionLoading(RenderPosition.Main, true);

    let res: InitialResponse<ItemType> | null = null;
    let error: unknown;

    try {
      res = await this.options.dataSource.loadInitialData();
    } catch (e) {
      error = e;
    } finally {
      // 加载完成后（不管成功、失败），都要移除 loading
      await this.state.setPositionLoading(RenderPosition.Main, false);
    }

    if (this._destroyed) {
      return;
    }

    if (error) {
      // 加载异常，渲染错误界面
      await this.state.setPositionError(RenderPosition.Main, error);
      return;
    }

    if (res == null || res.data == null || !res.data.length) {
      // 初始数据为空，则认为无数据，渲染空数据界面
      await this.state.setMainEmpty(true);
      return;
    }

    const data = res.data;
    const reachedHeadBoundary = res.reachedHeadBoundary;
    const reachedFootBoundary = res.reachedFootBoundary;

    await this.state.setMainEmpty(false);

    await this.items.pushItems(data);

    if (reachedHeadBoundary === true) {
      await this.state.setBoundaryState(RenderPosition.Head, true);
    }
    if (reachedFootBoundary === true) {
      await this.state.setBoundaryState(RenderPosition.Foot, true);
    }

    if (this.options.defaultView === 'foot') {
      this.scrollToFoot();
    }

    setTimeout(() => {
      this._emitRenderedEvent(RenderPosition.Main, data);
    }, 0);
  }

  /**
   * 重置组件状态。
   */
  protected async _reset(): Promise<void> {
    this._batchId = Date.now();
    await this.state.reset();
    await this.items.reset();
    this.size.reset();
  }

  /**
   * 刷新数据（重新加载）。
   */
  public async refresh(): Promise<void> {
    await this._reset();
    await this._init();
  }

  /**
   * 清空所有数据项，进入当前无数据的状态。
   */
  public async clear(): Promise<void> {
    await this._reset();
    await this.state.setMainEmpty(true);
  }

  /**
   * 检查当前滚动位置，如果在数据预读区间，则加载数据。
   * @param fromFetch 是否来自 _fetch 的调用。
   */
  protected async _checkPosition(): Promise<void> {
    if (this.__isLoading) {
      return;
    }

    if (this.isNearBottom()) {
      await this._fetchNext();
    } else if (this.isNearTop()) {
      await this._fetchPrevious();
    }
  }

  public checkPositionDebounce = debounce(this._checkPosition.bind(this), 500);

  /**
   * 在渲染前后，保持当前可视区域不变。
   * @param render 渲染函数
   */
  protected async _keepView(
    render: () => Promise<void>,
    position: BoundaryPosition,
  ): Promise<void> {
    let targetId: string | null = null;

    if (position === RenderPosition.Head && this._itemList.length) {
      targetId = this._getItemId(this._itemList[0]) as unknown as string;
    }

    await render();

    if (!targetId) {
      return;
    }

    if (position === RenderPosition.Head) {
      this._gotoScrollIntoView(targetId);
    }
  }

  /**
   * 加载数据并渲染数据。
   * @param position 渲染位置。
   * @param loadData 加载数据的函数。
   * @param updateAndRenderData 同步数据变化并渲染数据。
   * @returns promise。
   */
  protected async _fetch(
    position: RenderPosition.Head | RenderPosition.Foot,
    loadData: () => Promise<ItemType[] | null | undefined>,
    updateAndRenderData: (data: ItemType[]) => Promise<void>,
  ): Promise<void> {
    if (
      this.__isLoading ||
      this.state.reachedBoundary(position) ||
      this.state.positionIsError(position)
    ) {
      return;
    }

    await this.state.setPositionLoading(position, true);

    let data: ItemType[] | null | undefined;
    let error: unknown;

    this.__isLoading = true;
    const batchId = this._batchId;
    try {
      // 根据第一条数据的 key 值加载上一页数据
      data = await loadData();
    } catch (e) {
      error = e;
    }

    if (batchId !== this._batchId || this._destroyed) {
      this.__isLoading = false;
      return;
    }

    if (error) {
      await this.state.setPositionLoading(position, false);
      await this.state.setPositionError(position, error);
      this.__isLoading = false;
      return;
    }

    if (data == null || !data.length) {
      // 没有数据时则认为已经到达数据边界
      await this.state.setPositionLoading(position, false);
      await this.state.setBoundaryState(position, true);
      this.__isLoading = false;
      return;
    }

    await this._keepView(async () => {
      await updateAndRenderData(data as ItemType[]);
    }, position);

    // 由于节点渲染时异步的，因此需要在节点选完完成后才设置加载完成
    this.__isLoading = false;
  }

  /**
   * 触发单次渲染完成事件。
   * @param position 渲染位置。
   * @param data 渲染的数据项。
   */
  protected _emitRenderedEvent(position: RenderPosition, data: ItemType[]): void {
    // 触发单次渲染完成事件
    this.eventEmitter.emit(VirtualListEvent.Rendered, {
      position,
      itemList: data.slice(),
    });
  }

  /**
   * 更新并渲染头部数据。
   * @param data 数据。
   */
  protected async _updateAndRenderPrevious(data: ItemType[]): Promise<void> {
    // data 本身的数据量较大时，为了保持最大消息量不变，只截取前面的数据
    if (data.length > this._maxItemCount) {
      data = data.slice(0, this._maxItemCount);
    }

    // 超出最大数据量时，裁掉尾部的超出数据
    const overflow = this._itemList.length + data.length - this._maxItemCount;
    if (overflow > 0) {
      const overflowItems = this._itemList.splice(this._itemList.length - overflow, overflow);

      // 触发数据移除事件
      this.eventEmitter.emit(VirtualListEvent.ItemRemove, {
        itemList: overflowItems,
      });

      // 因为裁掉了尾部的数据，尾部必然没到边界，要更新状态
      await this.state.setBoundaryState(RenderPosition.Foot, false);
    }

    const newItemList = data.concat(this._itemList);
    await this.items.setItems(newItemList);
  }

  /**
   * 获取上一页数据。
   * @returns promise。
   */
  protected async _fetchPrevious(): Promise<void> {
    return this._fetch(
      RenderPosition.Head,
      async () => {
        const firstItem = this._itemList[0];
        if (!firstItem) {
          return;
        }
        return this.options.dataSource.loadPreviousData(this._getItemId(firstItem));
      },
      this._updateAndRenderPrevious.bind(this),
    );
  }

  /**
   * 更新并渲染尾部数据。
   * @param data 数据。
   */
  protected async _updateAndRenderNext(data: ItemType[]): Promise<void> {
    // data 本身的数据量较大时，为了保持最大消息量不变，只截取后面的数据
    if (data.length > this._maxItemCount) {
      data = data.slice(this._maxItemCount);
    }

    const overflow = this._itemList.length + data.length - this._maxItemCount;
    if (overflow > 0) {
      const overflowItems = this._itemList.splice(0, overflow);

      // 触发数据移除事件
      this.eventEmitter.emit(VirtualListEvent.ItemRemove, {
        itemList: overflowItems,
      });

      // 因为裁掉了头部的数据，头部必然没到边界，要更新状态
      await this.state.setBoundaryState(RenderPosition.Head, false);
    }

    const newItemList = this._itemList.concat(data);
    await this.items.setItems(newItemList);

    setTimeout(() => {
      this._emitRenderedEvent(RenderPosition.Foot, data);
    }, 0);
  }

  /**
   * 获取下一页数据。
   * @returns promise。
   */
  protected async _fetchNext(): Promise<void> {
    return this._fetch(
      RenderPosition.Foot,
      async () => {
        const lastItem = this._itemList[this._itemList.length - 1];
        if (!lastItem) {
          return;
        }
        return this.options.dataSource.loadNextData(this._getItemId(lastItem));
      },
      this._updateAndRenderNext.bind(this),
    );
  }

  /**
   * 根据数据项的 id 寻找数据项。
   * @param keyValue key 值。
   * @returns 数据项的索引，如果找不到数据项，则返回 -1。
   */
  protected _findItemIndex(keyValue: ItemType[ItemKey]): number {
    let index = -1;
    for (let i = this._itemList.length - 1; i >= 0; i--) {
      const itemData = this._itemList[i];
      const itemId = this._getItemId(itemData);
      if (itemId === keyValue) {
        index = i;
        break;
      }
    }
    return index;
  }

  /**
   * 更新数据项。
   * @param newData 新数据。
   * @param keyValue 要更新的数据项的 key 值。如果为空，则以 newData 的 key 值为准。
   * @returns 数据项是否在当前列表中。
   */
  public async updateItem(newData: ItemType, keyValue?: ItemType[ItemKey]): Promise<boolean> {
    const index = this._findItemIndex(keyValue ?? this._getItemId(newData));
    if (index === -1) {
      return false;
    }

    const oldData: ItemType = this._itemList[index];

    await this.items.setItemByIndex(index, newData);

    // 触发数据更新事件
    this.eventEmitter.emit(VirtualListEvent.ItemUpdate, {
      oldData,
      newData,
    });

    return true;
  }

  /**
   * 移除数据项。
   * @param keyValue 要移除的数据项的 id。
   * @returns 被移除的数据项。如果数据项不存在，则返回 undefined。
   */
  public async removeItem(keyValue: ItemType[ItemKey]): Promise<ItemType | undefined> {
    const index = this._findItemIndex(keyValue);
    if (index !== -1) {
      let removeItems: ItemType[] = [];
      removeItems = await this.items.spliceItem(index, 1);

      if (this._itemList.length) {
        setTimeout(() => {
          // this._checkPosition(false);
        }, 0);
      } else {
        this.state.setMainEmpty(true);
      }

      // 触发数据移除事件
      this.eventEmitter.emit(VirtualListEvent.ItemRemove, {
        itemList: removeItems,
      });

      return removeItems[0];
    }
    return;
  }

  /**
   * 判定当前是否应保持默认视图位置（最顶或最底）。
   * @returns 判定结果。
   */
  protected _shouldKeepDefaultView(): boolean {
    if (!this._itemList.length) {
      return false;
    }

    if (this.options.defaultView === 'head') {
      return this.isNearTop();
    } else if (this.options.defaultView === 'foot') {
      return this.isNearBottom();
    }

    return false;
  }

  /**
   * 获取指定位置是否已到达边界。
   * @param position 位置。
   * @returns 是否到达边界。
   */
  public reachedBoundary(position: BoundaryPosition): boolean {
    return this.state.reachedBoundary(position);
  }

  /**
   * 追加数据到边界。如果未到达边界，则数据不追加。
   * @param data 数据。
   * @param position 位置。
   * @param keepDefaultView 是否保持默认视图位置。
   * @returns 数据是否已追加。
   */
  public async addBoundaryItems(
    data: ItemType[],
    position: BoundaryPosition,
    keepDefaultView?: boolean,
  ): Promise<AddBoundaryResult> {
    // 不在边界，不处理
    if (!this.state.reachedBoundary(position)) {
      return {
        isAdd: false,
        isKeepDefaultView: false,
      };
    }

    const isEmptyBeforeAdd = this.state.isEmpty();

    const render = async () => {
      const shouldKeepDefaultView = this._shouldKeepDefaultView();

      if (position === RenderPosition.Head) {
        await this._updateAndRenderPrevious(data);
      } else if (position === RenderPosition.Foot) {
        await this._updateAndRenderNext(data);
      } else {
        throw new Error('"position" must be "RenderPosition.Head" or "RenderPosition.Foot".');
      }

      // 无数据状态下，边界状态为 false；
      // 有数据后，边界状态需设为 true
      if (isEmptyBeforeAdd) {
        await this.state.setBoundaryState(RenderPosition.Head, true);
        await this.state.setBoundaryState(RenderPosition.Foot, true);
      }

      if (keepDefaultView && shouldKeepDefaultView) {
        switch (this.options.defaultView) {
          case 'head':
            this.scrollToHead();
            break;

          case 'foot':
            this.scrollToFoot();
            break;
        }
      }

      return !!keepDefaultView && shouldKeepDefaultView;
    };

    let isKeepDefaultView = true;
    if (isEmptyBeforeAdd) {
      await this.state.setMainEmpty(false);
      isKeepDefaultView = await render();
    } else {
      isKeepDefaultView = await render();
    }

    return {
      isAdd: true,
      isKeepDefaultView,
    };
  }

  /**
   * 重置边界状态。
   * @param position 位置。
   */
  public async resetBoundaryState(position: BoundaryPosition): Promise<void> {
    await this.state.setBoundaryState(position, false);
  }

  /**
   * 重置无数据状态、边界状态和错误状态并请求数据（如果不是处在这三个状态，则不请求）。
   * @param position 位置。
   */
  public async retryFetch(position: BoundaryPosition): Promise<void> {
    // 初始数据为空或加载失败，应重新加载初始数据
    if (this.state.isEmpty() || this.state.positionIsError(RenderPosition.Main)) {
      this.refresh();
      return;
    }

    if (!this.state.reachedBoundary(position) && !this.state.positionIsError(position)) {
      return;
    }

    await this.state.setPositionError(position, null);
    await this.state.setBoundaryState(position, false);
    await this.state.setPositionLoading(position, true);

    if (position === RenderPosition.Head) {
      await this._fetchPrevious();
    } else if (position === RenderPosition.Foot) {
      await this._fetchNext();
    }
  }

  /**
   * 是否接近顶部
   */
  public isNearTop(): boolean {
    const scrollTop = this.size.getScrollData('scrollTop');
    return scrollTop <= 50;
  }

  /**
   * 是否接近底部
   */
  public isNearBottom(): boolean {
    const scrollTop = this.size.getScrollData('scrollTop');
    const scrollHeight = this.size.getScrollData('scrollHeight');
    const clientHeight = this.size.getContainerRect('height');
    // 是否在底部(50为误差值)
    const isBottom = scrollTop + clientHeight + 120 >= scrollHeight;
    return isBottom;
  }
}
