import { Store } from './store';

const globalKey = '__store__';

export function saveStore(id: string, store: Store) {
  if (!global[globalKey]) {
    global[globalKey] = {};
  }
  global[globalKey][id] = store;
}

/**
 * 重置所有 store
 * @param callbackEvent 是否回调更新事件
 */
export function resetAllStore(callbackEvent = true) {
  const stores = global[globalKey];
  if (!stores) {
    return;
  }
  Object.keys(stores).forEach(id => {
    const store = stores[id] as Store;
    store.$reset(callbackEvent);
  });
}
