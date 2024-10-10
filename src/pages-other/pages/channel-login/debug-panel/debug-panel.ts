import { appEvents, eventBus } from '@/app-events/use-app-events';
import { useDebugStore, SKIP_ACTION_STORAGE_KEY } from '@/store/debug-store';
import { useSystemStore } from '@/store/system-store';
import { useViewerStore } from '@/store/viewer-store';
import { Prop, SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { setStorage } from '@/utils/storage';
import { sdkVersion, sdkBuildTime } from '@polyv/live-watch-miniprogram-sdk';

const accountInfo = wx.getAccountInfoSync();

SuperComponent({
  properties: {
    channelId: Prop.string,
  },

  options: {
    styleIsolation: 'shared',
  },

  lifetimes: {
    attached() {
      eventBus.on(appEvents.global.OpenDebugPanel, this.openDebug, this);
    },
    detached() {
      eventBus.off(appEvents.global.OpenDebugPanel, this.openDebug);
    },
  },

  mapStores: tupleDefinition(useViewerStore, useSystemStore, useDebugStore),

  data: {
    popupVisible: false,
    version: accountInfo.miniProgram.version || '-',
    buildTime: WEAPP_BUILD_TIME,
    sdkVersion: sdkVersion || '-',
    sdkBuildTime: sdkBuildTime || '-',
  },

  methods: {
    openDebug() {
      this.setData({
        popupVisible: true,
      });
    },

    closeDebug() {
      this.setData({
        popupVisible: false,
      });
    },

    onSkipActionChange(event: WechatMiniprogram.SwitchChange) {
      const debugStore = useDebugStore();
      debugStore.$patch({
        skipAction: event.detail.value,
      });
      setStorage(SKIP_ACTION_STORAGE_KEY, event.detail.value);
    },

    onClickChannelButton(event: WechatMiniprogram.BaseEvent<{}, { channelId: string }>) {
      const channelId = event.currentTarget.dataset.channelId;
      this.setData({
        channelId,
      });
      this.triggerEvent('to-enter');
      this.closeDebug();
    },

    onExpireChange(event: WechatMiniprogram.Input) {
      const time = Number(event.detail.value);
      const viewerStore = useViewerStore();
      viewerStore.$patch({
        wxUserInfoExpire: time,
      });
    },
  },
});
