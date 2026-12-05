'use strict';
// Does adding early-mana supply cards help the mana-hungry kits? Fixed, un-optimised experiment:
// in the current recipe, the N most expensive non-core cards are replaced by early-mana cards (cost 0-1), win rate compared
// on identical battles (draw assist ON, same seeds). Not a design tool: it shows the raw effect of the supply, nothing tuned.
//   node scripts/early-mana-measure.cjs [--kits=a,b] [--swap=2] [--cards=魔力の種火,湧き水の一口] [--battles=400] [--stages=1,4] [--seed=7770001]
const fs=require('node:fs');
const {runtime}=require('./draw-analysis.cjs');
const {QUICK_VM}=require('./starter-kits-design.cjs');
const arg=(name,fallback)=>{const raw=process.argv.find(x=>x.startsWith('--'+name+'='));return raw?raw.slice(name.length+3):fallback;};
const battles=Number(arg('battles','400')),stages=arg('stages','1,4').split(',').map(Number),seed=Number(arg('seed','7770001')),swap=Number(arg('swap','2'));
const supplyNames=arg('cards','魔力の種火,湧き水の一口,予備の魔石').split(',');
const vmr=runtime();vmr.run(QUICK_VM);vmr.run('initializeCatalog();');
const meta=vmr.json('cards.map(c=>({id:c.id,name:c.name,cost:c.cost}))'),idOf=name=>meta.find(c=>c.name===name).id;
const current=vmr.json('STARTER_KIT_RECIPES');
const kits=arg('kits','mana-release,heal,shield,omen,mana-lifeline,mana-fortress,mana-zero-cup,mana-leverage,mana-reactor,energy').split(',');
const result={};
for(const kit of kits){
 const base=current[kit].map(idOf),core=base.slice(0,6),rest=base.slice(6).sort((a,b)=>meta[b].cost-meta[a].cost||b-a);
 const drop=rest.filter(id=>!supplyNames.map(idOf).includes(id)).slice(0,swap),add=supplyNames.map(idOf).filter(id=>!base.includes(id)).slice(0,swap);
 const deck=base.filter(id=>!drop.includes(id)).concat(add);
 const row={drop:drop.map(id=>meta[id].name),add:add.map(id=>meta[id].name)};
 for(const stage of stages){
  const a=vmr.json(`__quick(${JSON.stringify(base)},${battles},${stage},${seed})`),b=vmr.json(`__quick(${JSON.stringify(deck)},${battles},${stage},${seed})`);
  row['s'+stage]={base:+a.win.toFixed(3),withSupply:+b.win.toFixed(3)};
 }
 result[kit]=row;
 console.log(kit.padEnd(16),stages.map(s=>'stage'+s+' '+row['s'+s].base.toFixed(3)+' -> '+row['s'+s].withSupply.toFixed(3)).join(' | '),'| -',row.drop.join('/'),'| +',row.add.join('/'));
}
if(arg('out',null))fs.writeFileSync(arg('out'),JSON.stringify(result,null,1));
