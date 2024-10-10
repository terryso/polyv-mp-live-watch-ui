import { appEvents, eventBus } from './app-events/exports';
import { useSystemStore } from './store/system-store';

App({
  onLaunch() {
    console.info('weapp build time:', WEAPP_BUILD_TIME);

    this.loadFontFace();
  },

  onHide() {
    const systemStore = useSystemStore();
    systemStore.$patch({
      miniprogramVisible: false,
    });
    eventBus.emit(appEvents.global.AppVisibleChange, false);
  },

  onShow() {
    const systemStore = useSystemStore();
    systemStore.$patch({
      miniprogramVisible: true,
    });
    eventBus.emit(appEvents.global.AppVisibleChange, true);
  },

  loadFontFace() {
    wx.loadFontFace({
      global: true,
      family: 'DIN Bold',
      source: 'url("https://s1.videocc.net/live-plus-mp/20230629/fonts/DINProBold.ttf")',
    });
  },
});
