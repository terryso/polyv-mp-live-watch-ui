import { appEvents, eventBus } from '@/app-events/use-app-events';
import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { getWatchCore } from '@/core/watch-sdk';
import { SuperComponent } from '@/super-mini/exports';
import { resetImageProtocol } from '@/utils/image';
import { defType } from '@/utils/types';
import { validatePhoneNumber } from '@/utils/validate';
import {
  RewardAcceptFormItem,
  RewardAcceptFormType,
  RewardAcceptType,
  TaskRewardItem,
  YN,
} from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';

interface RewardAcceptFormRendenItem extends RewardAcceptFormItem {
  orgiginData: RewardAcceptFormItem;
  simpleFormType: boolean;
  rendenLabel: string;
  rendenPlaceholder: string;
}

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    RewardAcceptType,
    RewardAcceptFormType,

    visible: false,
    isReadonly: false,
    currentRewardItem: defType<TaskRewardItem>(),
    acceptType: defType<RewardAcceptType>(),
    formList: defType<RewardAcceptFormRendenItem[]>([]),
    areaPickerValue: defType<string[]>([]),
    areaPickerText: '',
    qrCode: '',
    qrCodeTips: '',
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.taskActivity.OpenTaskRewardReceiveDialog, this.open, this);
    },
    detached() {
      eventBus.off(appEvents.taskActivity.OpenTaskRewardReceiveDialog, this.open);
    },
  },

  methods: {
    open(rewardItem: TaskRewardItem) {
      if (!rewardItem.acceptInfo) {
        return;
      }
      this.setData({
        isReadonly: ynToBool(rewardItem.acceptInfo.received, YN.N),
        currentRewardItem: rewardItem,
        acceptType: rewardItem.acceptInfo.acceptType,
        areaPickerValue: [],
        areaPickerText: '',
      });

      if (rewardItem.acceptInfo.acceptType === RewardAcceptType.Form) {
        this.setData({
          formList: rewardItem.acceptInfo.formInfo.map(item => {
            return this.getFormRendenItem(item);
          }),
        });
      }

      if (rewardItem.acceptInfo.acceptType === RewardAcceptType.QrCode) {
        this.setData({
          qrCode: rewardItem.acceptInfo.qrCode || '',
          qrCodeTips: rewardItem.acceptInfo.qrCodeTips || '',
        });
      }

      this.setData({
        visible: true,
      });
    },

    getFormRendenItem(item: RewardAcceptFormItem): RewardAcceptFormRendenItem {
      const textData = this.getItemText(item);
      return {
        ...item,
        orgiginData: item,
        simpleFormType: this.isSimpleFormType(item.type),
        rendenLabel: textData.label,
        rendenPlaceholder: textData.placeholder,
      };
    },

    isSimpleFormType(type: RewardAcceptFormType) {
      return [RewardAcceptFormType.UserName, RewardAcceptFormType.Custom].includes(type);
    },

    getItemText(item: RewardAcceptFormItem) {
      const res = {
        label: item.field,
        placeholder: item.tips,
      };

      switch (item.type) {
        case RewardAcceptFormType.UserName:
          res.label = translate('taskActivity.rewardReceive.nameLabel');
          res.placeholder = translate('taskActivity.rewardReceive.namePlaceholder');
          break;
        case RewardAcceptFormType.UserPhone:
          res.label = translate('taskActivity.rewardReceive.phoneLabel');
          res.placeholder = translate('taskActivity.rewardReceive.phonePlaceholder');
          break;
        case RewardAcceptFormType.Address:
          res.label = translate('taskActivity.rewardReceive.addressLabel');
          res.placeholder = translate('taskActivity.rewardReceive.addressPlaceholder2');
          break;
      }

      return res;
    },

    onInput(event: WechatMiniprogram.Input<{}, { index: number }>) {
      const value = event.detail.value;
      const index = event.currentTarget.dataset.index;

      const formList = this.data.formList;
      formList[index].value = value;
      this.setData({
        formList,
      });
    },

    onRegionChange(event: WechatMiniprogram.PickerChange) {
      const value = event.detail.value as string[];
      this.setData({
        areaPickerValue: value,
        areaPickerText: value.join('/'),
      });
    },

    async submitForm() {
      if (!this.data.currentRewardItem) {
        return;
      }
      const formList = this.data.formList;
      for (let i = 0; i < formList.length; i++) {
        const formItem = formList[i];

        if (!formItem.required) {
          continue;
        }

        if (this.isSimpleFormType(formItem.type) && !formItem.value) {
          toast.error(translate('taskActivity.rewardReceive.error1'));
          return;
        }

        if (
          formItem.type === RewardAcceptFormType.UserPhone &&
          !validatePhoneNumber(formItem.value || '')
        ) {
          toast.error(translate('taskActivity.rewardReceive.error2'));
          return;
        }

        if (
          formItem.type === RewardAcceptFormType.Address &&
          (this.data.areaPickerValue.length === 0 || !formItem.value)
        ) {
          toast.error(translate('taskActivity.rewardReceive.error1'));
          return;
        }
      }

      const formInfoPostData = formList.map(item => {
        let value = item.value;

        if (item.type === RewardAcceptFormType.Address) {
          const areaData = this.data.areaPickerValue;
          value = `${areaData.join('')}${item.value || ''}`;
        }

        return {
          ...item.orgiginData,
          value,
        };
      });

      const watchCore = getWatchCore();
      await watchCore.taskActivity.submitRewardReceive(
        this.data.currentRewardItem.id,
        formInfoPostData,
      );

      toast.success(translate('base.submitSuccess'));
      eventBus.emit(appEvents.taskActivity.RefreshTaskRewardList);

      this.setData({
        visible: false,
      });
    },

    openQrcode() {
      if (this.data.qrCode) {
        wx.previewImage({
          urls: [resetImageProtocol(this.data.qrCode)],
        });
      }
    },
  },
});
