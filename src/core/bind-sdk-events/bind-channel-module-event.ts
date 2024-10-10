import { ChannelEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';
import { useChannelStore } from '@/store/channel-store';
import { usePlayerStore } from '@/store/player-store';

export function bindChannelModuleEvent() {
  const watchCore = getWatchCore();
  const channelStore = useChannelStore();
  const playerStore = usePlayerStore();

  const eventEmitter = watchCore.channel.eventEmitter;
  eventEmitter.on(ChannelEvents.LiveStatusChange, () => {
    channelStore.$actions.syncChannelStore();
    playerStore.$actions.syncLiveStatus();
  });
  eventEmitter.on(ChannelEvents.SessionIdChange, channelStore.$actions.syncChannelStore);
}
