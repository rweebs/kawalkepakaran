// The campaign, the dice and the save (plan Task 6): the 18 days on one strip, what a save may hold and when a day opens,
// and the prologue's deterministic throws, which the court always wins.
import { describe, it, expect } from 'vitest';
import { DAYS, SAVE_KEY, clear, freshSave, isOpen, parseSave, type WarSave } from '../src/lib/bowobharata-war/campaign';
import { DICE_ROUNDS, PASA_FACES, riggedThrow, type Throw } from '../src/lib/bowobharata-war/dice';
import { DAY_RULES } from '../src/lib/bowobharata-war/days';
import { WAR_COPY } from '../src/lib/bowobharata-war/copy';

const FRESH = { v: 1, cleared: -1, best: {} } as const;
const sum = (p: readonly [number, number]) => p[0] + p[1];

/** A save as the island would store it, with any field replaced. */
const stored = (over: Record<string, unknown> = {}) => JSON.stringify({ v: 1, cleared: 3, best: {}, ...over });

describe('DAYS', () => {
  it('lists the 18 days in order: battles at 10, 14 and 17, the coming day at 18 and a card on every other day', () => {
    expect(DAYS).toHaveLength(18);
    DAYS.forEach((d, i) => expect(d.n).toBe(i + 1));
    const battles = DAYS.filter((d) => d.kind === 'battle').map((d) => [d.n, d.kind === 'battle' ? d.battle : null]);
    expect(battles).toEqual([[10, 'day10'], [14, 'day14'], [17, 'day17']]);
    expect(DAYS.filter((d) => d.kind === 'coming').map((d) => d.n)).toEqual([18]);
    expect(DAYS.filter((d) => d.kind === 'card').map((d) => d.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16]);
  });

  it('names exactly the battles the engine has rules for', () => {
    const ids = DAYS.flatMap((d) => (d.kind === 'battle' ? [d.battle] : []));
    expect(ids.slice().sort()).toEqual(Object.keys(DAY_RULES).sort());
  });

  it('has a copy card for every day, in both languages', () => {
    for (const lang of ['id', 'en'] as const) {
      expect(Object.keys(WAR_COPY[lang].dayCards).map(Number).sort((a, b) => a - b)).toEqual(DAYS.map((d) => d.n));
    }
  });
});

describe('freshSave and SAVE_KEY', () => {
  it('a fresh save has cleared nothing and holds no best', () => {
    expect(freshSave()).toEqual(FRESH);
  });

  it('each fresh save is its own object, so one cannot change another', () => {
    const a = freshSave();
    a.best.day10 = 99;
    a.cleared = 4;
    expect(freshSave()).toEqual(FRESH);
  });

  it("the key is the war mode's own, not the case game's", () => {
    expect(SAVE_KEY).toBe('bowobharata-war');
  });
});

describe('isOpen', () => {
  const at = (cleared: number): WarSave => ({ v: 1, cleared, best: {} });

  it('the prologue is always open', () => {
    for (const c of [-1, 0, 5, 18]) expect(isOpen(at(c), 0)).toBe(true);
  });

  it('day 1 opens once the prologue is cleared, and not before', () => {
    expect(isOpen(at(-1), 1)).toBe(false);
    expect(isOpen(at(0), 1)).toBe(true);
  });

  it('day 10 opens only once day 9 is cleared', () => {
    expect(isOpen(at(8), 10)).toBe(false);
    expect(isOpen(at(9), 10)).toBe(true);
    expect(isOpen(at(17), 10)).toBe(true);
  });

  it('day 18 never opens, whatever is cleared', () => {
    for (let c = -1; c <= 18; c++) expect(isOpen(at(c), 18)).toBe(false);
  });

  it('opens the prologue and the days up to one past the cleared day, and no further', () => {
    for (let c = -1; c <= 18; c++) {
      const open = Array.from({ length: 19 }, (_, n) => n).filter((n) => isOpen(at(c), n));
      const want = Array.from({ length: Math.min(c + 1, 17) + 1 }, (_, n) => n);
      expect(open, `cleared ${c}`).toEqual(want);
    }
  });

  it('a day that is not on the strip is not open', () => {
    for (const n of [-1, 19, 100, 1.5, NaN, Infinity]) expect(isOpen(at(18), n)).toBe(false);
  });
});

