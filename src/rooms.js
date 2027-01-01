import { readFileSync } from 'node:fs';

const ROOMS_FILE = new URL('../data/rooms.json', import.meta.url);

/** Reads the office's rooms, in the order of the file. */
export function loadRooms() {
  return JSON.parse(readFileSync(ROOMS_FILE, 'utf8'));
}
