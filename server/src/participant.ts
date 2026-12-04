import type { AppServer } from "./types.js";
import { getPollState, sendPollState, votePoll } from "./polls.js";
import { participants, rooms } from "./store.js";

function sendPresence(io: AppServer, room: string): void {
  const pseudos = [...participants.values()]
    .filter((participant) => participant.room === room)
    .map((participant) => participant.pseudo);

  io.to(room).emit("room:presence", { room, pseudos });
}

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

      const previousRoom = participant.room;
      if (previousRoom) {
        socket.leave(previousRoom);
      }
      socket.join(room);
      participant.room = room;
      ack({ ok: true });

      if (previousRoom && previousRoom !== room) {
        sendPresence(io, previousRoom);
      }
      sendPresence(io, room);

      const state = getPollState(room);
      if (state) socket.emit("poll:state", state);
    });

    socket.on("poll:vote", (vote, ack) => {
      if (typeof ack !== "function") return;
      const response = votePoll(pseudo, vote);
      ack(response);

      const room = participants.get(pseudo)?.room;
      if (response.ok && room) sendPollState(io, room);
    });

    socket.on("disconnect", () => {
      const room = participants.get(pseudo)?.room;
      participants.delete(pseudo);
      if (room) {
        sendPresence(io, room);
      }
      console.log("disconnected", pseudo);
    });
  });
}