import { useChannelInfoStore } from '@/store/channel-info-store';
import { useThemeStore } from '@/store/theme-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  mapStores: tupleDefinition(useThemeStore, useChannelInfoStore),
});
