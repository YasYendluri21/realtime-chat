"use client";

import { useState } from "react";
import Join from "../components/Join";
import Chat from "../components/Chat";

export default function Home() {
  const [user, setUser] = useState("");
  const [room, setRoom] = useState("general");
  const [joined, setJoined] = useState(false);

  if (joined) {
    return <Chat user={user.trim()} room={room.trim()} onLeave={() => setJoined(false)} />;
  }

  return (
    <Join
      user={user}
      setUser={setUser}
      room={room}
      setRoom={setRoom}
      onJoin={() => {
        if (user.trim() && room.trim()) setJoined(true);
      }}
    />
  );
}
