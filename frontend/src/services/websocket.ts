// src/services/websocket.ts
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { WebSocketMessage } from '../types/task';

type MessageHandler = (msg: WebSocketMessage) => void;

class WebSocketService {
  private client: Client | null = null;
  private handlers: Map<string, Set<MessageHandler>> = new Map();
  private connected = false;

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client = new Client({
        webSocketFactory: () => new SockJS('/ws'),
        connectHeaders: { Authorization: `Bearer ${token}` },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,

        onConnect: () => {
          this.connected = true;
          this.subscribeToTopics();
          resolve();
        },

        onStompError: (frame) => {
          console.error('STOMP error:', frame);
          reject(new Error(frame.headers?.message || 'WebSocket connection failed'));
        },

        onDisconnect: () => {
          this.connected = false;
        },
      });

      this.client.activate();
    });
  }

  private subscribeToTopics() {
    if (!this.client) return;

    this.client.subscribe('/topic/tasks', (msg: IMessage) => {
      this.emit('tasks', JSON.parse(msg.body) as WebSocketMessage);
    });

    this.client.subscribe('/topic/presence', (msg: IMessage) => {
      this.emit('presence', JSON.parse(msg.body) as WebSocketMessage);
    });

    this.client.subscribe('/user/queue/notifications', (msg: IMessage) => {
      this.emit('notifications', JSON.parse(msg.body) as WebSocketMessage);
    });
  }

  on(event: string, handler: MessageHandler) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler);
  }

  off(event: string, handler: MessageHandler) {
    this.handlers.get(event)?.delete(handler);
  }

  private emit(event: string, msg: WebSocketMessage) {
    this.handlers.get(event)?.forEach((h) => h(msg));
  }

  send(destination: string, body: unknown) {
    if (!this.client || !this.connected) return;
    this.client.publish({ destination, body: JSON.stringify(body) });
  }

  disconnect() {
    this.client?.deactivate();
    this.client = null;
    this.connected = false;
    this.handlers.clear();
  }

  isConnected() {
    return this.connected;
  }
}

export const wsService = new WebSocketService();
