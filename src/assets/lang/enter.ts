import { useLangStore } from '@/store/lang-store';
import { i18nData } from './i18ns/index';
import { LangType } from './lang-enum';
import { LangData, LangKey } from './types';

/**
 * 格式化多语言
 */
function formatLang(lang: string): LangType {
  const lowerLocale = lang && lang.toLowerCase && lang.toLowerCase();
  if (lowerLocale === 'zh_cn' || lowerLocale === 'zh-cn') {
    return LangType.Chinese;
  }
  return lang as LangType;
}

/**
 * 转换多语言
 */
export function translate(key: LangKey): string {
  const textList = getLangData();
  const text = textList[key];

  return text;
}

/**
 * 根据当前语言获取多语言配置
 */
export function getLangData(): LangData {
  const langStore = useLangStore();
  let lang: LangType = LangType.Chinese;

  lang = formatLang(langStore.$state.currentLang);
  const textList = i18nData[lang] || i18nData[LangType.Chinese];
  return textList;
}
