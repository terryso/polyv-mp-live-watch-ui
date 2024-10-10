import { translate } from '@/assets/lang/enter';
import { getWatchCore } from '@/core/watch-sdk';
import { useViewerStore } from '@/store/viewer-store';
import { useWatchAppStore } from '@/store/watch-app-store';
import { SuperComponent } from '@/super-mini/exports';
import { getStorage, setStorage } from '@/utils/storage';
import { defType } from '@/utils/types';
import { AVATAR_PLACEHOLDER_URL, AuthType } from '@polyv/live-watch-miniprogram-sdk';
import { toast } from '../../base/toast/script';
import { removeWxInfoInstance, saveWxInfoInstance } from './script';
import { GetWxUserInfoOptions } from './types';

const WX_INFO_STORAGE_KEY = 'wx-info';

function isExpire(timestamp: number) {
  const viewerStore = useViewerStore();
  const now = Date.now();
  // 保存时间为 5 天
  return now - timestamp > viewerStore.$state.wxUserInfoExpire * 1000;
}

interface WxInfoStorageData {
  nickname: string;
  avatarUrl: string;
  timestamp: number;
}

SuperComponent({
  data: {
    /** 弹层显示状态 */
    popupVisible: false,

    AVATAR_PLACEHOLDER_URL,
    /** 头像地址 */
    avatarUrl: '',
    /** 微信昵称 */
    nickname: '',
    /** 昵称是否禁用 */
    nicknameDisabled: false,

    /** 提交是否禁用 */
    submitDisabled: false,

    currentOptions: defType<GetWxUserInfoOptions>(),
  },

  globalOptions: {
    useLang: true,
  },

  options: {
    styleIsolation: 'shared',
  },

  observers: {
    nickname: function () {
      this.checkSubmitDisabled();
    },
  },

  lifetimes: {
    attached() {
      saveWxInfoInstance(this);
    },
    detached() {
      removeWxInfoInstance(this);
    },
  },

  pageLifetimes: {
    show() {
      saveWxInfoInstance(this);
    },
  },

  methods: {
    showPopup() {
      const viewerStore = useViewerStore();

      const originAvatarUrl = viewerStore.$state.avatar;
      const originNickname = viewerStore.$state.nickname;
      const wxUserInfo = viewerStore.$state.wxUserInfo;
      const authType = viewerStore.$state.authType;

      // 头像处理
      let avatarUrl = '';
      if (wxUserInfo?.avatar) {
        avatarUrl = wxUserInfo.avatar;
      } else {
        avatarUrl = originAvatarUrl;
      }

      // 昵称处理
      let nickname = '';
      let nicknameDisabled = false;
      if (authType === AuthType.Phone) {
        // 白名单授权统一用后台配置的昵称，且不得更改
        nicknameDisabled = true;
        nickname = originNickname;
      } else if (wxUserInfo?.nickname) {
        // 已填写过微信信息则优先用微信信息的
        nickname = wxUserInfo.nickname;
      } else if (originNickname && !viewerStore.$actions.isDefaultNickname(originNickname)) {
        // 非系统默认昵称
        nickname = originNickname;
      }

      this.setData({
        popupVisible: true,
        avatarUrl,
        nickname,
        nicknameDisabled,
      });
      this.checkSubmitDisabled();
    },

    closePopup() {
      this.setData({ popupVisible: false });
    },

    checkSubmitDisabled() {
      const { nickname, avatarUrl } = this.data;
      this.setData({
        submitDisabled: !(nickname && avatarUrl),
      });
    },

    triggerCallback() {
      if (this.data.currentOptions && this.data.currentOptions.success) {
        this.data.currentOptions.success({
          avatar: this.data.avatarUrl,
          nickname: this.data.nickname,
        });
      }
    },

    getWxUserInfo(options?: GetWxUserInfoOptions): void {
      this.setData({
        currentOptions: options || null,
      });

      const storageInfo = getStorage<WxInfoStorageData>(WX_INFO_STORAGE_KEY);
      if (
        storageInfo &&
        storageInfo.nickname &&
        storageInfo.avatarUrl &&
        !isExpire(storageInfo.timestamp)
      ) {
        this.setData({
          nickname: storageInfo.nickname,
          avatarUrl: storageInfo.avatarUrl,
        });
        this.submitWxInfo();
      } else {
        this.showPopup();
      }
    },

    /** 处理选择头像 */
    async onChooseAvatar(event: WechatMiniprogram.CustomEvent<{ avatarUrl: string }>) {
      const { avatarUrl } = event.detail;

      toast.loading(translate('upload.uploading'));
      const watchCore = getWatchCore();
      const result = await watchCore.utils.uploadWxAvatar(avatarUrl);
      toast.closeLoading();

      if (result.success) {
        this.setData({
          avatarUrl: result.url,
        });
        this.checkSubmitDisabled();
      } else {
        toast.error(translate('watchCore.error.uploadImage'));
      }
    },

    onNicknameInput() {
      this.checkSubmitDisabled();
    },

    /** 点击允许 */
    async onClickAllow() {
      this.submitWxInfo(true);
      this.closePopup();
    },

    async submitWxInfo(refreshStorage = false) {
      this.checkSubmitDisabled();

      if (!this.data.avatarUrl) {
        toast.error(translate('user.chooseAvatar'));
        return;
      }

      if (!this.data.nickname) {
        toast.error(translate('user.inputNick'));
        return;
      }

      const watchCore = getWatchCore();

      await watchCore.user.setWxMiniUserInfo({
        nickname: this.data.nickname,
        avatar: this.data.avatarUrl,
      });

      const watchAppStore = useWatchAppStore();
      await watchAppStore.$actions.resetUpWatchCore();

      if (refreshStorage) {
        setStorage<WxInfoStorageData>(WX_INFO_STORAGE_KEY, {
          nickname: this.data.nickname,
          avatarUrl: this.data.avatarUrl,
          timestamp: Date.now(),
        });
      }

      this.triggerCallback();
    },

    /** 点击拒绝 */
    onClickRefuse() {
      if (this.data.currentOptions && this.data.currentOptions.fail) {
        this.data.currentOptions.fail();
      }
    },
  },
});
