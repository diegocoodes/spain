import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {encode,inspect,preview} from './audio-utils.mjs';
const base=JSON.parse(await readFile('artifacts/narration-plan.json','utf8'));
let supplement=[];try{supplement=JSON.parse(await readFile('artifacts/narration-supplement-plan.json','utf8'));}catch{}
const completed=[];
for(const job of supplement){try{await stat(`public/narration/${job.id}.wav`);completed.push(job);}catch{/* A blocked or unrendered job is never replaced automatically. */}}
let renamed=[];try{renamed=JSON.parse(await readFile('artifacts/narration-fernanda-plan.json','utf8'));}catch{}
const newCompleted=[];for(const job of renamed){try{await stat(`public/narration/${job.id}.wav`);newCompleted.push(job);}catch{}}
const plan=[...base,...completed,...newCompleted];
await mkdir('src/content',{recursive:true});
const manifest={},reports=[];
for(const job of plan){
 const wav=`public/narration/${job.id}.wav`;
 const metadata=await inspect(wav);
 if(metadata.rms<0.001||metadata.peak>0.9999)throw new Error(`Audio levels outside expected range: ${job.id}`);
 if(Math.abs(metadata.seconds-job.seconds)>0.15)throw new Error(`Unexpected duration: ${job.id}`);
 encode(['-y','-i',wav,'-codec:a','libmp3lame','-q:a','3',`public/narration/${job.id}.mp3`]);
 const src=`/narration/${job.id}.mp3`;
 for(const row of job.transcript)manifest[row.text]={src,start:Math.max(0,row.start-0.15),end:Math.min(job.seconds,row.end+0.35)};
 if(job.id.includes('-d'))manifest[job.transcript.map(x=>x.text).join(' ')]={src,start:0,end:job.seconds};
 reports.push({id:job.id,...metadata});
 await preview(wav,`${job.id}-start`,0,Math.min(10,job.seconds));
 if(job.seconds>20)await preview(wav,`${job.id}-end`,Math.max(0,job.seconds-10),10);
}
await writeFile('src/content/narration.json',JSON.stringify(manifest,null,2));
await writeFile('public/narration/manifest.json',JSON.stringify({version:1,clips:plan.map(j=>`/narration/${j.id}.mp3`)}));
await writeFile('artifacts/narration-validation.json',JSON.stringify(reports,null,2));
console.log(JSON.stringify({clips:reports.length,recordedTexts:Object.keys(manifest).length,seconds:reports.reduce((n,r)=>n+r.seconds,0)}));
