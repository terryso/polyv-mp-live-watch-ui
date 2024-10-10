import { defineStore } from '../super-mini/store/exports';

export const useGlobalStore = defineStore('global', {
  state: () => ({
    /** 是否禁用页面滚动，用于 popup 显示时禁止滚动穿透到 page */
    disabledPageScroll: false,
  }),
});
