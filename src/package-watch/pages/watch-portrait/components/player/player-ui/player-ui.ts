/**
 * @file 播放器控制栏
 */
import { getWatchCore } from '@/core/watch-sdk';
import { usePlaybackStore } from '@/store/playback-store';
import { usePlayerStore } from '@/store/player-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { defType } from '@/utils/types';
import { formatTime } from './use-ui-help';

SuperComponent({
  mapStores: tupleDefinition(usePlayerStore, usePlaybackStore),

  data: {
    /** 当前观看时长 */
    currentTime: formatTime(0, 0),
    /** 视频总时长 */
    duration: 0,
    durationTxt: formatTime(0, 0),
    /** 观看时长占总时长百分比 */
    currentTimePrecent: 0,
    /** 是否控制栏在拖拽中 */
    isDraging: false,
    /** 控制栏长度 */
    progressWidth: 0,
    /** 时间显示块大小, 超过一小时则显示00:00:00 */
    timeBlockType: defType<'mini' | 'large'>('mini'),
  },

  observers: {
    'playbackState.currentPlaybackTarget': function () {
      const playbackStore = usePlaybackStore();
      const target = playbackStore.$state.currentPlaybackTarget;
      if (!target) {
        return;
      }
      this.setDurationTime(target.duration);
    },

    'playerState.currentTime': function () {
      const playerStore = usePlayerStore();
      const { currentTime, durationTime } = playerStore.$state;

      this.setDurationTime(durationTime);

      this.setData({
        currentTime: formatTime(currentTime, this.data.duration),
      });
      if (this.data.isDraging) {
        return;
      }
      this.setData({
        currentTimePrecent: (currentTime / this.data.duration) * 100,
      });
    },
  },

  lifetimes: {
    attached() {
      this.setProgressWidth();
    },
  },

  methods: {
    /**
     * 转换时间
     * @param seconds
     */
    transTime(seconds: number) {
      return formatTime(seconds, this.data.duration);
    },

    /**
     * 设置播放总时长
     * @param time
     */
    setDurationTime(durationTime: number) {
      if (durationTime && durationTime !== this.data.duration) {
        this.setData({
          durationTxt: formatTime(durationTime, durationTime),
          duration: durationTime,
          timeBlockType: durationTime > 3600 || durationTime === 3600 ? 'large' : 'mini',
        });
      }
    },

    /**
     * 播放|暂停按钮点击
     */
    changePlayStatus() {
      const playerStore = usePlayerStore();
      const watchCore = getWatchCore();
      if (playerStore.$state.isPlayStarted) {
        watchCore.player.pause();
      } else {
        watchCore.player.play();
      }
    },

    /**
     * 按百分比快进
     * @param precent
     */
    seekVideoByPrecent(precent: number) {
      const { duration } = this.data;
      const calcPrecent = typeof precent === 'number' ? precent : 0;
      const seekSeconds = (duration * calcPrecent) / 100;
      this.seekVideo(seekSeconds);
      this.setData({
        currentTimePrecent: precent,
      });
    },

    /**
     * 播放快进到指定秒数
     * @param seconds
     */
    seekVideo(seconds: number) {
      const watchCore = getWatchCore();
      watchCore.player.seekVideo(seconds);
      watchCore.player.play();
    },

    /**
     * 设置控制栏长度
     */
    async setProgressWidth() {
      const warp = await this.getDomRect('.c-wp-player-ui__progress', this);
      const progressWidth = warp.width;
      this.setData({
        progressWidth,
      });
    },

    /**
     * 获取控制栏长度，用于计算拖拽
     * @param selector
     * @param _this
     */
    getDomRect(
      selector: string,
      _this: any,
    ): Promise<WechatMiniprogram.BoundingClientRectCallbackResult> {
      return new Promise(resolve => {
        const query = wx.createSelectorQuery().in(_this);
        query.select(selector).boundingClientRect();
        query.exec(rects => {
          resolve(rects[0] || [{}]);
        });
      });
    },

    /**
     * 拖拽进度条,touchstart
     */
    touchstart() {
      this.setData({
        isDraging: true,
      });
    },

    /**
     * 拖拽进度条,touchend
     */
    touchend() {
      this.setData({
        isDraging: false,
      });
    },

    /**
     * 拖拽进度条,touchmove更新界面
     */
    updatePrecent(precent: number) {
      this.setData({
        currentTimePrecent: precent,
      });
    },

    // log(arg: any) {
    //   console.info('>>>>>>:', arg);
    // },
  },
});
