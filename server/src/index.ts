import express from "express";
import {createServer} from "http";
import {Server} from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {transports: ["websocket"]});

io.on("connection", (socket) => {
    console.log("connected", socket.id);

    socket.on("disconnect", () => {
        console.log("disconnected", socket.id);
    });
});

httpServer.listen(3001, () => {
    console.log("Server on 3001");
})