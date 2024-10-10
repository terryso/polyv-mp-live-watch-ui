/** 通用对象定义 */
export type UniversalParams<V = unknown> = {
  [key: string]: V;
};

/** 代表任意的函数类型 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyFunc = (...arg: any[]) => unknown;
