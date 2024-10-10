import { StoreDefinition, _StoreObjectKey } from './types';

/**
 * 创建元组
 */
export const tupleDefinition = <T extends StoreDefinition[]>(...args: T): T => args;

/**
 * 创建 state 的 key
 * @param id store id
 */
export const createStateKey = <Id extends string>(id: Id): _StoreObjectKey => `${id}State`;
