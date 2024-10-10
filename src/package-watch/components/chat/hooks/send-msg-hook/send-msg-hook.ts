import {
  SendEmotionImageMsgOptions,
  SendSpeakMsgOptions,
  SendImageMsgOptions,
} from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '@/core/watch-sdk';
import { appEvents, eventBus } from '@/app-events/exports';
import { openMsgInput } from '@/package-watch/pages/watch-portrait/components/msg-input/script';

export const useSendMsg = () => {
  /**
   * 发送 speak 消息
   */
  async function sendSpeakMsg(options: SendSpeakMsgOptions) {
    const watchCore = getWatchCore();
    await watchCore.chat.sendSpeakMsg(options);
    eventBus.emit(appEvents.chat.ScrollToNew);

    watchCore.welfareLottery.finishCommentLottery({
      comment: options.content,
    });
  }

  /**
   * 发送 emotion 图片消息
   */
  async function sendEmotionImageMsg(options: SendEmotionImageMsgOptions) {
    const watchCore = getWatchCore();
    await watchCore.chat.sendEmotionImageMsg(options);
    eventBus.emit(appEvents.chat.ScrollToNew);
  }

  /**
   * 发送 system 系统消息
   */
  function sendSystemMsg(content: string) {
    const watchCore = getWatchCore();
    watchCore.chat.sendSystemMsg(content);
    eventBus.emit(appEvents.chat.ScrollToNew);
  }

  /**
   * 发送图片
   */
  async function sendImageMsg(options: SendImageMsgOptions) {
    const watchCore = getWatchCore();
    await watchCore.chat.sendImageMsg(options);
    eventBus.emit(appEvents.chat.ScrollToNew);
  }

  return {
    sendSpeakMsg,
    sendEmotionImageMsg,
    sendSystemMsg,
    sendImageMsg,
  };
};

/**
 * 打开聊天消息输入框
 */
export function openChatMsgInput(options?: { showEmotion?: boolean }) {
  openMsgInput({
    showEmotion: options?.showEmotion,
    submitCallback: (msg: string) => {
      const { sendSpeakMsg } = useSendMsg();
      sendSpeakMsg({
        content: msg,
      });
    },
  });
}
