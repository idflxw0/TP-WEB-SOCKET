import { io } from "socket.io-client";

const app = document.querySelector<HTMLDivElement>("#app")!;
app.textContent = "connecting...";

const socket = io("http://localhost:3001", { transports: ["websocket"] });

socket.on("connect", () => {
  app.textContent = "connected";
});

socket.on("disconnect", () => {
  app.textContent = "disconnected";
});

socket.on("connect_error", (error) => {
  app.textContent = error.message;
});