import { InteractReceiveEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';
import { useInteractReceiveStore } from '@/store/interact-receive-store';

export const useInteractReceiveModuleEvent = () => {
  const watchCore = getWatchCore();
  const interactReceiveStore = useInteractReceiveStore();

  watchCore.interactReceive.eventEmitter.on(InteractReceiveEvents.ProductEnabledChange, () => {
    interactReceiveStore.$actions.syncInteractReceiveStore();
  });
};
