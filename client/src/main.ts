import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "./types";

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <form id="login">
    <input id="pseudo" placeholder="Your pseudo" />
    <button>Join</button>
  </form>
  <p id="status"></p>
  <section id="lobby" hidden>
    <div id="rooms"></div>
    <p id="current"></p>
  </section>
`;

const form = document.querySelector<HTMLFormElement>("#login")!;
const input = document.querySelector<HTMLInputElement>("#pseudo")!;
const statusText = document.querySelector<HTMLParagraphElement>("#status")!;
const lobby = document.querySelector<HTMLElement>("#lobby")!;
const roomList = document.querySelector<HTMLDivElement>("#rooms")!;
const currentRoom = document.querySelector<HTMLParagraphElement>("#current")!;

let socket: AppSocket | undefined;

function joinRoom(room: string): void {
  socket?.emit("room:join", room, (response) => {
    currentRoom.textContent = response.ok
      ? `You are in ${room}`
      : response.error;
  });
}

function showRooms(rooms: string[]): void {
  const buttons = rooms.map((room) => {
    const button = document.createElement("button");
    button.textContent = room;
    button.addEventListener("click", () => joinRoom(room));
    return button;
  });
  roomList.replaceChildren(...buttons);
}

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
    lobby.hidden = false;
    currentRoom.textContent = "Choose a room";
    statusText.textContent = `connected as ${pseudo.trim()}`;
  });

  socket.on("room:list", showRooms);

  socket.on("disconnect", () => {
    lobby.hidden = true;
    statusText.textContent = "disconnected";
  });

  socket.on("connect_error", (error) => {
    form.hidden = false;
    lobby.hidden = true;
    statusText.textContent = error.message;
  });
});
