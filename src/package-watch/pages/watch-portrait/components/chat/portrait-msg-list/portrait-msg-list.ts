import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { ChatMsgType } from '@polyv/live-watch-miniprogram-sdk';
import {
  BoundaryState,
  ScrollViewAttributes,
  VirtualList,
  getDefBoundaryState,
  idPrefix,
} from '@/package-watch/plugins/virtual-list/exports';
import { useChatMsgStore } from '@/store/chat-msg-store';
import { RenderPosition } from '@/package-watch/plugins/virtual-list/types';
import { appEvents, eventBus } from '@/app-events/use-app-events';
import {
  ChatMsgListHookOptions,
  VirtualListInstance,
} from '@/package-watch/components/chat/hooks/msg-list-hook/types';
import { useChatMsgQueue } from '@/package-watch/components/chat/hooks/msg-list-hook/msg-queue-hook';
import { useHideChatMsgHook } from '@/package-watch/components/chat/hooks/msg-list-hook/hide-chat-msg-hook';
import { useChatMsgHandle } from '@/package-watch/components/chat/hooks/msg-list-hook/chat-msg-handle-hook';
import { useRequestHistory } from '@/package-watch/components/chat/hooks/msg-list-hook/request-history-hook';

/** 虚拟列表实例 */
let virtualList: VirtualListInstance | undefined;

/**
 * 获取虚拟列表实例
 */
export function getVirtualList(): VirtualListInstance {
  if (!virtualList) {
    throw new Error('getVirtualList error');
  }
  return virtualList;
}

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },
  lifetimes: {
    async attached() {
      wx.nextTick(() => {
        this.initVirtualList();
      });
      eventBus.on(appEvents.chat.ScrollToNew, this.scrollToNew, this);
    },
    detached() {
      this.destroyVirtualList();
      eventBus.off(appEvents.chat.ScrollToNew, this.scrollToNew);
    },
  },

  mapStores: tupleDefinition(useChatMsgStore),

  data: {
    renderMsgList: defType<ChatMsgType[]>([]),
    listHeight: '100%',

    idPrefix: idPrefix,
    scrollTop: defType<number>(),
    scrollIntoView: defType<string>(),

    headState: defType<BoundaryState>(getDefBoundaryState()),
    footState: defType<BoundaryState>(getDefBoundaryState()),
    moreMsgVisible: false,
  },

  observers: {
    'chatMsgState.moreMsgVisible': function (newVal) {
      if (newVal !== this.data.moreMsgVisible) {
        this.setData({
          moreMsgVisible: newVal,
        });
      }
    },
  },

  methods: {
    async initVirtualList() {
      this.destroyVirtualList();

      const hookOptions: ChatMsgListHookOptions = {
        getVirtualList,
      };

      // 聊天消息队列
      const { initMsgQueue } = useChatMsgQueue(hookOptions);
      // 消息历史记录 hook
      const { loadInitialData, loadNextData, loadPreviousData } = useRequestHistory(hookOptions);
      // 隐藏聊天消息
      useHideChatMsgHook();
      // 聊天消息处理
      const { initChatMsgHandle } = useChatMsgHandle(hookOptions);

      virtualList = new VirtualList<ChatMsgType>({
        componentInstance: this as unknown as WechatMiniprogram.Component.TrivialInstance,
        scrollViewId: '#msg-scroll-view',
        scrollViewAttributesChange: (attributes: ScrollViewAttributes) => {
          const data = this.data;
          // TODO:调试中发现两次scrollTop是一样的，所以滚动无效
          if (attributes.scrollTop !== data.scrollTop) {
            this.setData({
              scrollTop: attributes.scrollTop,
            });
          }
          if (attributes.scrollIntoView !== data.scrollIntoView) {
            this.setData({
              scrollIntoView: attributes.scrollIntoView,
            });
          }
        },
        itemKey: 'id',
        defaultView: 'foot',
        dataSource: {
          loadInitialData,
          loadNextData,
          loadPreviousData,
        },
        itemListUpdate: (itemList, callback) => {
          this.setData({
            renderMsgList: itemList,
          });
          callback();
        },
        headStateChange: state => {
          this.setData({
            headState: state,
          });
        },
        footStateChange: state => {
          this.setData({
            footState: state,
          });
        },
      });

      initMsgQueue();
      initChatMsgHandle();
      virtualList.setup();
    },

    /**
     * 销毁虚拟列表
     */
    destroyVirtualList() {
      if (virtualList) {
        virtualList.destroy();
        virtualList = undefined;
      }
    },

    onScrollEvent(event: WechatMiniprogram.ScrollViewScroll) {
      if (virtualList) {
        virtualList.scrollEvent(event);
      }
    },

    /** 滚动到最新位置 */
    async scrollToNew() {
      if (!virtualList) {
        return;
      }

      const chatMsgStore = useChatMsgStore();
      chatMsgStore.$actions.hideMoreMsg();

      // 数据是否到达边界
      const footIsReached = virtualList.reachedBoundary(RenderPosition.Foot);
      if (footIsReached) {
        // TODO:暂时在点击滚动到底部时，先将scrollTop设为0，再滚动
        this.setData({
          scrollTop: 0,
        });
        virtualList.scrollToFoot();
      } else {
        /**
         * 这里不用 virtualList.refresh() 的原因：
         * 该 api 会先清空节点后请求数据，请求期间会有明显的空屏现象，体验不佳
         */
        this.initChatMsgRender();
      }
    },
    /**
     * 重新请求最新消息并渲染
     */
    async initChatMsgRender() {
      if (!virtualList) {
        return;
      }

      const hookOptions: ChatMsgListHookOptions = {
        getVirtualList,
      };
      const { loadInitialData } = useRequestHistory(hookOptions);
      const result = await loadInitialData();
      if (!result.data) {
        return;
      }

      await virtualList.clear();
      virtualList.addBoundaryItems(result.data, RenderPosition.Foot, true);
      wx.nextTick(() => {
        virtualList && virtualList.scrollToFoot();
      });

      /** clear 之后会变为边界状态，这里要手动重置头部边界，不然不会加载旧消息 */
      if (result.data.length > 0) {
        virtualList.resetBoundaryState(RenderPosition.Head);
      }
    },

    onScrolltolower() {
      this.setData({
        moreMsgVisible: false,
      });
    },
  },
});
