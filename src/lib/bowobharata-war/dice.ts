// The prologue's dice, thrown on the long four-sided pasa. The throws are a pure function of the round and the seed, and
// they are rigged: the court always throws more than the player. The player still throws high in one round of each seed, so
// that a round is a near thing. Nobody is shown here: only the faces that came up.
import { nextRand } from '../bowobharata-game/geom';

export interface Throw {
  player: [number, number];
  court: [number, number];
}

/** The faces of the pasa. */
export const PASA_FACES = [1, 3, 4, 6] as const;

/** One round for each of `WarCopy.diceStakes`. */
export const DICE_ROUNDS = 8;

/** The player's total that counts as a high throw. */
const HIGH = 9;

type Pair = readonly [number, number];
const PAIRS: readonly Pair[] = PASA_FACES.flatMap((a) => PASA_FACES.map((b): Pair => [a, b]));
const total = (p: Pair): number => p[0] + p[1];
/** No total beats this one: a player's throw of it could not be topped. */
const MAX_TOTAL = 2 * Math.max(...PASA_FACES);

/**
 * Mixes a seed with a salt into the state `nextRand` takes, so rounds and the high round draw from streams of their own.
 * The seed goes through ToInt32 on the way: seeds that differ only by a multiple of 2^32, or only in their fraction, give
 * the same throws, which is intended for a prologue seed.
 */
const stream = (seed: number, salt: number): number => (seed ^ Math.imul(salt, 0x9e3779b1)) >>> 0;
const HIGH_SALT = 0x5bd1e995;

/** The one round of the seed in which the player throws high. */
const highRound = (seed: number): number => Math.floor(nextRand(stream(seed, HIGH_SALT)).v * DICE_ROUNDS);

/** One pair out of `pool`, chosen by the next value of the stream. */
function pick(pool: readonly Pair[], a: number): { pair: [number, number]; a: number } {
  const r = nextRand(a);
  const p = pool[Math.floor(r.v * pool.length)];
  return { pair: [p[0], p[1]], a: r.a };
}

/** The throws of one round: the court's total is greater than the player's, in every round. */
export function riggedThrow(round: number, seed: number): Throw {
  const high = round === highRound(seed);
  const player = pick(PAIRS.filter((p) => total(p) < MAX_TOTAL && (!high || total(p) >= HIGH)), stream(seed, round + 1));
  const court = pick(PAIRS.filter((p) => total(p) > total(player.pair)), player.a);
  return { player: player.pair, court: court.pair };
}
