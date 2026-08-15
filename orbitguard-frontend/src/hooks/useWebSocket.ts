import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { ConjunctionEvent } from '../types';

export function useWebSocket() {
  const [data, setData] = useState<ConjunctionEvent | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        client.subscribe('/topic/conjunctions', (message) => {
          if (message.body) {
            try {
              const event: ConjunctionEvent = JSON.parse(message.body);
              setData(event);
            } catch (err) {
              console.error('Failed to parse websocket message', err);
            }
          }
        });
      },
      onDisconnect: () => {
        setConnected(false);
      },
      onWebSocketError: (error) => {
        console.error('Error with websocket', error);
        setConnected(false);
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
        setConnected(false);
      }
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, []);

  return { data, connected };
}
