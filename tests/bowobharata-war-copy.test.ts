import { describe, it, expect } from 'vitest';
import { WAR_COPY } from '../src/lib/bowobharata-war/copy';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { PELAPORS, bannedIn } from './bowobharata-war-banned';
import { NAME_FORMS } from './bowobharata-game-sweep';

const LOCALES = ['id', 'en'] as const;
/** The brief's GTA phrasing, as whole words, in any case. */
const GTA_PHRASES = /(?<![\p{L}\p{N}])(?:mission\s+passed|wasted|busted)(?![\p{L}\p{N}])/iu;

/** Every key path, recursing into objects and lists, so both locales must hold lists of the same length. */
function keyPaths(o: object, prefix = ''): string[] {
  return Object.entries(o).flatMap(([k, v]) => {
    const p = `${prefix}${k}`;
    return v && typeof v === 'object' ? [p, ...keyPaths(v, `${p}.`)] : [p];
  });
}

/** Every string with its key path; anything else is reported as a non-string leaf. */
function strings(v: unknown, path = ''): [string, unknown][] {
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => strings(x, path ? `${path}.${k}` : k));
  return [[path, v]];
}

describe('war copy', () => {
  it('ID and EN have identical key sets, deeply', () => {
    expect(keyPaths(WAR_COPY.en).sort()).toEqual(keyPaths(WAR_COPY.id).sort());
  });

  for (const l of LOCALES) {
    const c = WAR_COPY[l];

    it(`${l}: every leaf is a non-empty, trimmed string`, () => {
      for (const [path, s] of strings(c)) {
        expect(typeof s, path).toBe('string');
        expect((s as string).length, path).toBeGreaterThan(0);
        expect(s, path).toBe((s as string).trim());
      }
    });

    it(`${l}: the dice prologue has eight stakes, the hall's insult last, and the exile line`, () => {
      expect(c.diceStakes).toHaveLength(8);
      expect(c.diceStakes[7]).toMatch(/Draupadi/);
      expect(c.exile).toMatch(l === 'id' ? /dua belas tahun/i : /twelve years/i);
    });

    it(`${l}: day cards 1 to 18, each a title and two lines; battle intros for days 10, 14, 17 and 18`, () => {
      expect(Object.keys(c.dayCards).map(Number).sort((a, b) => a - b)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
      for (const card of Object.values(c.dayCards)) expect(card.lines).toHaveLength(2);
      expect(Object.keys(c.battleIntros).map(Number).sort((a, b) => a - b)).toEqual([10, 14, 17, 18]);
    });

    it(`${l}: three coming battles, non-empty`, () => {
      expect(c.comingBattles).toHaveLength(3);
      for (const s of c.comingBattles) expect(s.trim().length).toBeGreaterThan(0);
    });

    it(`${l}: the description is 70 to 160 characters`, () => {
      expect(c.description.length).toBeGreaterThanOrEqual(70);
      expect(c.description.length).toBeLessThanOrEqual(160);
    });

    it(`${l}: no banned word or name form in any string`, () => {
      for (const [path, s] of strings(c)) expect(bannedIn(s as string), `${l}.${path}`).toEqual([]);
    });

    it(`${l}: no GTA phrasing (mission passed, wasted, busted) in any string`, () => {
      for (const [path, s] of strings(c)) expect(s as string, `${l}.${path}`).not.toMatch(GTA_PHRASES);
    });
  }
});

describe('war copy: the strings both languages state alike', () => {
  it('the locked entries say "later" in both languages, not "soon" in one', () => {
    expect(WAR_COPY.id.menu.coming).toBe('Menyusul');
    expect(WAR_COPY.en.menu.coming).toBe('Coming later');
    expect(WAR_COPY.id.battleIntros[18][1]).toBe('Ketiganya menyusul.');
    expect(WAR_COPY.en.battleIntros[18][1]).toBe('All three are coming later.');
    for (const l of LOCALES) expect(JSON.stringify(WAR_COPY[l]), l).not.toMatch(/segera hadir|coming soon/i);
  });

  it('the pad hint names the pause button, as the keys hint names Esc', () => {
    expect(WAR_COPY.id.hints.pad).toMatch(/ Start: jeda\.$/);
    expect(WAR_COPY.en.hints.pad).toMatch(/ Start: pause\.$/);
    expect(WAR_COPY.id.hints.keys).toMatch(/Esc: jeda/);
    expect(WAR_COPY.en.hints.keys).toMatch(/Esc: pause/);
  });

  it("day 17's intro tells the player to keep the Brahmastra for the sunk wheel, in both languages", () => {
    expect(WAR_COPY.id.battleIntros[17][1]).toBe('Hujani dia dengan panah sampai roda keretanya terbenam, lalu tuntaskan selagi roda itu tertahan. Simpan Brahmastra untuk saat roda itu terbenam.');
    expect(WAR_COPY.en.battleIntros[17][1]).toBe('Wear him down with your arrows until his wheel sinks, then strike while it is held. Keep the Brahmastra for the moment the wheel sinks.');
    // No number of seconds: the window's length is the engine's to tune.
    for (const l of LOCALES) expect(WAR_COPY[l].battleIntros[17].join(' '), l).not.toMatch(/\d/);
  });
});

describe('the banned-word matcher', () => {
  it('every pelapor in the dossier is a name form, or carries the banned Rahmat or Wibowo', () => {
    expect(PELAPORS.length).toBeGreaterThan(0);
    for (const p of PELAPORS) expect(NAME_FORMS.includes(p) || /rahmat|wibowo/.test(p), p).toBe(true);
  });

  it('matches the anywhere words inside longer words', () => {
    for (const s of ['Sengkuni', 'SHAKUNI', 'sakuni', 'Sangkuni', 'Gran Turismo', 'rahmatwibowo', 'membunuh', 'darahnya', 'bloodshed', 'Rahmat'])
      expect(bannedIn(`a ${s} b`), s).not.toEqual([]);
  });

  it('matches the anywhere words inside a split identifier, and reports each hit once', () => {
    for (const s of ['SengKuni', 'ShaKuni', 'RahMat', 'BlOOd']) expect(bannedIn(s), s).not.toEqual([]);
    expect(bannedIn('blood and blood')).toEqual(['blood']);
    for (const s of ['hitBoss', 'a skill', 'gta5']) expect(bannedIn(s), s).toEqual([]);
  });

  it('the GTA phrasing check catches each phrase as a whole word only', () => {
    for (const s of ['Mission Passed', 'WASTED', 'you are busted']) expect(s).toMatch(GTA_PHRASES);
    for (const s of ['wastedness', 'unbusted', 'the mission passes']) expect(s).not.toMatch(GTA_PHRASES);
  });

  it('folds diacritics and invisible splitters before matching, so a marked or split Shakuni is still caught', () => {
    for (const s of ['Śakuni', 'Çakuni', 'Çengkuni', 'Šakuni', 'Śakuni', 'Shakoeni', 'Sakoeni', 'Cakuni', 'Sha­kuni', 'Sha​kuni', 'S​e​n​g​k​u​n​i', 'Sudar­man', 'Rahmåt'])
      expect(bannedIn(`a ${s} b`), JSON.stringify(s)).not.toEqual([]);
    expect(bannedIn('Śakuni')).toEqual(['sakuni']);
    expect(bannedIn('Çakuni')).toEqual(['cakuni']);
    // Folding keeps clean text clean: accented words that hold no banned word stay unmatched.
    for (const s of ['café', 'Kurukshetra', 'naïve', 'Pāṇḍava', 'Yudhiṣṭhira']) expect(bannedIn(s), s).toEqual([]);
  });

  it('matches the single name tokens Abil and Kodyat as whole words only', () => {
    for (const s of ['Abil', 'ABIL', 'abil-sudarman', '(Abil)', 'Kodyat', 'kodyat.', 'Steven Kodyat', 'Ábil'])
      expect(bannedIn(`x ${s} y`), s).not.toEqual([]);
    expect(bannedIn('Abil')).toEqual(['abil']);
    expect(bannedIn('Kodyat')).toEqual(['kodyat']);
    for (const s of ['stabil', 'stability', 'probability', 'kestabilan', 'Abilene', 'abil2', 'kodyatx', 'xkodyat', 'capability'])
      expect(bannedIn(`x ${s} y`), s).toEqual([]);
  });

  it('matches kill at the start of a word only', () => {
    expect(bannedIn('he killed')).not.toEqual([]);
    expect(bannedIn('autoKill()')).not.toEqual([]);
    expect(bannedIn('a skill tree')).toEqual([]);
  });

  it('matches brands, Sudarman and name forms as whole words, after splitting camelCase', () => {
    expect(bannedIn('like GTA')).not.toEqual([]);
    expect(bannedIn('mission passed')).not.toEqual([]);
    expect(bannedIn('Sudarman')).not.toEqual([]);
    expect(bannedIn('ITB')).not.toEqual([]);
    expect(bannedIn('Machrio   Achmad Nurhatta')).not.toEqual([]);
    expect(bannedIn('hitBoss(unit)')).toEqual([]);
    expect(bannedIn('vegetable gtav')).toEqual([]);
    for (const f of NAME_FORMS) expect(bannedIn(`x ${f} y`), f).not.toEqual([]);
  });
});

describe('war tuning', () => {
  it('a defeated unit is gone by 1.5 s', () => {
    expect(WAR.units.fall + WAR.units.fade).toBe(1.5);
  });

  it('the ultimates ease over at least 0.6 s', () => {
    expect(WAR.brahmastra.ease).toBeGreaterThanOrEqual(0.6);
    expect(WAR.chakra.ease).toBeGreaterThanOrEqual(0.6);
  });
});
