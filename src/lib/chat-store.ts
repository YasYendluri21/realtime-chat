import type { ChatMessage } from "./socket-events";

// In-memory state. Good enough to demonstrate the real-time model; swapping this
// for Redis (pub/sub + a message list) is the documented path to multi-instance scale.
const HISTORY_LIMIT = 50;

const messagesByRoom = new Map<string, ChatMessage[]>();
const membersByRoom = new Map<string, Set<string>>();

export function addMessage(msg: ChatMessage) {
  const list = messagesByRoom.get(msg.room) ?? [];
  list.push(msg);
  if (list.length > HISTORY_LIMIT) list.shift(); // keep only the most recent N
  messagesByRoom.set(msg.room, list);
}

export function getHistory(room: string): ChatMessage[] {
  return messagesByRoom.get(room) ?? [];
}

export function addMember(room: string, user: string) {
  const set = membersByRoom.get(room) ?? new Set<string>();
  set.add(user);
  membersByRoom.set(room, set);
}

export function removeMember(room: string, user: string) {
  membersByRoom.get(room)?.delete(user);
}

export function getMembers(room: string): string[] {
  return [...(membersByRoom.get(room) ?? [])];
}
