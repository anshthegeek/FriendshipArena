import { io } from "socket.io-client";

const socket = io("https://friendshiparena.onrender.com");

export default socket;