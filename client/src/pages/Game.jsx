import {
    useEffect,
    useState,
    useRef
} from "react";

import socket from "../socket";

function Game({
    players: roomPlayers
}) {

    const [scoreboard, setScoreboard] =
    useState({
         
    });

    const [players, setPlayers] =
        useState({});

    const [chatMessages, setChatMessages] =
        useState([]);
               
        const [killFeed, setKillFeed] = useState([]);

    const [message, setMessage] =
        useState("");

        const [winner, setWinner] = useState(null);
        const [matchResults, setMatchResults] = useState([]);
const [countdown, setCountdown] = useState(5);

      const [isMobile, setIsMobile] =
    useState(window.innerWidth < 768);

useEffect(() => {
    const handleResize = () =>
        setIsMobile(window.innerWidth < 768);

 return () => {
    window.removeEventListener(
        "resize",
        handleResize
    );
 };
 
}, []);


useEffect(() => {

   socket.on("gameEnded", (data) => {

   setWinner(data.winner);
   setMatchResults(data.results || []);

   let seconds = 5;

   const interval = setInterval(() => {

      seconds--;

      setCountdown(seconds);

      if (seconds <= 0) {

         clearInterval(interval);

         window.location.href = "/";
      }

   }, 1000);

});
    return () => {
        socket.off("gameEnded");
    };

}, []);



    const chatEndRef =
        useRef(null);

        const movePlayer = (direction) => {

    const me = players[socket.id];

    if (!me) return;

    let x = me.x;
    let y = me.y;

    if (direction === "up")
        y -= 10;

    if (direction === "down")
        y += 10;

    if (direction === "left")
        x -= 10;

    if (direction === "right")
        x += 10;

    x = Math.max(0, Math.min(760, x));
    y = Math.max(0, Math.min(460, y));

    socket.emit("playerMove", {
        x,
        y
    });

    setPlayers(prev => ({
        ...prev,
        [socket.id]: {
            ...prev[socket.id],
            x,
            y
        }
    }));
        };


    const getPlayerColor =
        (id) => {

            const colors = [
                "#ff4d4d",
                "#4d79ff",
                "#00cc66",
                "#ff9900",
                "#cc00cc",
                "#00cccc",
                "#996633",
                "#ff66b3",
                "#6666ff",
                "#33cc33"
            ];

            let hash = 0;

            for (
                let i = 0;
                i < id.length;
                i++
            ) {
                hash +=
                    id.charCodeAt(i);
            }

            return colors[
                hash %
                colors.length
            ];
        };

    const getPlayerName =
        (id) => {

            if (
                id === socket.id
            ) {
                return "YOU";
            }

            const player =
                roomPlayers?.find(
                    p => p.id === id
                );

            return player
                ? player.name
                : "PLAYER";
        };

    const sendMessage =
        () => {

            if (
                !message.trim()
            ) return;

            socket.emit(
                "gameChat",
                {
                    senderId:
                        socket.id,
                    message
                }
            );

            setMessage("");
        };

    useEffect(() => {

        socket.emit(
            "joinGame"
        );

        socket.on(
    "scoreboard",
    (data) => {

        setScoreboard(data);

    }
); 



socket.on(
    "gameState",
    (allPlayers) => {

        console.log(
            "CLIENT RECEIVED",
            JSON.stringify(allPlayers)
        );

        setPlayers(
            { ...allPlayers }
        );
    }
);


       socket.on(
    "playerMoved",
    (data) => {

        setPlayers(prev => ({

            ...prev,

            [data.id]: {
                ...prev[data.id],
                ...data
            }

        }));

    }
);


        socket.on(
            "playerDisconnected",
            (id) => {

                setPlayers(prev => {

                    const copy =
                        { ...prev };

                    delete copy[id];

                    return copy;

                });

            }
        );

        socket.on(
            "gameChat",
            (msg) => {

                setChatMessages(
                    prev => [
                        ...prev,
                        msg
                    ]
                );

            }
        );

        socket.on("killFeed", (data) => {

    setKillFeed(prev => [
        ...prev,
        data
    ]);

    setTimeout(() => {

        setKillFeed(prev => prev.slice(1));

    }, 3000);

});
        const handleKeyDown =
            (e) => {

                if (
                    e.target.tagName ===
                    "INPUT"
                ) {
                    return;
                }

                setPlayers(prev => {

                    const me =
                        prev[socket.id];

                    if (!me) {
                        return prev;
                    }

                    let x = me.x;
                    let y = me.y;
if (e.key === "ArrowUp")
    y -= 10;

if (e.key === "ArrowDown")
    y += 10;

if (e.key === "ArrowLeft")
    x -= 10;

if (e.key === "ArrowRight")
    x += 10;

// Keep player inside game area
x = Math.max(0, Math.min(760, x));
y = Math.max(0, Math.min(460, y));
                    socket.emit(
                        "playerMove",
                        {
                            x,
                            y
                        }
                    );

                    return {

                        ...prev,

                        [socket.id]: {
                            ...me,
                            x,
                            y
                        }

                    };

                });

            };

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {

            window.removeEventListener(
                "keydown",
                handleKeyDown
            );

            socket.off(
                "gameState"
            );

            socket.off(
                "playerMoved"
            );

            socket.off(
                "playerDisconnected"
            );

            socket.off(
                "gameChat"
            );

                socket.off("scoreboard");

socket.off("killFeed");
        };

    }, []);

    useEffect(() => {

        chatEndRef.current?.
            scrollIntoView({
                behavior:
                    "smooth"
            });

    }, [chatMessages]);

    return (

        <div
            style={{
                padding: "20px"
            }}
        >

            <h1>
                🎮 Friendship Arena
            </h1>

           <div
    style={{
        display: "flex",
        flexDirection: isMobile
            ? "column"
            : "row",
        gap: "20px"
    }}
>

<button
    onClick={() =>
        socket.emit("attack")
    }
    style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        width: isMobile ? "70px" : "80px",
height: isMobile ? "70px" : "80px",
        borderRadius: "50%",
        fontSize: "20px",
        zIndex: 999
    }}
