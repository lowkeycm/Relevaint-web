import fs from 'node:fs';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(fs.readFileSync('studio/media.json','utf8'));
fs.mkdirSync('public/media',{recursive:true});
for(const [name,{size,sha}] of Object.entries(manifest)){
 const dir='studio/media/'+name;
 const bytes=Buffer.concat(fs.readdirSync(dir).sort().map(part=>fs.readFileSync(dir+'/'+part)));
 if(bytes.length!==size||createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Media integrity: '+name);
 fs.writeFileSync('public/media/'+name,bytes);
}

// Retain linked videos from earlier campaigns when building from the website repository.
import {dirname} from 'node:path'
if(fs.existsSync('assets/video/manifest.json')){
 for(const asset of JSON.parse(fs.readFileSync('assets/video/manifest.json','utf8'))){
  const data=Buffer.concat(asset.parts.map(part=>fs.readFileSync(part)))
  if(createHash('sha256').update(data).digest('hex')!==asset.sha256)throw Error('Media integrity: '+asset.output)
  fs.mkdirSync(dirname(asset.output),{recursive:true})
  fs.writeFileSync(asset.output,data)
 }
}
