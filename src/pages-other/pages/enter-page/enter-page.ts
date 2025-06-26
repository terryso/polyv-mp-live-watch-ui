import { initWatchCore } from '@/core/watch-sdk';
import { SuperPage } from '@/super-mini/exports';

SuperPage({
  onLoad(query: { channelId: string }) {
    initWatchCore(query.channelId);
  },
});
