import type { AppServer } from "./types.js";
import { participants, rooms } from "./store.js";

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

    socket.emit("room:list", rooms);

    socket.on("room:join", (room, ack) => {
      const participant = participants.get(pseudo);
      if (!participant || typeof ack !== "function") return;

      if (!rooms.includes(room)) {
        return ack({ ok: false, error: "Unknown room" });
      }

      // never in two rooms: leave the old one first
      if (participant.room) {
        socket.leave(participant.room);
      }
      socket.join(room);
      participant.room = room;
      ack({ ok: true });
    });

    socket.on("disconnect", () => {
      participants.delete(pseudo);
      console.log("disconnected", pseudo);
    });
  });
}