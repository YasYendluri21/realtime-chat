"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "../hooks/useChat";

interface Props {
  user: string;
  room: string;
  onLeave: () => void;
}

export default function Chat({ user, room, onLeave }: Props) {
  const { messages, users, connected, send } = useChat(room, user, true);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to the newest message.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    send(text);
    setText("");
  };

  return (
    <div className="chat">
      <header className="chat__header">
        <div>
          <strong>#{room}</strong>
          <span className={`dot ${connected ? "dot--on" : ""}`} title={connected ? "Connected" : "Reconnecting…"} />
        </div>
        <button className="link-btn" onClick={onLeave}>
          Leave
        </button>
      </header>

      <div className="chat__body">
        <ul className="messages">
          {messages.map((m) => (
            <li key={m.id} className={`msg ${m.user === user ? "msg--mine" : ""}`}>
              <div className="msg__meta">
                <span className="msg__user">{m.user}</span>
                <span className="msg__time">
                  {new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <div className="msg__bubble">{m.text}</div>
            </li>
          ))}
          <div ref={endRef} />
        </ul>

        <aside className="presence">
          <div className="presence__title">Online — {users.length}</div>
          <ul>
            {users.map((u) => (
              <li key={u}>
                <span className="dot dot--on" /> {u}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <form className="composer" onSubmit={submit}>
        <input
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Message #${room}`}
          autoFocus
        />
        <button className="btn" type="submit" disabled={!text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
