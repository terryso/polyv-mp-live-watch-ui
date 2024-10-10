import events from './events/exports';
import { EventEmitter } from '@polyv/utils/es/event';

// 消息模块
export const appEvents = events;

// 应用消息总线
export const eventBus = new EventEmitter<Record<string, any>>();
