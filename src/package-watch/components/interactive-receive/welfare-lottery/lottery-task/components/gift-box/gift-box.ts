import { appEvents, eventBus } from '@/app-events/use-app-events';
import { SuperComponent } from '@/super-mini/exports';

SuperComponent({
  methods: {
    openLotteryRecord() {
      this.onClickClose();
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryRecordDialog, {
        backType: 'task',
      });
    },
    onClickClose() {
      eventBus.emit(appEvents.interaction.CloseWelfareLotteryTaskDialog);
    },
  },
});
