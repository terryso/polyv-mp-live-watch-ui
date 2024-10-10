import { PlayerEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';
import { usePlayerStore } from '@/store/player-store';

export function bindPlayerModuleEvent() {
  const watchCore = getWatchCore();
  const playerStore = usePlayerStore();

  watchCore.player.eventEmitter.on(PlayerEvents.PlayerInfoChange, () => {
    playerStore.$actions.syncPlayerStore();
  });
}
