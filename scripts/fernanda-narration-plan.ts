import { writeFile } from 'node:fs/promises';
import { lessons } from '../src/content/lessons';
import { recordedSequence } from '../src/lib/narration';
const texts = new Set<string>([
  'Hola, Fernanda. Vamos a practicar español.',
  'Efe, e, erre, ene, a, ene, de, a.',
  'Fernanda: efe, e, erre, ene, a, ene, de, a.',
]);
for (const l of Object.values(lessons)) {
  for (const b of l.blocks)
    for (const text of b.examples) if (text.includes('Fernanda')) texts.add(text);
  for (const v of l.vocabulary)
    for (const text of [v.es, v.example]) if (/Fernanda|fernanda@/.test(text)) texts.add(text);
  for (const d of l.dialogues)
    for (const line of d.lines) if (/Fernanda|fernanda|Encantada/.test(line.es)) texts.add(line.es);
}
const missing = [...texts].filter((text) => !recordedSequence(text));
const jobs: {
  id: string;
  seconds: number;
  transcript: { start: number; end: number; text: string }[];
}[] = [];
let rows: { start: number; end: number; text: string }[] = [],
  clock = 0;
function flush() {
  if (rows.length)
    jobs.push({
      id: `fernanda-${String(jobs.length + 1).padStart(2, '0')}`,
      seconds: Math.ceil(clock * 10) / 10,
      transcript: rows,
    });
  rows = [];
  clock = 0;
}
for (const text of missing) {
  const duration = Math.max(3, text.split(/\s+/).length * 0.65 + 1);
  if (clock + duration + 0.8 > 60) flush();
  rows.push({
    start: Math.round((clock + 0.2) * 10) / 10,
    end: Math.round((clock + duration) * 10) / 10,
    text,
  });
  clock += duration + 0.8;
}
flush();
await writeFile('artifacts/narration-fernanda-plan.json', JSON.stringify(jobs, null, 2));
console.log(
  JSON.stringify({
    missing: missing.length,
    jobs: jobs.map((j) => ({ id: j.id, seconds: j.seconds, phrases: j.transcript.length })),
  }),
);