>
    ⚔️
</button>

<div
    style={{
        border: "2px solid gold",
        padding: "10px",
        marginBottom: "15px",
width: isMobile
    ? "100%"
    : "250px"
        }}
>
    <h3>🏆 Scoreboard</h3>

    {
       Object.entries(scoreboard)
    .sort(
        (a, b) =>
            b[1].kills -
            a[1].kills
    )
    .map(([id, player]) => (

        <div key={id}>

            {
                id === socket.id
                    ? "YOU"
                    : player.name
            }

            {" : "}

            {player.kills}

        </div>

    ))
    }

</div>
                {/* GAME AREA */}

                <div
                    style={{
                        width: "100%",
maxWidth: "800px",
height: isMobile
    ? "50vh"
    : "70vh",
                        border:
                            "3px solid black",
                        position:
                            "relative",
                        overflow:
                            "hidden"
                    }}
                >

                    {Object.entries(players)
    .filter(([id, p]) => !p.dead)
    .map(([id, p]) => (
                                    <div
                                key={id}
                                style={{
                                    position:
                                        "absolute",
                                    left: p.x,
                                    top: p.y,
                                    textAlign:
                                        "center"
                                }}
                            >

                                <div
                                    style={{
                                        width: "40px",
                                        height: "40px",
                                        borderRadius:
                                            "50%",
                                        backgroundColor:
                                            getPlayerColor(
                                                id
                                            ),
                                        border:
                                            id === socket.id
                                                ? "4px solid gold"
                                                : "2px solid black",
                                        margin:
                                            "0 auto"
                                    }}
                                />

                                <div
                                    style={{
                                        fontSize:
                                            "12px",
                                        fontWeight:
                                            "bold"
                                    }}
                                >
                                    {
                                        getPlayerName(
                                            id
                                        )

                                         
                                    }

              <div
    style={{
        width: "50px",
        height: "6px",
        background: "#444",
        borderRadius: "5px",
        overflow: "hidden",
        marginTop: "4px",
        marginLeft: "auto",
        marginRight: "auto"
    }}
>
    <div
        style={{
            width: `${p.health ?? 100}%`,
            height: "100%",
            background:
                (p.health ?? 100) > 60
                    ? "limegreen"
                    : (p.health ?? 100) > 30
                    ? "orange"
                    : "red"
        }}
    />
</div>

<div
    style={{
        fontSize: "11px",
        color: "red"
    }}
>
    ❤️ {p.health ?? 100}
</div>
                         </div>

                            </div>

                        ))}

                </div>


                <div
    style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 9999
    }}
