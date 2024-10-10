export interface MiniIconProps {
  /** 图标名称 */
  icon: string;
}

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    icon: String,
    iconClass: {
      type: String,
      value: '',
    },
  },

  options: {
    // 取消样式隔离，否则全局样式无法在自定义组件中使用
    styleIsolation: 'shared',
  },
});
