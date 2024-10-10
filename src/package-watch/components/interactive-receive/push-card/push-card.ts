import { getAssetsUrl } from '@/config/mini-config';
import { getWatchCore } from '@/core/watch-sdk';
import { useInteractReceiveStore } from '@/store/interact-receive-store';
import { SuperComponent } from '@/super-mini/exports';
import { getStorage, setStorage } from '@/utils/storage';
import { defType } from '@/utils/types';
import {
  PushCardData,
  PushCardEvents,
  PushCardEventsRelation,
  PushCardShowCondition,
  PushCardType,
  YN,
} from '@polyv/live-watch-miniprogram-sdk';
import { ynToBool } from '@polyv/utils/es/boolean';
import { PendantCountdownChangeData } from '../../basic-pendant/types';
import { toast } from '@/components/base/toast/script';
import { translate } from '@/assets/lang/enter';

/** 关闭定时器 */
let closeTimer: number | undefined;

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    /** 卡片数据 */
    cardData: defType<PushCardData>(),
    /** 距离卡片弹出剩余时间（秒） */
    showLeftTime: 0,
    /** 弹层是否显示 */
    popupVisible: false,
    /** 卡片关闭剩余时间，单位：秒 */
    closeSurplusTime: 30,

    PushCardType,
  },

  computed: {
    /** 是否有卡片推送入口 */
    entranceEnabled() {
      const cardData = this.data.cardData;
      return ynToBool(cardData?.enterEnabled, YN.N);
    },
    /** 入口显示状态 */
    entryVisible() {
      return this.data.entranceEnabled;
    },
    /** 卡片类型 */
    cardType() {
      const cardData = this.data.cardData;
      return cardData?.imageType || PushCardType.Redpack;
    },
    /** 卡片标题 */
    content() {
      return this.data.cardData?.title ?? '';
    },
    /** 入口图片 */
    iconUrl() {
      const cardData = this.data.cardData;
      const imageType = cardData?.imageType || PushCardType.Redpack;
      const urls: Record<PushCardType, string> = {
        [PushCardType.Redpack]: getAssetsUrl(
          '/interactive-receive/push-card/push-card-redpack-icon.png',
        ),
        [PushCardType.Giftbox]: getAssetsUrl(
          '/interactive-receive/push-card/push-card-giftbox-icon.png',
        ),
        [PushCardType.Custom]: cardData?.enterImage || '',
      };
      return urls[imageType];
    },
    /** 卡片背景图片 */
    cardBgUrl() {
      const cardData = this.data.cardData;
      const imageType = cardData?.imageType || PushCardType.Redpack;
      const urls: Record<PushCardType, string> = {
        [PushCardType.Redpack]: getAssetsUrl(
          '/interactive-receive/push-card/push-card-redpack-bg.png',
        ),
        [PushCardType.Giftbox]: getAssetsUrl(
          '/interactive-receive/push-card/push-card-giftbox-bg.png',
        ),
        [PushCardType.Custom]: cardData?.cardImage || '',
      };
      return urls[imageType];
    },
    /** 倒计时文案 */
    countdownMsg() {
      return this.data.cardData?.countdownMsg ?? '';
    },
  },

  lifetimes: {
    attached() {
      const watchCore = getWatchCore();
      watchCore.pushCard.eventEmitter.on(PushCardEvents.PushStart, this._onPushStart, this);
      watchCore.pushCard.eventEmitter.on(PushCardEvents.PushCancel, this._onPushCancel, this);
    },

    detached() {
      const watchCore = getWatchCore(false);
      watchCore?.pushCard.eventEmitter.off(PushCardEvents.PushStart, this._onPushStart);
      watchCore?.pushCard.eventEmitter.off(PushCardEvents.PushCancel, this._onPushCancel);

      this.removeCloseTimer();
    },
  },

  observers: {
    entryVisible() {
      const interactReceiveStore = useInteractReceiveStore();
      interactReceiveStore.$patch({
        pushCardPendantVisible: this.data.entryVisible,
      });
    },
  },

  methods: {
    _onPushStart(data: PushCardEventsRelation[PushCardEvents.PushStart]) {
      this.setData({
        cardData: data.cardData,
      });
      this.initCountdown();
      this.checkPopupOpen();
    },

    _onPushCancel() {
      this.setData({
        cardData: null,
      });
      this.checkPopupOpen();
    },

    initCountdown() {
      const cardData = this.data.cardData;
      if (
        !cardData ||
        !cardData.conditionValue ||
        cardData.showCondition === PushCardShowCondition.Push
      ) {
        this.setData({
          showLeftTime: 0,
        });
        return;
      }
      const storageTime = getStorage<number>('push-card-time');
      const conditionValue = cardData.conditionValue / 1000;
      if (typeof storageTime === 'number') {
        this.setData({
          showLeftTime: storageTime < conditionValue ? storageTime : conditionValue,
        });
      } else {
        this.setData({
          showLeftTime: cardData.conditionValue / 1000,
        });
      }
    },

    onCountdownFinish() {
      this.setData({
        showLeftTime: 0,
      });
      this.checkPopupOpen();
    },

    onCountdownChange(event: WechatMiniprogram.CustomEvent<PendantCountdownChangeData>) {
      setStorage('push-card-time', event.detail.time);
    },

    /** 检查弹层显示状态 */
    checkPopupOpen() {
      const cardData = this.data.cardData;
      if (!cardData) {
        this.closePopup();
        return;
      }

      if (cardData.showCondition == PushCardShowCondition.Push || this.data.showLeftTime === 0) {
        this.openPopup();
      }
    },

    /** 打开弹层 */
    openPopup() {
      this.setData({
        popupVisible: true,
      });
      this.startCloseTimer();
    },

    /** 关闭弹层 */
    closePopup() {
      this.setData({
        popupVisible: false,
      });
      this.removeCloseTimer();
    },

    /** 开启关闭定时器 */
    startCloseTimer() {
      this.removeCloseTimer();
      const cardData = this.data.cardData;
      if (!cardData) {
        return;
      }

      // 没有设置定时器
      const duration = cardData.duration;
      if (!duration) {
        this.setData({
          closeSurplusTime: 0,
        });
        return;
      }

      this.setData({
        closeSurplusTime: duration,
      });
      closeTimer = setInterval(() => {
        this.setData({
          closeSurplusTime: this.data.closeSurplusTime - 1,
        });
        if (this.data.closeSurplusTime === 0) {
          this.closePopup();
        }
      }, 1000);
    },

    /** 移除关闭定时器 */
    removeCloseTimer() {
      if (closeTimer) {
        clearInterval(closeTimer);
        closeTimer = undefined;
      }
    },

    onClickBody() {
      const cardData = this.data.cardData;
      if (!cardData) {
        return;
      }
      const { link, mobileLink, wxMiniprogramAppId, wxMiniprogramLink, hrefType, linkEnabled } =
        cardData;
      if (hrefType === 'multiplatform' && wxMiniprogramAppId) {
        wx.openEmbeddedMiniProgram({
          appId: wxMiniprogramAppId,
          path: wxMiniprogramLink,
        });
        return;
      }
      const copyLink = hrefType === 'multiplatform' ? mobileLink : link;
      if (!ynToBool(linkEnabled, YN.Y) || !copyLink) return;
      this.copyLink(copyLink);
    },

    /** 打开链接 */
    copyLink(link: string) {
      // 记录领取状态
      const watchCore = getWatchCore();
      watchCore.pushCard.recordObtainCard();

      wx.setClipboardData({
        data: link,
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
    },
  },
});
