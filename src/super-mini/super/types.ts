import {
  StoreDefinition,
  SuperInstance,
  SuperLangConfig,
  _StoreDefinitionsToObject,
} from '../exports';
import { setModelValue, triggerModelValueEvent } from '../global/global-methods';

// ---------- data ---------- //
export type DataTree = Record<string, any>;
export type _DefineSuperOptionsData<D extends DataTree = {}> = {
  data?: D;
};

// ---------- global-data ---------- //
export type GlobalData = {
  /** 是否初始化完成 */
  superInited: boolean;
  /** 是否已销毁 */
  superDestroyed: boolean;
};
export const globalData: GlobalData = {
  superInited: false,
  superDestroyed: false,
};
export function initSuperFinish(that: SuperInstance) {
  that.setData({
    superInited: true,
  });
}
export function destroySuperFinish(that: SuperInstance) {
  that.setData({
    superDestroyed: true,
  });
}

// ---------- method ---------- //
/** 全局方法 */
export type GlobalMethods = {
  triggerModelValueEvent: typeof triggerModelValueEvent;
  /** 设置双向数据绑定 */
  setModelValue: typeof setModelValue;
};
export type MethodOptions = Record<string, any>;
export type ExtractMethodOptions<M extends MethodOptions = {}> = M & GlobalMethods;

// ---------- computed ---------- //
export type ComputedMethod<T> = () => T;
export type ComputedOptions = Record<string, ComputedMethod<any>>;
export type ExtractComputedOptions<C extends ComputedOptions = {}> = {
  [key in keyof C]: C[key] extends (...args: any[]) => infer TReturn ? TReturn : never;
};
export type _DefineSuperOptionsComputed<C extends ComputedOptions = {}> = {
  computed?: C;
};

// ---------- store ---------- //
export type _DefineSuperOptionsStore<StoreDefinitions extends StoreDefinition[] = []> = {
  mapStores?: StoreDefinitions;
};

// ---------- global ---------- //
export type GlobalOptions = {
  /** 是否使用多语言 */
  useLang?: boolean;
  /** 是否使用分享，默认：true，仅 page 可用 */
  useShare?: boolean;
};
export type ExtractGlobalOptionsByLang<G extends GlobalOptions = {}> = G['useLang'] extends true
  ? {
      $lang: SuperLangConfig['langData'];
    }
  : {};
export type ExtractGlobalOptions<G extends GlobalOptions = {}> = ExtractGlobalOptionsByLang<G>;
export type _DefineSuperOptionsGlobal<G extends GlobalOptions = {}> = {
  globalOptions?: G;
};

// ---------- other ---------- //
export type MergeSuperData<
  D extends DataTree = {},
  C extends ComputedOptions = {},
  G extends GlobalOptions = {},
  StoreDefinitions extends StoreDefinition[] = [],
> = D &
  ExtractComputedOptions<C> &
  ExtractGlobalOptions<G> &
  _StoreDefinitionsToObject<StoreDefinitions> &
  GlobalData;
