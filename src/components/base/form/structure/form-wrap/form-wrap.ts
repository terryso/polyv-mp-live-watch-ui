import { translate } from '@/assets/lang/enter';
import { ValidatorRules } from '@/plugins/async-validator/async-validator';
import { SuperComponent, Prop } from '@/super-mini/exports';
import { debounce } from '@/utils/util';
import { toast } from '../../../toast/script';
import {
  FormItemInstance,
  FormSubmitData,
  FormValidateOptions,
  FormValidateResult,
} from '../../types/form-types';
import { formRelationBehavior } from '../../utils/form-behavior';
import { computedPopupMaxHeight } from '@/components/base/popup/popup-utils';
import { computedRealPx } from '@/utils/px/px2rpx';

SuperComponent({
  properties: {
    /** 表单数据 */
    formData: Prop.object().def({}),
    /** 验证规则 */
    formRules: Prop.object<ValidatorRules>().def({}),
    /** 显示提交按钮，默认：true */
    submitButton: Prop.bool.def(true),
    /** 提交按钮文本，默认：提交 */
    submitButtonText: Prop.string.def('提交'),
    /** 防抖提交，默认：false */
    debounceSubmit: Prop.bool.def(false),
  },

  options: {
    styleIsolation: 'shared',
  },

  relations: {
    '../form-item/form-item': {
      type: 'child',
      linked() {
        this.checkSubmitDisabled();
      },
      unlinked() {
        this.checkSubmitDisabled();
      },
    },
    formRelationBehavior: {
      type: 'descendant',
      target: formRelationBehavior,
    },
  },

  data: {
    /** 表单是否禁用提交 */
    isSubmitDisabled: false,
    /** 表单是否正在提交 */
    isSubmiting: false,
    /** 外层最大高度 */
    formBodyMaxHeight: computedPopupMaxHeight() - computedRealPx(94),
    /** 是否显示底部阴影 */
    showBottomShadow: false,
    /** scroll-view 高度 */
    scrollViewHeight: 0,
  },

  lifetimes: {
    attached() {
      this.checkSubmitDisabled();
      const query = this.createSelectorQuery().in(
        this as unknown as WechatMiniprogram.Component.TrivialInstance,
      );
      query
        .select('.c-form-wrap__body__scroll')
        .fields(
          {
            scrollOffset: true,
            size: true,
          },
          res => {
            this.setData({
              scrollViewHeight: res.height,
            });
            this.checkBottomShadow(res.scrollTop, res.scrollHeight, res.height);
          },
        )
        .exec();
    },
  },

  observers: {
    formData: function () {
      this.checkSubmitDisabled();
    },
  },

  methods: {
    /** 检查底部阴影 */
    checkBottomShadow(scrollTop: number, scrollHeight: number, height: number) {
      let showBottomShadow = true;
      if (scrollHeight <= height) {
        // 没有显示滚动条
        showBottomShadow = false;
      } else {
        // 靠近底部时隐藏阴影
        showBottomShadow = !(scrollTop + height + 10 >= scrollHeight);
      }
      this.setData({
        showBottomShadow,
      });
    },

    onScrollEvent(event: WechatMiniprogram.ScrollViewScroll) {
      const detail = event.detail;
      this.checkBottomShadow(detail.scrollTop, detail.scrollHeight, this.data.scrollViewHeight);
    },

    getFormData() {
      return this.data.formData;
    },
    getFormRules() {
      return this.data.formRules;
    },

    /** 验证当前表单 */
    async validateCurrentForm(
      validateOptions: FormValidateOptions = {},
    ): Promise<FormValidateResult> {
      const formItems = this.getRelationNodes(
        '../form-item/form-item',
      ) as unknown as FormItemInstance[];
      if (!formItems || formItems.length === 0) {
        return { success: true };
      }

      for (let i = 0; i < formItems.length; i++) {
        const instance = formItems[i];
        if (instance) {
          const result = await instance.validateFormItem(validateOptions);
          if (!result.success) {
            return result;
          }
        }
      }

      return { success: true };
    },

    /** 检查禁用状态 */
    async checkSubmitDisabled() {
      const validateRes = await this.validateCurrentForm({
        showErrorMessage: false,
      });

      this.setData({
        isSubmitDisabled: !validateRes.success,
      });
    },

    /** 提交表单 */
    async submitForm(validateOptions: FormValidateOptions = {}) {
      const result = await this.validateCurrentForm(validateOptions);
      if (!result.success) return;

      const submitData: FormSubmitData = {
        formData: this.data.formData,

        startSubmit: (loading: boolean | string = true) => {
          const showLoading = !!loading;
          const loadingText = typeof loading === 'string' ? loading : translate('base.submiting');
          if (showLoading) {
            toast.loading(loadingText);
          }
          this.setData({
            isSubmiting: true,
          });
        },

        finishSubmit: () => {
          toast.closeLoading();
          this.setData({
            isSubmiting: false,
          });
        },
      };

      this.triggerEvent('submit-form', submitData);
    },

    /** 防抖提交表单 */
    debounceSubmitForm: debounce(function (this: any, validateOptions: FormValidateOptions = {}) {
      this.submitForm(validateOptions);
    }, 500),

    /** 处理点击提交按钮 */
    onClickSubmitButton() {
      if (this.data.debounceSubmit) {
        this.debounceSubmitForm();
      } else {
        this.submitForm();
      }
    },
  },
});
