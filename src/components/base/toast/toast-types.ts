import { tupleString } from '@/utils/util';

export interface ToastMethods {
  /** 检查透明层 */
  checkMask(): void;
  /** 清空所有的 toast */
  clearToast(): void;
  /** 关闭某个 toast */
  closeToast(toastId: string): void;
  /** 显示一个提示 */
  showToast(options: ToastOptins): ToastTarget;
  /** 修改提示内容 */
  changeMsg(toastId: string, msg: string): void;
  /** 关闭所有加载提示 */
  closeLoading(): void;
}

/** 提示组件实例 */
export type ToastCompInstance = ToastMethods;

export interface ToastBaseOptions {
  /**
   * 提示内容
   */
  msg: string;
  /**
   * 描述内容
   */
  desc?: string;
  /**
   * 提示的时间，0 为不自动关闭
   * @default 1500
   */
  duration?: number;
}

/**
 * 轻提示选项
 */
export interface ToastOptins extends ToastBaseOptions {
  /**
   * 提示类型
   */
  type?: ToastType;
  /**
   * 是否显示透明层
   * @default loading-true，其他-false
   */
  mask?: boolean;
  /**
   * 层级
   * @default 默认内部控制
   */
  zIndex?: number;
}

/**
 * 轻提示对象
 */
export interface ToastTarget extends ToastOptins {
  /** 对象标识 */
  id: string;
  /** 关闭定时器 */
  closeTimer?: number;
  /** 修改提示内容 */
  changeMsg(msg: string): void;
}

/**
 * 提示类型
 */
export const toastTypes = tupleString(
  /** 信息类提示 */
  'info',
  /** 成功类提示 */
  'success',
  /** 警告类提示 */
  'warning',
  /** 异常类提示 */
  'error',
  /** 加载类提示 */
  'loading',
);
export type ToastType = typeof toastTypes[number];
