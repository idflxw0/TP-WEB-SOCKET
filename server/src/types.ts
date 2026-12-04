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

export interface ClientToServerEvents {}
export interface ServerToClientEvents {}
export interface InterServerEvents {}
export type SocketData = { pseudo: Participant["pseudo"] };

export type AppServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;