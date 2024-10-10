import { useSystemStore } from '@/store/system-store';
import { useWatchAppStore } from '@/store/watch-app-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  options: {
    virtualHost: true,
  },
  mapStores: tupleDefinition(useWatchAppStore, useSystemStore),
});
