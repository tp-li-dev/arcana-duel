// 百花繚乱篇: ファイル間で衝突したカード名を、後から読み込まれる側だけ接尾辞で改名する(冪等)。
const fs=require('fs'),vm=require('vm');
const SUF=['・改','・真','・極','・轟','・朧','・煌','・冥','・暁','・蒼','・紅'];
// 既存カード名(波より前)を集める
const used=new Set();
const re=/^(\s*add\('[a-z]+',')([^']*)(')/;
const build=fs.readFileSync('build.py','utf8');
const list=[...build.matchAll(/'(cards-[a-z0-9-]+\.js|legacy-cards\.js)'/g)].map(m=>m[1]);
for(const f of list.filter(f=>!/^cards-w-/.test(f))){
  const s=fs.readFileSync('src/'+f,'utf8');
  for(const m of s.matchAll(/\bN\(\s*(['"`])([^'"`]+)\1/g))used.add(m[2]);
  for(const m of s.matchAll(/\badd\(\s*(?:'[a-z]+'\s*,\s*)?(['"`])([^'"`]+)\1/g))used.add(m[2]);
}
let renamed=0;
for(const f of list.filter(f=>/^cards-w-/.test(f))){
  const p='src/'+f;const lines=fs.readFileSync(p,'utf8').split('\n');
  for(let i=0;i<lines.length;i++){
    const m=re.exec(lines[i]);if(!m)continue;
    let name=m[2];
    if(used.has(name)){
      let k=0,n2;do{n2=name+SUF[k%SUF.length]+(k>=SUF.length?String(Math.floor(k/SUF.length)+1):'');k++}while(used.has(n2));
      lines[i]=lines[i].replace(re,(a,x,y,z)=>x+n2+z);name=n2;renamed++;
    }
    used.add(name);
  }
  fs.writeFileSync(p,lines.join('\n'));
}
console.log('renamed',renamed);