describe('clear', () => {
  const frozen = (s: WarSave): WarSave => {
    Object.freeze(s.best);
    return Object.freeze(s);
  };

  it('is pure: the save it is given is left as it was, and the result shares nothing with it', () => {
    const before: WarSave = { v: 1, cleared: 3, best: { day10: 40 } };
    const given = frozen({ v: 1, cleared: 3, best: { day10: 40 } });
    const out = clear(given, 5, 90, 'day14');
    expect(given).toEqual(before);
    expect(out).toEqual({ v: 1, cleared: 5, best: { day10: 40, day14: 90 } });
    expect(out).not.toBe(given);
    expect(out.best).not.toBe(given.best);
  });

  it('cleared is the larger of what was cleared and the day just cleared', () => {
    expect(clear(freshSave(), 0).cleared).toBe(0);
    expect(clear(freshSave(), 1).cleared).toBe(1);
    expect(clear({ v: 1, cleared: 5, best: {} }, 0).cleared).toBe(5);
    expect(clear({ v: 1, cleared: 5, best: {} }, 5).cleared).toBe(5);
    expect(clear({ v: 1, cleared: 5, best: {} }, 6).cleared).toBe(6);
  });

  it('clearing day 10 on a save that has cleared 14 keeps 14, and the days after it stay open', () => {
    const out = clear({ v: 1, cleared: 14, best: { day14: 70 } }, 10, 120, 'day10');
    expect(out.cleared).toBe(14);
    expect(out.best).toEqual({ day10: 120, day14: 70 });
    for (const n of [11, 12, 13, 14, 15]) expect(isOpen(out, n), `day ${n}`).toBe(true);
    const deep = clear({ v: 1, cleared: 16, best: {} }, 10, 1, 'day10');
    for (const n of [12, 13, 14, 15, 16, 17]) expect(isOpen(deep, n), `day ${n}`).toBe(true);
  });

  it('best keeps the maximum per day and leaves the other days alone', () => {
    let s = clear(freshSave(), 10, 100, 'day10');
    expect(s.best).toEqual({ day10: 100 });
    s = clear(s, 10, 60, 'day10');
    expect(s.best).toEqual({ day10: 100 });
    s = clear(s, 10, 100, 'day10');
    expect(s.best).toEqual({ day10: 100 });
    s = clear(s, 14, 30, 'day14');
    expect(s.best).toEqual({ day10: 100, day14: 30 });
    s = clear(s, 10, 250, 'day10');
    expect(s.best).toEqual({ day10: 250, day14: 30 });
  });

  it('a score of 0 is a score: it is recorded', () => {
    expect(clear(freshSave(), 10, 0, 'day10').best).toEqual({ day10: 0 });
  });

  it('a clear with no score, or a score with no day, records no best', () => {
    expect(clear(freshSave(), 3).best).toEqual({});
    expect(clear(freshSave(), 10, undefined, 'day10').best).toEqual({});
    expect(clear(freshSave(), 10, 80).best).toEqual({});
  });

  it('a score that is not a number to keep is left out, so the save still reads back', () => {
    const base = clear(freshSave(), 10, 50, 'day10');
    for (const bad of [NaN, Infinity, -Infinity, -5]) {
      const out = clear(base, 10, bad, 'day10');
      expect(out.best, String(bad)).toEqual({ day10: 50 });
      expect(parseSave(JSON.stringify(out)), String(bad)).toEqual(out);
    }
    expect(clear(freshSave(), 10, NaN, 'day10').best).toEqual({});
  });

  it('a day that is not on the strip leaves cleared as it was, so the save still reads back', () => {
    const base: WarSave = { v: 1, cleared: 4, best: {} };
    for (const n of [NaN, Infinity, -2, 19, 2.5]) {
      const out = clear(base, n);
      expect(out.cleared, String(n)).toBe(4);
      expect(parseSave(JSON.stringify(out)), String(n)).toEqual(out);
    }
  });

  it('everything it makes reads back from the string the island stores', () => {
    let s = freshSave();
    for (const [n, score, day] of [[0], [1], [9], [10, 140, 'day10'], [14, 0, 'day14'], [17, 3_000_000, 'day17'], [10, 90, 'day10'], [18]] as const) {
      s = clear(s, n, score, day);
      expect(parseSave(JSON.stringify(s))).toEqual(s);
    }
    expect(s).toEqual({ v: 1, cleared: 18, best: { day10: 140, day14: 0, day17: 3_000_000 } });
  });
});

