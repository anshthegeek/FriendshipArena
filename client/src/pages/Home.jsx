import {
  useState,
  useEffect
} from "react";

import Game from "./Game";
import socket from "../socket";

function Home() {

  const [name, setName] =
    useState("");

  const [roomCode, setRoomCode] =
    useState("");

  const [players, setPlayers] =
    useState([]);

  const [host, setHost] =
    useState("");

  const [chat, setChat] =
    useState([]);

  const [message, setMessage] =
    useState("");

  const [gameStarted, setGameStarted] =
    useState(false);

  const createRoom = () => {

    if (!name.trim()) return;

    socket.emit(
      "createRoom",
      name
    );

  };

  const joinRoom = () => {

    if (!name.trim()) return;

    if (!roomCode.trim()) return;

    socket.emit(
      "joinRoom",
      {
        roomCode,
        playerName: name
      }
    );

  };

  const toggleReady = () => {

    socket.emit(
      "toggleReady",
      roomCode
    );

  };

  const startGame = () => {

    socket.emit(
      "startGame",
      roomCode
    );

  };

  const sendMessage = () => {

    if (!message.trim()) return;

    socket.emit(
      "sendMessage",
      {
        roomCode,
        playerName: name,
        message
      }
    );

    setMessage("");

  };

  useEffect(() => {

    const handleRoomCreated =
      (data) => {

        setRoomCode(
          data.roomCode
        );

        setPlayers(
          data.players
        );

        setHost(
          data.host
        );

        alert(
          "Room Created: " +
          data.roomCode
        );

      };

    const handleRoomUpdated =
      (data) => {

        setPlayers(
          data.players
        );

        setHost(
          data.host
        );

      };

    const handleNewMessage =
      (msg) => {

        setChat(
          previous => [
            ...previous,
            msg
          ]
        );

        setTimeout(() => {

          setChat(
            previous =>
              previous.filter(
                x => x !== msg
              )
          );

        }, 15000);

      };

    const handleGameStarted =
      () => {

        setGameStarted(
          true
        );

      };

    const handleError =
      (msg) => {

        alert(msg);

      };

    socket.on(
      "roomCreated",
      handleRoomCreated
    );

    socket.on(
      "roomUpdated",
      handleRoomUpdated
    );

    socket.on(
      "newMessage",
      handleNewMessage
    );

    socket.on(
      "gameStarted",
      handleGameStarted
    );

    socket.on(
      "errorMessage",
      handleError
    );

    return () => {

      socket.off(
        "roomCreated",
        handleRoomCreated
      );

      socket.off(
        "roomUpdated",
        handleRoomUpdated
      );

      socket.off(
        "newMessage",
        handleNewMessage
      );

      socket.off(
        "gameStarted",
        handleGameStarted
      );

      socket.off(
        "errorMessage",
        handleError
      );

    };

  }, []);

  if (gameStarted) {

    return (
      <Game
        players={players}
        myName={name}
      />
    );

  }

  return (

    <div
      style={{
        padding: "40px",
        fontFamily: "Arial"
      }}
    >

      <h1>
        🎮 Friendship Arena
      </h1>

      <input
        type="text"
        placeholder="Enter Name"
        value={name}
        onChange={(e) =>
          setName(
            e.target.value
          )
        }
      />

      <br />
      <br />

      <input
        type="text"
        placeholder="Room Code"
        value={roomCode}
        onChange={(e) =>
          setRoomCode(
            e.target.value
          )
        }
      />

      <br />
      <br />

      <button
        onClick={createRoom}
      >
        Create Room
      </button>

      <button
        onClick={joinRoom}
        style={{
          marginLeft: "10px"
        }}
      >
        Join Room
      </button>

      <hr />

      <h2>
        Players
      </h2>

      {players.map(
        (player) => (

          <div
            key={player.id}
          >

            {player.id === host
              ? "👑 "
              : ""}

            {player.name}

            {player.ready
              ? " ✅"
              : " ❌"}

          </div>

        )
      )}

      <br />

      <button
        onClick={toggleReady}
      >
        Toggle Ready
      </button>

      <br />
      <br />

      {players.find(
        p => p.name === name
      )?.id === host && (

        <button
          onClick={startGame}
        >
          🚀 Start Game
        </button>

      )}

      <hr />

      <h2>
        Room Chat
      </h2>

      <div
        style={{
          border: "1px solid gray",
          height: "200px",
          overflowY: "auto",
          padding: "10px"
        }}
      >

        {chat.map(
          (msg, index) => (

            <div
              key={index}
            >

              <b>
                {msg.playerName}
              </b>

              : {msg.message}

            </div>

          )
        )}

      </div>

      <br />

      <input
        value={message}
        placeholder="Type message"
        onChange={(e) =>
          setMessage(
            e.target.value
          )
        }
      />

      <button
        onClick={sendMessage}
      >
        Send
      </button>

    </div>

  );

}

export default Home;