import { ChannelBasicInfo, ChannelCountdownSetting } from '@polyv/live-watch-miniprogram-sdk';
import { DATE_FORMAT_DOT } from '../assets/constants/date-format';
import { getWatchCore } from '@/core/watch-sdk';
import { obj } from '@/utils/object';
import { defineStore } from '../super-mini/store/exports';
import { shortNumber } from '@/utils/number';
import { formatDate } from '@polyv/utils/es/date';

export const useChannelInfoStore = defineStore('channelInfo', {
  state: () => ({
    /** 频道信息 */
    channelInfo: obj<ChannelBasicInfo>({
      title: '',
      description: '',
      publisher: '',
    }),

    /** 倒计时设置信息 */
    countdownSetting: obj<ChannelCountdownSetting>({
      liveStartTime: undefined,
      countdownEnabled: false,
      playbackShowCountdownEnabled: false,
    }),

    /** 观看浏览次数显示开关 */
    pvShowEnabled: false,
    /** 页面浏览次数 */
    pageViewCount: 0,
  }),

  getter: {
    /** 频道名称 */
    channelTitle() {
      return this.$state.channelInfo.title;
    },

    /** 频道主持人 */
    channelPublisher() {
      return this.$state.channelInfo.publisher;
    },

    /** 频道介绍 */
    channelDescription() {
      return this.$state.channelInfo.description;
    },

    /** 直播开始时间显示文案 */
    liveStartTimeText() {
      const time = this.$state.countdownSetting.liveStartTime;
      if (!time) {
        return '- -';
      }

      return formatDate(time, DATE_FORMAT_DOT);
    },

    /** 页面浏览次数显示文案 */
    pageViewCountText() {
      return shortNumber(this.$state.pageViewCount);
    },
  },

  actions: {
    syncChannelInfoStore() {
      const watchCore = getWatchCore();
      const channelInfo = watchCore.channel.getChannelBasicInfo();
      const countdownSetting = watchCore.channel.getCountdownSetting();
      const pvSetting = watchCore.channel.getPageViewSetting();

      this.$patch({
        channelInfo,
        countdownSetting,
        pageViewCount: pvSetting.pageViewCount,
        pvShowEnabled: pvSetting.pvShowEnabled,
      });
    },
  },
});