describe('parseSave (a corrupt or older save reads as a fresh one and never throws)', () => {
  it('reads a save the island stored', () => {
    expect(parseSave(stored({ cleared: 10, best: { day10: 120.5, day14: 0 } }))).toEqual({ v: 1, cleared: 10, best: { day10: 120.5, day14: 0 } });
    expect(parseSave(stored({ best: { day17: 9 } }))).toEqual({ v: 1, cleared: 3, best: { day17: 9 } });
    expect(parseSave(JSON.stringify(freshSave()))).toEqual(FRESH);
  });

  it('is fresh for no save, an empty string, broken JSON and JSON that is not a save object', () => {
    for (const raw of [null, '', '{', '{"v":2}', 'undefined', 'x'.repeat(100_000), 'null', 'true', '0', '"v"', '[]', '[1]', '[{"v":1,"cleared":3,"best":{}}]']) {
      expect(parseSave(raw), String(raw).slice(0, 12)).toEqual(FRESH);
    }
  });

  it('is fresh for anything that is not a string, were one to come out of storage', () => {
    for (const raw of [undefined, 1, {}, [], true]) expect(parseSave(raw as unknown as string)).toEqual(FRESH);
  });

  it('is fresh for a save of another version, or none, however well it is shaped otherwise', () => {
    for (const v of [2, 0, -1, 1.5, '1', null, true, [1], {}]) expect(parseSave(stored({ v })), JSON.stringify(v)).toEqual(FRESH);
    expect(parseSave('{"cleared":3,"best":{}}')).toEqual(FRESH);
    expect(parseSave('{"v":2,"cleared":3,"best":{"day10":5}}')).toEqual(FRESH);
  });

  it('is fresh when cleared is not an integer from -1 to 18', () => {
    for (const cleared of [-5, -2, 19, 1e9, -1e9, 3.5, 0.1, '3', 'x', null, true, [3], {}]) {
      expect(parseSave(stored({ cleared })), JSON.stringify(cleared)).toEqual(FRESH);
    }
    expect(parseSave('{"v":1,"cleared":-5}')).toEqual(FRESH);
    expect(parseSave('{"v":1,"cleared":1e9}')).toEqual(FRESH);
    expect(parseSave('{"v":1,"cleared":"x"}')).toEqual(FRESH);
    expect(parseSave('{"v":1,"cleared":1e999,"best":{}}')).toEqual(FRESH);
    expect(parseSave('{"v":1,"best":{}}')).toEqual(FRESH);
  });

  it('takes cleared at both ends of the range and everywhere between', () => {
    for (let cleared = -1; cleared <= 18; cleared++) expect(parseSave(stored({ cleared })), String(cleared)).toEqual({ v: 1, cleared, best: {} });
  });

  it('is fresh when best is missing, null or not a plain object', () => {
    expect(parseSave('{"v":1,"cleared":3}')).toEqual(FRESH);
    expect(parseSave('{"v":1,"cleared":3,"best":null}')).toEqual(FRESH);
    for (const best of ['x', '', 5, true, [], [{ day10: 1 }]]) expect(parseSave(stored({ best })), JSON.stringify(best)).toEqual(FRESH);
  });

  it('drops a best score that is not a finite number of at least 0, and keeps the cleared days and the other scores (a-engine-6)', () => {
    for (const day of ['day10', 'day14', 'day17']) {
      for (const bad of ['x', '5', null, true, [], {}, -5, -0.001]) {
        expect(parseSave(stored({ best: { [day]: bad } })), `${day} ${JSON.stringify(bad)}`).toEqual({ v: 1, cleared: 3, best: {} });
      }
    }
    expect(parseSave('{"v":1,"cleared":3,"best":{"day10":"x"}}')).toEqual({ v: 1, cleared: 3, best: {} });
    expect(parseSave('{"v":1,"cleared":3,"best":{"day10":-5}}')).toEqual({ v: 1, cleared: 3, best: {} });
    expect(parseSave('{"v":1,"cleared":3,"best":{"day10":50,"day14":-1}}')).toEqual({ v: 1, cleared: 3, best: { day10: 50 } });
    expect(parseSave('{"v":1,"cleared":3,"best":{"day10":1e999}}')).toEqual({ v: 1, cleared: 3, best: {} });
    expect(parseSave('{"v":1,"cleared":3,"best":{"day17":-1e999,"day14":7}}')).toEqual({ v: 1, cleared: 3, best: { day14: 7 } });
    // The reviewer's save: day 13 cleared, a best of day 10 stored as a string.
    expect(parseSave('{"v":1,"cleared":13,"best":{"day10":"820","day14":1500}}')).toEqual({ v: 1, cleared: 13, best: { day14: 1500 } });
  });

  it('takes a best of 0 and a huge one that is still a number', () => {
    expect(parseSave(stored({ best: { day10: 0, day14: 1e15, day17: Number.MAX_VALUE } }))).toEqual({
      v: 1, cleared: 3, best: { day10: 0, day14: 1e15, day17: Number.MAX_VALUE },
    });
  });

  it('keeps no key it does not know, in the save or in best', () => {
    const out = parseSave(stored({ extra: 1, best: { day10: 5, day99: -1, nope: 'x' } }));
    expect(out).toEqual({ v: 1, cleared: 3, best: { day10: 5 } });
    expect(Object.keys(out)).toEqual(['v', 'cleared', 'best']);
  });
});

