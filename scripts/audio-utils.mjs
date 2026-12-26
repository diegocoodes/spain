import {readFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
export function encode(args){const r=spawnSync(ffmpeg,['-v','error',...args],{encoding:'utf8'});if(r.status!==0)throw new Error(r.stderr||'FFmpeg failed');}
export async function inspect(path){
 const b=await readFile(path);let at=12,fmt,data;
 while(at+8<=b.length){const size=b.readUInt32LE(at+4),tag=b.toString('ascii',at,at+4);if(tag==='fmt ')fmt={encoding:b.readUInt16LE(at+8),channels:b.readUInt16LE(at+10),rate:b.readUInt32LE(at+12),bits:b.readUInt16LE(at+22)};if(tag==='data')data=b.subarray(at+8,at+8+size);at+=8+size+(size%2);}
 if(!fmt||!data)throw new Error('Invalid WAV');let peak=0,sum=0,count=0;
 for(let i=0;i+fmt.bits/8<=data.length;i+=fmt.bits/8){const sample=fmt.encoding===3?data.readFloatLE(i):fmt.bits===16?data.readInt16LE(i)/32768:0;peak=Math.max(peak,Math.abs(sample));sum+=sample*sample;count++;}
 return {...fmt,bytes:b.length,seconds:data.length/(fmt.rate*fmt.channels*fmt.bits/8),peak,rms:Math.sqrt(sum/count)};
}
export async function preview(path,name,start=0,duration=10){await mkdir('artifacts/audio-review',{recursive:true});const target=`artifacts/audio-review/${name}.wav`;encode(['-y','-ss',String(start),'-i',path,'-t',String(duration),'-ac','1','-ar','24000',target]);return target;}
