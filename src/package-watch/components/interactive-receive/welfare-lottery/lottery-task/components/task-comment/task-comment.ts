import { appEvents, eventBus } from '@/app-events/use-app-events';
import { toast } from '@/components/base/toast/script';
import { useSendMsg } from '@/package-watch/components/chat/hooks/send-msg-hook/send-msg-hook';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { WelfareLotteryDetail, WelfareLotteryFinishData, YN } from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';

SuperComponent({
  properties: {
    lotteryDetail: Prop.object<WelfareLotteryDetail>(),
    finishData: Prop.object<WelfareLotteryFinishData>(),
  },

  computed: {
    /** 是否已完成 */
    isCompleted() {
      return ynToBool(this.data.finishData.hasComment, YN.N);
    },
    buttonText() {
      return this.data.isCompleted ? '您已参与，等待开奖中' : '发送评论';
    },
  },

  methods: {
    async onClickButton() {
      if (this.data.isCompleted) {
        return;
      }

      const { sendSpeakMsg } = useSendMsg();
      await sendSpeakMsg({
        content: this.data.lotteryDetail.comment,
      });
      toast.success('已为您自动发送评论');
      eventBus.emit(appEvents.interaction.CloseWelfareLotteryTaskDialog);
    },
  },
});
