import { Prop, SuperComponent } from '@/super-mini/exports';
import { getCountdown } from '@/utils/number';
import { WelfareLotteryDetail, WelfareLotteryFinishData } from '@polyv/live-watch-miniprogram-sdk';

SuperComponent({
  options: {
    styleIsolation: 'shared',
    multipleSlots: true,
  },

  properties: {
    lotteryDetail: Prop.object<WelfareLotteryDetail>(),
    finishData: Prop.object<WelfareLotteryFinishData>(),
    buttonText: Prop.string.def('确认'),
  },
  data: {
    countdownTime: 0,
  },
  lifetimes: {
    attached() {
      this.setData({
        countdownTime: getCountdown(this.data.lotteryDetail.endTime),
      });
    },
  },
  methods: {
    onClickButton() {
      this.triggerEvent('click-button');
    },
  },
});
