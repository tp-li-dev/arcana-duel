'use strict';
// out/kit-climb/*.json の結果を src/starter-kit-recipes.js に反映する(検証勝数が現行以上のものだけ)。--force で無条件。
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),file=path.join(root,'src/starter-kit-recipes.js'),dir=path.join(root,'out/kit-climb');
let src=fs.readFileSync(file,'utf8');const changed=[];
const best=new Map();for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json'))){const r=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));if(!best.has(r.id)||r.validation-r.baseVal>best.get(r.id).validation-best.get(r.id).baseVal)best.set(r.id,r);}
for(const r of best.values()){
  if(!process.argv.includes('--force')&&!(r.validation>=r.baseVal+6)){console.log('skip',r.id,r.baseVal,'→',r.validation);continue;}
  const re=new RegExp('^ "'+r.id.replace(/[-]/g,'\\-')+'":Object\\.freeze\\(\\[.*\\]\\),?$','m');
  if(!re.test(src)){console.log('missing line',r.id);continue;}
  const comma=src.match(re)[0].endsWith(',')?',':'';
  src=src.replace(re,' "'+r.id+'":Object.freeze('+JSON.stringify(r.names)+')'+comma);changed.push(r.id);
}
fs.writeFileSync(file,src);console.log('applied',changed.length);
