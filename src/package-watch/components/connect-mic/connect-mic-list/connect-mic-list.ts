import { useConnectMicStore } from '@/store/connect-mic-store';
import { usePortraitLayoutStore } from '@/store/portrait-layout-store';
import { useSystemStore } from '@/store/system-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  mapStores: tupleDefinition(useConnectMicStore, useSystemStore, usePortraitLayoutStore),
  options: {
    styleIsolation: 'shared',
  },
});
