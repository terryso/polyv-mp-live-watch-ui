import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { randomStr } from '@/utils/util';
import { AuthType, DEFAULT_VIEWER_AVATAR, WxMiniUserInfo } from '@polyv/live-watch-miniprogram-sdk';
import { changeProtocol } from '@polyv/utils/es/net';

const defaultNickname = `微信用户/${randomStr(4, '1234567890')}`;

export const useViewerStore = defineStore('viewer', {
  state: () => ({
    /** 观众唯一标识 */
    viewerId: '',
    /** 观众昵称 */
    nickname: defaultNickname,
    /** 观众头像 */
    avatar: DEFAULT_VIEWER_AVATAR,
    /** 微信 openId */
    openId: '',
    /** 微信 unionId */
    unionId: '',
    /** 微信用户信息 */
    wxUserInfo: defType<WxMiniUserInfo>(),
    /** 授权类型 */
    authType: AuthType.None,
    /** 微信信息过期时间，单位：秒，默认：5 天 */
    wxUserInfoExpire: 5 * 24 * 60 * 60,
  }),

  actions: {
    syncViewerStore() {
      const watchCore = getWatchCore();

      this.$patch({
        viewerId: watchCore.user.getUserId() || '',
        nickname: watchCore.user.getUserNick() || defaultNickname,
        avatar: watchCore.user.getUserAvatar() || DEFAULT_VIEWER_AVATAR,
        openId: watchCore.user.getUserOpenId() || '',
        unionId: watchCore.user.getUserUnionId() || '',
        wxUserInfo: watchCore.user.getWxMiniUserInfo() ?? null,
        authType: watchCore.user.getUserAuthType(),
      });
    },

    /**
     * 是否为系统的默认昵称
     */
    isDefaultNickname(nickname: string): boolean {
      // 检测是否为默认用户名 [内网、外网、xx]观众/[数字]
      const nicknamePrefix = '观众';
      const nickNamePattern = new RegExp(nicknamePrefix + '/[0-9]+$');

      return nickNamePattern.test(nickname);
    },

    /**
     * 是否为系统的默认头像
     */
    isDefaultAvatar(avatar: string): boolean {
      avatar = changeProtocol(avatar, 'https');
      return avatar === DEFAULT_VIEWER_AVATAR;
    },
  },
});
