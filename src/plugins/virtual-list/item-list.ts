import { VirtualList } from './virtual-list';

/**
 * 数据项列表类（用于给外部访问虚拟列表组件内的数据项）。
 */
export class ItemList<ItemType extends object, ItemKey extends keyof ItemType> {
  /**
   * 数据项列表类构造函数。
   * @param getItem 获取第 i 个数据项的方法。
   * @param getLength 获取数据项总数的方法。
   */
  constructor(protected _getVirtualList: () => VirtualList<ItemType, ItemKey>) {}

  /**
   * 数据项。
   */
  protected _itemList: ItemType[] = [];

  /**
   * 获取数据项总数。
   */
  get length() {
    return this._itemList.length;
  }

  /**
   * 获取第 i 个数据项的拷贝。
   * @param i 数据项序号。
   * @returns 第 i 个数据项的拷贝。
   */
  public get(i: number): ItemType | undefined {
    const item = this._itemList[i];
    return item;
  }

  /**
   * 获取第一个数据项的拷贝。
   * @returns 第一个数据项的拷贝。
   */
  public first(): ItemType | undefined {
    return this.get(0);
  }

  /**
   * 获取最后一个数据项的拷贝。
   * @returns 最后一个数据项的拷贝。
   */
  public last(): ItemType | undefined {
    return this.get(this.length - 1);
  }

  public getItems(): ItemType[] {
    return this._itemList;
  }

  /**
   * 尾部插入数据
   * @param data 数据
   * @returns 渲染完成时回调 Promise
   */
  public pushItems(data: ItemType[]): Promise<void> {
    const newItemList = [...this._itemList, ...data];
    return this.setItems(newItemList);
  }

  /**
   * 设置数据列表
   * @param data 数据列表
   * @returns 渲染完成时回调 Promise
   */
  public setItems(data: ItemType[]): Promise<void> {
    return new Promise<void>(resolve => {
      this._itemList = data;
      const itemListUpdate = this.virtualList.options.itemListUpdate;
      if (typeof itemListUpdate === 'function') {
        itemListUpdate.call(this.virtualList, this._itemList, () => {
          // console.log('items 渲染完成');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  /**
   * 根据下标设置数据
   * @param index 下标
   * @param data 数据
   */
  public setItemByIndex(index: number, data: ItemType): Promise<void> {
    this._itemList[index] = data;
    return this.setItems(this._itemList);
  }

  /**
   * 删除节点
   * @param index 删除开始下标
   * @param deleteCount 删除数量，默认：1
   */
  public async spliceItem(index: number, deleteCount = 1): Promise<ItemType[]> {
    const deleteList = this._itemList.splice(index, deleteCount);
    await this.setItems(this._itemList);
    return deleteList;
  }

  public reset(): Promise<void> {
    return this.setItems([]);
  }

  get virtualList() {
    return this._getVirtualList();
  }
}
