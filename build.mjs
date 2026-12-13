import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('.',import.meta.url));
const read=(...parts)=>fs.readFileSync(path.join(root,...parts),'utf8');
const bytes=(...parts)=>fs.readFileSync(path.join(root,...parts));
const uri=(...parts)=>{const type=parts.pop();return `data:${type};base64,${bytes(...parts).toString('base64')}`};
const imageKeys=['peak','cliff','sage','demons','ground0','ground1','ground2','ground3'];
const embedded=Object.fromEntries(imageKeys.map(name=>[name,uri('assets',name+'.webp','image/webp')]));
const scripts=['base','content','save','ui','adventure','combat','world','draw','input'];
const code=scripts.map(name=>read('src',name+'.js')).join('\n');
const output=read('src','template.html')
  .replace('/*STYLE*/',()=>read('src','style.css'))
  .replace('__FONT__',uri('assets','display.ttf','font/ttf'))
  .replace('__LOGO__',uri('assets','title.png','image/png'))
  .replace('/*CODE*/',()=>`'use strict';\nconst iconData=${read('src','icons.json')}, embedded=${JSON.stringify(embedded)};\n${code}`)
  .replace('/*LICENSE*/',()=>read('THIRD-PARTY-LICENSES.txt'));

fs.writeFileSync(path.join(root,'index.html'),output);
console.log(`Built index.html (${(Buffer.byteLength(output)/1024/1024).toFixed(2)} MiB)`);
