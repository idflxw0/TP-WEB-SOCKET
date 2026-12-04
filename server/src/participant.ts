import { participants } from "./store.js";
import type { AppServer } from "./types.js";

export function registerParticipants(io: AppServer): void {
  io.use((socket, next) => {
    const raw: unknown = socket.handshake.auth.pseudo;
    const pseudo = typeof raw === "string" ? raw.trim() : "";

    if (pseudo === "") {
      return next(new Error("Pseudo is required"));
    }
    if (participants.has(pseudo)) {
      return next(new Error("Pseudo already taken"));
    }

    participants.set(pseudo, { pseudo, room: null });
    socket.data.pseudo = pseudo;
    next();
  });

  io.on("connection", (socket) => {
    const { pseudo } = socket.data;
    console.log("connected", pseudo);

    socket.on("disconnect", () => {
      participants.delete(pseudo);
      console.log("disconnected", pseudo);
    });
  });
}