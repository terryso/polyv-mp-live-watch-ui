import { useSystemStore } from '@/store/system-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { getSystemInfo } from '@/utils/weapp';
import { OpenMsgInputOptions, removeMgsInputInstance, saveMsgInputInstance } from './script';
import { eventBus, appEvents } from '@/app-events/use-app-events';

SuperComponent({
  globalOptions: {
    useLang: true,
  },

  options: {
    styleIsolation: 'shared',
  },

  data: {
    openOptions: defType<OpenMsgInputOptions>(),
    inputValue: '',
    /** 输入框是否显示 */
    inputVisible: false,
    /** 是否自动聚焦 */
    isAutoFocus: false,
    /** 输入框高度 */
    textareaHeight: 20,
    /** 键盘高度 */
    keyboardHeight: 0,
    /** 表情高度 */
    emotionHeight: 0,
    /** 面板高度 */
    panelHeight: 0,
    /** 是否正在聚焦 */
    isFocusing: false,
    /** 表情选择是否显示 */
    emotionVisible: false,
    /**
     * 是否首次失焦
     * iOS 首次聚焦输入框时会回调一次 blur、keyboardHeight:0 事件，会导致输入框关闭
     * 这里当 iOS 下不处理首次失焦
     */
    isFirstBlur: getSystemInfo().platform === 'ios' ? true : false,
    /**
     * 是否发生过小程序隐藏
     */
    isHappenAppHide: false,
  },

  mapStores: tupleDefinition(useSystemStore),

  observers: {
    'emotionHeight,keyboardHeight,emotionVisible': function () {
      this.setPanelHeight();
    },
  },

  lifetimes: {
    attached() {
      saveMsgInputInstance(this);
      eventBus.on(appEvents.global.AppVisibleChange, this.onAppVisible, this);
    },
    detached() {
      removeMgsInputInstance();
      eventBus.off(appEvents.global.AppVisibleChange, this.onAppVisible);
    },
  },

  methods: {
    onAppVisible(_visible: unknown) {
      const visible = _visible as boolean;
      if (visible) {
        setTimeout(() => {
          this.setData({
            isHappenAppHide: false,
          });
        }, 100);
      } else {
        this.setData({
          isHappenAppHide: true,
        });
        if (this.data.inputVisible) {
          this.closeMsgInput();
        }
      }
    },

    openMsgInput(options: OpenMsgInputOptions) {
      this.setData(
        {
          openOptions: options,
          inputVisible: true,
        },
        () => {
          if (options.showEmotion) {
            this.openEmotion();
          } else {
            this.setData({
              isAutoFocus: true,
            });
          }
          this.setPanelHeight();
        },
      );
    },

    closeMsgInput() {
      this.setData({
        inputVisible: false,
        isAutoFocus: false,
        isFocusing: false,
        emotionVisible: false,
      });
    },

    setPanelHeight() {
      let panelHeight = 0;
      if (this.data.emotionVisible) {
        panelHeight = this.data.emotionHeight;
      } else {
        panelHeight = this.data.keyboardHeight;
      }
      if (panelHeight !== this.data.panelHeight) {
        this.setData({
          panelHeight,
        });
      }
    },

    openEmotion() {
      this.setData({
        emotionVisible: true,
      });
      if (this.data.emotionHeight === 0) {
        this.setData({
          emotionHeight: 315,
        });
      }
    },

    hideEmotion() {
      this.setData({
        emotionVisible: false,
      });
    },

    focusInput() {
      this.setData({
        isAutoFocus: true,
      });
    },

    onKeyboardHeightChange(event: WechatMiniprogram.InputKeyboardHeightChange) {
      const keyboardHeight = event.detail.height;
      /**
       * 由于安卓端将小程序浮窗后，当重新显示小程序时，会回调键盘高度事件
       * 此时回调的高度有问题，会回调一个很高的数值
       * 这里只能如果发生过隐藏则不处理高度事件
       */
      if (this.data.isHappenAppHide) {
        this.setData({
          isHappenAppHide: false,
        });
        return;
      }

      // 键盘收起的时候回调 0
      if (keyboardHeight) {
        this.setData({
          keyboardHeight,
          emotionHeight: keyboardHeight,
        });
      } else {
        if (this.data.isFirstBlur) {
          return;
        }

        setTimeout(() => {
          // 如果为 0，则延迟判断是否显示了表情，没显示的话就关闭输入框
          if (!this.data.emotionVisible) {
            this.closeMsgInput();
          }
        }, 10);
      }
    },

    onInputLineChange(event: WechatMiniprogram.TextareaLineChange) {
      let lineCount = event.detail.lineCount;
      if (lineCount > 3) {
        lineCount = 3;
      }
      this.setData({
        // 行高为20
        textareaHeight: lineCount * 20,
      });
    },

    onInputFocus() {
      if (!this.data.inputVisible) {
        this.setData({
          inputVisible: true,
          isAutoFocus: true,
        });
      }

      // iOS 首次聚焦前会先失焦，这里判断如果没有自动聚焦则重新自动聚焦一次
      if (!this.data.isAutoFocus) {
        this.setData({
          isAutoFocus: true,
        });
      }

      this.setData({
        isFocusing: true,
      });
      this.hideEmotion();
    },

    onInputBlur() {
      if (this.data.isFirstBlur) {
        // 首次失焦不处理，并将自动聚焦设为 false
        this.setData({
          isFirstBlur: false,
          isAutoFocus: false,
        });
        return;
      }

      if (this.data.isFocusing) {
        this.setData({
          isFocusing: false,
          isAutoFocus: false,
        });
      }
    },

    onInput(event: WechatMiniprogram.Input) {
      this.setData({
        inputValue: event.detail.value,
      });
    },

    send() {
      if (this.data.openOptions?.submitCallback && this.data.inputValue) {
        this.data.openOptions.submitCallback(this.data.inputValue);
      }
      if (this.data.inputValue) {
        this.setData({
          inputValue: '',
        });
      }
      this.closeMsgInput();
    },

  },
});
