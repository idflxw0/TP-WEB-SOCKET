import type { Participant } from "./types.js";

export const participants = new Map<Participant["pseudo"], Participant>();

export const rooms: string[] = ["Salle A", "Salle B", "Salle C"];