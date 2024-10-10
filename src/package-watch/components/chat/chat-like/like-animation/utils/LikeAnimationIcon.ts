import { randomStr } from '@/utils/util';

export interface LikePoint {
  x: number;
  y: number;
}

export interface BezierPointItem {
  p0: LikePoint;
  p1: LikePoint;
  p2: LikePoint;
  p3: LikePoint;
}

type RotateDirection = 'cw' | 'ccw';

export interface LikeAnimationIconBasicOptions {}

export interface LikeAnimationIconOptions {
  /** 画布宽度 */
  canvasWidth: number;
  /** 画布高度 */
  canvasHeight: number;
  /** 气泡宽度 */
  width: number;
  /** 气泡高度 */
  height: number;
  /** 图片节点 */
  image: WechatMiniprogram.Image | HTMLImageElement;
  /** 贝塞尔曲线 4 点 */
  bezierPoint: BezierPointItem;
  /** 动画速度，范围：0~1，默认：0.018 */
  speed?: number;
  /** 初始动画进度，范围：0~1，默认：0 */
  progress?: number;
  /** 动画完成回调 */
  onAnimationFinish?: (icon: LikeAnimationIcon) => void;

  /** 是否进行旋转，选传，默认：false */
  rotate?: boolean;
  /** 初始旋转方向，选传，默认：cw，可选值：cw-顺时针，ccw-逆时针 */
  rotateDirection?: RotateDirection;
  /** 初始旋转角度，单位：deg，选传，默认：0 */
  rotateAngle?: number;
  /** 旋转角度开始区间，选传，默认：-20 */
  angleSectionBegin?: number;
  /** 旋转角度结束区间，选传，默认：20 */
  angleSectionEnd?: number;

  /** 初始缩放倍数，选传，默认：0 */
  scale?: number;
  /** 缩放区间，动画进度达到某个值时缩放达到最大值，范围：0~1，选传，默认：0.4 */
  scaleSection?: number;

  /** 开始隐藏的动画区间，动画进度达到某个值时开始渐变隐藏，范围：0~1，选传，默认：0.8 */
  startHideSection?: number;
}

/**
 * 点赞动画图标类
 * @class
 */
export class LikeAnimationIcon {
  /** 唯一标识 */
  public id = randomStr();

  canvasWidth: number;
  canvasHeight: number;
  width: number;
  height: number;
  image: WechatMiniprogram.Image | HTMLImageElement;
  bezierPoint: BezierPointItem;
  speed: number;
  progress: number;
  onAnimationFinish?: (icon: LikeAnimationIcon) => void;

  /** 当前贝塞尔曲线点坐标 */
  point!: LikePoint;

  rotate: boolean;
  rotateDirection: RotateDirection;
  rotateAngle: number;
  angleSectionBegin: number;
  angleSectionEnd: number;

  scale: number;
  scaleSection: number;

  /** 当前透明度 */
  opacity: number;
  startHideSection: number;

  constructor(options: LikeAnimationIconOptions) {
    /** 画布宽度 */
    this.canvasWidth = options.canvasWidth;
    /** 画布高度 */
    this.canvasHeight = options.canvasHeight;
    /** 宽度 */
    this.width = options.width;
    /** 高度 */
    this.height = options.height;
    /** 图片节点 */
    this.image = options.image;
    /** 贝塞尔曲线的 4 个点 */
    this.bezierPoint = options.bezierPoint;
    /** 动画速度 */
    this.speed = options.speed ?? 0.012;
    /** 动画进度 */
    this.progress = options.progress ?? 0;
    /** 动画完成回调 */
    this.onAnimationFinish = options.onAnimationFinish;

    /** 是否进行旋转 */
    this.rotate = options.rotate ?? false;
    /** 当前旋转方向 */
    this.rotateDirection = options.rotateDirection || 'cw';
    /** 当前旋转角度 */
    this.rotateAngle = options.rotateAngle ?? 0;
    /** 旋转角度开始区间 */
    this.angleSectionBegin = options.angleSectionBegin ?? -20;
    /** 旋转角度结束区间 */
    this.angleSectionEnd = options.angleSectionEnd ?? 20;

    /** 当前缩放倍数 */
    this.scale = options.scale ?? 0.5;
    /** 缩放区间 */
    this.scaleSection = options.scaleSection ?? 0.4;

    /** 当前透明度 */
    this.opacity = 1;
    /** 开始隐藏的动画进度 */
    this.startHideSection = options.startHideSection ?? 0.8;
  }

