'use strict';
// 用語集: カード詳細・状態表示・遊び方に出る説明の整合性。
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {runtime}=require('../scripts/benchmark-presets.cjs');
const root=path.resolve(__dirname,'..');
function glossaryContext(){
 const ctx=vm.createContext({});
 vm.runInContext("const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));",ctx);
 vm.runInContext(fs.readFileSync(path.join(root,'src/glossary.js'),'utf8')+';this.api={GLOSSARY,glossaryFor,glossaryHTML,glossaryAllHTML,glossaryStatusHTML};',ctx);
 return ctx.api;
}
test('every glossary entry has a name, a non-empty explanation and unique names',()=>{
 const g=glossaryContext();const names=g.GLOSSARY.map(x=>x.name);
 assert.equal(new Set(names).size,names.length);
 for(const x of g.GLOSSARY){assert.ok(x.name&&x.text.length>=15,x.name);assert.ok(Array.isArray(x.terms)&&x.terms.length>0,x.name);}
});
test('every status shown in battle has an explanation (loss record is the only internal counter)',()=>{
 const g=glossaryContext();
 const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
 const labels=[...app.match(/const labels=\{([^}]*)\}/)[1].matchAll(/:'([^']+)'/g)].map(m=>m[1]).filter(l=>l!=='損失記録');
 const html=g.glossaryStatusHTML(labels);
 const alias={'軽減%':'軽減％','眷属':'召喚・眷属','攻撃':'攻撃（攻撃力）','罪':'罪・神罰'};
 for(const l of labels)assert.ok(html.includes('<dt>'+(alias[l]||l)+'</dt>'),l+' lacks an explanation');
});
test('card details explain the keywords a card uses, at most six, in order of appearance, escaped',()=>{
 const g=glossaryContext();
 const html=g.glossaryHTML('自分に熱2。敵に毒3と借金1。蓄電を消費して予兆1。<script>');
 assert.ok(html.indexOf('<dt>熱</dt>')<html.indexOf('<dt>毒</dt>'));
 assert.ok(html.includes('<dt>借金</dt>')&&html.includes('<dt>蓄電</dt>')&&html.includes('<dt>予兆</dt>'));
 assert.ok(!html.includes('<script>'));
 assert.equal(g.glossaryHTML('ダメージ6'),'');
 assert.ok((g.glossaryHTML('毒 熱 凍結 借金 爆弾 反射 集中 弱体').match(/<dt>/g)||[]).length<=6);
});
test('every card that mentions a status or resource word gets at least one explanation',()=>{
 const g=glossaryContext(),r=runtime();
 const words=['毒','熱','凍結','借金','爆弾','蓄電','予兆','裂隙','神罰','眷属','召喚','反射','集中','弱体','脆弱','再生','装甲','軽減','除外','法則','強制ダメージ'];
 const descs=r.json('cards.map(c=>c.desc)');let withWord=0;
 for(const d of descs){if(!words.some(w=>d.includes(w)))continue;withWord++;assert.ok(g.glossaryFor(d,6).length>0,d);}
 assert.ok(withWord>1000);
});
test('the rules dialog carries the full glossary and no longer claims summons ignore power',()=>{
 const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
 assert.ok(app.includes('glossaryAllHTML()')&&app.includes('glossaryHTML(c.desc)')&&app.includes('glossaryStatusHTML('));
 assert.ok(!app.includes('召喚には通常の攻撃強化が乗りません'));
 const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
 assert.ok(build.indexOf("'glossary.js'")>build.indexOf("'fx.js'")&&build.indexOf("'glossary.js'")<build.indexOf("'app.js'"));
});

test('growth sub-tabs: every growth section belongs to exactly one tab, tabs and restore are wired',()=>{
 const shell=fs.readFileSync(path.join(root,'src/shell.html'),'utf8'),app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
 const tabs=[...shell.matchAll(/data-growth-tab="([a-z]+)"/g)].map(m=>m[1]);
 assert.deepEqual(tabs,['upgrade','journey','settings','data']);
 const tagged=[...shell.matchAll(/data-gtab="([a-z]+)"/g)].map(m=>m[1]);
 for(const t of tabs)assert.ok(tagged.includes(t),t+' has content');
 assert.ok(tagged.every(t=>tabs.includes(t)));
 for(const id of ['growth-upgrades','fx-panel','pwa-panel'])assert.ok(new RegExp('id="'+id+'"[^>]*data-gtab="[a-z]+"').test(shell),id);
 assert.ok(app.includes("setGrowthTab(growthTab,false)")&&app.includes('readUIState()')&&app.includes('saveUIState()'));
});
