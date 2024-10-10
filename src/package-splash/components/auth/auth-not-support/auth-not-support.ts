import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { AuthSettingItem } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  properties: {
    authItem: Prop.object<AuthSettingItem>(),
  },

  methods: {
    async onClickAuthButton() {
      toast.error(translate('auth.error.notSupport'));
    },
  },
});
