/**
 * 工具函数。
 * @packageDocumentation
 * @internal
 */

export const idPrefix = 'virtual-';

// 防抖
export function debounce(fn: () => void, delay: number): () => void {
  let timer: number;
  return () => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(fn, delay);
  };
}
