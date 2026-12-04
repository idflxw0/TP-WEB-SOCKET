import type { Participant, Poll, Vote } from "./types.js";

export const participants = new Map<Participant["pseudo"], Participant>();

export const rooms: string[] = ["Salle A", "Salle B", "Salle C"];

export const polls = new Map<Poll["room"], Poll>();

export const votes: Vote[] = [];