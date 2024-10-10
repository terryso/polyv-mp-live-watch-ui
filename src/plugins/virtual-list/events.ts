import { RenderPosition } from './types';

export enum VirtualListEvent {
  /**
   * 设置滚动距离
   */
  SetScrollTop = 'set-scroll-top',
  /**
   * 数据项移除
   */
  ItemRemove = 'item-remove',
  /**
   * 数据项更新
   */
  ItemUpdate = 'item-update',
  /**
   * 单次渲染完成
   */
  Rendered = 'rendered',
  /**
   * 实例销毁之前
   */
  BeforeDestroy = 'before-destroy',
}

export type VirtualListEventRelations<ItemType extends object = Record<string, any>> = {
  [VirtualListEvent.SetScrollTop]: {
    /**
     * 滚动距离
     */
    scrollTop: number;
  };

  [VirtualListEvent.ItemRemove]: {
    /**
     * 事件相关的数据项。
     */
    itemList: ItemType[];
  };

  [VirtualListEvent.Rendered]: {
    /**
     * 渲染位置。
     */
    position: RenderPosition;
    /**
     * 本次渲染的数据项。
     */
    itemList: ItemType[];
  };

  [VirtualListEvent.ItemUpdate]: {
    /**
     * 旧数据。
     */
    oldData: ItemType;
    /**
     * 新数据。
     */
    newData: ItemType;
  };
};
