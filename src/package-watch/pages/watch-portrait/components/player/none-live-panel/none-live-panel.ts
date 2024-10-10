import { useSystemStore } from '@/store/system-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  globalOptions: {
    useLang: true,
  },

  mapStores: tupleDefinition(useSystemStore),
});
