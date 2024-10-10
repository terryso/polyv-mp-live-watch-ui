/**
 * 初始响应
 */
export interface InitialResponse<ItemType extends object> {
  /**
   * 数据
   */
  data: ItemType[] | null | undefined;
  /**
   * 是否为第一页数据
   */
  reachedHeadBoundary?: boolean;
  /**
   * 是否为最后一页数据
   */
  reachedFootBoundary?: boolean;
}

/**
 * 数据源
 */
export interface DataSource<
  ItemType extends object,
  ItemKey extends keyof ItemType = keyof ItemType,
> {
  /**
   * 获取初始数据
   */
  loadInitialData: () => Promise<InitialResponse<ItemType>>;
  /**
   * 获取下一页数据
   */
  loadNextData: (ref: ItemType[ItemKey]) => Promise<ItemType[] | null | undefined>;
  /**
   * 获取上一页数据
   */
  loadPreviousData: (ref: ItemType[ItemKey]) => Promise<ItemType[] | null | undefined>;
}

export type ErrorType = unknown | null;

/**
 * 边界状态，即头部或尾部的状态
 */
export interface BoundaryState {
  /**
   * 异常信息，null 表示无异常
   */
  error: ErrorType;
  /**
   * 是否已达到边界
   */
  isBoundary: boolean;
  /**
   * 是否正在加载中
   */
  isLoading: boolean;
}

/**
 * 主体状态
 */
export interface MainState {
  /**
   * 异常信息，null 表示无异常
   */
  error: ErrorType;
  /**
   * 是否正在加载中
   */
  isLoading: boolean;
  /**
   * 是否空数据
   */
  isEmpty: boolean;
}

/**
 * 渲染的位置
 */
export enum RenderPosition {
  /**
   * 列表主体
   */
  Main = 'main',
  /**
   * 列表头部
   */
  Head = 'head',
  /**
   * 列表尾部
   */
  Foot = 'foot',
}

export type BoundaryPosition = RenderPosition.Head | RenderPosition.Foot;

/**
 * 虚拟滚动参数
 */
export interface VirtualListOptions<
  ItemType extends object,
  ItemKey extends keyof ItemType = keyof ItemType,
> {
  /**
   * 组件实例
   */
  componentInstance:
    | WechatMiniprogram.Page.TrivialInstance
    | WechatMiniprogram.Component.TrivialInstance;
  /**
   * <scroll-view> 的 id
   */
  scrollViewId: string;
  /**
   * <scroll-view> 属性更新
   */
  scrollViewAttributesChange?: (attributes: ScrollViewAttributes) => void;
  /**
   * 数据源
   */
  dataSource: DataSource<ItemType, ItemKey>;
  /**
   * 数据项中可作为唯一标识的属性名
   */
  itemKey: ItemKey;
  /**
   * 渲染数据更新回调
   * @param itemList 新的渲染数据
   * @param callback 渲染完成回调
   */
  itemListUpdate?: (itemList: ItemType[], callback: () => void) => void;
  /**
   * 最大渲染的数据项节点数。默认为 100
   */
  maxItemCount?: number;
  /**
   * 默认视图。'head' 表示开头，'foot' 表示末尾
   */
  defaultView?: 'head' | 'foot';
  /**
   * 头部状态更新
   */
  headStateChange?: (state: BoundaryState) => void;
  /**
   * 尾部状态更新
   */
  footStateChange?: (state: BoundaryState) => void;
}

/**
 * 元素边界类型
 */
export interface ElementBoundingClientRectType {
  /** 节点的高度 */
  height: number;
}

/**
 * 滚动视图数据
 */
export interface ScrollData {
  /** 滚动距离 */
  scrollTop: number;
  /** 滚动条高度 */
  scrollHeight: number;
}

export interface AddBoundaryResult {
  /** 是否追加 */
  isAdd: boolean;
  /** 是否保持默认视图 */
  isKeepDefaultView: boolean;
}

export interface ScrollViewAttributes {
  scrollIntoView: string | null;
  scrollTop: number | null;
}
