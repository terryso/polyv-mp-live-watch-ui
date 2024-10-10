import {SuperComponent, Prop, tupleDefinition} from '@/super-mini/exports';
import { useLoginStore } from '@/store/login-store';

SuperComponent({
  mapStores: tupleDefinition(useLoginStore),

  properties: {
    /** 输入的频道号 */
    channelId: Prop.string,
    /** 输入提示（左上角）*/
    inputTips: Prop.string,
  },

  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  data: {
    /** 是否显示历史登入频道下拉列表 */
    isShowSelect: false,
    /** 是否显示下拉列表图标 */
    isShowSelectIcon: false,
  },

  computed: {
    /** 下拉列表图标样式 */
    slectStyle() {
      const { isShowSelect } = this.data;
      return `c-cl-input-content__right__arrow${isShowSelect ? '--active' : ''}`;
    },
  },

  observers: {
    'loginState.historyList': function () {
      this.reNewViewStatus();
    }
  },

  pageLifetimes: {
    show() {
      const loginStore = useLoginStore();
      loginStore.$actions.getHistoryListFromStorage();
    }
  },

  methods: {
    /**
     * 清除当前已输入文本
     */
    clearInput() {
      this.setData({
        channelId: '',
      });
    },

    /**
     * 切换历史下拉显示
     */
    toggleSelectVisible() {
      const { isShowSelect } = this.data;
      this.setData({
        isShowSelect: !isShowSelect,
      });
    },

    /**
     * 输入框-频道号更新
     */
    onInputChange(e: WechatMiniprogram.Input) {
      const { value } = e.detail;
      const channelId = value.toString().trim();
      this.setData({
        channelId,
      });
    },

    /**
     * 输入框-聚焦事件
     */
    onInputFocus() {
      this.setData({
        isShowSelect: false,
      });
    },

    /**
     * 下拉列表点击事件处理
     */
    onClickChannelItem(e: WechatMiniprogram.BaseEvent<{}, { id: string }>) {
      const { id } = e.currentTarget.dataset;

      this.setData({
        channelId: id,
        isShowSelect: false,
      });
    },

    /**
     * 处理点击删除
     */
    onClickDelete(event: WechatMiniprogram.BaseEvent<{}, { id: string }>) {
      const { id } = event.currentTarget.dataset;
      const loginStore = useLoginStore();
      loginStore.$actions.deleteChannelId(id);
    },

    /**
     * 读取历史频道列表，更新界面状态
     */
    reNewViewStatus() {
      const loginStore = useLoginStore();
      const list = loginStore.$state.historyList;
      this.setData({
        isShowSelectIcon: list.length !== 0,
        isShowSelect: false,
      });
    }
  },

});
