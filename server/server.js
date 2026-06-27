const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const scoreboard = {};
const attackCooldowns = {};

let gameFinished = false;

const rooms = require("./rooms");

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "https://friendship-arena.vercel.app",
        methods: ["GET", "POST"],
        credentials: true
    }
});
// Stores live game positions
const gamePlayers = {};
const spawnPoints = [
    { x: 50, y: 50 },
    { x: 700, y: 50 },
    { x: 50, y: 400 },
    { x: 700, y: 400 },
    { x: 375, y: 225 }
];

io.on("connection", (socket) => {

    console.log(
        "User Connected:",
        socket.id
    );

 
    // CREATE ROOM
    socket.on(
        "createRoom",
        (playerName) => {

            const roomCode = Math.random()
                .toString(36)
                .substring(2, 8)
                .toUpperCase();

            rooms[roomCode] = {
                host: socket.id,
                players: [
                    {
                        id: socket.id,
                        name: playerName,
                        ready: false
                    }
                ]
            };

            socket.join(roomCode);

            socket.emit(
                "roomCreated",
                {
                    roomCode,
                    players: rooms[roomCode].players,
                    host: rooms[roomCode].host
                }
            );

            io.to(roomCode).emit(
                "roomUpdated",
                {
                    roomCode,
                    players: rooms[roomCode].players,
                    host: rooms[roomCode].host
                }
            );

            console.log(
                "Room Created:",
                roomCode
            );
        }
    );

    // JOIN ROOM
    socket.on(
        "joinRoom",
        ({
            roomCode,
            playerName
        }) => {

            roomCode =
                roomCode.toUpperCase();

            const room =
                rooms[roomCode];

            if (!room) {

                socket.emit(
                    "errorMessage",
                    "Room not found"
                );

                return;
            }

            if (
                room.players.length >= 5
            ) {

                socket.emit(
                    "errorMessage",
                    "Room is full"
                );

                return;
            }

            room.players.push({
                id: socket.id,
                name: playerName,
                ready: false
            });

            socket.join(roomCode);

            io.to(roomCode).emit(
                "roomUpdated",
                {
                    roomCode,
                    players: room.players,
                    host: room.host
                }
            );

            console.log(
                playerName,
                "joined room",
                roomCode
            );
        }
    );

    // READY
    socket.on(
        "toggleReady",
        (roomCode) => {

            const room =
                rooms[roomCode];

            if (!room) return;

            const player =
                room.players.find(
                    p => p.id === socket.id
                );

            if (!player) return;

            player.ready =
                !player.ready;

            io.to(roomCode).emit(
                "roomUpdated",
                {
                    roomCode,
                    players: room.players,
                    host: room.host
                }
            );
        }
    );

    // CHAT
    socket.on(
        "sendMessage",
        ({
            roomCode,
            playerName,
            message
        }) => {

            const room =
                rooms[roomCode];

            if (!room) return;

            io.to(roomCode).emit(
                "newMessage",
                {
                    playerName,
                    message
                }
            );
        }
    );

    // START GAME
    socket.on(
        "startGame",
        (roomCode) => {

            const room =
                rooms[roomCode];

            if (!room) return;

            if (
                room.players.length < 2
            ) {

                socket.emit(
                    "errorMessage",
                    "Need at least 2 players!"
                );

                return;
            }

            const allReady =
                room.players.every(
                    player => player.ready
                );

            if (!allReady) {

                socket.emit(
                    "errorMessage",
                    "All players must be ready!"
                );

                return;
            }

            console.log(
                "Game Started:",
                roomCode
            );

            Object.keys(scoreboard)
    .forEach(key => {
        delete scoreboard[key];
    });

    gameFinished = false;
            io.to(roomCode).emit(
                "gameStarted"
            );
        }
    );

    // PLAYER ENTERS GAME
    socket.on(
        "joinGame",
        () => {

            let playerName =
                "Player";

            for (
                const roomCode
                in rooms
            ) {

                const player =
                    rooms[
                        roomCode
                    ].players.find(
                        p =>
                            p.id ===
                            socket.id
                    );

                if (player) {

                    playerName =
                        player.name;

                    break;
                }
            }
const spawn =
    spawnPoints[
        Object.keys(gamePlayers).length %
        spawnPoints.length
    ];

gamePlayers[
    socket.id
] = {
    id: socket.id,
    name: playerName,
    x: spawn.x,
    y: spawn.y,
    health: 100,
    kills: 0,
    dead: false,
    respawnPending: false
};

scoreboard[socket.id] = {
    name: playerName,
    kills: scoreboard[socket.id]?.kills || 0
};

            io.emit(
                "gameState",
                gamePlayers
            );

            io.emit(
                "playerMoved",
                gamePlayers[
                    socket.id
                ]
            );
        }
    );

    // PLAYER MOVEMENT
    socket.on(
        "playerMove",
        (data) => {

             if (gameFinished)
        return;

            if (
                !gamePlayers[
                    socket.id
                ]
            ) {

                let playerName =
                    "Player";

                for (
                    const roomCode
                    in rooms
                ) {

                    const player =
                        rooms[
                            roomCode
                        ].players.find(
                            p =>
                                p.id ===
                                socket.id
                        );

                    if (player) {

                        playerName =
                            player.name;

                        break;
                    }
                }

                gamePlayers[
                    socket.id
                ] = {
                    id: socket.id,
                    name: playerName,
                    x: 100,
                    y: 100,
                    health: 100,
                    kills: 0,
                        dead: false,
                        respawnPending: false



                };
            }

            if (gamePlayers[socket.id]?.dead)
    return;

            gamePlayers[socket.id].x =
    Math.max(0, Math.min(760, data.x));

gamePlayers[socket.id].y =
    Math.max(0, Math.min(460, data.y));

            io.emit(
                "playerMoved",
                gamePlayers[
                    socket.id
                ]
            );
        }
    );


    // GAME CHAT
socket.on(
    "gameChat",
    (data) => {

        io.emit(
            "gameChat",
            {
                senderId:
                    socket.id,
                message:
                    data.message
            }
        );

    }
);

// ATTACK
socket.on("attack", () => {

    const now = Date.now();

    if (
        attackCooldowns[socket.id] &&
        now - attackCooldowns[socket.id] < 500
    ) {
        return;
    }

    attackCooldowns[socket.id] = now;

    if (gameFinished)
        return;

    const attacker =
        gamePlayers[socket.id];

if (!attacker || attacker.dead)
    return;

        Object.values(
            gamePlayers
        ).forEach(player => {

            if (
        !gamePlayers[player.id]
    ) return;
     
            if (
                player.id === socket.id
            ) return;

            const distance =
                Math.sqrt(
                    Math.pow(
                        player.x - attacker.x,
                        2
                    ) +
                    Math.pow(
                        player.y - attacker.y,
                        2
                    )
                );

            if (
                distance < 80
            ) {

if (player.dead || player.respawnPending)
    return; 

player.health -= 20;

if (player.health <= 0) {
attacker.kills += 1;

if (scoreboard[socket.id]) {
    scoreboard[socket.id].kills += 1;
}

io.emit("killFeed", {
    killer: attacker.name,
    victim: player.name
});

if (
    scoreboard[socket.id] &&
    scoreboard[socket.id].kills >= 10
) {
    gameFinished = true;

    io.emit("gameChat", {
        senderId: "SYSTEM",
        message: `🏆 ${attacker.name} wins the game!`
    });



   setTimeout(() => {

    const finalResults =
        Object.values(scoreboard)
            .sort((a, b) => b.kills - a.kills);

    io.emit("gameEnded", {
        winner: attacker.name,
        results: finalResults
    });

    Object.keys(gamePlayers).forEach(id => {
        delete gamePlayers[id];
    });

    Object.keys(scoreboard).forEach(id => {
        delete scoreboard[id];
    });

    Object.keys(rooms).forEach(roomCode => {
        delete rooms[roomCode];
    });

    gameFinished = false;

}, 3000);
    return;
}

player.dead = true;
player.health = 0;
player.respawnPending = true;

io.emit("gameState", gamePlayers);

setTimeout(() => {

    if (gameFinished) return;

    player.dead = false;
    player.health = 100;
    player.respawnPending = false;

    const GAME_WIDTH = 760;
    const GAME_HEIGHT = 460;

   const spawn =
    spawnPoints[
        Math.floor(
            Math.random() *
            spawnPoints.length
        )
    ];

player.x = spawn.x;
player.y = spawn.y;
    io.emit("gameChat", {
        senderId: "SYSTEM",
        message: `${player.name} respawned!`
    });

    io.emit("gameState", gamePlayers);

}, 3000);
}
   

            
    
                        }
            }

        );

        io.emit(
    "scoreboard",
    scoreboard
        ); 
         
        io.emit(
            "gameState",
            gamePlayers
        );

    }
);
    // DISCONNECT
    
    socket.on(
    "disconnect",
    () => {

        console.log(
            "User Disconnected:",
            socket.id
        );

        Object.keys(rooms).forEach(roomCode => {

    const room = rooms[roomCode];

    if (room.host === socket.id) {

       io.to(roomCode).emit(
    "roomUpdated",
    {
        roomCode,
        players: room.players,
        host: room.host
    }
);
room.players =
    room.players.filter(
        p => p.id !== socket.id
    );

if (room.players.length > 0) {

    room.host =
        room.players[0].id;

    io.to(roomCode).emit(
        "roomUpdated",
        {
            roomCode,
            players: room.players,
            host: room.host
        }
    );

} else {

    delete rooms[roomCode];

}
        return;
    }

    room.players =
        room.players.filter(
            p => p.id !== socket.id
        );

});
        delete gamePlayers[socket.id];
delete scoreboard[socket.id];
delete attackCooldowns[socket.id];
        

        io.emit(
            "playerDisconnected",
            socket.id
        );

        io.emit(
            "scoreboard",
            scoreboard
        );
    }
);

}); // <-- CLOSE io.on("connection")

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {

    console.log(`Server Running On Port ${PORT}`);

});