/**
 * @file 一些全局处理的方法
 */
import { appEvents, eventBus } from '@/app-events/use-app-events';
import { useChannelInfoStore } from '@/store/channel-info-store';
import { useSystemStore } from '@/store/system-store';

/**
 * 设置导航栏的标题
 */
export function setNavigationBarTitle() {
  const channelInfoStore = useChannelInfoStore();

  wx.setNavigationBarTitle({
    title: channelInfoStore.$state.channelInfo.title,
  });
}

let isLoadFont = false;

export function loadDinBlodFont() {
  if (isLoadFont) {
    return;
  }

  isLoadFont = true;

  // 加载字体
  wx.loadFontFace({
    global: true,
    family: 'DIN Bold',
    source: 'url("https://s1.videocc.net/live-plus-mp/20230629/fonts/DINProBold.ttf")',
  });
}

export function onAppLaunch() {
  console.info('weapp build time:', WEAPP_BUILD_TIME);

  loadDinBlodFont();
}

/**
 * 小程序 onHide 钩子
 */
export function onAppHide() {
  const systemStore = useSystemStore();
  systemStore.$patch({
    miniprogramVisible: false,
  });
  eventBus.emit(appEvents.global.AppVisibleChange, false);
}

/**
 * 小程序 onShow 钩子
 */
export function onAppShow() {
  const systemStore = useSystemStore();
  systemStore.$patch({
    miniprogramVisible: true,
  });
  eventBus.emit(appEvents.global.AppVisibleChange, true);
}
