import { AuthSettingItemNone } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent, Prop } from '@/super-mini/exports';
import { handleAuthVerifyFail, handleAuthVerifySuccess } from '../_common/auth-common-handler';

SuperComponent({
  properties: {
    authItem: Prop.object<AuthSettingItemNone>(),
  },

  methods: {
    async onClickAuthButton() {
      this.toDoAuthNone();
    },

    async toDoAuthNone() {
      const watchCore = getWatchCore();
      const result = await watchCore.auth.verifyNoneAuth();

      if (result.success) {
        await handleAuthVerifySuccess(result);
      } else {
        await handleAuthVerifyFail(result, true);
      }
    },
  },
});
