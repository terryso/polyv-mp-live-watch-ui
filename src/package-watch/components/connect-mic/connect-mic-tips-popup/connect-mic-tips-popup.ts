import { ConnectMicType } from '@polyv/live-watch-miniprogram-sdk';
import { useConnectMicStore } from '@/store/connect-mic-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { useConnectMicApply } from '../hooks/use-connect-mic';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  mapStores: tupleDefinition(useConnectMicStore),

  data: {
    popupVisible: false,
    ConnectMicType: ConnectMicType,
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.connectMic.OpenConnectMicTips, this.openPopup, this);
    },
    detached() {
      eventBus.off(appEvents.connectMic.OpenConnectMicTips, this.openPopup);
    },
  },

  methods: {
    /** 打开弹层 */
    openPopup() {
      this.setData({
        popupVisible: true,
      });
    },

    /** 关闭弹层 */
    closePopup() {
      this.setData({
        popupVisible: false,
      });
    },

    onClickApply() {
      const { applyConnectMic } = useConnectMicApply();
      applyConnectMic();
      this.closePopup();
      eventBus.emit(appEvents.connectMic.OpenPendant);
    },
  },
});
