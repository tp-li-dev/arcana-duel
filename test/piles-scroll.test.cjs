'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function pilesRuntime(player){
 const cards=Array.from({length:60},(_,id)=>({id,name:'札'+id+(id===7?'<b>':''),icon:'★',type:'攻撃',cost:id%4,rarity:'normal'}));
 const shown={title:'',body:''};
 const context=vm.createContext({p:player,cards,esc,$:()=>({scrollTop:0}),modal(title,body){shown.title=title;shown.body=body;}});
 vm.runInContext(read('src/piles-ui.js'),context);
 return{shown,run:code=>vm.runInContext(code,context),click:dataset=>vm.runInContext('pilesClick',context)({dataset,id:dataset.id||''})};
}
const J=v=>JSON.stringify(v);
const rows=html=>(html.match(/<li class="pile-row/g)||[]).length;

test('deck pile shows per-card counts, never draw order',()=>{
 const rt=pilesRuntime({deck:[3,3,9,1,3,1],discard:[],exile:[],hand:[]});
 const entries=rt.run('pileEntries("deck")');
 assert.equal(J(entries.map(e=>[e.id,e.count]).sort((a,b)=>a[0]-b[0])),J([[1,2],[3,3],[9,1]]));
 // Sorted by cost then name, independent of deck order (top of deck is the last element).
 const reversed=pilesRuntime({deck:[1,3,1,9,3,3],discard:[],exile:[],hand:[]}).run('pileEntries("deck")');
 assert.equal(J(entries),J(reversed));
 assert.ok(!/#\d/.test(rt.run('pilesHTML()').replace(/#[0-9a-f]{3,6}/gi,'')),'deck rows carry no position numbers');
});

test('discard and exile list newest first; hand keeps left-to-right order',()=>{
 const rt=pilesRuntime({deck:[],discard:[10,11,12],exile:[20,21],hand:[30,31]});
 assert.equal(J(rt.run('pileEntries("discard")').map(e=>e.id)),J([12,11,10]));
 assert.equal(J(rt.run('pileEntries("exile")').map(e=>e.id)),J([21,20]));
 assert.equal(J(rt.run('pileEntries("hand")').map(e=>e.id)),J([30,31]));
});

test('large piles are paged',()=>{
 const rt=pilesRuntime({deck:[],discard:Array.from({length:95},(_,i)=>i%60),exile:[],hand:[]});
 rt.click({pileTab:'discard'});
 assert.equal(rows(rt.shown.body),20);
 assert.match(rt.shown.body,/1 \/ 5/);
 for(let i=0;i<10;i++)rt.click({pilePage:'1'});
 assert.equal(rows(rt.shown.body),15,'page clamps to the last page');
 assert.match(rt.shown.body,/5 \/ 5/);
 for(let i=0;i<10;i++)rt.click({pilePage:'-1'});
 assert.match(rt.shown.body,/1 \/ 5/);
});
test('card names are escaped',()=>{
 const rt=pilesRuntime({deck:[],discard:[7],exile:[],hand:[]});
 rt.click({pileTab:'discard'});
 assert.ok(rt.shown.body.includes('札7&lt;b&gt;'));
 assert.ok(!rt.shown.body.includes('札7<b>'));
});

test('empty piles and a missing battle are safe',()=>{
 const rt=pilesRuntime({deck:[],discard:[],exile:[],hand:[]});
 rt.click({pileTab:'exile'});assert.match(rt.shown.body,/カードはありません/);
 const none=pilesRuntime(null);assert.equal(none.run('showPiles()'),undefined);assert.equal(none.shown.body,'');
});

test('pile counter is a real button wired into the build',()=>{
 assert.match(read('src/shell.html'),/<button id="pile-counts"/);
 assert.match(read('build.py'),/'piles-ui\.js'/);
 assert.match(read('src/app.js'),/pilesClick/);
});

function scrollRuntime({mobile=true,buttonTop,buttonBottom,height=700}){
 const calls=[];
 const button={getBoundingClientRect:()=>({top:buttonTop,bottom:buttonBottom}),scrollIntoView:o=>calls.push(o)};
 const source=read('src/strategy-ui.js').split('\n').find(l=>l.startsWith('function scrollToSelected'));
 const context=vm.createContext({$:id=>id==='play-card'?button:null,window:{innerHeight:height,matchMedia:()=>({matches:mobile})}});
 vm.runInContext(source,context);
 vm.runInContext('scrollToSelected()',context);return calls;
}
test('selecting a card does not move the page while the use button is visible',()=>{
 assert.equal(scrollRuntime({buttonTop:300,buttonBottom:344}).length,0);
 assert.equal(scrollRuntime({buttonTop:640,buttonBottom:690}).length,0,'button inside the 8px safe band stays put');
});
test('an off-screen use button is revealed with the smallest scroll',()=>{
 assert.equal(J(scrollRuntime({buttonTop:720,buttonBottom:764})),J([{block:'nearest',behavior:'auto'}]));
 assert.equal(J(scrollRuntime({buttonTop:-30,buttonBottom:14})),J([{block:'nearest',behavior:'auto'}]));
});
test('desktop widths never auto-scroll on selection',()=>{
 assert.equal(scrollRuntime({mobile:false,buttonTop:900,buttonBottom:944}).length,0);
});
