import { randomInt } from "node:crypto";

export function shuffle<T>(values: readonly T[]): T[] {
  const remaining = [...values];
  const shuffled: T[] = [];

  while (remaining.length) {
    const index = randomInt(remaining.length);
    shuffled.push(...remaining.splice(index, 1));
  }

  return shuffled;
}

export function pickRandom<T>(values: readonly T[]): T {
  if (!values.length) throw new RangeError("Cannot select from an empty list");

  return values[randomInt(values.length)]!;
}
