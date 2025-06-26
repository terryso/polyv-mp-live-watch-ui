/**
 * 页面路由地址枚举
 * @description 开头没有斜杠/
 */
export enum RouterUrl {
  /**
   * 登录页
   */
  ChannelLogin = 'pages-other/pages/channel-login/channel-login',

  /**
   * 频道号入口页
   */
  ChannelInput = 'pages-other/pages/channel-input/channel-input',

  /**
   * 频道初始页
   */
  EnterPage = 'pages-other/pages/enter-page/enter-page',

  /**
   * web-view
   */
  WebView = 'pages-other/pages/web-view/web-view',

  /**
   * 异常页
   */
  ErrorPage = 'pages-other/pages/error-page/error-page',

  /**
   * 常规引导页
   */
  SplashNormal = 'package-splash/pages/splash-normal/splash-normal',

  /**
   * 全屏引导页
   */
  SplashLarge = 'package-splash/pages/splash-full/splash-full',

  /**
   * 常规观看页
   */
  WatchNormal = 'package-watch/pages/watch-normal/watch-normal',

  /**
   * 竖屏观看页
   */
  WatchPortrait = 'package-watch/pages/watch-portrait/watch-portrait',
}
