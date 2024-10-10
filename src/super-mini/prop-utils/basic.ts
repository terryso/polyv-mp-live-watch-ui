import { PropOptions, TypeBasicDef } from './types';

const ObjProto = Object.prototype;
export const hasOwn = ObjProto.hasOwnProperty;

export const has = <T, U extends keyof T>(obj: T, prop: U) => hasOwn.call(obj, prop);

export function toValidableType<T = any>(name: string, obj: PropOptions<T>) {
  return toType<T>(name, obj);
}

export function toType<T = any>(name: string, obj: PropOptions<T>) {
  const type: TypeBasicDef<T> = Object.defineProperties(obj as TypeBasicDef<T>, {
    __type_name: {
      value: name,
      writable: false,
    },

    def: {
      value(def?: any) {
        if (def === undefined) {
          if (has(this, 'value')) {
            delete this.default;
          }
          return this;
        }
        this.value = def;
        return this;
      },
    },

    watcher: {
      value(fn: (newVal: T, oldVal: T) => void) {
        this.observer = function (newVal: T, oldVal: T) {
          fn.call(this, newVal, oldVal);
        };
        return this;
      },
    },
  });

  return type;
}
