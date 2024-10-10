import { tupleString } from '@/utils/util';

export const inputNativeTypes = tupleString(
  /** 文本输入键盘 */
  'text',
  /** 数字输入键盘 */
  'number',
  /** 身份证输入键盘 */
  'idcard',
  /** 带小数点的数字键盘 */
  'digit',
  /** 密码安全输入键盘 */
  'safe-password',
  /** 昵称输入键盘 */
  'nickname',
);
