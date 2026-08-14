# Realtime Chat

A real-time chat application — **Next.js + TypeScript + Socket.IO** — with **rooms**, **live presence**, and **message history**. Open two tabs, join the same room, and watch messages and the online list update instantly.

## Architecture

Next.js serves the UI; a **custom Node server** (`server.ts`) runs Next *and* attaches a Socket.IO server to the same HTTP server. The client opens one WebSocket connection back to that origin.

```
 Browser (React)                    Node server (server.ts)
 ────────────────                   ────────────────────────
 useChat() hook  ── WebSocket ──►   Socket.IO
   emit "join"                        on "join"  → join room, send history + presence
   emit "message"                     on "message" → broadcast to the room
   on "message" / "presence"          on "disconnect" → update presence
```

**One shared contract.** `src/lib/socket-events.ts` defines the event types, and *both* the client hook and the server import them — so if an event's payload changes, the wrong side fails to compile. That's the same end-to-end type-safety idea as tRPC, applied to sockets.

**Rooms.** Socket.IO "rooms" scope every broadcast (`io.to(room).emit(...)`) to just the people in that room.

**Presence & history.** The server keeps, per room, the set of connected users and the last 50 messages (`src/lib/chat-store.ts`). A joiner is backfilled with history; everyone gets presence updates on join/leave.

**Reconnection.** Socket.IO reconnects automatically on a dropped connection; the client's `connect` handler re-emits `join`, which re-syncs history and presence — so a flaky network self-heals.

## Layout

```
server.ts                     # custom Next + Socket.IO server (entry point)
src/
  lib/
    socket-events.ts          # shared client/server event contract (types)
    chat-store.ts             # in-memory rooms: messages + members
  server/
    socket.ts                 # Socket.IO connection/join/message/disconnect handlers
  hooks/
    useChat.ts                # client hook wrapping socket.io-client
  components/
    Join.tsx                  # name + room entry
    Chat.tsx                  # messages, presence, composer (auto-scroll)
  app/
    layout.tsx  page.tsx  globals.css
```

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Open it in **two browser tabs**, join the same room with different names, and chat.

## Where this goes next (deliberate scope)

This build keeps state **in memory** so the real-time model is easy to follow. The production path:

- **Redis pub/sub** so multiple server instances broadcast to all clients (horizontal scale), plus a Redis list / DB for durable history.
- **Auth** (signed usernames / sessions) instead of free-text names.
- **Delivery/read receipts** and typing indicators (both are just more socket events over the same contract).

## Stack

React · Next.js · TypeScript · Socket.IO · Node.js

## License

MIT
