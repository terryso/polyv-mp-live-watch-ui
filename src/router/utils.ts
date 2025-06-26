import { MobileSplashLayout } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { RouterUrl } from './enum';
import { useLayoutStore } from '@/store/layout-store';

// const routerPrefix = '';

/**
 * 生成跳转的路由地址
 * @param routerUrl 路由地址
 */
export function generateRedirectRouteUrl(routerUrl: RouterUrl): string {
  let prefix = '';
  for (let i = 0; i < routerUrl.split('/').length - 1; i++) {
    prefix += '../';
  }
  return prefix + routerUrl;
}

/**
 * 根据后台设置的引导页布局类型获取跳转地址
 */
export function getSplashRouterUrl(): string {
  const watchCore = getWatchCore();
  const layoutSetting = watchCore.channel.getLayoutSetting();
  const mobileSplashLayout = layoutSetting.mobileSplashLayout;

  let url = '';
  switch (mobileSplashLayout) {
    case MobileSplashLayout.Normal:
      url = generateRedirectRouteUrl(RouterUrl.SplashNormal);
      break;
    case MobileSplashLayout.Large:
      url = generateRedirectRouteUrl(RouterUrl.SplashLarge);
      break;
  }

  return url;
}

/**
 * 路由地址是否为引导页
 * @param url 路由地址
 */
export function isSplashRouterUrl(url: string): boolean {
  // return [RouterUrl.SplashLarge, RouterUrl.SplashNormal].some(val => {
  //   return url.indexOf(val) !== -1;
  // });
  return isRouterUrl(url, [RouterUrl.SplashLarge, RouterUrl.SplashNormal]);
}

export function isRouterUrl(url: string, targetRouter: RouterUrl | RouterUrl[]): boolean {
  if (typeof targetRouter === 'string') {
    targetRouter = [targetRouter];
  }
  return targetRouter.some(val => {
    return url.indexOf(val) !== -1;
  });
}

/**
 * 根据后台设置的观看页布局类型获取跳转地址
 */
export function getWatchRouterUrl(): string {
  const layoutStore = useLayoutStore();
  let url = '';

  if (layoutStore.$getter.isPortraitWatchLayout) {
    url = generateRedirectRouteUrl(RouterUrl.WatchPortrait);
  } else {
    url = generateRedirectRouteUrl(RouterUrl.WatchNormal);
  }

  return url;
}

export function toWebviewRouter(url: string) {
  const routerUrl = generateRedirectRouteUrl(RouterUrl.WebView);
  wx.redirectTo({
    url: `${routerUrl}?url=${url}`,
  });
}
