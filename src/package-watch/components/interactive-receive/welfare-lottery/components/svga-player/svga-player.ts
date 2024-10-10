import { Prop, SuperComponent } from '@/super-mini/exports';
import * as SvgaPlayer from './svga-sdk/svgaplayer.weapp';
import { defType } from '@/utils/types';

SuperComponent({
  properties: {
    src: Prop.string,
    playAnimation: Prop.bool.def(true),
  },

  lifetimes: {
    attached() {
      this.initPlayer();
    },
  },

  observers: {
    playAnimation() {
      this.checkPlayAnimation();
    },
  },

  data: {
    player: defType<any>(),
    parser: defType<any>(),
  },

  methods: {
    async initPlayer() {
      try {
        const parser = new SvgaPlayer.Parser();
        const player = new SvgaPlayer.Player();
        await player.setCanvas('#svgaCanvas', this);
        const videoItem = await parser.load(this.data.src);
        await player.setVideoItem(videoItem);
        // this.setData({
        //   player,
        //   parser,
        // });
        this.data.player = player;
        this.data.parser = parser;
        // setTimeout(() => {
        //   player.stepToPercentage(1);
        // }, 200);
        this.checkPlayAnimation();
      } catch (error) {
        console.log(error);
      }
    },

    checkPlayAnimation() {
      if (this.data.playAnimation) {
        this.startAnimation();
      } else {
        this.stopAnimation();
      }
    },

    startAnimation() {
      if (this.data.player) {
        this.data.player.startAnimation();
        this.triggerEvent('animation-start');
      }
    },

    stopAnimation() {
      if (this.data.player) {
        this.data.player.stopAnimation();
      }
    },
  },
});
