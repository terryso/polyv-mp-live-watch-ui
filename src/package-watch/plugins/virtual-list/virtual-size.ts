import { ElementBoundingClientRectType, ScrollData } from './types';
import { VirtualList } from './virtual-list';

export class VirtualSize<ItemType extends object, ItemKey extends keyof ItemType> {
  constructor(protected _getVirtualList: () => VirtualList<ItemType, ItemKey>) {}

  /**
   * 滚动数据
   */
  protected _scrollData: ScrollData = {
    scrollTop: 0,
    scrollHeight: 0,
  };

  /**
   * 记录滚动数据
   * @param scrollData 滚动数据
   */
  public recordScrollData(scrollData: Partial<ScrollData>): void {
    this._scrollData = Object.assign(this._scrollData, scrollData);
  }

  /**
   * 获取滚动数据
   * @param key 数据字段
   */
  public getScrollData<K extends keyof ScrollData>(key: K): ScrollData[K] {
    return this._scrollData[key];
  }

  /**
   * 容器尺寸
   */
  protected _containerRect: ElementBoundingClientRectType = {
    height: 0,
  };

  /**
   * 记录容器尺寸
   * @param data 尺寸
   */
  public recordContainerRect(data: Partial<ElementBoundingClientRectType>): void {
    this._containerRect = Object.assign(this._containerRect, data);
  }

  /**
   * 获取容器尺寸
   */
  public getContainerRect<K extends keyof ElementBoundingClientRectType>(
    key: K,
  ): ElementBoundingClientRectType[K] {
    return this._containerRect[key];
  }

  public reset(): void {
    this._scrollData = {
      scrollTop: 0,
      scrollHeight: 0,
    };
  }
}
