import { appEvents, eventBus } from '@/app-events/use-app-events';
import { useSystemStore } from '@/store/system-store';
import { useWatchAppStore } from '@/store/watch-app-store';
import { StoreDefinition } from '../exports';
import { useSetupPageGlobalMethod } from '../global/global-methods';
import { useSetupGlobalOptions } from '../global/global-options';
import { useSetupStore } from '../store/setup';
import {
  DataTree,
  ExtractMethodOptions,
  GlobalOptions,
  MergeSuperData,
  MethodOptions,
  _DefineSuperOptionsData,
  _DefineSuperOptionsGlobal,
  _DefineSuperOptionsStore,
  destroySuperFinish,
  globalData,
  initSuperFinish,
} from './types';

type _DefineSuperOptionsMethod<M extends MethodOptions> = M;

/** 原生小程序的类型 */
export type _DefineSuperPageOptionsOrigin = {
  options?: WechatMiniprogram.Component.ComponentOptions;
} & Partial<WechatMiniprogram.Page.ILifetime>;

export type DefineSuperPageOptions<
  D extends DataTree = DataTree,
  M extends MethodOptions = MethodOptions,
  G extends GlobalOptions = GlobalOptions,
  StoreDefinitions extends StoreDefinition[] = StoreDefinition[],
> = _DefineSuperOptionsData<D> &
  _DefineSuperOptionsMethod<M> &
  _DefineSuperOptionsStore<StoreDefinitions> &
  _DefineSuperOptionsGlobal<G> &
  _DefineSuperPageOptionsOrigin &
  ThisType<SuperPageInstance<D, M, G, StoreDefinitions>>;

/** 页面中的 data 类型 */
export type SuperPageData<
  D extends DataTree = {},
  G extends GlobalOptions = {},
  StoreDefinitions extends StoreDefinition[] = [],
> = MergeSuperData<D, {}, G, StoreDefinitions>;

export type SuperPageInstance<
  D extends DataTree = {},
  M extends MethodOptions = {},
  G extends GlobalOptions = {},
  StoreDefinitions extends StoreDefinition[] = [],
  Data extends DataTree = SuperPageData<D, G, StoreDefinitions>,
  Methods extends MethodOptions = ExtractMethodOptions<M>,
> = WechatMiniprogram.Page.InstanceProperties &
  WechatMiniprogram.Page.InstanceMethods<Data> &
  Methods & {
    data: Data;
  };

export function SuperPageOptions<
  D extends DataTree = DataTree,
  M extends MethodOptions = MethodOptions,
  G extends GlobalOptions = GlobalOptions,
  StoreDefinitions extends StoreDefinition[] = StoreDefinition[],
>(options: DefineSuperPageOptions<D, M, G, StoreDefinitions>) {
  const originOnLoad = options.onLoad;
  const originOnUnload = options.onUnload;
  const orginOnShow = options.onShow;
  const orginOnHide = options.onHide;

  // store
  const { installStore, removeStore } = useSetupStore(options);
  // global
  useSetupGlobalOptions(options);
  useSetupPageGlobalMethod(options);

  const newOptions: DefineSuperPageOptions = {
    ...options,

    // 劫持 onLoad
    onLoad(query) {
      // 设置当前页面路径
      const watchAppStore = useWatchAppStore();
      watchAppStore.$patch({
        currentPageRouterUrl: this.route,
      });

      // 安装 store
      installStore(this);

      initSuperFinish(this);

      if (originOnLoad) {
        originOnLoad.call(this, query);
      }
    },

    // 劫持 onUnload
    onUnload() {
      if (originOnUnload) {
        originOnUnload.call(this);
      }

      // 移除 store
      removeStore();

      destroySuperFinish(this);
    },

    // 劫持 onShow
    onShow() {
      if (orginOnShow) {
        orginOnShow.call(this);
      }

      const systemStore = useSystemStore();
      systemStore.$patch({
        miniprogramVisible: true,
      });
      eventBus.emit(appEvents.global.AppVisibleChange, true);
    },

    // 劫持 onHide
    onHide() {
      if (orginOnHide) {
        orginOnHide.call(this);
      }

      const systemStore = useSystemStore();
      systemStore.$patch({
        miniprogramVisible: false,
      });
      eventBus.emit(appEvents.global.AppVisibleChange, false);
    },
  };

  const originData = newOptions.data || {};
  newOptions.data = {
    ...originData,
    ...globalData,
  };

  return newOptions;
}

export function SuperPage<
  D extends DataTree = DataTree,
  M extends MethodOptions = MethodOptions,
  G extends GlobalOptions = GlobalOptions,
  StoreDefinitions extends StoreDefinition[] = StoreDefinition[],
>(options: DefineSuperPageOptions<D, M, G, StoreDefinitions>) {
  return Page(SuperPageOptions(options) as any);
}
