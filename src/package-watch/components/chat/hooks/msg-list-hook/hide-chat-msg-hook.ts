import { ChatMsgSource } from '@polyv/live-watch-miniprogram-sdk';
import { useChatMsgStore } from '@/store/chat-msg-store';
import { useChatStore } from '@/store/chat-store';
import { useLayoutStore } from '@/store/layout-store';

/**
 * 消息隐藏 hook
 */
export const useHideChatMsgHook = () => {
  const chatStore = useChatStore();
  const chatMsgStore = useChatMsgStore();
  const layoutStore = useLayoutStore();

  if (chatMsgStore.$state.hideChatMsgSources.length !== 0) {
    return;
  }

  const hideChatMsgSources: ChatMsgSource[] = [];

  /** ---------- 自定义消息是否显示 ---------- */
  if (!chatStore.$state.chatSetting.showCustomMessageEnabled) {
    hideChatMsgSources.push(ChatMsgSource.CustomerMessage);
  }

  /** ---------- 竖屏不显示打赏消息 ---------- */
  if (layoutStore.$getter.isPortraitWatchLayout) {
    hideChatMsgSources.push(ChatMsgSource.File);
    hideChatMsgSources.push(ChatMsgSource.Redpaper);
    hideChatMsgSources.push(ChatMsgSource.RedpaperReceive);
    hideChatMsgSources.push(ChatMsgSource.Reward);
    hideChatMsgSources.push(ChatMsgSource.Emotion);
  }

  chatMsgStore.$patch({
    hideChatMsgSources,
  });
};
