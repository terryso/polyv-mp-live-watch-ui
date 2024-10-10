export type MsgInputSubmitCallback = (msg: string) => unknown;

export interface OpenMsgInputOptions {
  /** 是否打开表情选择 */
  showEmotion?: boolean;
  /** 提交回调 */
  submitCallback: MsgInputSubmitCallback;
}

export interface MsgInputInstance {
  /** 打开消息输入框 */
  openMsgInput(options: OpenMsgInputOptions): void;
}

let msgInputInstance: MsgInputInstance | undefined;

export function saveMsgInputInstance(instance: MsgInputInstance) {
  msgInputInstance = instance;
}

export function removeMgsInputInstance() {
  msgInputInstance = undefined;
}

/**
 * 打开消息输入框
 * @param options 打开选项
 */
export function openMsgInput(options: OpenMsgInputOptions) {
  if (msgInputInstance) {
    msgInputInstance.openMsgInput(options);
  }
}
