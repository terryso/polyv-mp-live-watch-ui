import { SuperComponent, Prop } from '@/super-mini/exports';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    isKeywordSearch: Prop.bool.def(false),
  },
});