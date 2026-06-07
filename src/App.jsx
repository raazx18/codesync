import "./App.css";
import { useState, useEffect } from "react";
import { useRef } from "react";
import { nanoid } from "nanoid";
import Editor from "./components/Editor";
import Output from "./components/Output";
import RoomControls from "./components/RoomControls";

import supabase from "./lib/supabase";
import { runCode } from "./lib/judge0";

function App() {
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [username, setUsername] = useState("");
  const [onlineUsers, setOnlineUsers] = useState(1);
  const askedRef = useRef(false);

  const [code, setCode] = useState(
    `console.log("Hello CodeSync");`
  );
  const [files, setFiles] = useState([
  {
    name: "main.js",
    content:
      'console.log("Hello CodeSync");',
  },
]);

const [activeFile, setActiveFile] =
  useState("main.js");

  const languageMap = {
    javascript: 63,
    python: 71,
    c: 50,
    java: 62,
  };

  const createRoom = async (newRoomCode) => {
    const { error } = await supabase
      .from("rooms")
      .insert([
        {
          room_code: newRoomCode,
          language,
          code: "",
          users_online: 1,
        },
      ]);

    if (error) {
      alert(error.message);
    } else {
      setRoomCode(newRoomCode);
      alert("Room Created!");
    }
  };

  const joinRoom = async (roomCodeToJoin) => {
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("room_code", roomCodeToJoin)
      .single();

    if (error) {
      alert("Room Not Found");
      return;
    }

    setRoomCode(roomCodeToJoin);
    setLanguage(data.language);
    setCode(data.code || "");
    await supabase
  .from("rooms")
  .update({
    users_online:
      (data.users_online || 0) + 1,
  })
  .eq(
    "room_code",
    roomCodeToJoin
  );

setOnlineUsers(
  (data.users_online || 0) + 1
);

    alert("Joined Room!");
  };
  const copyRoomCode = () => {
  if (!roomCode) return;

  navigator.clipboard.writeText(
    roomCode
  );

  alert(
    "Room Code Copied!"
  );
};
const leaveRoom = () => {
  if (roomCode) {
  supabase
    .from("rooms")
    .update({
      users_online:
        Math.max(
          onlineUsers - 1,
          0
        ),
    })
    .eq(
      "room_code",
      roomCode
    );
}
  setRoomCode("");
  setCode(
    `console.log("Hello CodeSync");`
  );

  setLanguage(
    "javascript"
  );

  alert(
    "Left Room"
  );
};
const generateRoom = () => {
  const roomId = nanoid(6).toUpperCase();

  createRoom(roomId);
};

  const executeCode = async () => {
    setOutput("Running...");

    try {
      const result = await runCode(
        code,
        languageMap[language]
      );

      if (result.stdout) {
        setOutput(result.stdout);
      } else if (result.stderr) {
        setOutput(result.stderr);
      } else if (result.compile_output) {
        setOutput(result.compile_output);
      } else {
        setOutput("No Output");
      }
    } catch (error) {
      setOutput("Execution Failed");
      console.error(error);
    }
  };

  // Auto Save
  useEffect(() => {
    if (!roomCode) return;

    const saveCode = async () => {
      await supabase
        .from("rooms")
        .update({
          code,
          language,
        })
        .eq("room_code", roomCode);
    };

    const timeout = setTimeout(
      saveCode,
      500
    );

    return () =>
      clearTimeout(timeout);
  }, [
    code,
    language,
    roomCode,
  ]);

  // Realtime Sync
  useEffect(() => {
    if (!roomCode) return;

    const channel = supabase
      .channel(`room-${roomCode}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "rooms",
        },
        (payload) => {
          const updatedRoom =
            payload.new;

          if (
            updatedRoom.room_code ===
            roomCode
          ) {
            setCode(
              updatedRoom.code || ""
            );

            setLanguage(
              updatedRoom.language
            );
            setOnlineUsers(
  updatedRoom.users_online || 0
);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(
        channel
      );
    };
  }, [roomCode]);

  // Username Prompt
  useEffect(() => {
  if (askedRef.current) return;

  askedRef.current = true;

  const name = prompt("Enter Your Name");

  if (name) {
    setUsername(name);
  }
}, []);
  const changeFile = (fileName) => {
  const file = files.find(
    (f) => f.name === fileName
  );

  if (!file) return;

  setActiveFile(fileName);
  setCode(file.content);
};

const updateFileContent = (newCode) => {
  setCode(newCode);

  setFiles((prev) =>
    prev.map((file) =>
      file.name === activeFile
        ? { ...file, content: newCode }
        : file
    )
  );
};

  return (
    <div className="app">
      <div className="navbar">
        <div className="logo">
  CodeSync
  {roomCode &&
  ` | 🟢 ${onlineUsers} Online`}

  {username &&
    ` | ${username}`}
    {roomCode && (
  <>
    {` | Room: ${roomCode}`}

    <button
      onClick={copyRoomCode}
      style={{
        marginLeft: "10px",
      }}
    >
      Copy
    </button>

    <button
      onClick={leaveRoom}
      style={{
        marginLeft: "10px",
      }}
    >
      Leave
    </button>
  </>
)}
</div>

 <div className="controls">
          <select
            value={language}
            onChange={(e) =>
              setLanguage(
                e.target.value
              )
            }
          >
            <option value="javascript">
              JavaScript
            </option>

            <option value="python">
              Python
            </option>

            <option value="java">
              Java
            </option>

            <option value="c">
              C
            </option>
          </select>

          <button
            onClick={executeCode}
          >
            Run
          </button>

          <>
  <button
    onClick={generateRoom}
  >
    Create Room
  </button>

  <RoomControls
    createRoom={createRoom}
    joinRoom={joinRoom}
  />
</>
        
        </div>
      </div>
      <div className="main">
  {/* SIDEBAR */}
  <div className="sidebar">
    {files.map((file) => (
      <div
        key={file.name}
        onClick={() =>
          changeFile(file.name)
        }
        className="file"
      >
        📄 {file.name}
      </div>
    ))}

    <button
      onClick={() => {
        const name = prompt(
          "File Name"
        );

        if (!name) return;

        setFiles([
          ...files,
          {
            name,
            content: "",
          },
        ]);
      }}
    >
      + New File
    </button>
  </div>

  {/* EDITOR */}
  <div className="editor-container">
    <Editor
      language={language}
      code={code}
      setCode={updateFileContent}
    />
  </div>
</div>

{/* OUTPUT */}
<div className="output-container">
  <Output output={output} />
</div>
</div>

      
  );
}

export default App;