export interface ConfirmOptions {
  /** 提示文本 */
  content: string;
  /** 确认按钮文案，默认：确认 */
  confirmText?: string;
  /** 取消按钮文案，默认：取消 */
  cancelText?: string;
}

export interface ConfirmResult {
  confirm: boolean;
  cancel: boolean;
}

export interface ConfirmOptionsCallback {
  onConfirm?: () => void;
  onCancel?: () => void;
}

export type ConfirmCallOptions = ConfirmOptions & ConfirmOptionsCallback;

export interface ConfirmCompInstance {
  showConfirm(options: ConfirmCallOptions): void;
}
