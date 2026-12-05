'use strict';
// Before/after win rate of starter-kit recipes, same battles for both lists (paired seeds), draw assist ON.
//   node scripts/starter-kits-compare.cjs --old=path/to/old/starter-kit-recipes.js [--kits=a,b] [--battles=400] [--stages=1,4] [--seed=5550001]
// "old" is a previous revision of src/starter-kit-recipes.js (e.g. `git show <rev>:src/starter-kit-recipes.js > old.js`).
// Prints one row per kit: win rate old -> new at each stage, and how many cards differ. Use seeds the design run did not see.
const fs=require('node:fs');
const {runtime}=require('./draw-analysis.cjs');
const {QUICK_VM}=require('./starter-kits-design.cjs');
const arg=(name,fallback)=>{const raw=process.argv.find(x=>x.startsWith('--'+name+'='));return raw?raw.slice(name.length+3):fallback;};
const oldPath=arg('old',null);if(!oldPath)throw Error('--old=path required');
const oldRecipes=new Function(fs.readFileSync(oldPath,'utf8')+';return STARTER_KIT_RECIPES')();
const battles=Number(arg('battles','400')),stages=arg('stages','1,4').split(',').map(Number),seed=Number(arg('seed','5550001'));
const vmr=runtime();vmr.run(QUICK_VM);vmr.run('initializeCatalog();');
const idOf=name=>vmr.json(`cards.find(c=>c.name===${JSON.stringify(name)}).id`);
const current=vmr.json('STARTER_KIT_RECIPES');
const kits=arg('kits',null)?arg('kits').split(','):Object.keys(current);
const result={};
for(const kit of kits){
 const a=oldRecipes[kit].map(idOf),b=current[kit].map(idOf),diff=b.filter(id=>!a.includes(id)).length;
 const row={changed:diff};
 for(const stage of stages){
  const before=vmr.json(`__quick(${JSON.stringify(a)},${battles},${stage},${seed})`),after=vmr.json(`__quick(${JSON.stringify(b)},${battles},${stage},${seed})`);
  row['s'+stage]={old:+before.win.toFixed(3),new:+after.win.toFixed(3),rounds:[+before.rounds.toFixed(2),+after.rounds.toFixed(2)]};
 }
 result[kit]=row;
 console.log(kit.padEnd(24),'changed',String(diff).padStart(2),stages.map(s=>'stage'+s+' '+row['s'+s].old.toFixed(3)+' -> '+row['s'+s].new.toFixed(3)).join(' | '));
}
if(arg('out',null))fs.writeFileSync(arg('out'),JSON.stringify(result,null,1));
