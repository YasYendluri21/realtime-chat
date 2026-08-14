"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import type { ChatMessage, ClientToServerEvents, ServerToClientEvents } from "../lib/socket-events";

// The socket is typed with the same contract as the server — full autocomplete on events.
type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function useChat(room: string, user: string, enabled: boolean) {
  const socketRef = useRef<ChatSocket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const socket: ChatSocket = io(); // connect to the same origin that served the page
    socketRef.current = socket;

    // "connect" also fires after an automatic reconnect, so we re-join to re-sync state.
    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join", { room, user });
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("history", (msgs) => setMessages(msgs));
    socket.on("message", (msg) => setMessages((prev) => [...prev, msg]));
    socket.on("presence", (list) => setUsers(list));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [room, user, enabled]);

  const send = (text: string) => {
    if (text.trim()) socketRef.current?.emit("message", { text });
  };

  return { messages, users, connected, send };
}