describe('the dice', () => {
  const SEEDS = Array.from({ length: 50 }, (_, i) => i + 1);
  const ROUNDS = Array.from({ length: DICE_ROUNDS }, (_, i) => i);
  /** Seeds a caller could hand over by mistake or by luck, on top of 1 to 50. */
  const ODD_SEEDS = [0, -1, -123_456, 2 ** 31, 2 ** 32 + 5, 2 ** 40, 1.5, -0.5, NaN, Infinity, -Infinity];
  const allSeeds = [...SEEDS, ...ODD_SEEDS];
  const isFace = (f: number) => (PASA_FACES as readonly number[]).includes(f);

  it('has one round for each of the eight stakes, in both languages', () => {
    expect(DICE_ROUNDS).toBe(8);
    expect(WAR_COPY.id.diceStakes).toHaveLength(DICE_ROUNDS);
    expect(WAR_COPY.en.diceStakes).toHaveLength(DICE_ROUNDS);
  });

  it('throws the long four-sided pasa: faces 1, 3, 4 and 6', () => {
    expect([...PASA_FACES]).toEqual([1, 3, 4, 6]);
  });

  it('gives each side two faces of the pasa, in every round, for every seed', () => {
    for (const seed of allSeeds) {
      for (const round of ROUNDS) {
        const t = riggedThrow(round, seed);
        expect(t.player, `seed ${seed} round ${round}`).toHaveLength(2);
        expect(t.court, `seed ${seed} round ${round}`).toHaveLength(2);
        for (const f of [...t.player, ...t.court]) expect(isFace(f), `seed ${seed} round ${round} face ${f}`).toBe(true);
      }
    }
  });

  it('the court always throws more than the player: the dice cannot be won', () => {
    for (const seed of allSeeds) {
      for (const round of ROUNDS) {
        const t = riggedThrow(round, seed);
        expect(sum(t.court), `seed ${seed} round ${round}: ${t.player} against ${t.court}`).toBeGreaterThan(sum(t.player));
      }
    }
  });

  it('keeps the court ahead in a round that is out of the eight, too', () => {
    for (const round of [-1, -7, 8, 9, 1000, 2.5, NaN, Infinity]) {
      for (const seed of SEEDS) {
        const t = riggedThrow(round, seed);
        expect(sum(t.court), `seed ${seed} round ${round}`).toBeGreaterThan(sum(t.player));
        for (const f of [...t.player, ...t.court]) expect(isFace(f)).toBe(true);
      }
    }
  });

  it('is deterministic: the same round and seed throw the same dice, in any order of asking', () => {
    for (const seed of allSeeds) {
      const forward = ROUNDS.map((r) => riggedThrow(r, seed));
      const backward = ROUNDS.slice().reverse().map((r) => riggedThrow(r, seed)).reverse();
      expect(backward, `seed ${seed}`).toEqual(forward);
      expect(ROUNDS.map((r) => riggedThrow(r, seed)), `seed ${seed}`).toEqual(forward);
    }
  });

  it('hands back dice of its own: changing a throw changes no later throw', () => {
    const t: Throw = riggedThrow(2, 7);
    const want = { player: [...t.player], court: [...t.court] };
    t.player[0] = 99;
    t.court[1] = 99;
    expect(riggedThrow(2, 7)).toEqual(want);
  });

  it('the player sometimes throws high: in each seed at least one round has a player total of 9 or more', () => {
    for (const seed of allSeeds) {
      const best = Math.max(...ROUNDS.map((r) => sum(riggedThrow(r, seed).player)));
      expect(best, `seed ${seed}`).toBeGreaterThanOrEqual(9);
    }
  });

  it('is not one throw repeated: the seed and the round both change the dice', () => {
    const key = (t: Throw) => `${t.player}|${t.court}`;
    expect(new Set(SEEDS.map((s) => key(riggedThrow(3, s)))).size).toBeGreaterThanOrEqual(30);
    expect(new Set(ROUNDS.map((r) => key(riggedThrow(r, 5)))).size).toBeGreaterThanOrEqual(6);
    const lows = SEEDS.flatMap((s) => ROUNDS.map((r) => sum(riggedThrow(r, s).player))).filter((n) => n < 9).length;
    expect(lows).toBeGreaterThan(SEEDS.length * ROUNDS.length * 0.5);
  });
});
