/**
 * 缩短万以上的数值
 * @param num 数值
 */
export function shortNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  } else {
    return num.toString();
  }
}

export function getCountdown(timestamp: number) {
  let countdownTime = Math.round((timestamp - Date.now()) / 1000);
  if (countdownTime < 0) {
    countdownTime = 0;
  }
  return countdownTime;
}
