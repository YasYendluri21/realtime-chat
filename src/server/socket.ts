import { randomUUID } from "node:crypto";
import type { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, ChatMessage } from "../lib/socket-events";
import { addMessage, getHistory, addMember, removeMember, getMembers } from "../lib/chat-store";

export function registerChatHandlers(io: Server<ClientToServerEvents, ServerToClientEvents>) {
  io.on("connection", (socket) => {
    // Per-connection state — which room/user this socket belongs to.
    let currentRoom = "";
    let currentUser = "";

    socket.on("join", ({ room, user }) => {
      currentRoom = room;
      currentUser = user;
      socket.join(room); // Socket.IO "rooms" scope every broadcast to just this room
      addMember(room, user);

      socket.emit("history", getHistory(room));       // backfill this client
      io.to(room).emit("presence", getMembers(room));  // tell the room who's here
    });

    socket.on("message", ({ text }) => {
      if (!currentRoom || !text.trim()) return;
      const msg: ChatMessage = {
        id: randomUUID(),
        room: currentRoom,
        user: currentUser,
        text: text.trim(),
        ts: Date.now(),
      };
      addMessage(msg);
      io.to(currentRoom).emit("message", msg); // broadcast to everyone in the room, sender included
    });

    // Fires on tab close, network drop, etc. Socket.IO auto-reconnects the client,
    // which re-runs "join" and re-syncs history + presence.
    socket.on("disconnect", () => {
      if (currentRoom && currentUser) {
        removeMember(currentRoom, currentUser);
        io.to(currentRoom).emit("presence", getMembers(currentRoom));
      }
    });
  });
}
