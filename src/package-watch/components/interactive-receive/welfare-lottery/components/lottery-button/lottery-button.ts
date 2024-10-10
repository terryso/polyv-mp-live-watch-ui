import { Prop, SuperComponent } from '@/super-mini/exports';

SuperComponent({
  properties: {
    type: Prop.string.def('normal'),
    size: Prop.string.def('large'),
    text: Prop.string.def('确认'),
  },

  methods: {
    onClick() {
      this.triggerEvent('click-button');
    },
  },
});
