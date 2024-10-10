import { getWatchCore } from '@/core/watch-sdk';
import { defineStore } from '@/super-mini/exports';
import { sortByNumber } from '@/utils/array';
import { defType } from '@/utils/types';
import { ConnectMicItemData, ConnectMicStatus, ConnectMicType } from '@polyv/live-watch-miniprogram-sdk';
import { usePortraitLayoutStore } from './portrait-layout-store';

export const useConnectMicStore = defineStore('connectMic', {
  state: () => ({
    /** 是否支持连麦 */
    supportConnectMic: false,
    /** 是否开启了连麦 */
    openMicStatus: false,
    /** 连麦类型 */
    connectMicType: ConnectMicType.Video,
    /** 用户连麦状态 */
    connectMicStatus: ConnectMicStatus.NotConnect,
    /** 连麦排序显示开关 */
    showJoinQueueNumberEnabled: false,
    /** 当前连麦请求排序 */
    currentMicIndex: -1,
    /** 最大显示排序 */
    maxMicIndex: 50,
    /** 连麦数据 */
    micDatas: defType<ConnectMicItemData[]>([]),
    /** 连麦数量 */
    micDatasLen: 0,
    /** 本地流是否关闭摄像头 */
    localIsVideoMuted: true,
    /** 本地流是否关闭麦克风 */
    localIsAudioMuted: true,
  }),

  getter: {
    /** 连麦挂件是否显示 */
    connectMicPendantVisible() {
      return this.$state.openMicStatus && this.$state.supportConnectMic;
    },
    /** 是否为音频连麦 */
    isAudioType() {
      return this.$state.connectMicType === ConnectMicType.Audio;
    },
  },

  actions: {
    syncMicDatas() {
      const watchCore = getWatchCore(false);
      if (!watchCore) {
        return;
      }

      const micDatas = sortByNumber(watchCore.connectMic.getMicDatas(), micItem => {
        if (micItem.isMaster) {
          return 1;
        }
        if (micItem.isLocal) {
          return 2;
        }
        if (watchCore.user.isSpecialUserType(micItem.userType)) {
          return 3;
        }
        return 4;
      });

      const preLen = this.$state.micDatasLen;
      this.$patch({
        micDatas,
        micDatasLen: micDatas.length,
      });

      // 连麦数量发生改变，重新计算高度
      if (this.$state.micDatasLen !== preLen) {
        const portraitLayoutStore = usePortraitLayoutStore();
        portraitLayoutStore.$actions.computedConnectMicListScroll(this.$state.micDatasLen);
        portraitLayoutStore.$actions.computedLayoutPaddingTop();
      }
    },

    syncConnectMicStore() {
      const watchCore = getWatchCore(false);
      if (!watchCore) {
        return;
      }
      const connectMicInfo = watchCore.connectMic.getConnectMicInfo();

      this.$patch({
        supportConnectMic: connectMicInfo.supportConnectMic,
        openMicStatus: connectMicInfo.openMicStatus,
        connectMicType: connectMicInfo.connectMicType,
        connectMicStatus: connectMicInfo.connectMicStatus,
        showJoinQueueNumberEnabled: connectMicInfo.showJoinQueueNumberEnabled,
        currentMicIndex: connectMicInfo.currentMicIndex,
        localIsAudioMuted: connectMicInfo.localIsAudioMuted,
        localIsVideoMuted: connectMicInfo.localIsVideoMuted,
      });
    },
  },
});
