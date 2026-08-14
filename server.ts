import { createServer } from "node:http";
import next from "next";
import { Server as SocketIOServer } from "socket.io";
import { registerChatHandlers } from "./src/server/socket";
import type { ClientToServerEvents, ServerToClientEvents } from "./src/lib/socket-events";

const dev = process.env.NODE_ENV !== "production";
const port = Number(process.env.PORT) || 3000;

// Next handles the HTTP (page) requests; Socket.IO shares the same HTTP server
// and intercepts the /socket.io/* upgrade requests for the WebSocket connection.
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res));

  const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(httpServer);
  registerChatHandlers(io);

  httpServer.listen(port, () => {
    console.log(`> Chat ready on http://localhost:${port}`);
  });
});
