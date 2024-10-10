export function defType<T>(_obj: T): T;
export function defType<T>(_obj?: T): T | null;
export function defType<T>(_obj?: T): T | null {
  return _obj ?? null;
}

export function isUndefined(target: unknown): target is undefined {
  return typeof target === 'undefined';
}
