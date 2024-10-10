import { getSystemInfo } from '@/utils/weapp';
import { LikeAnimationInstance } from './like-animation-types';
import { AppearMode, LikeAnimation } from './utils/LikeAnimation';

let likeAnimation: LikeAnimation | undefined;

Component({
  behaviors: ['wx://component-export'],

  data: {
    /** 宽度 */
    width: 80,
    height: 180,
  },

  properties: {
    /** 出现方式 */
    appearMode: {
      type: String,
      value: 'bottom-center',
    },
    icons: {
      type: Array,
      value: [],
    },
  },

  lifetimes: {
    attached() {
      const query = wx.createSelectorQuery().in(this);
      query
        .select('.c-like-animation__canvas')
        .fields({
          node: true,
          size: true,
        })
        .exec(result => {
          const node = result[0].node as WechatMiniprogram.Canvas;
          const width = result[0].width as number;
          const height = result[0].height as number;
          const ctx = node.getContext('2d');

          likeAnimation = new LikeAnimation({
            canvas: node,
            ctx,
            canvasWidth: width,
            canvasHeight: height,
            icons: this.data.icons,
          });
        });
    },

    detached() {
      if (likeAnimation) {
        likeAnimation.destroy();
        likeAnimation = undefined;
      }
    },
  },

  methods: {
    pushAnimation() {
      const systemInfo = getSystemInfo();
      /**
       * @todo PC 端画布 drawImage 会报错，这里暂时先去除气泡显示，后续迁移到组件库中使用 dom 节点兼容
       */
      if (likeAnimation && systemInfo.platform !== 'windows') {
        likeAnimation.pushAnimation({
          appearMode: this.data.appearMode as AppearMode,
        });
      }
    },

    getQueueCount() {
      if (likeAnimation) {
        return likeAnimation.queueCount;
      }
      return 0;
    },
  },

  export() {
    const instance: LikeAnimationInstance = {
      pushAnimation: this.pushAnimation.bind(this),
      getQueueCount: this.getQueueCount.bind(this),
    };

    return instance;
  },
});
