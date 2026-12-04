import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { registerParticipants } from "./participant.js";
import type { AppServer } from "./types.js";

const app = express();
const httpServer = createServer(app);
const io: AppServer = new Server(httpServer, { transports: ["websocket"] });

registerParticipants(io);

httpServer.listen(3001, () => {
  console.log("server on 3001");
});