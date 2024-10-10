import { resizeOSSImg } from './image';

/**
 * 将富文本字符串中的图片地址进行大小处理
 * @param htmlContent 富文本字符串
 */
export function resizeHtmlContentImg(htmlContent: string): string {
  if (!htmlContent) {
    return '';
  }
  return htmlContent.replace(
    /(<img.*?\ssrc=)(["']?)(.+?)\2(.*?>)/gi,
    (_match, before, _quot, src, after) => {
      return before + '"' + resizeOSSImg(src, 1680) + '"' + ' data-src="' + src + '"' + after;
    },
  );
}

export function isString(target: unknown): target is string {
  return typeof target === 'string';
}
