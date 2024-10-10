import { type EventEmitter } from '@polyv/utils/es/event';

export type StateTree = Record<string, any>;
export type _DefineStoreOptionsState<S extends StateTree = {}> = {
  state?: () => S;
};
export type _DefineStoreOptionsStaticState<SS extends StateTree = {}> = {
  staticState?: SS;
};

export type GetterMethod<T> = () => T;
export type GetterOptions = Record<string, GetterMethod<any>>;
export type ExtractGetterOptions<G extends GetterOptions = {}> = {
  [key in keyof G]: G[key] extends (...args: any[]) => infer TReturn ? TReturn : never;
};
export type _DefineStoreOptionsGetter<G extends GetterOptions = {}> = {
  getter?: G;
};

export type ActionMethod = (...arg: any[]) => any;
export type ActionOptions = Record<string, ActionMethod>;
export type _DefineStoreOptionsAction<A extends ActionOptions = {}> = {
  actions?: A;
};

export type StoreInstance<
  Id extends string = string,
  S extends StateTree = {},
  SS extends StateTree = {},
  G extends GetterOptions = {},
  A extends ActionOptions = {},
> = Readonly<{
  eventEmitter: EventEmitter<{}, 'state-update'>;
  $id: Id;
  $state: Readonly<S>;
  $staticState: SS;
  $getter: ExtractGetterOptions<G>;
  $actions: A;
  /** 更新状态 */
  $patch(partialState: Partial<S>): void;
  /** 重置状态 */
  $reset(): void;
  /** 获取所有状态 */
  $getAllState(): S & ExtractGetterOptions<G>;
}>;

export type DefineStoreOptions<
  Id extends string = string,
  S extends StateTree = {},
  SS extends StateTree = {},
  G extends GetterOptions = {},
  A extends ActionOptions = {},
> = _DefineStoreOptionsState<S> &
  _DefineStoreOptionsStaticState<SS> &
  _DefineStoreOptionsGetter<G> &
  _DefineStoreOptionsAction<A> &
  ThisType<StoreInstance<Id, S, SS, G, A>>;

export interface StoreDefinition<
  Id extends string = string,
  S extends StateTree = {},
  SS extends StateTree = {},
  G extends GetterOptions = {},
  A extends ActionOptions = {},
> {
  (): StoreInstance<Id, S, SS, G, A>;
}

export type _StoreObjectKey<Id extends string = string> = `${Id}State`;

export type _StoreDefinitionToObject<SD> = SD extends StoreDefinition<infer Id>
  ? {
      readonly [Key in _StoreObjectKey<Id>]: Readonly<
        ReturnType<SD>['$state'] & ReturnType<SD>['$getter']
      >;
    }
  : {};

export type _StoreDefinitionsToObject<A extends any[]> = A extends [infer L, ...infer R]
  ? _StoreDefinitionToObject<L> & _StoreDefinitionsToObject<R>
  : unknown;
