"use client";

interface Props {
  user: string;
  setUser: (v: string) => void;
  room: string;
  setRoom: (v: string) => void;
  onJoin: () => void;
}

export default function Join({ user, setUser, room, setRoom, onJoin }: Props) {
  return (
    <div className="center">
      <form
        className="card join"
        onSubmit={(e) => {
          e.preventDefault();
          onJoin();
        }}
      >
        <h1>Realtime Chat</h1>
        <p className="muted">Next.js · TypeScript · Socket.IO — rooms, live presence, message history.</p>

        <label className="field">
          <span>Your name</span>
          <input className="input" value={user} onChange={(e) => setUser(e.target.value)} placeholder="e.g. priya" autoFocus />
        </label>

        <label className="field">
          <span>Room</span>
          <input className="input" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="general" />
        </label>

        <button className="btn" type="submit" disabled={!user.trim() || !room.trim()}>
          Join room
        </button>
      </form>
    </div>
  );
}
