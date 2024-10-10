import { Prop, SuperComponent } from '@/super-mini/exports';
import { CheckboxValueType } from '../../types/value-type';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    /** 表单字段 */
    formField: Prop.string,
    /** 绑定值 */
    value: Prop.customType<CheckboxValueType>([Boolean]).def(false),
  },

  methods: {
    onClickCheckbox() {
      this.setData({
        value: !this.data.value,
      });
      this.triggerModelValueEvent(this.data.formField, this.data.value);
    },
  },
});
