import { LangType } from '../lang-enum';
import { LangI18nData } from '../types';
import { chinaLang } from './china';
import { englishLang } from './english';

export const i18nData: LangI18nData = {
  [LangType.Chinese]: chinaLang,
  [LangType.English]: englishLang,
};

export default i18nData;
