import { appEvents, eventBus } from '@/app-events/exports';
import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { LotteryReceiveData, YN } from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';

SuperComponent({
  data: {
    popupTitle: '',
    receiveVisible: false,
    receiveData: defType<LotteryReceiveData>(),
    // 隐私协议
    privacyContent: '',
    privacyChecked: false,
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenWelfareLotteryReceiveDialog, this.openReceive, this);
      eventBus.on(appEvents.interaction.CloseWelfareLotteryReceiveDialog, this.closeReceive, this);
    },

    detached() {
      eventBus.off(appEvents.interaction.OpenWelfareLotteryReceiveDialog, this.openReceive);
      eventBus.off(appEvents.interaction.CloseWelfareLotteryReceiveDialog, this.closeReceive);
    },
  },

  methods: {
    async openReceive(data: { lotteryId: string }) {
      await this.getReceiveData(data.lotteryId);

      if (this.data.receiveData?.acceptType === 'link') {
        wx.setClipboardData({
          data: this.data.receiveData.prizeUrl || '',
          success: () => {
            /**
             * setClipboardData 复制成功后会自动提示“内容已复制”
             * 这里调用 hideToast 强制隐藏自带的提示
             */
            wx.hideToast();

            toast.info({
              msg: translate('base.copy.linkSuccess'),
              desc: translate('base.copy.linkDesc'),
            });
          },
        });
        return;
      }

      const watchCore = getWatchCore();
      const privacy = watchCore.welfareLottery.getLotteryPrivacy();
      if (ynToBool(privacy.lotteryActivityPrivacyEnabled, YN.N) && privacy.privacyContent) {
        this.setData({
          privacyContent: privacy.privacyContent,
        });
      }

      this.setData({
        receiveVisible: true,
      });
    },

    closeReceive() {
      this.setData({
        receiveVisible: false,
      });
    },

    onClickBack() {
      this.closeReceive();
    },

    async getReceiveData(lotteryId: string) {
      const watchCore = getWatchCore();
      const receiveData = await watchCore.welfareLottery.getLotteryReceive({ lotteryId });
      this.setData({
        receiveData,
        popupTitle: receiveData.acceptType === 'form' ? '填写中奖信息' : '领取奖品',
      });
    },

    onFormInput(event: WechatMiniprogram.Input<{}, { index: number }>) {
      if (!this.data.receiveData) {
        return;
      }
      const value = event.detail.value;
      const index = event.currentTarget.dataset.index;
      this.data.receiveData.formList[index].value = value;
      this.setData({
        receiveData: this.data.receiveData,
      });
    },

    async onSubmit() {
      if (this.data.privacyContent && !this.data.privacyChecked) {
        return;
      }
      if (!this.data.receiveData) {
        return;
      }
      const formList = this.data.receiveData?.formList;
      if (!formList) {
        return;
      }
      for (let i = 0; i < formList.length; i++) {
        const formItem = formList[i];
        if (formItem.required && !formItem.value) {
          toast.error(`请完善${formItem.field}`);
          return;
        }
      }

      const watchCore = getWatchCore();
      await watchCore.welfareLottery.submitReceive({
        lotteryId: this.data.receiveData.lotteryId,
        winnerCode: this.data.receiveData.winnerCode,
        receiveInfo: formList,
      });

      toast.success('提交成功');
      this.closeReceive();
    },
  },
});
