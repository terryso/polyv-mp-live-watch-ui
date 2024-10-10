import { Prop, SuperComponent } from '@/super-mini/exports';

SuperComponent({
  properties: {
    isMuted: Prop.bool.def(false),
    volume: Prop.number.def(0),
  },

  options: {
    styleIsolation: 'shared',
  },

  data: {
    levelHeight: '0%',
  },

  lifetimes: {
    attached() {
      this.computedLevelHeight();
    },
  },

  observers: {
    volume: function () {
      this.computedLevelHeight();
    },
  },

  methods: {
    computedLevelHeight() {
      this.setData({
        levelHeight: `${this.data.volume * 100}%`,
      });
    },
  },
});
