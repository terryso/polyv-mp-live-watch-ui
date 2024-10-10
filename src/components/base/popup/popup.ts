import { useGlobalStore } from '@/store/global-store';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { getZIndex } from '@/utils/z-index';
import { computedPopupMaxHeight } from './popup-utils';

SuperComponent({
  properties: {
    /** 是否显示弹层 */
    visible: Prop.bool.def(false),
    /** 弹层标题 */
    title: Prop.string,
    /** 是否显示关闭 */
    closable: Prop.bool.def(true),
    /** 点击蒙层关闭弹窗 */
    closeOnClickMask: Prop.bool.def(true),
    /** 蒙层透明度 */
    maskOpacity: Prop.number.def(0.6),
    /** 占满主体区域 */
    fillBodySection: Prop.bool.def(false),
    /** 是否显示 header */
    showHeader: Prop.bool.def(true),
    /** 使用 header 插槽 */
    useHeaderSlot: Prop.bool.def(false),
    /** 最小高度 */
    minHeight: Prop.customType<number | null>([Number, null]),
    /** 最大高度 */
    maxHeight: Prop.customType<number | null>([Number, null]),
    /** 背景色 */
    background: Prop.string,
  },

  options: {
    styleIsolation: 'shared',
    multipleSlots: true,
  },

  observers: {
    visible() {
      const globalStore = useGlobalStore();
      globalStore.$patch({
        disabledPageScroll: !!this.data.visible,
      });
      if (this.data.visible) {
        this.setData({
          zIndex: getZIndex(),
        });
      }
      this.setContentHeight();
    },
  },

  computed: {
    popupContentStyle() {
      const styles: string[] = [];
      const { zIndex, background } = this.data;
      if (zIndex) {
        styles.push(`z-index: ${zIndex}`);
      }
      if (background) {
        styles.push(`background-color: ${background}`);
      }
      return styles.join(';');
    },
    popupBodyStyle() {
      const styles: string[] = [];
      const { popupMaxHeight, popupHeight, minHeight } = this.data;
      if (minHeight) {
        styles.push(`min-height: ${minHeight}px`);
      }
      if (popupMaxHeight) {
        styles.push(`max-height: ${popupMaxHeight}px`);
      }
      if (popupHeight) {
        styles.push(`height: ${popupHeight}px`);
      }
      return styles.join(';');
    },
  },

  lifetimes: {
    detached() {
      const globalStore = useGlobalStore();
      globalStore.$patch({
        disabledPageScroll: false,
      });
    },
  },

  data: {
    zIndex: getZIndex(),
    popupMaxHeight: 0,
    popupHeight: 0,
  },

  methods: {
    /** 关闭弹层 */
    closePopup() {
      this.setData({
        visible: false,
      });
      this.triggerEvent('close-popup');
    },

    /** 处理点击蒙层 */
    onClickMask() {
      if (this.data.closeOnClickMask) {
        this.closePopup();
      }
    },

    setContentHeight() {
      const maxHeight = computedPopupMaxHeight();
      const popupMaxHeight = this.data.maxHeight || maxHeight;
      this.setData({
        popupMaxHeight,
      });
      if (this.data.fillBodySection) {
        this.setData({
          popupHeight: maxHeight,
        });
      }
    },
  },
});
