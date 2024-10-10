import { defineStore } from '@/super-mini/exports';
import { getStorage } from '@/utils/storage';
import { getSystemInfo, getAccountInfo } from '@/utils/weapp';

const accountInfo = getAccountInfo();
export const SKIP_ACTION_STORAGE_KEY = `weapp-debug-skip-action-${accountInfo.miniProgram.envVersion}`;

export const useDebugStore = defineStore('debug', {
  state: () => {
    const systemInfo = getSystemInfo();

    let enableDebug = systemInfo.enableDebug;
    if (systemInfo.platform === 'devtools') {
      enableDebug = true;
    }

    let skipAction = false;
    // 仅开发版或打开开发模式
    if (accountInfo.miniProgram.envVersion === 'develop' || enableDebug) {
      skipAction = getStorage<boolean>(SKIP_ACTION_STORAGE_KEY) || false;
    }

    return {
      /** 是否开启了小程序开发调试 */
      enableDebug,
      /** 是否跳过部分操作 */
      skipAction,
    };
  },
});
