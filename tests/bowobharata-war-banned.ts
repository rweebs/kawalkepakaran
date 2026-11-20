// The war mode's one banned-word matcher (plan, Global Constraints), shared by every war guard: the copy test, the
// source isolation test and the built-output checks of later tasks. Only the tests read src/data/perkara.json.
import { readFileSync } from 'node:fs';
import type { Perkara } from '../src/lib/perkara';
import { BRAND } from './bowobharata-game-brand';
import { NAME_FORMS } from './bowobharata-game-sweep';

const data = JSON.parse(readFileSync('src/data/perkara.json', 'utf8')) as Perkara;

/** Every laporan's pelapor, lower-cased, as the dossier spells it. */
export const PELAPORS = [...new Set(data.laporan.flatMap((l) => (l.pelapor ? [l.pelapor.trim().toLowerCase()] : [])))];
/** Each pelapor with a leading initial ("r.") dropped. */
const PELAPOR_FORMS = PELAPORS.map((p) => p.replace(/^\p{L}\.\s+/u, ''));

const NOT_WORD_BEFORE = '(?<![\\p{L}\\p{N}])';
const NOT_WORD_AFTER = '(?![\\p{L}\\p{N}])';
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&').replace(/\s+/g, '\\s+');

/** Matched anywhere, inside longer words too: membunuh, darahnya, bloodshed. */
const ANYWHERE = /sengkuni|shakuni|sakuni|sangkuni|gran\s*turismo|rahmat|wibowo|darah|blood|bunuh/giu;
/** Matched at the start of a word: killed, not skill. */
const WORD_START = new RegExp(`${NOT_WORD_BEFORE}kill`, 'giu');
/** BRAND's names, Sudarman and every name form, as whole words: no letter or digit on either side. */
const BRAND_WHOLE = new RegExp(`${NOT_WORD_BEFORE}${BRAND.source.replace(/^\\b/, '').replace(/\\b$/, '')}${NOT_WORD_AFTER}`, 'giu');
const FORMS = [...new Set(['sudarman', ...NAME_FORMS, ...PELAPOR_FORMS])];
const WHOLE = FORMS.map((f) => new RegExp(`${NOT_WORD_BEFORE}${escape(f)}${NOT_WORD_AFTER}`, 'iu'));

/** camelCase and PascalCase identifiers as words: `hitBoss` reads "hit Boss", `HTMLCanvas` reads "HTML Canvas". */
const words = (s: string) => s.replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1 $2').replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2');

/** The banned words and name forms `text` holds, ignoring case, each once; empty when it is clean. The anywhere words
 * are matched on the raw text, so a split identifier (`SengKuni`) cannot hide them; the rest on the split words. */
export function bannedIn(text: string): string[] {
  const s = words(text);
  const hits = [...text.matchAll(ANYWHERE), ...s.matchAll(WORD_START), ...s.matchAll(BRAND_WHOLE)].map((m) => m[0].toLowerCase().replace(/\s+/g, ' '));
  return [...new Set([...hits, ...FORMS.filter((_, i) => WHOLE[i].test(s))])];
}
