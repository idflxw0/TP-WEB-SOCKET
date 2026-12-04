export type Ack = { ok: true } | { ok: false; error: string };

export type PollDraft = { room: string; question: string; choices: string[] };

export type Poll = PollDraft & { id: number; open: boolean };

export type PollState = {
  poll: Poll;
  results: { choice: string; count: number }[];
};

export type VoteInput = { pollId: Poll["id"]; choice: string };

export interface ClientToServerEvents {
  "room:join": (room: string, ack: (response: Ack) => void) => void;
  "poll:vote": (vote: VoteInput, ack: (response: Ack) => void) => void;
  "poll:open": (draft: PollDraft, ack: (response: Ack) => void) => void;
  "poll:close": (room: string, ack: (response: Ack) => void) => void;
}

export type Presence = { room: string; pseudos: string[] };

export interface ServerToClientEvents {
  "room:list": (rooms: string[]) => void;
  "room:presence": (presence: Presence) => void;
  "poll:state": (state: PollState) => void;
}