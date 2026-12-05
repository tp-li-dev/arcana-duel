#!/usr/bin/env python3
"""百花繚乱篇(wave)の取り込み: 各ワークツリーの src/cards-w-*.js を src/ に集め、レアリティを整え、名前重複を解消し、
build.py とテスト/スクリプトのモジュール一覧を更新する。何度でも再実行できる(冪等)。"""
import glob, os, re, shutil, subprocess, sys, json
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
found={}
for p in glob.glob('.claude/worktrees/*/src/cards-w-*.js')+glob.glob('src/cards-w-*.js'):
    b=os.path.basename(p)
    if b not in found or os.path.getmtime(p)>os.path.getmtime(found[b]) and os.path.getsize(p)>0: found[b]=p
for b,p in sorted(found.items()):
    dst=os.path.join('src',b)
    if os.path.abspath(p)!=os.path.abspath(dst): shutil.copyfile(p,dst)
files=sorted(found)
ADD=re.compile(r"^(\s*add\('([a-z]+)',')([^']*)(',\s*'[^']*',\s*(\d+),)")
def rarity_of(line):
    m=re.search(r",'(normal|rare|epic|legend|mythic)',\s*'[a-z]+',\s*\[",line)
    return m.group(1) if m else None
report=[]
for b in files:
    path=os.path.join('src',b); lines=open(path,encoding='utf8').read().split('\n')
    idx=[i for i,l in enumerate(lines) if ADD.match(l)]
    my=[i for i in idx if rarity_of(lines[i])=='mythic']
    lg=[i for i in idx if rarity_of(lines[i])=='legend']
    changed=False
    if len(my)<5 and len(lg)>18:
        need=5-len(my)
        pick=sorted(lg,key=lambda i:-int(ADD.match(lines[i]).group(5)))[:need]
        for i in pick: lines[i]=lines[i].replace(",'legend',",",'mythic',",1); changed=True
    if changed: open(path,'w',encoding='utf8').write('\n'.join(lines))
    report.append((b,len(idx)))
# build.py list
bp=open('build.py',encoding='utf8').read()
bp=re.sub(r"('cards-lr\.js', )(?:'cards-w-[^']*\.js', )*",lambda m:m.group(1)+''.join("'%s', "%f for f in files),bp,count=1)
open('build.py','w',encoding='utf8').write(bp)
# test/script module arrays
wave=''.join("'%s',"%f for f in files)
for p in glob.glob('test/*.cjs')+glob.glob('scripts/*.cjs'):
    s=open(p,encoding='utf8').read()
    n=re.sub(r"('cards-lr\.js',)(?:'cards-w-[^']*\.js',)*",lambda m:m.group(1)+wave,s)
    if n!=s: open(p,'w',encoding='utf8').write(n)
print(json.dumps({'files':len(files),'cards':sum(c for _,c in report),'bad':[(b,c) for b,c in report if c!=100]},ensure_ascii=False))
