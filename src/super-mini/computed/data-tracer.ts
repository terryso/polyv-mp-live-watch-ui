export interface IRelatedPathValue {
  path: Array<string>;
  value: unknown;
}

const wrapData = (
  data: unknown,
  relatedPathValues: Array<IRelatedPathValue>,
  basePath: Array<string>,
): any => {
  if (typeof data !== 'object' || data === null) return data;
  const handler = {
    get(obj: any, key: string) {
      let keyWrapper = null;
      const keyPath = basePath.concat(key);
      const value = obj[key];
      relatedPathValues.push({
        path: keyPath,
        value,
      });
      keyWrapper = wrapData(value, relatedPathValues, keyPath);
      return keyWrapper;
    },
  };
  return new Proxy(data, handler);
};

export function create(data: unknown, relatedPathValues: Array<IRelatedPathValue>) {
  return wrapData(data, relatedPathValues, []);
}
