import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "./types";

type AdminSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <h1>Admin</h1>
  <form id="login">
    <input id="token" type="password" placeholder="Admin token" />
    <button>Enter</button>
  </form>
  <p id="status"></p>
  <section id="panel" hidden>
    <form id="poll">
      <select id="room"></select>
      <input id="question" placeholder="Question" />
      <input class="choice" placeholder="Choice 1" />
      <input class="choice" placeholder="Choice 2" />
      <input class="choice" placeholder="Choice 3 (optional)" />
      <input class="choice" placeholder="Choice 4 (optional)" />
      <button>Open poll</button>
    </form>
    <p id="result"></p>
  </section>
`;

const form = document.querySelector<HTMLFormElement>("#login")!;
const input = document.querySelector<HTMLInputElement>("#token")!;
const statusText = document.querySelector<HTMLParagraphElement>("#status")!;
const panel = document.querySelector<HTMLElement>("#panel")!;
const pollForm = document.querySelector<HTMLFormElement>("#poll")!;
const roomSelect = document.querySelector<HTMLSelectElement>("#room")!;
const question = document.querySelector<HTMLInputElement>("#question")!;
const choiceInputs = document.querySelectorAll<HTMLInputElement>(".choice");
const result = document.querySelector<HTMLParagraphElement>("#result")!;

let socket: AdminSocket | undefined;

function showRooms(rooms: string[]): void {
  roomSelect.replaceChildren(...rooms.map((room) => new Option(room, room)));
}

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
    result.textContent = "";
    statusText.textContent = "connected as admin";
  });

  socket.on("room:list", showRooms);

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

pollForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const room = roomSelect.value;
  const choices = [...choiceInputs]
    .map((choice) => choice.value.trim())
    .filter((choice) => choice !== ""); // unused optional fields

  socket?.emit(
    "poll:open",
    { room, question: question.value, choices },
    (response) => {
      result.textContent = response.ok
        ? `Poll opened in ${room}`
        : response.error;
    },
  );
});
