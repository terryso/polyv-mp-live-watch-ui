import { ConnectMicError, ConnectMicStatus } from '@polyv/live-watch-miniprogram-sdk';
import { translate } from '@/assets/lang/enter';
import { toast } from '@/components/base/toast/script';
import { getWatchCore } from '@/core/watch-sdk';
import { useConnectMicStore } from '@/store/connect-mic-store';
import { showConfirm } from '@/components/base/confirm/script';

/**
 * 连麦申请 hook
 */
export const useConnectMicApply = () => {
  const watchCore = getWatchCore();

  /** 申请连麦 */
  async function applyConnectMic() {
    const result = await watchCore.connectMic.applyConnectMic();

    if (!result.success && result.failReason === ConnectMicError.GetDevicePermissionFail) {
      toast.error(translate('connectMic.error.getDeviceFail'));
    }
  }

  /** 取消连麦申请 */
  function cancelApplyConnectMic() {
    watchCore.connectMic.cancelApplyConnectMic();
  }

  return {
    applyConnectMic,
    cancelApplyConnectMic,
  };
};

/**
 * 连麦控制 hook
 */
export const useConnectMicControl = () => {
  const watchCore = getWatchCore();
  const connectMicStore = useConnectMicStore();

  /** 开启摄像头 */
  function enabledVideo() {
    watchCore.connectMic.enabledVideo();
  }

  /** 关闭摄像头 */
  function disabledVideo() {
    watchCore.connectMic.disabledVideo();
  }

  /** 切换摄像头 */
  function toggleVideo() {
    if (connectMicStore.$state.localIsVideoMuted) {
      enabledVideo();
    } else {
      disabledVideo();
    }
  }

  /** 开启麦克风 */
  function enabledAudio() {
    watchCore.connectMic.enabledAudio();
  }

  /** 关闭麦克风 */
  function disabledAudio() {
    watchCore.connectMic.disabledAudio();
  }

  /** 切换麦克风 */
  function toggleAudio() {
    if (connectMicStore.$state.localIsAudioMuted) {
      enabledAudio();
    } else {
      disabledAudio();
    }
  }

  /** 切换前后置摄像头 */
  function toggleFrontCamera() {
    if (connectMicStore.$state.localIsVideoMuted) {
      return;
    }
    watchCore.connectMic.switchCamera();
  }

  /** 结束连麦 */
  async function endConnectMic() {
    // 二次确认
    if (connectMicStore.$state.connectMicStatus === ConnectMicStatus.Connected) {
      const result = await showConfirm({
        content: translate('connectMic.confirm'),
        confirmText: translate('connectMic.confirm.confirmText'),
        cancelText: translate('connectMic.confirm.cancelText'),
      });
      if (result.cancel) {
        return;
      }
    }

    watchCore.connectMic.endConnectMic();
  }

  return {
    enabledVideo,
    disabledVideo,
    toggleVideo,
    enabledAudio,
    disabledAudio,
    toggleAudio,
    toggleFrontCamera,
    endConnectMic,
  };
};
