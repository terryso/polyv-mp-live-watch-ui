// @file 本地存储工具类

/**
 * Storage 存储 key 前缀
 */
export const STORAGE_KEY_PREFIX = '__plv-live-watch-mini-';

/**
 * 保存数据到本地
 * @param key
 * @param value
 */
export const setStorage = <T>(key: string, value: T) => {
  wx.setStorage({ key: `${STORAGE_KEY_PREFIX}${key}`, data: value });
};

export const getStorageKey = (key: string) => {
  return `${STORAGE_KEY_PREFIX}${key}`;
};

/**
 * 从本地获取数据
 * @param key
 */
export const getStorage = <T>(key: string): T | undefined => {
  return wx.getStorageSync(getStorageKey(key));
};

/**
 * 从本地获取数据并转换为json
 * @param key
 * @param value
 */
export const setSorageAsJson = (key: string, value: any) => {
  setStorage(key, JSON.stringify(value));
};

/**
 * 从本地获取数据并转换为json
 * @param key
 */
export const getStorageAsJson = (key: string): any => {
  const value = getStorage<string>(key);
  if (value) {
    return JSON.parse(value);
  }
  return undefined;
};
