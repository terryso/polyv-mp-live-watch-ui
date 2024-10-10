import { getSystemInfo } from './weapp';

const formatNumber = (n: number) => {
  const s = n.toString();
  return s[1] ? s : '0' + s;
};

export const formatTime = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return (
    [year, month, day].map(formatNumber).join('/') +
    ' ' +
    [hour, minute, second].map(formatNumber).join(':')
  );
};

/**
 * 生成指定长度的随机字符串
 * @param number 随机字符长度，选传，默认为 8
 */
export function randomStr(
  number = 8,
  temp = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678',
): string {
  let id = '';
  for (let i = 0; i < number; i++) {
    id += temp.charAt(Math.floor(Math.random() * temp.length));
  }
  return id;
}

export const wait = (time: number) => {
  return new Promise<void>(resolve => {
    setTimeout(resolve, time);
  });
};

/**
 * 创建字符串元组
 */
export const tupleString = <T extends string[]>(...args: T): T => args;

export function debounce<T extends (...args: any[]) => any>(fn: T, time: number): T {
  let t: number;
  return function () {
    //如果定时器存在就清除掉
    if (t) {
      clearTimeout(t);
    }
    //不然就创建新的定时器
    t = setTimeout(function () {
      fn();
    }, time);
  } as T;
}

export function wxRequestAnimationFrame(
  callback: (...args: any[]) => any,
  canvas?: WechatMiniprogram.Canvas,
): number {
  const systemInfo = getSystemInfo();
  const timeFn = function (fn: (...args: any[]) => any) {
    return setTimeout(fn, 1000 / 60);
  };

  if (systemInfo.platform === 'windows' || !canvas) {
    return timeFn(callback);
  }

  return canvas.requestAnimationFrame(callback);
}

/**
 * 随机产生m - n 数
 * @param m 最大值
 * @param n 最小值
 * @returns number
 */
export function randomSecond(n: number, m: number) {
  return Math.random() * (m - n) + n;
}

export function sleep(time: number) {
  return new Promise<void>(resolve => {
    setTimeout(() => {
      resolve();
    }, time);
  });
}
