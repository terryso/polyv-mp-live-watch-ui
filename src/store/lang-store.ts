import { LangType } from '../assets/lang/lang-enum';
import { defineStore } from '../super-mini/store/exports';

export const useLangStore = defineStore('lang', {
  state: () => ({
    /** 当前语言 */
    currentLang: LangType.Chinese,
  }),
});
