import { polls, rooms } from "./store.js";
import type { Ack } from "./types.js";

let nextPollId = 1;

function refuse(error: string): Ack {
  return { ok: false, error };
}

// the input comes from the network: check everything before using it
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
