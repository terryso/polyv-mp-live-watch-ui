import { Prop, SuperComponent } from '@/super-mini/exports';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    overLength: Prop.bool.def(false),
  },
});
