'use strict';
// 全テストを並列実行する（既定は CPU コア数）。失敗したテストだけ出力を表示し、遅いテスト上位も出す。
// 使い方: node scripts/run-tests.cjs [-j4] [名前の部分一致 ...]   例: node scripts/run-tests.cjs wave inbox
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'test');
const args=process.argv.slice(2),jobsArg=args.find(a=>/^-j\d+$/.test(a)),jobs=jobsArg?Number(jobsArg.slice(2)):Math.max(1,os.cpus().length);
const filters=args.filter(a=>!a.startsWith('-'));
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.test.cjs')&&(!filters.length||filters.some(x=>f.includes(x)))).sort();
const results=[];let next=0,running=0;const started=Date.now();
function launch(){
 while(running<jobs&&next<files.length){
  const file=files[next++];running++;const t0=Date.now();let out='';
  const child=spawn(process.execPath,[path.join(dir,file)],{cwd:root});
  child.stdout.on('data',d=>{out+=d;if(out.length>400000)out=out.slice(-200000);});child.stderr.on('data',d=>{out+=d;if(out.length>400000)out=out.slice(-200000);});
  child.on('close',code=>{running--;results.push({file,code,ms:Date.now()-t0,out});if(next>=files.length&&!running)done();else launch();});
 }
}
function done(){
 const failed=results.filter(r=>r.code!==0);
 for(const r of failed){console.log('FAIL '+r.file);console.log(r.out.split('\n').filter(l=>/not ok|error|Error|failed|expected|actual|FAIL/i.test(l)).slice(0,12).join('\n'));}
 const slow=[...results].sort((a,b)=>b.ms-a.ms).slice(0,5).map(r=>(r.ms/1000).toFixed(1)+'s '+r.file).join(' | ');
 console.log(`\n${results.length-failed.length}/${results.length} files passed in ${((Date.now()-started)/1000).toFixed(1)}s (jobs=${jobs}). slowest: ${slow}`);
 process.exit(failed.length?1:0);
}
if(!files.length){console.log('no tests');process.exit(0);}
launch();
