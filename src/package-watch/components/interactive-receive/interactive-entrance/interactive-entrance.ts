import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { eventBus, appEvents } from '@/app-events/exports';
import { getWatchCore } from '@/core/watch-sdk';
import { defType } from '@/utils/types';
import { CheckInData } from '@polyv/live-watch-miniprogram-sdk';
import { useInteractReceiveStore } from '@/store/interact-receive-store';

SuperComponent({
  mapStores: tupleDefinition(useInteractReceiveStore),

  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    checkInData: defType<CheckInData>(),
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenCheckIn, this.openCheckInPopup, this);
    },
    detached() {
      eventBus.off(appEvents.interaction.OpenCheckIn, this.openCheckInPopup);
    },
  },

  computed: {
    checkInVisible() {
      return this.data.interactReceiveState.checkInEntryVisible;
    },
  },

  methods: {
    async openCheckInPopup() {
      const watchCore = getWatchCore();
      const res = await watchCore.checkIn.getCheckInInfo();
      // code 200 展示签到列表，code 201 展示签到弹窗
      if (res.code === 200) {
        eventBus.emit(appEvents.interaction.ShowCheckInList, res.data);
      } else if (res.code === 201) {
        eventBus.emit(appEvents.interaction.OpenCheckInPopper);
      }
    },
  },
});
