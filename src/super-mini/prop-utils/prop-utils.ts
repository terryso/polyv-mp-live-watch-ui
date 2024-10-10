import {
  array as _array,
  bool as _bool,
  number as _number,
  object as _object,
  oneOf as _oneOf,
  string as _string,
  customType as _customType,
} from './native';
import { TypeBasicDef } from './types';

export class Prop {
  /**
   * String 类型
   * @default ''
   */
  static get string() {
    return _string().def('');
  }

  /**
   * String 类型
   * @default undefined
   */
  static get looseString() {
    return _string();
  }

  /**
   * Number 类型
   * @default 0
   */
  static get number() {
    return _number().def(0);
  }

  /**
   * Number 类型
   * @default undefined
   */
  static get looseNumber() {
    return _number();
  }

  /**
   * Boolean 类型
   * @default true
   */
  static get bool() {
    return _bool().def(true);
  }

  /**
   * 数组类型
   * @default []
   * @example
   * ```ts
   * Prop.array<string>();
   * ```
   */
  static readonly array = <T = unknown>() => {
    return _array<T>().def([]);
  };

  /**
   * 对象类型
   * @example
   * ```ts
   * interface People { name: string, age: number }
   * Prop.object<People>();
   * ```
   */
  static readonly object = _object;

  /**
   * 指定元组中的值
   * @example
   * ```ts
   * Prop.oneOf(['a', 'b', 'c']).def('a');
   * ```
   */
  static readonly oneOf = _oneOf;

  /**
   * 自定义类型
   * @example
   * ```ts
   * type ValType = string | number;
   * Prop.customType<ValType>([String, Number]).def('abc');
   * ```
   */
  static readonly customType = _customType;

  /** 枚举类型 */
  static enum<T extends string>(): TypeBasicDef<T> {
    return _string();
  }
}
