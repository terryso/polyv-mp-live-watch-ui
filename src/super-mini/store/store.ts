import { EventEmitter } from '@polyv/utils/es/event';
import {
  ActionMethod,
  ActionOptions,
  DefineStoreOptions,
  ExtractGetterOptions,
  GetterOptions,
  StateTree,
  StoreInstance,
} from './types';
import { saveStore } from './store-record';

export class Store<
  Id extends string = string,
  S extends StateTree = {},
  SS extends StateTree = {},
  G extends GetterOptions = {},
  A extends ActionOptions = {},
> implements StoreInstance<Id, S, SS, G, A>
{
  public eventEmitter = new EventEmitter<{}, 'state-update'>();

  public $id: Id;

  public $options: DefineStoreOptions<Id, S, SS, G, A>;

  private __$state: S = {} as S;

  private __$staticState: SS = {} as SS;

  private __$getter: ExtractGetterOptions<G> = {} as ExtractGetterOptions<G>;

  private __$actions: A = {} as A;

  constructor(id: Id, options: DefineStoreOptions<Id, S, SS, G, A>) {
    this.$id = id;
    this.$options = options;

    saveStore(id, this);

    if (options.state) {
      const defaultState = options.state();
      this.__$state = defaultState as S;
    } else {
      this.__$state = {} as S;
    }

    if (options.staticState) {
      const defaultStaticState = options.staticState;
      this.__$staticState = defaultStaticState as SS;
    } else {
      this.__$staticState = {} as SS;
    }

    if (options.getter) {
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      const that = this;
      for (const key in options.getter) {
        const func = options.getter[key] as ActionMethod;
        Object.defineProperty(this.__$getter, key, {
          enumerable: true,
          get() {
            return func.call(that);
          },
          set() {
            console.warn('can not set getter:', key);
          },
        });
      }
    }

    this.__$actions = {} as A;
    if (options.actions) {
      for (const key in options.actions) {
        const func = options.actions[key] as ActionMethod | undefined;
        if (typeof func === 'function') {
          this.__$actions[key as keyof A] = func.bind(this) as never;
        }
      }
    }
  }

  public get $state(): Readonly<S> {
    return this.__$state;
  }

  public get $staticState(): SS {
    return this.__$staticState;
  }

  public get $getter(): Readonly<ExtractGetterOptions<G>> {
    return this.__$getter;
  }

  public get $actions(): Readonly<A> {
    return this.__$actions;
  }

  /**
   * 更新状态
   * @param partialState 状态
   */
  public $patch(partialState: Partial<S>): void {
    this.__$state = Object.assign({}, this.__$state, partialState);
    this.eventEmitter.emit('state-update');
  }

  /**
   * 重置状态
   */
  public $reset(callbaceEvent = true): void {
    if (this.$options.state) {
      const defaultState = this.$options.state();
      this.__$state = defaultState as S;
    } else {
      this.__$state = {} as S;
    }
    if (callbaceEvent) {
      this.eventEmitter.emit('state-update');
    }
  }

  /**
   * 获取所有状态
   */
  public $getAllState(): S & G {
    const allState: Record<string, any> = {};

    for (const key in this.__$state) {
      allState[key] = this.__$state[key];
    }

    for (const key in this.__$getter) {
      allState[key] = this.__$getter[key];
    }

    return allState as S & G;
  }
}
