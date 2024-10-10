import { useAuthStore } from '@/store/auth-store';
import { useViewerStore } from '@/store/viewer-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  mapStores: tupleDefinition(useAuthStore, useViewerStore),

  computed: {
    showAuth() {
      return !this.data.authState.isAuthorized || !this.data.viewerState.wxUserInfo;
    },
  },
});
