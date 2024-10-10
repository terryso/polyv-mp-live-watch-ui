import { tupleString } from '@/utils/util';

/**
 * 按钮类型
 */
export const buttonTypes = tupleString(
  /** 主题按钮 */
  'primary',
  /** 信息按钮 */
  'info',
  /** 取消按钮 */
  'cancel',
  /** 竖屏按钮 */
  'portrait',
  /** 加重按钮 */
  'aggravate',
);
export type ButtonType = typeof buttonTypes[number];

/**
 * 按钮尺寸
 */
export const buttonSizes = tupleString(
  /** 中 - 48px */
  'medium',
  /** 默认 - 40px */
  'default',
  /** 小 - 32px */
  'small',
  /** 超小 - 28px */
  'mini',
  /** 超级小 - 24px */
  'x-mini',
);
export type ButtonSize = typeof buttonSizes[number];
