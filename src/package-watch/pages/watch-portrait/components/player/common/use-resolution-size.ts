import { PlayerResolutionChangeEventData, PlayerEvents } from '@polyv/live-watch-miniprogram-sdk';
import { usePlayerStore } from '@/store/player-store';
import { getWatchCore } from '@/core/watch-sdk';

/**
 * 播放流尺寸 hook
 */
export const useResolutionSize = () => {
  const playerStore = usePlayerStore();

  function refreshResolution(evt: PlayerResolutionChangeEventData) {
    const { width, height } = evt;
    if (width > 0 && height > 0) {
      playerStore.$patch({
        resolutionWidth: width,
        resolutionHeight: height,
      });
    }
  }

  function onAttached() {
    const watchCore = getWatchCore();
    watchCore.player.eventEmitter.on(PlayerEvents.PlayerResolutionChange, refreshResolution);
  }

  function onDetached() {
    const watchCore = getWatchCore(false);
    watchCore?.player.eventEmitter.off(PlayerEvents.PlayerResolutionChange, refreshResolution);
  }

  return {
    onAttached,
    onDetached,
  };
};
