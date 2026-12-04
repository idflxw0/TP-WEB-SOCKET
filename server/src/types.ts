import type { Server } from "socket.io";

export type Participant = {
  pseudo: string;
  room: string | null;
};

export type Poll = {
  id: number;
  room: string;
  question: string;
  choices: string[];
  open: boolean;
};

export type Vote = {
  pollId: Poll["id"];
  pseudo: Participant["pseudo"];
  choice: string;
};

export type Ack = { ok: true } | { ok: false; error: string };

// what the admin sends: the server adds the id and the open state
export type PollDraft = Pick<Poll, "room" | "question" | "choices">;

export type PollState = {
  poll: Poll;
  results: { choice: Vote["choice"]; count: number }[];
};

export interface ClientToServerEvents {
  "room:join": (room: string, ack: (response: Ack) => void) => void;
  // only handled on the /admin namespace
  "poll:open": (draft: PollDraft, ack: (response: Ack) => void) => void;
  "poll:close": (room: string, ack: (response: Ack) => void) => void;
}

export type Presence = { room: string; pseudos: Participant["pseudo"][] };

export interface ServerToClientEvents {
  "room:list": (rooms: string[]) => void;
  "room:presence": (presence: Presence) => void;
  "poll:state": (state: PollState) => void;
}

export interface InterServerEvents {}
export type SocketData = { pseudo: Participant["pseudo"] };

export type AppServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;