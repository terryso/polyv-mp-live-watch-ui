import { Prop, SuperComponent } from '@/super-mini/exports';
import { WelfareLotteryDetail, WelfareLotteryFinishData, YN } from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';

SuperComponent({
  properties: {
    lotteryDetail: Prop.object<WelfareLotteryDetail>(),
    finishData: Prop.object<WelfareLotteryFinishData>(),
  },

  computed: {
    showPrizeCount() {
      return !ynToBool(this.data.lotteryDetail.hiddenWinnerAmount, YN.N);
    },
    showViewerSize() {
      return this.data.finishData && !ynToBool(this.data.lotteryDetail.hiddenAttendeeNumber, YN.N);
    },
  },
});
