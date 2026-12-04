import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { registerAdmin } from "./admin.js";
import { registerParticipants } from "./participant.js";
import type { AppServer } from "./types.js";

const app = express();
const httpServer = createServer(app);
const io: AppServer = new Server(httpServer, { transports: ["websocket"] });

registerParticipants(io);
registerAdmin(io);

httpServer.listen(3001, () => {
  console.log("server on 3001");
});