import { useChannelInfoStore } from '@/store/channel-info-store';
import { useChannelStore } from '@/store/channel-store';
import { useThemeStore } from '@/store/theme-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  mapStores: tupleDefinition(useChannelInfoStore, useChannelStore, useThemeStore),

  globalOptions: {
    useLang: true,
  },

  options: {
    styleIsolation: 'shared',
  },
});
