import { useAuthStore } from '@/store/auth-store';
import { useChannelInfoStore } from '@/store/channel-info-store';
import { useChannelStore } from '@/store/channel-store';
import { useChatStore } from '@/store/chat-store';
import { useLayoutStore } from '@/store/layout-store';
import { useThemeStore } from '@/store/theme-store';
import { useViewerStore } from '@/store/viewer-store';
import { usePlayerStore } from '@/store/player-store';
import { usePlaybackStore } from '@/store/playback-store';
import { useInteractReceiveStore } from '@/store/interact-receive-store';

/**
 * 在 setup 之后同步 store
 */
export function syncStoreAfterWatchCoreSetuped() {
  const authStore = useAuthStore();
  authStore.$actions.syncAuthStore();

  const channelStore = useChannelStore();
  channelStore.$actions.syncChannelStore();

  const channelInfoStore = useChannelInfoStore();
  channelInfoStore.$actions.syncChannelInfoStore();

  const themeStore = useThemeStore();
  themeStore.$actions.syncThemeStore();

  const viewerStore = useViewerStore();
  viewerStore.$actions.syncViewerStore();

  const layoutStore = useLayoutStore();
  layoutStore.$actions.syncLayoutStore();
}

/**
 * 在渲染观看页之前同步 store
 */
export function syncStoreBeforeWatchPageInited() {
  const playerStore = usePlayerStore();
  const chatStore = useChatStore();
  const playbackStore = usePlaybackStore();
  const interactReceiveStore = useInteractReceiveStore();

  playerStore.$actions.syncPlayerStore();
  chatStore.$actions.syncChatStore();
  playbackStore.$actions.syncPlaybackStore();
  interactReceiveStore.$actions.syncInteractReceiveStore();
}
