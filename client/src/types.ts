export type Ack = { ok: true } | { ok: false; error: string };

export interface ClientToServerEvents {
  "room:join": (room: string, ack: (response: Ack) => void) => void;
}

export interface ServerToClientEvents {
  "room:list": (rooms: string[]) => void;
}