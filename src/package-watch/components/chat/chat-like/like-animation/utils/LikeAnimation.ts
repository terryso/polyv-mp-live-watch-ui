import { getSystemInfo } from '@/utils/weapp';
import { LikeAnimationIcon } from './LikeAnimationIcon';
import { wxRequestAnimationFrame } from '@/utils/util';

export interface LikeIconItem {
  src: string;
  width?: number;
  height?: number;
}

export type AppearMode = 'bottom-center' | 'bottom-left' | 'bottom-right';

export interface LikeAnimationOptions {
  /** 画布对象 */
  canvas: WechatMiniprogram.Canvas;
  ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D;
  /** 画布宽度 */
  canvasWidth: number;
  /** 画布高度 */
  canvasHeight: number;
  /** 画布分辨率，默认：系统 */
  ratio?: number;
  /** 动画最大显示数量，选传，默认：50 */
  maxCount?: number;
  /** 图标列表，不传 src 时会从该数组中随机获取 */
  icons?: (LikeIconItem | string)[];
  onQueueCountChange?: (count: number) => void;
}

/**
 * 点赞动画类
 * @class
 */
export class LikeAnimation {
  canvas: WechatMiniprogram.Canvas;
  ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D;
  ratio: number;
  maxCount: number;
  canvasWidth: number;
  canvasHeight: number;

  /** 动画队列 */
  iconQueue: LikeAnimationIcon[] = [];

  icons: LikeIconItem[];

  /** 动画时钟 */
  animationClocker?: number;

  onQueueCountChange?: (count: number) => void;

  constructor(config: LikeAnimationOptions) {
    /** 画布节点 */
    this.canvas = config.canvas;
    this.ctx = config.ctx;
    /** 画布分辨率 */
    this.ratio = config.ratio || getSystemInfo().pixelRatio;
    /** 动画最大显示数量 */
    this.maxCount = config.maxCount || 30;

    /** 画布宽度 */
    this.canvasWidth = config.canvasWidth;
    /** 画布高度 */
    this.canvasHeight = config.canvasHeight;

    /** 图标列表 */
    const icons = config.icons || [];
    this.icons = icons.map(this.__formatIcon);
    /** 动画时钟 */
    this.animationClocker = undefined;
    /** 动画数量改变 */
    this.onQueueCountChange = config.onQueueCountChange;

    this.initCanvas();
  }

  private __formatIcon(iconTarget: string | LikeIconItem): LikeIconItem {
    if (typeof iconTarget === 'string') {
      return {
        src: iconTarget,
      };
    }
    return iconTarget;
  }

  /**
   * 初始化画布
   */
  initCanvas() {
    const canvasWidth = this.canvasWidth;
    const canvasHeight = this.canvasHeight;

    this.canvas.width = canvasWidth * this.ratio;
    this.canvas.height = canvasHeight * this.ratio;

    this.ctx.scale(this.ratio, this.ratio);
  }

  /**
   * 插入一个动画
   * @param {Object} options 配置
   * @param {Boolean} force 是否强制插入，默认：false
   */
  async pushAnimation(
    options?: {
      scaleSection?: number;
      appearMode?: AppearMode;
    },
    force = false,
  ) {
    // 超出上限
    if (this.iconQueue.length >= this.maxCount && !force) {
      return;
    }

    const icon = await this.createIcon(options);
    if (!icon) {
      return;
    }
    this.iconQueue.push(icon);
    if (this.onQueueCountChange) {
      this.onQueueCountChange(this.queueCount);
    }
    if (!this.animationClocker) {
      this.doAnimation();
    }
  }

