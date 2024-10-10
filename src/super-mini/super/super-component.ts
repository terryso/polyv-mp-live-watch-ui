import { _SuperComponentInstanceComputed, useSetupComputed } from '../computed/computed';
import { StoreDefinition } from '../exports';
import { useSetupComponentGlobalMethod } from '../global/global-methods';
import { useSetupGlobalOptions } from '../global/global-options';
import { TypeBasicDef } from '../prop-utils/types';
import { useSetupStore } from '../store/setup';
import {
  ComputedOptions,
  DataTree,
  ExtractMethodOptions,
  GlobalOptions,
  MergeSuperData,
  MethodOptions,
  _DefineSuperOptionsComputed,
  _DefineSuperOptionsData,
  _DefineSuperOptionsGlobal,
  _DefineSuperOptionsStore,
  destroySuperFinish,
  globalData,
  initSuperFinish,
} from './types';

export type PropertyOptions = Record<string, TypeBasicDef<any>>;
export type ExtractPropertyOptions<P extends PropertyOptions = {}> = {
  [key in keyof P]: P[key] extends TypeBasicDef<infer R> ? R : never;
};
export type _DefineSuperOptionsProperty<P extends PropertyOptions = {}> = {
  properties?: P;
};

type _DefineSuperOptionsMethod<M extends MethodOptions> = {
  methods?: M;
};

/** 原生小程序的类型 */
export type _DefineSuperComponentOptionsOrigin = Partial<WechatMiniprogram.Component.OtherOption> &
  Partial<WechatMiniprogram.Component.Lifetimes>;

export type DefineSuperComponentOptions<
  D extends DataTree = DataTree,
  C extends ComputedOptions = ComputedOptions,
  P extends PropertyOptions = PropertyOptions,
  M extends MethodOptions = MethodOptions,
  G extends GlobalOptions = GlobalOptions,
  StoreDefinitions extends StoreDefinition[] = StoreDefinition[],
> = _DefineSuperOptionsData<D> &
  _DefineSuperOptionsComputed<C> &
  _DefineSuperOptionsProperty<P> &
  _DefineSuperOptionsMethod<M> &
  _DefineSuperOptionsStore<StoreDefinitions> &
  _DefineSuperOptionsGlobal<G> &
  _DefineSuperComponentOptionsOrigin &
  Record<string, any> &
  ThisType<SuperComponentInstance<D, C, P, M, G, StoreDefinitions>>;

/** 组件中的 data 类型 */
export type SuperComponentData<
  D extends DataTree = {},
  C extends ComputedOptions = {},
  P extends PropertyOptions = {},
  G extends GlobalOptions = {},
  StoreDefinitions extends StoreDefinition[] = [],
> = MergeSuperData<D, C, G, StoreDefinitions> & ExtractPropertyOptions<P>;

export type SuperComponentInstance<
  D extends DataTree = {},
  C extends ComputedOptions = {},
  P extends PropertyOptions = {},
  M extends MethodOptions = {},
  G extends GlobalOptions = {},
  StoreDefinitions extends StoreDefinition[] = [],
  Data extends DataTree = SuperComponentData<D, C, P, G, StoreDefinitions>,
  Methods extends MethodOptions = ExtractMethodOptions<M>,
> = WechatMiniprogram.Component.InstanceProperties &
  WechatMiniprogram.Component.InstanceMethods<Data> &
  Methods & {
    data: Data;
  } & _SuperComponentInstanceComputed;

export function SuperComponentOptions<
  D extends DataTree = {},
  C extends ComputedOptions = {},
  P extends PropertyOptions = {},
  M extends MethodOptions = {},
  G extends GlobalOptions = {},
  StoreDefinitions extends StoreDefinition[] = [],
>(options: DefineSuperComponentOptions<D, C, P, M, G, StoreDefinitions>) {
  const originLifetimes = options.lifetimes || {};
  const originAttached = originLifetimes.attached;
  const originDetached = originLifetimes.detached;

  // store
  const { installStore, removeStore } = useSetupStore(options);
  // global
  useSetupGlobalOptions(options);
  useSetupComponentGlobalMethod(options);
  // computed
  const { installComputed, removeComputed } = useSetupComputed(options);

  const newOptions: DefineSuperComponentOptions = {
    ...options,

    lifetimes: {
      // 劫持 attached
      attached() {
        // 安装 store
        installStore(this);
        // 安装 computed
        installComputed(this);

        initSuperFinish(this);

        if (originAttached) {
          originAttached.call(this);
        }
      },

      // 劫持 detached
      detached() {
        if (originDetached) {
          originDetached.call(this);
        }

        // 移除 store
        removeStore();
        // 移除 computed
        removeComputed(this);

        destroySuperFinish(this);
      },
    },
  };

  const originData = newOptions.data || {};
  newOptions.data = {
    ...originData,
    ...globalData,
  };

  return newOptions;
}

export function SuperComponent<
  D extends DataTree = {},
  C extends ComputedOptions = {},
  P extends PropertyOptions = {},
  M extends MethodOptions = {},
  G extends GlobalOptions = {},
  StoreDefinitions extends StoreDefinition[] = [],
>(options: DefineSuperComponentOptions<D, C, P, M, G, StoreDefinitions>) {
  return Component(SuperComponentOptions(options));
}
