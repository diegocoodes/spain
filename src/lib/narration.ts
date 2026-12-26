import manifest from '@/content/narration.json';
export type NarrationClip = { src: string; start: number; end: number };
const normalize = (s: string) =>
  s
    .normalize('NFC')
    .toLocaleLowerCase('es')
    .replace(/[¿?¡!.,;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const lookup = new Map(
  Object.entries(manifest).map(([text, clip]) => [normalize(text), clip as NarrationClip]),
);
export function recordedClip(text: string): NarrationClip | undefined {
  return lookup.get(normalize(text));
}
const sequences = new Map<string, NarrationClip[] | undefined>();
const beginnings = new Map<string, { words: string[]; clip: NarrationClip }[]>();
for (const [text, clip] of lookup) {
  const words = text.split(' '),
    entries = beginnings.get(words[0]) ?? [];
  entries.push({ words, clip });
  beginnings.set(words[0], entries);
}
for (const entries of beginnings.values()) entries.sort((a, b) => b.words.length - a.words.length);
/** Compose only whole recorded utterances: never guess phonemes or substitute another word. */
export function recordedSequence(text: string): NarrationClip[] | undefined {
  const key = normalize(text),
    exact = lookup.get(key);
  if (exact) return [exact];
  if (sequences.has(key)) return sequences.get(key);
  const words = key.split(' '),
    memo = new Map<number, NarrationClip[] | undefined>();
  function resolve(position: number): NarrationClip[] | undefined {
    if (position === words.length) return [];
    if (memo.has(position)) return memo.get(position);
    for (const entry of beginnings.get(words[position]) ?? []) {
      if (entry.words.every((word, i) => word === words[position + i])) {
        const rest = resolve(position + entry.words.length);
        if (rest) {
          const result = [entry.clip, ...rest];
          memo.set(position, result);
          return result;
        }
      }
    }
    memo.set(position, undefined);
    return undefined;
  }
  const result = key && words.length <= 200 ? resolve(0) : undefined;
  sequences.set(key, result || undefined);
  return result || undefined;
}
