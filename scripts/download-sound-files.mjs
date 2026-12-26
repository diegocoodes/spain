import {readFile,writeFile,stat,mkdir,rm} from 'node:fs/promises';
const path='artifacts/audio-source/pending-downloads.json';
const sources=JSON.parse(await readFile(path,'utf8'));
await mkdir('public/narration',{recursive:true});
for(const [name,files] of Object.entries(sources)) {
 if(!/^[a-z0-9-]+$/.test(name))throw new Error('Invalid file name');
 for(const file of files) {
  const dest=`${file.extension==='dat'?'artifacts/audio-source':'public/narration'}/${name}.${file.extension}`;
  try{if((await stat(dest)).size===file.size)continue;}catch{}
  const response=await fetch(file.url);if(!response.ok)throw new Error('Audio download failed');
  const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length!==file.size)throw new Error('Unexpected audio size');
  await writeFile(dest,bytes);
 }
}
await rm(path);console.log(`Saved ${Object.keys(sources).length} recordings and matching sources.`);