>
    {killFeed.map((kill, index) => (

        <div
            key={index}
            style={{
                background: "rgba(0,0,0,0.8)",
                color: "white",
                padding: "10px",
                marginBottom: "8px",
                borderRadius: "8px",
                minWidth: "220px",
                fontWeight: "bold"
            }}
        >
            ⚔️ {kill.killer} eliminated {kill.victim}
        </div>

    ))}
</div>

                {/* CHAT PANEL */}

                <div
                    style={{
width: isMobile
    ? "100%"
    : "300px",                        border:
                            "2px solid #ccc",
                        padding: "10px",
                        display: "flex",
                        flexDirection:
                            "column"
                    }}
                >

                    <h3>
                        💬 Game Chat
                    </h3>

                    <div
                        style={{
height: isMobile ? "200px" : "400px",
                            overflowY:
                                "auto",
                            border:
                                "1px solid #ddd",
                            padding:
                                "10px"
                        }}
                    >

                        {chatMessages.map(
                            (
                                msg,
                                index
                            ) => (

                                <div
                                    key={index}
                                    style={{
                                        marginBottom:
                                            "8px"
                                    }}
                                >

                                    <b>
                                        {
    msg.senderId === "SYSTEM"
        ? "SYSTEM"
        : msg.senderId === socket.id
            ? "YOU"
            : roomPlayers?.find(
                p =>
                    p.id ===
                    msg.senderId
            )?.name || "Player"
}
                                    </b>

                                    : {msg.message}

                                </div>

                            )
                        )}

                        <div
                            ref={
                                chatEndRef
                            }
                        />

                    </div>

                    <div
                        style={{
                            marginTop:
                                "10px",
                            display:
                                "flex"
                        }}
                    >

                        <input
                            value={
                                message
                            }
                            placeholder="Type..."
                            onChange={
                                (e) =>
                                    setMessage(
                                        e.target
                                            .value
                                    )
                            }
                            onKeyDown={
                                (e) => {

                                    if (
                                        e.key ===
                                        "Enter"
                                    ) {
                                        sendMessage();
                                    }

                                }
                            }
                            style={{
                                flex: 1
                            }}
                        />

                        <button
                            onClick={
                                sendMessage
                            }
                        >
                            Send
                        </button>

                    </div>

                </div>

            </div>

            {isMobile && (

<div
    style={{
        position: "fixed",
        bottom: "20px",
        left: "20px",
        zIndex: 999
    }}
>

    <div>
       <button
    onTouchStart={() => movePlayer("up")}
        onClick={() => movePlayer("up")}

    style={{
        width: "60px",
        height: "60px",
        fontSize: "24px"
    }}
>
    ⬆️
</button>
    </div>

    <div>
      <button
    onTouchStart={() => movePlayer("left")}
        onClick={() => movePlayer("left")}

    style={{
        width: "60px",
        height: "60px",
        fontSize: "24px"
    }}
>
    ⬅️
</button>

        <button
    onTouchStart={() => movePlayer("right")}
        onClick={() => movePlayer("right")}

    style={{
        width: "60px",
        height: "60px",
        fontSize: "24px"
    }}
>
    ➡️
</button>
    </div>

    <div>
       <button
    onTouchStart={() => movePlayer("down")}
        onClick={() => movePlayer("down")}

    style={{
        width: "60px",
        height: "60px",
        fontSize: "24px"
    }}
>
    ⬇️
</button>
    </div>

</div>

)}

{winner && (
    <div
        style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.95)",
            color: "white",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999
        }}
    >
        <h1>🏆 Match Results</h1>

        <h2>{winner} Wins!</h2>

        <br />

{matchResults.map((player, index) => (
                <div
                key={index}
                style={{
                    fontSize: "22px",
                    margin: "5px"
                }}
            >
                {player.name} — {player.kills} Kills
            </div>
        ))}

        <br />

        <p>
            Returning to Lobby in {countdown}
        </p>
    </div>
)}

        </div>

    );

}

export default Game;