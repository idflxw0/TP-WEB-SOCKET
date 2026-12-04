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

    socket.on("disconnect", () => {
      console.log("admin disconnected", socket.id);
    });
  });
}
