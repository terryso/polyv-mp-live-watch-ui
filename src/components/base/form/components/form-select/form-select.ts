import { translate } from '@/assets/lang/enter';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { isArray } from '@/utils/array';
import { defType } from '@/utils/types';
import { FormItemEventRelation, FormItemEvents } from '../../structure/form-item/form-item-event';
import { FormItemInstance } from '../../types/form-types';
import { SelectValueType } from '../../types/value-type';
import { SelectOptionsItem, SelectRenderOptionsItem } from './form-select-types';
import { formRelationBehavior } from '../../utils/form-behavior';
import { blurToValidateItem } from '../../utils/form-utils';

SuperComponent({
  behaviors: [formRelationBehavior],

  relations: {
    '../../structure/form-item/form-item': {
      type: 'ancestor',
      linked(target) {
        const formItem = target as unknown as FormItemInstance;
        const eventEmitter = formItem.getEventEmitter();
        eventEmitter.on(FormItemEvents.ErrorStatusChange, this.onFormItemErrorStatus, this);
      },
      unlinked(target) {
        const formItem = target as unknown as FormItemInstance;
        const eventEmitter = formItem.getEventEmitter();
        eventEmitter.off(FormItemEvents.ErrorStatusChange, this.onFormItemErrorStatus);
      },
    },
  },

  options: {
    // 取消样式隔离，否则全局样式无法在自定义组件中使用
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  properties: {
    /** 表单字段 */
    formField: Prop.looseString,
    /** 输入框绑定值 */
    value: Prop.customType<SelectValueType | SelectValueType[]>([
      String,
      Number,
      Boolean,
      Array,
    ]).def(''),
    /** 输入框占位符 */
    placeholder: Prop.string,
    /** 选项列表 */
    options: Prop.array<SelectOptionsItem>(),
    /** 选项字符串列表，用英文逗号隔开 */
    optionStr: Prop.string,
    /** 是否多选 */
    multiple: Prop.bool.def(false),
  },

  data: {
    /** 表单节点是否异常 */
    isError: false,
    /** 输入框显示的文本 */
    inputValue: '',
    /** 已选 value */
    selectingValue: defType<SelectValueType | SelectValueType[]>(''),
    /** 弹层是否显示 */
    popupVisible: false,
  },

  lifetimes: {
    attached() {
      if (this.data.optionStr) {
        const options: SelectOptionsItem[] = [];
        const { optionStr } = this.data;
        optionStr.split(',').forEach(str => {
          options.push({
            label: str,
            value: str,
          });
        });
        this.setData({
          options,
        });
      }
    },
  },

  computed: {
    renderOptions() {
      return this.data.options.map<SelectRenderOptionsItem>(item => {
        return {
          ...item,
          isSelected: this.isSelectedOption(item.value),
        };
      });
    },

    /** 是否选择完成 */
    isSelectFinish() {
      if (this.data.multiple && isArray(this.data.selectingValue)) {
        return this.data.selectingValue.length !== 0;
      }
      if (!this.data.multiple) {
        return !!this.data.selectingValue;
      }
      return false;
    },
  },

  methods: {
    initInputValue() {
      let valText = '';

      const options = this.data.options;
      const value = this.data.value;
      if (this.data.multiple && isArray<SelectValueType[]>(value) && value.length) {
        valText = `${translate('form.select.multiPrefix')}${value.length}${translate(
          'form.select.multiSuffix',
        )}`;
      }

      if (!this.data.multiple) {
        const index = options.findIndex(option => option.value === value);
        if (index !== -1) {
          valText = options[index].label;
        }
      }

      this.setData({
        inputValue: valText,
      });
    },

    setValue(value: SelectValueType | SelectValueType[]) {
      this.setData({
        value,
      });
      this.triggerModelValueEvent(this.data.formField, value);
      this.initInputValue();
    },

    onFormItemErrorStatus(status: FormItemEventRelation[FormItemEvents.ErrorStatusChange]) {
      this.setData({
        isError: status,
      });
    },

    onClickInput() {
      this.openPopup();
    },

    /** 处理点击选项 */
    onClickOption(event: WechatMiniprogram.BaseEvent<{}, { index: number }>) {
      const index = event.currentTarget.dataset.index;
      const option = this.data.options[index];
      if (this.data.multiple && isArray<SelectValueType[]>(this.data.selectingValue)) {
        if (this.isSelectedOption(option.value)) {
          this.setData({
            selectingValue: this.data.selectingValue.filter(item => item !== option.value),
          });
        } else {
          this.setData({
            selectingValue: [...this.data.selectingValue, option.value],
          });
        }
      }

      if (!this.data.multiple) {
        if (option.value !== this.data.selectingValue) {
          this.setData({
            selectingValue: option.value,
          });
        }
      }
    },

    onClickConfirm() {
      if (!this.data.isSelectFinish) {
        return;
      }
      this.setValue(this.data.selectingValue);
      this.closePopup();
    },

    /** 打开选项弹层 */
    openPopup() {
      let value = this.data.value;
      if (this.data.multiple && !isArray(value)) {
        value = [];
      }
      this.setData({
        selectingValue: value,
        popupVisible: true,
      });
    },

    closePopup() {
      this.setData({
        popupVisible: false,
      });

      const formItems = this.getRelationNodes('../../structure/form-item/form-item');
      blurToValidateItem(formItems);
    },

    /** 是否已选中 */
    isSelectedOption(value: SelectValueType): boolean {
      if (this.data.multiple && isArray<SelectValueType[]>(this.data.selectingValue)) {
        return this.data.selectingValue.includes(value);
      }
      if (!this.data.multiple) {
        return value === this.data.selectingValue;
      }
      return false;
    },
  },
});
