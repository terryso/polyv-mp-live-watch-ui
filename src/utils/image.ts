import { changeProtocol } from '@polyv/utils/es/net';

/**
 * 重置 oss 的图片尺寸
 * @param url 图片地址
 * @param width 宽度
 * @param height 高度
 */
export function resizeOSSImg(url: string, width?: number, height?: number, mode = 'mfit'): string {
  if (!url) {
    return url;
  }

  if (url.indexOf('liveimages.videocc.net') === -1) {
    return url;
  }

  let result = url + `?x-oss-process=image/resize,m_${mode}`;
  if (width) {
    result += ',w_' + width;
  }
  if (height) {
    result += ',h_' + height;
  }
  result += ',limit_1';
  return result;
}

/**
 * 重置图片的地址
 * @param url 图片地址
 */
export function resetImageProtocol(url: string): string {
  // 使用 https
  return changeProtocol(url, 'https');
}
