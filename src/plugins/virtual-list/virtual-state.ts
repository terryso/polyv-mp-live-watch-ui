import { BoundaryPosition, BoundaryState, ErrorType, MainState, RenderPosition } from './types';
import { VirtualList } from './virtual-list';

export type StateActions<
  R = Promise<void>,
  Position extends RenderPosition = RenderPosition,
> = Record<Position, () => R>;

export function getDefBoundaryState(): BoundaryState {
  return {
    error: null,
    isBoundary: false,
    isLoading: false,
  };
}

/**
 * 虚拟列表状态控制器
 */
export class VirtualState<ItemType extends object, ItemKey extends keyof ItemType> {
  constructor(protected _getVirtualList: () => VirtualList<ItemType, ItemKey>) {}

  protected _defMainStatus = (): MainState => ({
    error: null,
    isLoading: false,
    isEmpty: false,
  });

  /**
   * 主体状态
   */
  protected _mainState: MainState = this._defMainStatus();

  /**
   * 获取主体状态
   */
  public getMainState(): MainState;
  public getMainState<K extends keyof MainState>(key: K): MainState[K];
  public getMainState<K extends keyof MainState>(key?: K): MainState | MainState[K] {
    if (key) {
      return this._mainState[key];
    }

    return {
      ...this._mainState,
    };
  }

  /**
   * 设置主体状态
   * @param key
   * @param value
   */
  protected _setMainState<K extends keyof MainState>(key: K, value: MainState[K]): Promise<void> {
    return new Promise<void>(resolve => {
      this._mainState[key] = value;
      resolve();
    });
  }

  /**
   * 重置主体状态
   */
  protected _resetMainState(): Promise<void> {
    return new Promise<void>(resolve => {
      this._mainState = this._defMainStatus();
      resolve();
    });
  }

  /**
   * 设置主体空状态
   * @param isEmpty 是否为无数据状态。
   */
  public setMainEmpty(isEmpty: boolean): Promise<void> {
    return new Promise<void>(resolve => {
      (async () => {
        await this._setMainState('isEmpty', isEmpty);
        resolve();
      })();
    });
  }

  /**
   * 获取当前数据列表是否为空。
   * @returns 当前数据列表是否为空。
   */
  public isEmpty(): boolean {
    return this.getMainState('isEmpty');
  }

  /**
   * 头部状态
   */
  protected _headState: BoundaryState = getDefBoundaryState();

  /**
   * 获取头部状态
   */
  public getHeadState(): BoundaryState;
  public getHeadState<K extends keyof BoundaryState>(key: K): BoundaryState[K];
  public getHeadState<K extends keyof BoundaryState>(key?: K): BoundaryState | BoundaryState[K] {
    if (key) {
      return this._headState[key];
    }

    return {
      ...this._headState,
    };
  }

  public callbackHeadStateChange() {
    const virtualList = this._getVirtualList();
    if (virtualList.options.headStateChange) {
      virtualList.options.headStateChange(this.getHeadState());
    }
  }

  /**
   * 设置头部状态
   * @param key
   * @param value
   */
  protected _setHeadState<K extends keyof BoundaryState>(
    key: K,
    value: BoundaryState[K],
  ): Promise<void> {
    return new Promise<void>(resolve => {
      this._headState[key] = value;
      this.callbackHeadStateChange();
      resolve();
    });
  }

  /**
   * 重置头部状态
   */
  protected _resetHeadState(): Promise<void> {
    return new Promise<void>(resolve => {
      this._headState = getDefBoundaryState();
      this.callbackHeadStateChange();
      resolve();
    });
  }

  /**
   * 尾部状态
   */
  protected _footState: BoundaryState = getDefBoundaryState();

  /**
   * 获取尾部状态
   */
  public getFootState(): BoundaryState;
  public getFootState<K extends keyof BoundaryState>(key: K): BoundaryState[K];
  public getFootState<K extends keyof BoundaryState>(key?: K): BoundaryState | BoundaryState[K] {
    if (key) {
      return this._footState[key];
    }

    return {
      ...this._footState,
    };
  }

  public callbackFootStateChange() {
    const virtualList = this._getVirtualList();
    if (virtualList.options.footStateChange) {
      virtualList.options.footStateChange(this.getFootState());
    }
  }

  /**
   * 设置尾部状态
   * @param key
   * @param value
   */
  protected _setFootState<K extends keyof BoundaryState>(
    key: K,
    value: BoundaryState[K],
  ): Promise<void> {
    return new Promise<void>(resolve => {
      this._footState[key] = value;
      this.callbackFootStateChange();
      resolve();
    });
  }

  /**
   * 重置尾部状态
   */
  protected _resetFootState(): Promise<void> {
    return new Promise<void>(resolve => {
      this._footState = getDefBoundaryState();
      this.callbackFootStateChange();
      resolve();
    });
  }

  /**
   * 获取指定位置是否已到达边界。
   * @param position 位置。
   * @returns 是否到达边界。
   */
  public reachedBoundary(position: BoundaryPosition): boolean {
    if (this.isEmpty()) {
      return true;
    }
    if (position === RenderPosition.Head) {
      return this.getHeadState('isBoundary');
    }
    return this.getFootState('isBoundary');
  }

  /**
   * 获取指定位置是否异常
   * @param position 位置
   */
  public positionIsError(position: RenderPosition): boolean {
    const actions: StateActions<boolean> = {
      [RenderPosition.Main]: () => !!this.getMainState('error'),
      [RenderPosition.Head]: () => !!this.getHeadState('error'),
      [RenderPosition.Foot]: () => !!this.getFootState('error'),
    };
    return actions[position]();
  }

  public setPositionError(position: RenderPosition, error: ErrorType): Promise<void> {
    const actions: StateActions = {
      [RenderPosition.Main]: () => this._setMainState('error', error),
      [RenderPosition.Head]: () => this._setHeadState('error', error),
      [RenderPosition.Foot]: () => this._setFootState('error', error),
    };
    return actions[position]();
  }

  public setPositionLoading(position: RenderPosition, isLoading: boolean): Promise<void> {
    const actions: StateActions = {
      [RenderPosition.Main]: () => this._setMainState('isLoading', isLoading),
      [RenderPosition.Head]: () => this._setHeadState('isLoading', isLoading),
      [RenderPosition.Foot]: () => this._setFootState('isLoading', isLoading),
    };
    return actions[position]();
  }

  /**
   * 设置边界状态
   * @param position 位置
   * @param isBoundary 是否边界
   */
  public setBoundaryState(position: BoundaryPosition, isBoundary: boolean): Promise<void> {
    const actions: StateActions<Promise<void>, BoundaryPosition> = {
      [RenderPosition.Head]: () => this._setHeadState('isBoundary', isBoundary),
      [RenderPosition.Foot]: () => this._setFootState('isBoundary', isBoundary),
    };
    return actions[position]();
  }

  /**
   * 重置所有状态
   */
  public async reset(): Promise<void> {
    await Promise.all([this._resetMainState(), this._resetHeadState(), this._resetFootState()]);
  }
}
