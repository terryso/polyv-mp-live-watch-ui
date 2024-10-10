export function obj<T>(_obj: T): T;
export function obj<T>(_obj?: T): T | undefined;
export function obj<T>(_obj?: T): T | undefined {
  return _obj;
}
