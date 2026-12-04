import { io, type Socket } from "socket.io-client";
import { renderPoll } from "./render";
import type {
  ClientToServerEvents,
  PollState,
  ServerToClientEvents,
} from "./types";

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
      <button type="button" id="close">Close poll of this room</button>
    </form>
    <p id="result"></p>
    <div id="polls"></div>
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
const closeButton = document.querySelector<HTMLButtonElement>("#close")!;
const pollList = document.querySelector<HTMLDivElement>("#polls")!;

let socket: AdminSocket | undefined;
const pollViews = new Map<string, HTMLElement>();

function showRooms(rooms: string[]): void {
  roomSelect.replaceChildren(...rooms.map((room) => new Option(room, room)));
}

function showPoll(state: PollState): void {
  pollViews.set(state.poll.room, renderPoll(state));
  pollList.replaceChildren(...pollViews.values());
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
    pollViews.clear();
    pollList.replaceChildren();
    statusText.textContent = "connected as admin";
  });

  socket.on("room:list", showRooms);
  socket.on("poll:state", showPoll);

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

closeButton.addEventListener("click", () => {
  const room = roomSelect.value;
  socket?.emit("poll:close", room, (response) => {
    result.textContent = response.ok
      ? `Poll closed in ${room}`
      : response.error;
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
