import { lessons } from '../src/content/lessons';
import { writeFile } from 'node:fs/promises';
const jobs: { id: string; seconds: number; transcript: { start: number; end: number; text: string }[] }[] = [];
for (const lesson of Object.values(lessons)) {
  // Distinct utterances with explicit quiet gaps make per-phrase playback possible.
  const phrases = [...new Set([...lesson.vocabulary.map(v=>v.es),...lesson.conversation])];
  let batch: { start: number; end: number; text: string }[] = [], clock = 0, part = 1;
  const flush = () => { if(batch.length) jobs.push({ id: `${lesson.id}-words-${part++}`, seconds: Math.ceil(clock*10)/10, transcript: batch }); batch=[];clock=0; };
  for(const text of phrases) {
    const duration = Math.max(2.6,text.split(/\s+/).length*0.62+1);
    if(clock+duration+0.8>65) flush();
    batch.push({start:Math.round((clock+0.25)*10)/10,end:Math.round((clock+duration)*10)/10,text});clock+=duration+0.8;
  }
  flush();
  for(const dialogue of lesson.dialogues){ let clock=0; const transcript=dialogue.lines.map(line=>{const duration=Math.max(3.1,line.es.split(/\s+/).length*0.6+0.7);const row={start:Math.round((clock+0.25)*10)/10,end:Math.round((clock+duration)*10)/10,text:line.es};clock+=duration+0.65;return row;});jobs.push({id:dialogue.id,seconds:Math.ceil(clock*10)/10,transcript}); }
}
await writeFile('artifacts/narration-plan.json',JSON.stringify(jobs,null,2));
console.log(JSON.stringify(jobs.map(j=>({id:j.id,seconds:j.seconds,phrases:j.transcript.length}))));
