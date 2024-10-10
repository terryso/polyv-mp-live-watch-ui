/**
 * @file 播放器事件
 */
import { PlayerEvents, PlayerVodTimeUpdateEventData } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { usePlayerStore } from '@/store/player-store';
import { toast } from '@/components/base/toast/script';
import { translate } from '@/assets/lang/enter';

const playerStore = usePlayerStore();

export const usePlayerEvent = () => {
  function onPlayerInited(): void {
    playerStore.$patch({
      playerInited: true,
    });
  }

  function onPlayerPlaying(): void {
    playerStore.$patch({
      isPlayStarted: true,
    });
  }

  function onPlayerPause(): void {
    playerStore.$patch({
      isPlayStarted: false,
    });
  }

  function onTimeUpdate(evt: PlayerVodTimeUpdateEventData): void {
    playerStore.$patch({
      currentTime: evt.currentTime,
      durationTime: evt.durationTime,
    });
  }

  function onPlayerWarmUpSettingChange(): void {
    playerStore.$actions.syncWarmUpSetting();
  }

  function onLowLatencyError(): void {
    toast.error(translate('player.latency.error'));
  }

  /** 绑定播放器事件 */
  function bindPlayerEvents() {
    unbindPlayerEvents();
    const watchCore = getWatchCore();

    watchCore.player.eventEmitter.on(PlayerEvents.PlayerInited, onPlayerInited);
    watchCore.player.eventEmitter.on(PlayerEvents.PlayerPlaying, onPlayerPlaying);
    watchCore.player.eventEmitter.on(PlayerEvents.PlayerPause, onPlayerPause);
    watchCore.player.eventEmitter.on(PlayerEvents.TimeUpdate, onTimeUpdate);
    watchCore.player.eventEmitter.on(
      PlayerEvents.PlayerWarmUpSettingChange,
      onPlayerWarmUpSettingChange,
    );
    watchCore.player.eventEmitter.on(PlayerEvents.LowLatencyError, onLowLatencyError);
  }

  /** 解绑播放器事件 */
  function unbindPlayerEvents() {
    const watchCore = getWatchCore();

    watchCore.player.eventEmitter.off(PlayerEvents.PlayerInited, onPlayerInited);
    watchCore.player.eventEmitter.off(PlayerEvents.PlayerPlaying, onPlayerPlaying);
    watchCore.player.eventEmitter.off(PlayerEvents.PlayerPause, onPlayerPause);
    watchCore.player.eventEmitter.off(PlayerEvents.TimeUpdate, onTimeUpdate);
    watchCore.player.eventEmitter.off(
      PlayerEvents.PlayerWarmUpSettingChange,
      onPlayerWarmUpSettingChange,
    );
    watchCore.player.eventEmitter.off(PlayerEvents.LowLatencyError, onLowLatencyError);
  }

  return {
    bindPlayerEvents,
    unbindPlayerEvents,
  };
};
