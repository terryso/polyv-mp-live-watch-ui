import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { useInteractReceiveStore } from '@/store/interact-receive-store';

SuperComponent({
  mapStores: tupleDefinition(useInteractReceiveStore),

  options: {
    styleIsolation: 'shared',
  },
});
