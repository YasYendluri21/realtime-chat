// The single, shared contract between client and server. Both import these types,
// so a change to an event's shape is a compile error on whichever side is wrong.

export interface ChatMessage {
  id: string;
  room: string;
  user: string;
  text: string;
  ts: number;
}

// Events the client emits to the server.
export interface ClientToServerEvents {
  join: (payload: { room: string; user: string }) => void;
  message: (payload: { text: string }) => void;
}

// Events the server emits to the client.
export interface ServerToClientEvents {
  history: (messages: ChatMessage[]) => void;
  message: (message: ChatMessage) => void;
  presence: (users: string[]) => void;
}
