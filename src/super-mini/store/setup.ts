import { DefineSuperOptions, SuperInstance } from '../super/exports';
import { StoreInstance } from './types';
import { createStateKey } from './utils';

export const useSetupStore = (options: DefineSuperOptions) => {
  const mapStores = options.mapStores || [];
  delete options.mapStores;

  /** 初始 store */
  const defaultStoreData: Record<string, any> = {};
  if (mapStores) {
    mapStores.forEach(storeDefinition => {
      const store = storeDefinition();
      const objId = createStateKey(store.$id);
      defaultStoreData[objId] = store.$getAllState();
    });
  }
  const originData = options.data || {};
  options.data = {
    ...originData,
    ...defaultStoreData,
  };

  const listenEvents: [StoreInstance, () => void][] = [];

  /** 在生命周期中安装 store */
  function installStore(that: SuperInstance) {
    mapStores.forEach(storeDefinition => {
      const store = storeDefinition();
      const syncFunction = () => {
        const objId = createStateKey(store.$id);
        that.setData({
          [objId]: store.$getAllState(),
        });
      };
      syncFunction();
      store.eventEmitter.on('state-update', syncFunction);
      listenEvents.push([store, syncFunction]);
    });
  }

  /** 在生命周期中移除 store */
  function removeStore() {
    if (listenEvents.length) {
      listenEvents.forEach(([store, syncFunction]) => {
        store.eventEmitter.off('state-update', syncFunction);
      });
    }
  }

  return {
    installStore,
    removeStore,
  };
};
