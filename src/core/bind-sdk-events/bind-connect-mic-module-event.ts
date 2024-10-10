import { ConnectMicEvents } from '@polyv/live-watch-miniprogram-sdk';
import { getWatchCore } from '../watch-sdk';
import { useConnectMicStore } from '@/store/connect-mic-store';
import { toast } from '@/components/base/toast/script';
import { translate } from '@/assets/lang/enter';

export function bindConnectMicModuleEvent() {
  const watchCore = getWatchCore();
  const connectMicStore = useConnectMicStore();

  watchCore.connectMic.eventEmitter.on(ConnectMicEvents.ConnectMicInfoChange, () => {
    connectMicStore.$actions.syncConnectMicStore();
  });

  watchCore.connectMic.eventEmitter.on(ConnectMicEvents.ConnectMicDataChange, () => {
    connectMicStore.$actions.syncMicDatas();
  });

  watchCore.connectMic.eventEmitter.on(ConnectMicEvents.TeacherHangUp, () => {
    toast.info(translate('connectMic.teacherHangUp'));
  });
}
