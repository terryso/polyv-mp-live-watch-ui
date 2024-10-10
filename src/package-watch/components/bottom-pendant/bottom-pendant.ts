import { useChatStore } from '@/store/chat-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';

SuperComponent({
  mapStores: tupleDefinition(useChatStore),
});
