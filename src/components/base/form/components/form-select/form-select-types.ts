import { SelectValueType } from '../../types/value-type';

export interface SelectOptionsItem {
  /** 显示的文案 */
  label: string;
  /** 绑定值 */
  value: SelectValueType;
}

export interface SelectRenderOptionsItem extends SelectOptionsItem {
  isSelected: boolean;
}
