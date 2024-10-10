import { getLangData } from '@/assets/lang/enter';
import { DefineSuperOptions } from '../exports';

export const useSetupLang = (options: DefineSuperOptions) => {
  if (options.globalOptions?.useLang) {
    const originData = options.data || {};
    options.data = {
      ...originData,
      $lang: getLangData(),
    };
  }
};
