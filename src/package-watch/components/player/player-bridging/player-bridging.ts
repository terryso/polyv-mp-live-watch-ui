/**
 * 播放器桥接模块
 */

import { SuperComponent } from '@/super-mini/exports';

SuperComponent({
  data: {
    /** 控制直播插件留存 */
    isLiveSurvival: true,
    /** 小窗配置 */
    pipMode: ['push', 'pop'],
    /** 是否自动播放 */
    autoplay: true,
    /** 是否强制使用video组件 */
    forceVideo: false,
  },

  methods: {
    getPluginContext() {
      return this.selectComponent('#polyvLivePlayer');
    },
  },
});