  /**
   * 动画移动
   */
  move(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    const progress = this.progress + this.speed;
    this.progress = progress > 1 ? 1 : progress;

    this.setOpacity();
    this.setScale();
    this.setRotateAngle();
    this.setPoint();

    this.draw(ctx);

    if (this.progress >= 1 && this.onAnimationFinish) {
      this.onAnimationFinish(this);
    }
  }

  /**
   * 绘制
   */
  draw(ctx: WechatMiniprogram.CanvasRenderingContext.CanvasRenderingContext2D) {
    // 保存状态机状态
    ctx.save();
    // 定位坐标
    ctx.translate(this.point.x, this.point.y);
    // 旋转
    ctx.rotate(this.rotateAngle * (Math.PI / 180));
    // 缩放
    ctx.scale(this.scale, this.scale);
    // 透明度
    ctx.globalAlpha = this.opacity;
    // 绘制图片
    ctx.drawImage(
      this.image as WechatMiniprogram.CanvasRenderingContext.CanvasImageSource,
      -(this.width / 2),
      -(this.width / 2),
      this.width,
      this.height,
    );
    // 恢复状态机
    ctx.restore();
  }

  /**
   * 设置透明度
   */
  setOpacity() {
    const hideProgress = this.progress - this.startHideSection;
    const hideTotalProgress = 1 - this.startHideSection;
    let opacity = 1 - hideProgress / hideTotalProgress;
    if (opacity < 0) {
      opacity = 0;
    }
    if (opacity < this.opacity) {
      this.opacity = opacity;
    }
  }

  /**
   * 设置缩放倍数
   */
  setScale() {
    let scaleProgress = this.progress / this.scaleSection;
    if (scaleProgress > 1) {
      scaleProgress = 1;
    }
    if (scaleProgress > this.scale) {
      this.scale = scaleProgress;
    }
  }

  /**
   * 设置旋转角度
   */
  setRotateAngle() {
    if (!this.rotate) {
      return;
    }

    if (this.rotateAngle >= this.angleSectionEnd) {
      this.rotateDirection = 'ccw';
    } else if (this.rotateAngle <= this.angleSectionBegin) {
      this.rotateDirection = 'cw';
    }

    switch (this.rotateDirection) {
      case 'cw':
        this.rotateAngle += 1;
        break;
      case 'ccw':
        this.rotateAngle -= 1;
        break;
    }
  }

  /**
   * 获取贝塞尔曲线点坐标
   */
  setPoint() {
    const obj = this.bezierPoint;
    const p0 = obj.p0;
    const p1 = obj.p1;
    const p2 = obj.p2;
    const p3 = obj.p3;
    const t = this.progress;
    const cx = 3 * (p1.x - p0.x);
    const bx = 3 * (p2.x - p1.x) - cx;
    const ax = p3.x - p0.x - cx - bx;

    const cy = 3 * (p1.y - p0.y);
    const by = 3 * (p2.y - p1.y) - cy;
    const ay = p3.y - p0.y - cy - by;

    let x = ax * (t * t * t) + bx * (t * t) + cx * t + p0.x;
    let y = ay * (t * t * t) + by * (t * t) + cy * t + p0.y;

    const width = this.width * this.scale;
    const height = this.height * this.scale;

    // 防止移除裁剪
    if (x < width / 2) {
      x = width / 2;
    } else if (this.canvasWidth - x < width / 2) {
      x = this.canvasWidth - width / 2;
    }

    if (this.canvasHeight - y < height / 2) {
      y = this.canvasHeight - height / 2;
    }

    this.point = { x, y };
  }
}
