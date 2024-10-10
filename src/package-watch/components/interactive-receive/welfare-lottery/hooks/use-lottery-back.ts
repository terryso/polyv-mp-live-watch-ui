import { appEvents, eventBus } from '@/app-events/use-app-events';
import { getWatchCore } from '@/core/watch-sdk';

export type LotteryDialogType = 'task' | 'result' | 'record';

export const lotteryBack = (backType: LotteryDialogType | null, lotteryId?: string) => {
  const watchCore = getWatchCore();

  let _lotteryId = lotteryId;
  if (!_lotteryId) {
    _lotteryId = watchCore.welfareLottery.currentLotteryDetail?.lotteryId;
  }

  switch (backType) {
    case 'task':
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryTaskDialog, {
        lotteryId: _lotteryId,
      });
      break;
    case 'result':
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryResultDialog, {
        lotteryId: _lotteryId,
      });
      break;
    case 'record':
      eventBus.emit(appEvents.interaction.OpenWelfareLotteryRecordDialog);
      break;
  }
};
