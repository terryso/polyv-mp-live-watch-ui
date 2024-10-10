import { Store } from './store';
import {
  ActionOptions,
  DefineStoreOptions,
  GetterOptions,
  StateTree,
  StoreDefinition,
  StoreInstance,
} from './types';

const storeRecord: Record<string, Store | undefined> = {};

function setStoreRecord(id: string, store: Store): void {
  storeRecord[id] = store;
}

function getStoreRecord(id: string): Store | undefined {
  return storeRecord[id];
}

export function defineStore<
  Id extends string = '',
  S extends StateTree = {},
  SS extends StateTree = {},
  G extends GetterOptions = {},
  A extends ActionOptions = {},
>(id: Id, options: DefineStoreOptions<Id, S, SS, G, A>): StoreDefinition<Id, S, SS, G, A> {
  return () => {
    let store = getStoreRecord(id);

    if (!store) {
      store = new Store(id, options);

      setStoreRecord(id, store);
    }

    return store as unknown as StoreInstance<Id, S, SS, G, A>;
  };
}
