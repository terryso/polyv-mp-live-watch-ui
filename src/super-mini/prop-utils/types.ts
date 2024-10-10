export type NativeType = string | boolean | number | object | Array<any> | any;

export type ConstructorType =
  | StringConstructor
  | BooleanConstructor
  | NumberConstructor
  | ArrayConstructor
  | ObjectConstructor
  | null;

export type PickTypeConstructor<T extends NativeType> = T extends string
  ? StringConstructor
  : T extends boolean
  ? BooleanConstructor
  : T extends number
  ? NumberConstructor
  : T extends Array<any>
  ? ArrayConstructor
  : T extends object
  ? ObjectConstructor
  : any;

export interface PropOptions<T = any> {
  type: PickTypeConstructor<T>;
  value?: T;
  optionalTypes?: PickTypeConstructor<T>;
}

export interface TypeBasicDef<T = any> extends PropOptions<T> {
  __type_name: string;

  __type_save: T;

  readonly def: (def?: T) => this & {
    value: PickTypeConstructor<T>;
  };

  readonly watcher: (fn: (newVal: T, oldVal: T) => void) => this & {
    observer: (newVal: unknown, oldVal: unknown) => void;
  };
}
