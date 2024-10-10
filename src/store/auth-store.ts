import { AuthInfoItem, AuthSettingItem } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { defType } from '@/utils/types';
import { defineStore } from '../super-mini/store/exports';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    /** 是否已进行观看条件授权 */
    isAuthorized: false,
    /** 观看条件列表 */
    authSettings: defType<AuthSettingItem[]>([]),
    /** 登记观看表单设置 */
    authInfoFields: defType<AuthInfoItem[]>([]),
  }),

  actions: {
    syncAuthStore() {
      const watchCore = getWatchCore();

      this.$patch({
        isAuthorized: watchCore.auth.isAuthorized(),
        authSettings: watchCore.auth.getAuthSettings(),
        authInfoFields: watchCore.auth.getAuthInfoFields(),
      });
    },
  },
});
