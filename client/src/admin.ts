import { io, type Socket } from "socket.io-client";

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <h1>Admin</h1>
  <form id="login">
    <input id="token" type="password" placeholder="Admin token" />
    <button>Enter</button>
  </form>
  <p id="status"></p>
  <section id="panel" hidden></section>
`;

const form = document.querySelector<HTMLFormElement>("#login")!;
const input = document.querySelector<HTMLInputElement>("#token")!;
const statusText = document.querySelector<HTMLParagraphElement>("#status")!;
const panel = document.querySelector<HTMLElement>("#panel")!;

let socket: Socket | undefined;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  socket?.disconnect();

  socket = io("http://localhost:3001/admin", {
    transports: ["websocket"],
    auth: { token: input.value },
  });

  socket.on("connect", () => {
    form.hidden = true;
    panel.hidden = false;
    statusText.textContent = "connected as admin";
  });

  socket.on("disconnect", () => {
    panel.hidden = true;
    statusText.textContent = "disconnected";
  });

  socket.on("connect_error", (error) => {
    form.hidden = false;
    panel.hidden = true;
    statusText.textContent = error.message; // the refusal reason
  });
});
