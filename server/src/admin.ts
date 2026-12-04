import { closePoll, getPollState, openPoll, sendPollState } from "./polls.js";
import { rooms } from "./store.js";
import type { AppServer } from "./types.js";

export function registerAdmin(io: AppServer): void {
  // a separate namespace: participant events and checks don't apply here
  const admin = io.of("/admin");

  admin.use((socket, next) => {
    const token: unknown = socket.handshake.auth.token;
    const expected = process.env.ADMIN_TOKEN;

    // if no token is configured, nobody gets in
    if (!expected || token !== expected) {
      return next(new Error("Invalid token"));
    }
    next();
  });

  admin.on("connection", (socket) => {
    console.log("admin connected", socket.id);

    socket.emit("room:list", rooms);

    for (const room of rooms) {
      const state = getPollState(room);
      if (state) socket.emit("poll:state", state);
    }

    socket.on("poll:open", (draft, ack) => {
      if (typeof ack !== "function") return;
      const response = openPoll(draft);
      ack(response);
      if (response.ok) sendPollState(io, draft.room);
    });

    socket.on("poll:close", (room, ack) => {
      if (typeof ack !== "function") return;
      const response = closePoll(room);
      ack(response);
      if (response.ok) sendPollState(io, room);
    });

    socket.on("disconnect", () => {
      console.log("admin disconnected", socket.id);
    });
  });
}
