import { SuperComponent } from '@/super-mini/exports';
import codeList from './phone-code-data';
import { defType } from '@/utils/types';
import { PhoneCodeInstance, SelectCodeEventData } from './phone-code-types';

export type PhoneCodeDataItem = typeof codeList[number];

/** 所有首字母列表 */
const letterList = codeList.filter(item => item.letter).map(item => item.letter as string);

SuperComponent({
  globalOptions: {
    useLang: true,
  },

  data: {
    popupVisible: false,
    searchKey: '',
    phoneCodeList: defType<PhoneCodeDataItem[]>(codeList),
    letterList,
    letterIdPrefix: 'letter-',
    scrollIntoView: '',
  },

  methods: {
    openPopup() {
      this.setData({
        popupVisible: true,
        searchKey: '',
      });
      this.filterPhoneCodeList();
    },

    closePopup() {
      this.setData({
        popupVisible: false,
      });
    },

    onInputChange() {
      this.filterPhoneCodeList();
    },

    filterPhoneCodeList() {
      const searchKey = this.data.searchKey;
      if (!searchKey) {
        this.setData({
          phoneCodeList: codeList,
        });
        return;
      }

      const filterList = codeList.filter(item => {
        if (item.letter) {
          return false;
        }

        if (item.code && item.code.indexOf(searchKey) !== -1) {
          return true;
        }

        if (item.country && item.country.indexOf(searchKey) !== -1) {
          return true;
        }

        return false;
      });

      this.setData({
        phoneCodeList: filterList,
      });
    },

    onClickCountry(event: WechatMiniprogram.BaseEvent<{}, { item: PhoneCodeDataItem }>) {
      const item = event.currentTarget.dataset.item;
      if (item.code) {
        this.triggerEvent<SelectCodeEventData>('select-code', {
          code: item.code,
        });
        this.closePopup();
      }
    },

    scrollToLetter(event: WechatMiniprogram.BaseEvent<{}, { letter: string }>) {
      this.setData({
        scrollIntoView: this.data.letterIdPrefix + event.currentTarget.dataset.letter,
      });
    },
  },

  export() {
    const instance: PhoneCodeInstance = {
      openPopup: this.openPopup.bind(this),
    };

    return instance;
  },
});
