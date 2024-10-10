import { PrivacyContractInstance } from './types';

let privacyContractInstance: PrivacyContractInstance | undefined;

export function savePrivacyContractInstance(instance: PrivacyContractInstance): void {
  privacyContractInstance = instance;
}

export function removePrivacyContractInstance(instance: PrivacyContractInstance): void {
  if (privacyContractInstance === instance) {
    privacyContractInstance = undefined;
  }
}

export function getPrivacyContractInstance(): PrivacyContractInstance {
  if (!privacyContractInstance) {
    throw new Error('privacyContractInstance not define');
  }
  return privacyContractInstance;
}

export function checkPrivacyContract(): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    wx.getPrivacySetting({
      success: res => {
        console.log('needAuthorization', res.needAuthorization);
        if (res.needAuthorization) {
          const instance = getPrivacyContractInstance();
          instance.checkPrivacyContract({
            success: () => {
              resolve();
            },
            fail: () => {
              reject();
            },
          });
        } else {
          resolve();
        }
      },
      fail: () => {
        reject();
      },
    });
  });
}
