import { openChatMsgInput } from '@/package-watch/components/chat/hooks/send-msg-hook/send-msg-hook';
import { usePlayerStore } from '@/store/player-store';
import { usePortraitLayoutStore } from '@/store/portrait-layout-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { ConnectMicPageInstance } from '@polyv/live-watch-miniprogram-sdk';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { useInteractReceiveStore } from '@/store/interact-receive-store';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  mapStores: tupleDefinition(usePortraitLayoutStore, usePlayerStore, useInteractReceiveStore),

  data: {
    layoutBottomPaddingTop: 0,
    resolutionWidth: 0,
  },

  lifetimes: {
    attached() {
      const watchCore = getWatchCore();
      watchCore.connectMic.setupConnectMic(this as unknown as ConnectMicPageInstance);
    },
  },

  observers: {
    'portraitLayoutState.layoutBottomPaddingTop': function (newVal) {
      if (newVal !== this.data.layoutBottomPaddingTop) {
        this.setData({
          layoutBottomPaddingTop: newVal,
        });
      }
    },
  },

  methods: {
    tapInputEntrance() {
      openChatMsgInput();
    },
    tapEmotion() {
      openChatMsgInput({
        showEmotion: true,
      });
    },
    tapProduct() {
      eventBus.emit(appEvents.interaction.OpenPortraitProductList);
    },
  },
});
