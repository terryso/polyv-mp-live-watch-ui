import { useAuthStore } from '@/store/auth-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  mapStores: tupleDefinition(useAuthStore),
});
