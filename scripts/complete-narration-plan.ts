import { writeFile } from 'node:fs/promises';
import { lessons } from '../src/content/lessons';
import { alphabet, numberSpanish } from '../src/components/practice-tools';
import { recordedClip } from '../src/lib/narration';
const texts = new Set<string>(['Poco a poco, se llega lejos.','Hola, Fernanda. Vamos a practicar español.']);
for(const lesson of Object.values(lessons)){
 for(const block of lesson.blocks)for(const example of block.examples)texts.add(example);
 for(const v of lesson.vocabulary){texts.add(v.es);texts.add(v.example);}
 for(const f of lesson.falseFriends)texts.add(f.es);
}
for(const letter of alphabet){texts.add(letter[2]);texts.add(letter[4]);}
for(let n=0;n<=100;n++)texts.add(numberSpanish(n));
for(const text of ['El mes es','El primero de','Es la','Son las','en punto','y','y cuarto','y media','¿Cuánto cuesta el café?','Cuesta','real','reales','lunes','martes','miércoles','jueves','viernes','sábado','domingo','enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre','Cien. Ciento uno. Doscientos. Trescientos. Cuatrocientos. Quinientos. Seiscientos. Setecientos. Ochocientos. Novecientos. Mil. Dos mil.'])texts.add(text);
const missing=[...texts].filter(text=>!recordedClip(text));
const jobs:{id:string;seconds:number;transcript:{start:number;end:number;text:string}[]}[]=[];
let rows:{start:number;end:number;text:string}[]=[],clock=0,part=1;
const flush=()=>{if(rows.length)jobs.push({id:`supplement-${String(part++).padStart(2,'0')}`,seconds:Math.ceil(clock*10)/10,transcript:rows});rows=[];clock=0;};
for(const text of missing){const duration=Math.max(2.3,text.split(/\s+/).length*.6+.8);if(clock+duration+.7>65)flush();rows.push({start:Math.round((clock+.2)*10)/10,end:Math.round((clock+duration)*10)/10,text});clock+=duration+.7;}
flush();await writeFile('artifacts/narration-supplement-plan.json',JSON.stringify(jobs,null,2),{flag:'wx'});console.log(JSON.stringify({newTexts:missing.length,jobs:jobs.map(j=>({id:j.id,seconds:j.seconds,phrases:j.transcript.length}))}));
