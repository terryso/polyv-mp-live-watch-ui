import { useViewerStore } from '@/store/viewer-store';
import { WxInfoInstance } from './types';

let wxInfoInstance: WxInfoInstance | undefined;

export function saveWxInfoInstance(instance: WxInfoInstance) {
  wxInfoInstance = instance;
}

export function removeWxInfoInstance(instance: WxInfoInstance) {
  if (wxInfoInstance === instance) {
    wxInfoInstance = instance;
  }
}

export function getWxInfoInstance(): WxInfoInstance {
  if (!wxInfoInstance) {
    throw new Error('wxInfoInstance not define');
  }
  return wxInfoInstance;
}

export function checkWxUserInfo(): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const viewerStore = useViewerStore();
    if (viewerStore.$state.wxUserInfo) {
      resolve();
    }

    const instance = getWxInfoInstance();
    instance.getWxUserInfo({
      success: () => {
        resolve();
      },
      fail: () => {
        reject();
      },
    });
  });
}
