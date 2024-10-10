import { useChatMsgStore } from '@/store/chat-msg-store';
import { ChatMsgType, ChatUserType, DEFAULT_VIEWER_AVATAR } from '@polyv/live-watch-miniprogram-sdk';

const chatMsgStore = useChatMsgStore();

/**
 * 获取聊天消息中的用户头像
 */
export function getChatMsgAvatar(chatMsg: ChatMsgType): string {
  const user = chatMsgStore.$actions.getChatMsgUser(chatMsg);
  return user?.pic || DEFAULT_VIEWER_AVATAR;
}

export function getChatMsgNick(chatMsg: ChatMsgType): string {
  const user = chatMsgStore.$actions.getChatMsgUser(chatMsg);
  return user?.nick ?? '';
}

/** 昵称的颜色关系 */
const nickColors: Record<string, string> = {
  [ChatUserType.Manager]: 'linear-gradient(270deg, #9395FF 0%, #6F68FD 100%)',
  [ChatUserType.Assistant]: 'linear-gradient(270deg, #1CCBAF 0%, #0CBF8F 100%)',
  [ChatUserType.Teacher]: 'linear-gradient(270deg, #57B7FF 0%, #358DFF 100%)',
  [ChatUserType.Guest]: 'linear-gradient(90deg, #FF8D73 -1%, #FFB438 100%)',
};

export function getChatMsgNickColor(chatMsg: ChatMsgType): string {
  const userType = getChatMsgUserType(chatMsg);
  const color = userType ? nickColors[userType] : '';
  return color || '';
}

/**
 * 获取聊天消息中的用户类型
 */
export function getChatMsgUserType(chatMsg: ChatMsgType): ChatUserType | null {
  const user = chatMsgStore.$actions.getChatMsgUser(chatMsg);
  return user?.userType || null;
}

/** 头衔的颜色关系 */
const actorColors: Record<string, string> = {
  [ChatUserType.Manager]: 'linear-gradient(270deg, #818CF0 0%, #716AF7 100%)',
  [ChatUserType.Assistant]: 'linear-gradient(278deg, #14D0B2 1%, #04B888 96%)',
  [ChatUserType.Teacher]: 'linear-gradient(270deg, #57B7FF 0%, #2987FF 100%)',
  [ChatUserType.Guest]: 'linear-gradient(90deg, #FF8165 -1%, #FEB235 100%)',
  [ChatUserType.Dummy]: '#F09343',
};

export function getChatMsgActor(chatMsg: ChatMsgType): string | null {
  const user = chatMsgStore.$actions.getChatMsgUser(chatMsg);
  return user?.actor || null;
}

export function getChatMsgActorColor(chatMsg: ChatMsgType): string {
  const userType = getChatMsgUserType(chatMsg);
  const color = userType ? actorColors[userType] : 'none';
  return color || 'none';
}
