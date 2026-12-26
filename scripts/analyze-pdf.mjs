import { PDFParse } from 'pdf-parse';
import { readFile, writeFile } from 'node:fs/promises';
const parser = new PDFParse({data:new Uint8Array(await readFile('references/Espanhol-PROLINFO.pdf'))});
const result = await parser.getText();
await writeFile('references/prolinfo-extracted.txt',result.text);
console.log(result.text.slice(0,20000));
console.log('TOTAL PAGES',result.total);
await parser.destroy();
