import { PolyvWatchCoreEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';
import { syncStoreAfterWatchCoreSetuped } from '../sync-stores/sync-stores';

export function bindWatchCoreEvents(): void {
  const watchCore = getWatchCore();

  watchCore.eventEmitter.on(PolyvWatchCoreEvents.WatchCoreSetuped, () => {
    syncStoreAfterWatchCoreSetuped();
  });
}
