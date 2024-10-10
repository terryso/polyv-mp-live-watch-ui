import { getWatchCore } from '@/core/watch-sdk';
import { Prop, SuperComponent } from '@/super-mini/exports';
import { getStorage, setStorage } from '@/utils/storage';
import { defType } from '@/utils/types';
import { EmotionListItem } from '@polyv/live-watch-miniprogram-sdk';

const STORAGE_KEY = 'common-use-emotion';

SuperComponent({
  properties: {
    inputValue: Prop.string,
  },

  data: {
    // 常用表情
    commonUseList: defType<EmotionListItem[]>([]),
    // 记录选择过的表情
    currentSelected: defType<EmotionListItem[]>([]),
    // 所有表情
    emotionFaceList: defType<EmotionListItem[]>([]),
  },

  globalOptions: {
    useLang: true,
  },

  lifetimes: {
    attached() {
      this.init();
    },
    detached() {
      this.cacheCommonUse();
    },
  },

  methods: {
    init() {
      const watchCore = getWatchCore();
      this.setData({
        emotionFaceList: watchCore.chat.getEmotionFaceList(),
      });
      this.cacheCommonUse();
    },

    showCallback() {
      this.init();
    },

    hideCallback() {
      this.cacheCommonUse();
    },

    cacheCommonUse() {
      const currentSelected = this.data.currentSelected;
      const currentTitles = currentSelected.reduce<Record<string, boolean>>((obj, item) => {
        obj[item.title] = true;
        return obj;
      }, {});

      let storageList = getStorage<EmotionListItem[]>(STORAGE_KEY) || [];
      storageList = storageList.filter(item => {
        return !currentTitles[item.title];
      });

      const commonUseList = [...currentSelected, ...storageList].slice(0, 7);
      this.setData({
        commonUseList,
        currentSelected: [],
      });
      setStorage(STORAGE_KEY, commonUseList);
    },

    onClickEmotion(event: WechatMiniprogram.BaseEvent<{}, { item: EmotionListItem }>) {
      const item = event.currentTarget.dataset.item;

      // 保存点击的表情
      const currentSelected = this.data.currentSelected;
      const newList = currentSelected.filter(_item => _item.title !== item.title);
      newList.unshift(item);
      this.setData({
        currentSelected: newList,
      });

      const inputValue = this.data.inputValue;
      this.setData({
        inputValue: `${inputValue}[${item.title}]`,
      });
    },

    onClickDelete() {
      const value = this.data.inputValue.slice(0, -1);
      this.setData({
        inputValue: value,
      });
    },
  },
});
