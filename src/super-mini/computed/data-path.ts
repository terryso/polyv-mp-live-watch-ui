/**
 * 根据访问链接获取对象中的值
 * @param data 对象数据
 * @param path 访问链接
 */
export const getDataOnPath = (data: unknown, path: Array<string>) => {
  let ret = data;
  path.forEach(s => {
    if (typeof ret !== 'object' || ret === null) ret = undefined;
    else ret = ret[s as keyof typeof ret];
  });
  return ret;
};
