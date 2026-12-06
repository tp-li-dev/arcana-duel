'use strict';
// Only the changed definitions need re-probing. Other rows remain byte-identical:
// probes are independent, seeded from the unchanged BASE_DECK and use no special-mode state.
const fs=require('node:fs'),path=require('node:path');
const {runtime,renderTable}=require('./draw-analysis.cjs');
const r=runtime(),n=r.json('cards.length');
if(r.json('DRAW_TABLE_CARDS')!==n)throw Error('catalog count changed; use full --table instead');
const ids=r.json('cards.filter(c=>isRebalancedCard(c)||isLRRebalancedCard(c)).map(c=>c.id)');
const old=r.json('cards.map(c=>drawProfile(c.id))');
const rows=r.json(`probeIds(${JSON.stringify(ids)})`);
ids.forEach((id,i)=>{old[id]=rows[i];});
const file=path.resolve(__dirname,'../src/draw-assist-data.js'),data=renderTable(old);
fs.writeFileSync(file,data);console.log('Re-probed',ids.length,'of',n,'cards');
