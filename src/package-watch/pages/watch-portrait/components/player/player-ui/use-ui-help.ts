/**
 * 转换时间
 * @param seconds
 */
export const formatTime = (seconds: number, duration: number): string => {
  let hours: string | number = Math.floor(seconds / 3600);
  let minutes: string | number = Math.floor((seconds - hours * 3600) / 60);
  let remainingSeconds: string | number = seconds - hours * 3600 - minutes * 60;

  if (hours < 10) {
    hours = '0' + hours;
  }
  if (minutes < 10) {
    minutes = '0' + minutes;
  }
  if (remainingSeconds < 10) {
    remainingSeconds = '0' + remainingSeconds;
  }

  if (duration < 3600) {
    return minutes + ':' + remainingSeconds;
  }

  return hours + ':' + minutes + ':' + remainingSeconds;
};

/**
 * 限制数值区域
 * @param num
 * @param min
 * @param max
 */
export const limit = (num: number, min: number, max: number): number => {
  if (num < min) return min;
  if (num > max) return max;
  return num;
}
