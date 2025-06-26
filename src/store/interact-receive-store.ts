import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '@/super-mini/exports';

export const useInteractReceiveStore = defineStore('interactReceive', {
  state: () => ({
    /** 卡片推送挂件是否显示 */
    pushCardPendantVisible: false,
    /** 签到入口是否显示 */
    checkInEntryVisible: false,
    /** 商品库入口是否显示 */
    productEnabled: false,
    /** 商品库热卖特效是否显示 */
    productHotEffectEnabled: false,
    /** 商品库气泡是否显示 */
    productBubbleVisible: false,
    /** 商品库热气泡热卖词 */
    productHotEffectTips: {},
    /** 是否存在签到 */
    hasCheckIn: false,
  }),

  actions: {
    syncInteractReceiveStore() {
      const watchCore = getWatchCore();
      const interactSetting = watchCore.interactReceive.getInteractSetting();

      this.$patch({
        productEnabled: interactSetting.productEnabled,
        productHotEffectEnabled: interactSetting.productHotEffectEnabled,
        productHotEffectTips: interactSetting.productHotEffectTips,
      });
    },
  },
});
