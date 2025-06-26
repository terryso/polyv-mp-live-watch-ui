import { appEvents, eventBus } from '@/app-events/exports';
import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { resetImageProtocol } from '@/utils/image';
import { defType } from '@/utils/types';
import { LotteryReceiveData, YN, LotteryReceiveFormItem } from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';
import { lotteryBack, LotteryDialogType } from '../hooks/use-lottery-back';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  data: {
    popupTitle: '',
    receiveVisible: false,
    receiveData: defType<LotteryReceiveData>(),
    // 隐私协议
    privacyContent: '',
    privacyChecked: false,

    areaPickerValue: defType<string[]>([]),
    areaPickerText: '',

    backType: defType<LotteryDialogType>(),
    backLotteryId: '',
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.interaction.OpenWelfareLotteryReceiveDialog, this.openReceive, this);
      eventBus.on(appEvents.interaction.CloseWelfareLotteryReceiveDialog, this.closeReceive, this);
      eventBus.on(appEvents.interaction.CloseWelfareAllDialog, this.closeReceive, this);
    },

    detached() {
      eventBus.off(appEvents.interaction.OpenWelfareLotteryReceiveDialog, this.openReceive);
      eventBus.off(appEvents.interaction.CloseWelfareLotteryReceiveDialog, this.closeReceive);
      eventBus.off(appEvents.interaction.CloseWelfareAllDialog, this.closeReceive);
    },
  },

  methods: {
    async openReceive(data: {
      lotteryId: string;
      backType: LotteryDialogType;
      backLotteryId: string;
    }) {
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

      if (data.backType) {
        this.setData({
          backType: data.backType,
          backLotteryId: data.backLotteryId,
        });
      }
    },

    closeReceive() {
      this.setData({
        receiveVisible: false,
      });
    },

    onRegionChange(event: WechatMiniprogram.PickerChange) {
      const value = event.detail.value as string[];
      this.setData({
        areaPickerValue: value,
        areaPickerText: value.join('/'),
      });
    },

    onClickBack() {
      this.closeReceive();
      lotteryBack(this.data.backType, this.data.backLotteryId);
    },

    onClickQrcode() {
      if (this.data.receiveData?.qrCode) {
        wx.previewImage({
          urls: [resetImageProtocol(this.data.receiveData.qrCode)],
        });
      }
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
      const submitForm: LotteryReceiveFormItem[] = [];
      for (let i = 0; i < formList.length; i++) {
        const formItem = { ...formList[i] };
        if (formItem.required && !formItem.value) {
          toast.error(`请完善${formItem.field}`);
          return;
        }
        if (
          formItem.field === '地址' &&
          formItem.required &&
          this.data.areaPickerValue.length === 0
        ) {
          toast.error('请选择地址');
          return;
        }

        if (formItem.field === '地址') {
          formItem.value = `${this.data.areaPickerValue.join('')}${formItem.value}`;
        }

        submitForm.push(formItem);
      }

      const watchCore = getWatchCore();
      await watchCore.welfareLottery.submitReceive({
        lotteryId: this.data.receiveData.lotteryId,
        winnerCode: this.data.receiveData.winnerCode,
        receiveInfo: submitForm,
      });

      toast.success('提交成功');
      this.closeReceive();
    },
  },
});
