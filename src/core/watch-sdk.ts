import { useChannelStore } from '@/store/channel-store';
import { resetAllStore } from '@/super-mini/exports';
import { PolyvWatchCore, createWatchCore } from '@polyv/live-watch-miniprogram-sdk';
import { bindChannelModuleEvent } from './bind-sdk-events/bind-channel-module-event';
import { bindChatModuleEvent } from './bind-sdk-events/bind-chat-module-event';
import { bindConnectMicModuleEvent } from './bind-sdk-events/bind-connect-mic-module-event';
import { useInteractReceiveModuleEvent } from './bind-sdk-events/bind-interact-receive-module-event';
import { bindPlayerModuleEvent } from './bind-sdk-events/bind-player-module-event';
import { bindUserModuleEvent } from './bind-sdk-events/bind-user-module-event';
import { bindWatchCoreEvents } from './bind-sdk-events/bind-watch-core-event';
import { toWatchCoreProcedure } from './procedure';
import { bindTaskActivityEvents } from './bind-sdk-events/bind-task-activity-events';

/**
 * 观看页核心模块实例
 */
let watchCore: PolyvWatchCore | undefined;

/**
 * 获取观看页核心模块实例
 */
export function getWatchCore(check?: true): PolyvWatchCore;
export function getWatchCore(check?: false): PolyvWatchCore | undefined;
export function getWatchCore(check = true): PolyvWatchCore | undefined {
  if (!watchCore && check) {
    throw new Error('watchCore is not define');
  }
  return watchCore;
}

/**
 * 初始化观看页核心实例
 */
export function initWatchCore(channelId: string): PolyvWatchCore {
  destroyWatchCore();

  watchCore = createWatchCore({
    channelId,
  });
  global.__watchCore = watchCore;

  const channelStore = useChannelStore();
  channelStore.$patch({ channelId });

  bindWatchCoreEvents();
  bindChannelModuleEvent();
  bindPlayerModuleEvent();
  bindChatModuleEvent();
  bindConnectMicModuleEvent();
  bindUserModuleEvent();
  bindTaskActivityEvents();
  useInteractReceiveModuleEvent();

  toWatchCoreProcedure();

  return watchCore;
}

/**
 * 销毁观看页核心实例
 */
export function destroyWatchCore(): void {
  if (watchCore) {
    watchCore.destroy();
    watchCore = undefined;
    delete global.__watchCore;

    resetAllStore(false);
  }
}
