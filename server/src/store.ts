import type { Participant, Poll, Vote } from "./types.js";

export const participants = new Map<Participant["pseudo"], Participant>();

export const rooms: string[] = ["Salle A", "Salle B", "Salle C"];

// the latest poll of each room, open or closed
export const polls = new Map<Poll["room"], Poll>();

export const votes: Vote[] = [];