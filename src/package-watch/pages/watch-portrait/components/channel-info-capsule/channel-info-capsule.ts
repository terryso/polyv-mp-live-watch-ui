import { translate } from '@/assets/lang/enter';
import { useChannelInfoStore } from '@/store/channel-info-store';
import { useChatStore } from '@/store/chat-store';
import { useThemeStore } from '@/store/theme-store';
import { SuperComponent, tupleDefinition } from '@/super-mini/exports';
import { shortNumber } from '@/utils/number';
import { isUndefined } from '@/utils/types';

SuperComponent({
  options: {
    styleIsolation: 'shared',
  },

  globalOptions: {
    useLang: true,
  },

  mapStores: tupleDefinition(useThemeStore, useChatStore, useChannelInfoStore),

  computed: {
    countText() {
      let countStr: string | undefined;
      const { chatState, channelInfoState } = this.data;
      if (chatState.chatSetting.chatOnlineNumberEnable) {
        countStr = shortNumber(chatState.onlineUserCount) + ' ' + translate('base.online');
      }

      if (channelInfoState.pvShowEnabled) {
        countStr = shortNumber(channelInfoState.pageViewCount) + ' ' + translate('base.look');
      }
      if (!isUndefined(countStr)) {
        return countStr;
      }

      return undefined;
    },
  },
});
