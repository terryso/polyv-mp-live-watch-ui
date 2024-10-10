import { Prop, SuperComponent } from '@/super-mini/exports';
import { computedTitleBarHeight } from './title-bar-utils';

SuperComponent({
  properties: {
    /** 标题 */
    title: Prop.string,
    /** 是否显示返回按钮 */
    showBack: Prop.bool.def(true),
  },

  options: {
    styleIsolation: 'shared',
  },

  data: {
    /** 标题栏总高度 */
    titleBarMainHeight: 0,
    /** 状态栏高度 */
    statusBarHeight: 0,
  },

  lifetimes: {
    attached() {
      const res = computedTitleBarHeight();
      this.setData({
        titleBarMainHeight: res.titleBarMainHeight,
        statusBarHeight: res.statusBarHeight,
      });
    },
  },

  methods: {
    onClickBack() {
      wx.navigateBack();
    },
  },
});
