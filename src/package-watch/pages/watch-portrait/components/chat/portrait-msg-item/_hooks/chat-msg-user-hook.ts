import {
  ChatMessageUser,
  ChatMsgType,
  ChatUserType,
  DEFAULT_VIEWER_AVATAR,
} from '@polyv/live-watch-miniprogram-sdk';
import { useChatMsgStore } from '@/store/chat-msg-store';
import { useViewerStore } from '@/store/viewer-store';

/**
 * 聊天室消息用户上下文
 */
export interface ChatMsgUserContext {
  /** 消息的用户信息 */
  msgUser: ChatMessageUser | null;
  /** 消息的用户昵称 */
  msgUserNick: string;
  /** 消息的用户头像 */
  msgUserAvatar: string;
  /** 消息的用户类型 */
  msgUserType: ChatUserType | null;
  /** 消息的用户头衔 */
  msgUserActor: string | null;
  /** 是否为自己发言 */
  isSelfMsg: boolean;
  /** 是否为特殊用户 */
  isSpecialUser: boolean;
}

export const useChatMsgUserBasic = (chatMsg: ChatMsgType): ChatMsgUserContext => {
  const viewerStore = useViewerStore();
  const chatMsgStore = useChatMsgStore();
  /**
   * 消息的用户信息
   */
  const msgUser = chatMsgStore.$actions.getChatMsgUser(chatMsg) ?? null;
  /**
   * 消息的用户昵称
   */
  const msgUserNick = msgUser?.nick ?? '';
  /**
   * 消息的用户头像
   */
  const msgUserAvatar = msgUser?.pic ?? DEFAULT_VIEWER_AVATAR;
  /**
   * 消息的用户类型
   */
  const msgUserType = msgUser?.userType ?? null;
  /**
   * 消息的用户头衔
   */
  const msgUserActor = msgUser?.actor ?? null;
  /**
   * 是否为自己发言
   */
  const isSelfMsg = msgUser?.userId === viewerStore.$state.viewerId;
  /**
   * 是否为特殊用户
   */
  const isSpecialUser = chatMsgStore.$actions.isSpecialUserMsg(chatMsg);
  const chatMsgUserContext: ChatMsgUserContext = {
    msgUser,
    msgUserNick,
    msgUserAvatar,
    msgUserType,
    msgUserActor,
    isSelfMsg,
    isSpecialUser,
  };

  return chatMsgUserContext;
};
