import { toValidableType } from './basic';
import { ConstructorType, PickTypeConstructor } from './types';

export const string = <T extends string = string>() =>
  toValidableType<T>('string', {
    type: String as unknown as PickTypeConstructor<T>,
  });

export const number = <T extends number = number>() =>
  toValidableType<T>('number', {
    type: Number as unknown as PickTypeConstructor<T>,
  });

export const bool = () =>
  toValidableType<boolean>('boolean', {
    type: Boolean,
  });

export const array = <T>() =>
  toValidableType<T[]>('array', {
    type: Array,
  });

export const object = <T extends object>() =>
  toValidableType<T>('object', {
    type: Object as unknown as PickTypeConstructor<T>,
  });

export const oneOf = <T extends readonly any[]>(arr: T) => {
  if (!Array.isArray(arr)) {
    console.error('oneOf arg must be a array type');
  }

  const allowedTypes = arr.reduce((ret, v) => {
    if (v !== null && v !== undefined) {
      const constr = (v as any).constructor;
      ret.indexOf(constr) === -1 && ret.push(constr);
    }
    return ret;
  }, []);

  return toValidableType<T[number]>('oneOf', {
    type: allowedTypes[0] as unknown as any,
    optionalTypes: allowedTypes,
  });
};

export const customType = <T = any>(types: ConstructorType[]) => {
  return toValidableType<T>('customType', {
    type: types[0] as unknown as PickTypeConstructor<T>,
    optionalTypes: types as unknown as PickTypeConstructor<T>,
  });
};
