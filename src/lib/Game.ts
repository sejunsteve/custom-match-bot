export interface Game {
  readonly id: string;
  readonly name: string;
  readonly teamSize: number;
  readonly maps: readonly string[];
}
