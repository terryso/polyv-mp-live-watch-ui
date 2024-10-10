import { Prop, SuperComponent } from '@/super-mini/exports';

SuperComponent({
  properties: {
    title: Prop.string,
    showBack: Prop.bool,
  },

  methods: {
    onClickBack() {
      this.triggerEvent('back');
    },
    onClickClose() {
      this.triggerEvent('close');
    },
  },
});
