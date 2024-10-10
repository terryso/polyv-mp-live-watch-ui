import { DefineSuperComponentOptions, SuperComponentInstance } from './super-component';
import { DefineSuperPageOptions, SuperPageInstance } from './super-page';

export type DefineSuperOptions = DefineSuperComponentOptions | DefineSuperPageOptions;
export type SuperInstance = SuperComponentInstance | SuperPageInstance;

export {
  SuperComponentOptions,
  SuperComponent,
  DefineSuperComponentOptions,
  SuperComponentInstance,
} from './super-component';
export {
  SuperPageOptions,
  SuperPage,
  DefineSuperPageOptions,
  SuperPageInstance,
} from './super-page';
