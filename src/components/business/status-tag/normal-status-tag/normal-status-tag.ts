import { LiveStatus } from '@polyv/live-watch-miniprogram-sdk';
import { translate } from '@/assets/lang/enter';
import { Prop, SuperComponent } from '@/super-mini/exports';

/**
 * 获取直播状态文案
 * @param status 状态
 */
function getLiveStatusText(status: LiveStatus): string {
  const tagTexts: Record<LiveStatus, string> = {
    [LiveStatus.Live]: translate('liveStatus.live'),
    [LiveStatus.Waiting]: translate('liveStatus.waiting'),
    [LiveStatus.End]: translate('liveStatus.end'),
    [LiveStatus.Stop]: translate('liveStatus.stop'),
    [LiveStatus.Playback]: translate('liveStatus.playback'),
    [LiveStatus.UnStart]: translate('liveStatus.unStart'),
  };

  return tagTexts[status];
}

SuperComponent({
  properties: {
    liveStatus: Prop.enum<LiveStatus>().def(LiveStatus.End),
  },

  options: {
    styleIsolation: 'shared',
  },

  computed: {
    statusTag() {
      return getLiveStatusText(this.data.liveStatus);
    },
  },
});
