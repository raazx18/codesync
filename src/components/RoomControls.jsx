import { useState } from "react";

function RoomControls({ createRoom, joinRoom }) {
  const [roomCode, setRoomCode] = useState("");

  return (
    <div className="room-controls">

      <input
        type="text"
        placeholder="Enter Room Code..."
        value={roomCode}
        onChange={(e) => setRoomCode(e.target.value)}
        className="room-input"
      />

      <button
        onClick={() => createRoom(roomCode)}
      >
        Create
      </button>

      <button
        onClick={() => joinRoom(roomCode)}
      >
        Join
      </button>

    </div>
  );
}

export default RoomControls;