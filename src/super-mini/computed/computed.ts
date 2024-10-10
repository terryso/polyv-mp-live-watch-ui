import rfdc from 'rfdc';
import { DefineSuperComponentOptions, SuperComponentInstance } from '../exports';
import * as dataPath from './data-path';
import * as dataTracer from './data-tracer';
import { IRelatedPathValue } from './data-tracer';
const deepClone = rfdc({ proto: true });

export function equal(a: unknown, b: unknown) {
  if (a === b) {
    return true;
  } else {
    // When a = b = NaN
    // NaN === NaN is false
    return a !== a && b !== b;
  }
}

export interface CopmutedInfo {
  computedUpdaters: (() => boolean)[];
  computedRelatedPathValues: Record<string, IRelatedPathValue[]>;
}

export type _SuperComponentInstanceComputed = {
  /** 计算属性信息 */
  _computedInfo?: CopmutedInfo;
};

export const useSetupComputed = (options: DefineSuperComponentOptions) => {
  const computedOpts = options.computed || {};
  const computedKeys = Object.keys(computedOpts);

  if (computedKeys.length) {
    if (!options.observers) {
      options.observers = {};
    }
    options.observers['**'] = function (this: SuperComponentInstance) {
      if (this.data.superDestroyed) {
        return;
      }
      const computedInfo = this._computedInfo;
      if (!computedInfo || computedInfo.computedUpdaters.length === 0) {
        return;
      }

      let changed: boolean;
      do {
        if (computedInfo.computedUpdaters.length === 0) {
          changed = false;
          return;
        }

        changed = computedInfo.computedUpdaters.some(func => func.call(this));
      } while (changed);
    };
  }

  /**
   * 安装计算属性
   */
  function installComputed(that: SuperComponentInstance) {
    if (computedKeys.length === 0) {
      return;
    }

    const computedOriginSetData = that.setData.bind(that);
    const computedInfo: CopmutedInfo = {
      computedUpdaters: [],
      computedRelatedPathValues: {},
    };
    that._computedInfo = computedInfo;

    const computedAction = (targetField: string) => {
      const updateMethod = computedOpts[targetField];
      if (!updateMethod) {
        return;
      }
      const relatedPathValues: IRelatedPathValue[] = [];
      const originData = that.data;
      // 劫持 data，在调用计算函数时收集依赖
      const cloneData = dataTracer.create(deepClone(originData), relatedPathValues);
      that.data = cloneData;
      const val = updateMethod.call(that);
      // 还原 data
      that.data = originData;

      computedOriginSetData({
        [targetField]: val,
      });
      const pathValues = relatedPathValues.map(({ path }) => ({
        path,
        value: dataPath.getDataOnPath(that.data, path),
      }));
      computedInfo.computedRelatedPathValues[targetField] = pathValues;
    };

    computedKeys.forEach(targetField => {
      // 首次执行属性计算，并收集依赖
      computedAction(targetField);

      /**
       * 当页面数据更新时，触发属性计算
       */
      const computedUpdater = (): boolean => {
        const oldPathValues = computedInfo.computedRelatedPathValues[targetField];

        // computed 方法中是否有更新过值
        let needUpdate = false;
        for (let i = 0; i < oldPathValues.length; i++) {
          const { path, value: oldVal } = oldPathValues[i];
          const curVal = dataPath.getDataOnPath(that.data, path);
          if (!equal(oldVal, curVal)) {
            needUpdate = true;
            break;
          }
        }
        if (!needUpdate) return false;

        // 触发重新计算，并重新收集依赖
        computedAction(targetField);
        return true;
      };
      computedInfo.computedUpdaters.push(computedUpdater);
    });
  }

  /** 销毁计算属性 */
  function removeComputed(_that: SuperComponentInstance) {
    const computedInfo = _that._computedInfo;
    if (!computedInfo) {
      return;
    }
    computedInfo.computedUpdaters = [];
    computedInfo.computedRelatedPathValues = {};
  }

  return {
    installComputed,
    removeComputed,
  };
};
