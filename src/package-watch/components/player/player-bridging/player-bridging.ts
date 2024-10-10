/**
 * 播放器桥接模块
 */

import { SuperComponent } from '@/super-mini/exports';

SuperComponent({
  data: {
    videoOption: {
      pipMode: ['push', 'pop'],
    },
    controls: null,
    /**
     * 控制直播插件留存
     */
    isLiveSurvival: true,
  },

  methods: {
    getPluginContext() {
      return this.selectComponent('#polyvLivePlayer');
    },
  },
});
