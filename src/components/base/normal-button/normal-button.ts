import { SuperComponent, Prop } from '@/super-mini/exports';
import { buttonSizes, buttonTypes } from './types';

SuperComponent({
  properties: {
    /** 按钮文本 */
    text: Prop.string,
    /** 按钮类型，默认：primary */
    type: Prop.oneOf(buttonTypes).def('primary'),
    /** 按钮尺寸，默认：default */
    size: Prop.oneOf(buttonSizes).def('default'),
    /** 按钮是否禁用，默认：false */
    disabled: Prop.bool.def(false),
  },

  options: {
    styleIsolation: 'shared',
  },
});
