import { DefineSuperOptions, DefineSuperPageOptions } from '../exports';
import { useSetupLang } from '../lang/setup';

export const useSetupExport = (options: DefineSuperOptions) => {
  if (options.export) {
    const behaviors = options.behaviors || [];
    if (!behaviors.includes('wx://component-export')) {
      behaviors.push('wx://component-export');
      options.behaviors = behaviors;
    }
  }
};

export const useSetupShare = (options: DefineSuperOptions) => {
  const _options = options as DefineSuperPageOptions;
  const useShare = _options.globalOptions?.useShare ?? true;
  if (!useShare) {
    delete _options.onShareAppMessage;
    delete _options.onShareTimeline;
  }
};

export const useSetupGlobalOptions = (options: DefineSuperOptions) => {
  useSetupLang(options);
  useSetupExport(options);
  useSetupShare(options);
};
