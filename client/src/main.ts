import { io, type Socket } from "socket.io-client";

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <form id="login">
    <input id="pseudo" placeholder="Your pseudo" />
    <button>Join</button>
  </form>
  <p id="status"></p>
`;

const form = document.querySelector<HTMLFormElement>("#login")!;
const input = document.querySelector<HTMLInputElement>("#pseudo")!;
const statusText = document.querySelector<HTMLParagraphElement>("#status")!;

let socket: Socket | undefined;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  socket?.disconnect();

  const pseudo = input.value;
  socket = io("http://localhost:3001", {
    transports: ["websocket"],
    auth: { pseudo },
  });

  socket.on("connect", () => {
    form.hidden = true;
    statusText.textContent = `connected as ${pseudo.trim()}`;
  });

  socket.on("disconnect", () => {
    statusText.textContent = "disconnected";
  });

  socket.on("connect_error", (error) => {
    form.hidden = false;
    statusText.textContent = error.message;
  });
});