  /**
   * 创建动画图标实例
   */
  async createIcon(
    options: {
      scaleSection?: number;
      appearMode?: AppearMode;
      rotate?: boolean;
      rotateAngle?: number;
      src?: string;
    } = {},
  ) {
    const { scaleSection = 0.4, appearMode = 'bottom-center' } = options;
    let { rotate, rotateAngle } = options;

    const halfCanvasWidth = this.canvasWidth / 2;

    let src = '';
    let width = 32;
    let height = 32;

    // 没有传入 src，则随机获取
    if (!options.src) {
      if (this.icons.length === 0) {
        console.warn('创建图标动画对象失败，随机图标列表为空');
        return;
      }
      const iconsLen = this.icons.length;
      const iconIndex = Math.ceil(Math.random() * iconsLen) - 1;
      const iconObj = this.icons[iconIndex];

      src = iconObj.src;
      width = iconObj.width ?? width;
      height = iconObj.height ?? height;
    } else {
      src = options.src;
    }

    // 贝塞尔开始点
    const p0 = {
      x: halfCanvasWidth,
      y: this.canvasHeight,
    };
    // 贝塞尔第一个控制点
    const p1 = {
      x: halfCanvasWidth + this.getRandomDis(),
      y: this.canvasHeight * (1 - scaleSection) + this.getRandomDis(),
    };
    // 贝塞尔第二个控制点
    const p2 = {
      x: halfCanvasWidth + this.getRandomDis(),
      y: this.canvasHeight * (1 - scaleSection) + this.getRandomDis(),
    };
    // 贝塞尔结束点
    const p3 = {
      x: halfCanvasWidth + this.getRandomDis(),
      y: width / 2, // 消失时到顶部，而不是溢出区域或被截断后消失
    };

    switch (appearMode) {
      // 从左下角出现
      case 'bottom-left':
        p0.x = 0;
        p1.x = halfCanvasWidth * 1.5 + Math.abs(this.getRandomDis());
        p2.x = halfCanvasWidth + Math.abs(this.getRandomDis());
        p3.x = halfCanvasWidth + Math.abs(this.getRandomDis());
        rotate = true;
        rotateAngle = 45;
        break;
      // 从右下角出现
      case 'bottom-right':
        p0.x = this.canvasWidth + Math.abs(this.getRandomDis());
        p1.x = halfCanvasWidth * 0.5 - Math.abs(this.getRandomDis());
        p2.x = halfCanvasWidth - Math.abs(this.getRandomDis());
        p3.x = halfCanvasWidth - Math.abs(this.getRandomDis());
        rotate = true;
        rotateAngle = -45;
        break;
    }

    const image = this.canvas.createImage();
    image.src = src;

    return new LikeAnimationIcon({
      canvasWidth: this.canvasWidth,
      canvasHeight: this.canvasHeight,
      width: width,
      height: height,
      image,
      bezierPoint: { p0, p1, p2, p3 },
      scaleSection,
      onAnimationFinish: this.removeIcon.bind(this),

      rotate,
      rotateAngle,

      ...options,
    });
  }

  /**
   * 获取随机的贝塞尔曲线轨迹偏离值
   */
  getRandomDis() {
    const randomDisBase = this.canvasWidth / 3;
    if (Math.random() > 0.5) {
      return -(Math.random() * randomDisBase);
    } else {
      return +(Math.random() * randomDisBase);
    }
  }

  /**
   * 执行动画
   */
  doAnimation() {
    try {
      this.initCanvas();
      const canvas = this.canvas;
      const ctx = canvas.getContext('2d');
      this.iconQueue.forEach(icon => {
        icon.move(ctx);
      });
      // 动画队列为空，移除时钟
      if (this.iconQueue.length === 0) {
        this.removeAnimationClocker();
      } else {
        this.setAnimationClocker();
      }
    } catch (e) {
      console.warn(e);
    }
  }

  /**
   * 移除动画图标实例
   * @param {LikeAnimationIcon} icon 图标实例
   */
  removeIcon(icon: LikeAnimationIcon) {
    this.iconQueue = this.iconQueue.filter(_icon => {
      return _icon.id !== icon.id;
    });
    if (this.onQueueCountChange) {
      this.onQueueCountChange(this.queueCount);
    }
    this.checkAnimationClocker();
  }

  /**
   * 检查动画时钟
   */
  checkAnimationClocker() {
    // 动画队列为空，移除时钟
    if (this.iconQueue.length === 0) {
      this.initCanvas();
      this.removeAnimationClocker();
      return;
    }
    // 队列不为空，当前没有使用进行
    if (!this.animationClocker) {
      this.doAnimation();
    }
  }

  /**
   * 移除动画时钟
   */
  removeAnimationClocker() {
    if (this.animationClocker) {
      const cancelFn = this.canvas.cancelAnimationFrame || clearTimeout;
      cancelFn(this.animationClocker);
      this.animationClocker = undefined;
    }
  }

  /**
   * 设置动画时钟
   */
  setAnimationClocker() {
    this.removeAnimationClocker();
    this.animationClocker = wxRequestAnimationFrame(this.doAnimation.bind(this), this.canvas);
  }

  /**
   * 获取当前动画队列数量
   */
  get queueCount() {
    return this.iconQueue.length;
  }

  destroy() {
    this.iconQueue = [];
    this.removeAnimationClocker();
  }
}
