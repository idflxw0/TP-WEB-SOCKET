import { participants, polls, rooms, votes } from "./store.js";
import type { AppServer, Ack, PollState } from "./types.js";

let nextPollId = 1;

function refuse(error: string): Ack {
  return { ok: false, error };
}

export function openPoll(input: unknown): Ack {
  if (typeof input !== "object" || input === null) {
    return refuse("Invalid poll");
  }
  const draft: { room?: unknown; question?: unknown; choices?: unknown } =
    input;

  const room = typeof draft.room === "string" ? draft.room : "";
  if (!rooms.includes(room)) {
    return refuse("Unknown room");
  }

  const question =
    typeof draft.question === "string" ? draft.question.trim() : "";
  if (question === "") {
    return refuse("Question is required");
  }

  const list: unknown[] = Array.isArray(draft.choices) ? draft.choices : [];
  if (list.length < 2 || list.length > 4) {
    return refuse("A poll needs 2 to 4 choices");
  }
  const choices = list.map((choice) =>
    typeof choice === "string" ? choice.trim() : "",
  );
  if (choices.includes("")) {
    return refuse("A choice cannot be empty");
  }
  if (new Set(choices).size !== choices.length) {
    return refuse("Choices must be different");
  }

  if (polls.get(room)?.open) {
    return refuse("A poll is already open in this room");
  }

  polls.set(room, { id: nextPollId++, room, question, choices, open: true });
  return { ok: true };
}

export function closePoll(room: string): Ack {
  const poll = polls.get(room);
  if (!poll?.open) {
    return refuse("No open poll in this room");
  }

  poll.open = false;
  return { ok: true };
}

export function votePoll(pseudo: string, input: unknown): Ack {
  if (typeof input !== "object" || input === null) {
    return refuse("Invalid vote");
  }
  const vote: { pollId?: unknown; choice?: unknown } = input;

  const poll = [...polls.values()].find((p) => p.id === vote.pollId);
  if (!poll?.open) {
    return refuse("This poll is closed");
  }
  if (participants.get(pseudo)?.room !== poll.room) {
    return refuse("You are not in the room of this poll");
  }

  const { choice } = vote;
  if (typeof choice !== "string" || !poll.choices.includes(choice)) {
    return refuse("Unknown choice");
  }
  if (votes.some((v) => v.pollId === poll.id && v.pseudo === pseudo)) {
    return refuse("You have already voted");
  }

  votes.push({ pollId: poll.id, pseudo, choice });
  return { ok: true };
}

export function getPollState(room: string): PollState | undefined {
  const poll = polls.get(room);
  if (!poll) return undefined;

  const results = poll.choices.map((choice) => ({
    choice,
    count: votes.filter((v) => v.pollId === poll.id && v.choice === choice)
      .length,
  }));
  return { poll, results };
}

export function sendPollState(io: AppServer, room: string): void {
  const state = getPollState(room);
  if (!state) return;

  io.to(room).emit("poll:state", state);
  io.of("/admin").emit("poll:state", state);
}
