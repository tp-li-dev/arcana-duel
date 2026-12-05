/* 百花繚乱篇 cards-w-gen-7 (汎用・HP焦点): 100 cards, edition 'wave'.
 * Focus: 最大HP・HP割合・低HP/高HP条件 (growMax, payLife を払って盾、HP◯%未満でバフ、HP→攻撃力).
 * Theme = 主に使う資源。18テーマに 4〜8 枚ずつ散らす。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5 (LR)。
 * Only CONTRACT.md helpers (growMax, shrinkMax, payLife, heal, gain, spend, hit, force, draw, recover, summon, summonCount, mana) are used.
 * Every variable term is capped in the description. Percentages use the overflow-safe pct() below.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };
 // 整数の割合（切り捨て）。大きな最大HPでも溢れない。
 const pct=(n,p)=>Math.floor(n/100)*p+Math.floor((n%100)*p/100);
 // 失ったHP（最大HP−HP）。負にならない。
 const lostHP=a=>Math.max(0,a.max-a.hp);

 // ---- normal (28) ----
 add('poison','囁く毒','🧪',0,S,'敵に毒2。自分の最大HPを+1（現在HPも+1）。',(a,b)=>{gain(b,'poison',2);growMax(a,1)},'normal','setup',['poison','grow']);
 add('poison','蝕む一滴','🫧',1,A,'4ダメージ。自分のHPが最大の半分以下なら敵に毒3。',(a,b)=>{hit(a,b,4);if(a.hp<=Math.floor(a.max/2))gain(b,'poison',3)},'normal','payoff',['poison','attack']);
 add('debt','借り受けの手形','📄',1,S,'借金3を得る。HPを4支払えたら2枚引く。',(a,b)=>{gain(a,'debt',3);if(payLife(a,4)>0)draw(a,2)},'normal','setup',['debt','draw']);
 add('debt','取り立ての鐘','🔔',2,A,'敵に借金2。敵の借金×2（最大12）の追加ダメージ。',(a,b)=>{gain(b,'debt',2);hit(a,b,Math.min(b.debt*2,12))},'normal','payoff',['debt','attack']);
 add('blood','血の代償','🩸',0,S,'HPを3支払い、支払った量×2の盾。',(a,b)=>{const paid=payLife(a,3);gain(a,'shield',paid*2)},'normal','setup',['hp','shield']);
 add('bomb','火薬の小袋・改','💣',1,S,'敵に爆弾2。HPを2支払う。',(a,b)=>{gain(b,'bomb',2);payLife(a,2)},'normal','setup',['bomb','hp']);
 add('bomb','導火線・真','🧨',2,B,'攻撃力+2。自分に爆弾1。',(a,b)=>{gain(a,'power',2);gain(a,'bomb',1)},'normal','engine',['bomb','attack']);
 add('shield','薄い鉄板','🛡️',0,D,'HPが満タンなら盾6、それ以外は盾4。',(a,b)=>{gain(a,'shield',a.hp>=a.max?6:4)},'normal','defense',['shield']);
 add('shield','身代わりの札','🃏',2,D,'最大HPの5%（最大20）を支払い、支払った量×2の盾。',(a,b)=>{const paid=payLife(a,Math.min(20,pct(a.max,5)));gain(a,'shield',paid*2)},'normal','defense',['shield','hp']);
 add('grave','墓標の囁き','🪦',1,S,'捨て札から1枚回収し、HPを2回復。',(a,b)=>{recover(a,1);heal(a,2)},'normal','setup',['grave','heal']);
 add('grave','骸骨の誓い','💀',2,X,'捨て札の枚数（最大5）だけ最大HPを増やす。',(a,b)=>{growMax(a,Math.min(a.discard.length,5))},'normal','engine',['grave','grow']);
 add('chain','連鎖の拍動','⛓️',1,S,'前のカードが同じ種別なら盾4と1枚引く。',(a,b)=>{if(a.lastType===S){gain(a,'shield',4);draw(a,1)}},'normal','payoff',['chain','draw']);
 add('chain','鎖の一撃','🔗',2,A,'前のカードが攻撃なら9ダメージ、それ以外は4。',(a,b)=>{hit(a,b,a.lastType===A?9:4)},'normal','payoff',['chain','attack']);
 add('heal','小さな祈り・改','🙏',0,S,'HPを3回復。HPが満タンなら最大HP+1。',(a,b)=>{heal(a,3);if(a.hp>=a.max)growMax(a,1)},'normal','setup',['heal','grow']);
 add('heal','癒しの泉・改','⛲',2,X,'HPを6回復。HPが最大の半分以下ならさらに6回復。',(a,b)=>{heal(a,6);if(a.hp<=Math.floor(a.max/2))heal(a,6)},'normal','setup',['heal']);
 add('heat','火の粉','🔥',1,S,'熱2を得る。HPを1支払う。',(a,b)=>{gain(a,'heat',2);payLife(a,1)},'normal','setup',['heat','hp']);
 add('heat','焦げ付く鉄','♨️',2,D,'盾6。自分の熱1につき盾+1（最大+6）。',(a,b)=>{gain(a,'shield',6+Math.min(a.heat,6))},'normal','defense',['heat','shield']);
 add('frost','凍える息','❄️',1,A,'3ダメージ。敵の凍結×2（最大+6）。',(a,b)=>{hit(a,b,3+Math.min(b.frost*2,6))},'normal','payoff',['frost','attack']);
 add('frost','氷の封・改','🧊',2,S,'敵に凍結2。盾4。',(a,b)=>{gain(b,'frost',2);gain(a,'shield',4)},'normal','setup',['frost','shield']);
 add('charge','蓄積の刻','⏳',1,B,'充電2を得る。最大HP+2（HPは増やさない）。',(a,b)=>{gain(a,'charge',2);growMax(a,2,false)},'normal','setup',['charge','grow']);
 add('charge','雷鳴の準備','⚡',3,A,'充電を消費し、消費量（最大10）ダメージ。',(a,b)=>{hit(a,b,Math.min(spend(a,'charge',a.charge),10))},'normal','payoff',['charge','attack']);
 add('omen','兆しの眼','👁️',0,S,'予兆1を得る。HPを1回復。',(a,b)=>{gain(a,'omen',1);heal(a,1)},'normal','setup',['omen','heal']);
 add('omen','凶兆の札','📜',2,A,'予兆を最大2消費し、消費量×3ダメージ。',(a,b)=>{hit(a,b,spend(a,'omen',2)*3)},'normal','payoff',['omen','attack']);
 add('summon','小鬼の招集','👺',1,S,'幻獣を1体召喚。HPを2支払う。',(a,b)=>{summon(a,'beast',1);payLife(a,2)},'normal','setup',['summon','hp']);
 add('summon','群れの笛','📯',2,S,'幻獣を2体召喚。盾3。',(a,b)=>{summon(a,'beast',2);gain(a,'shield',3)},'normal','setup',['summon','shield']);
 add('rift','裂け目の囁き・改','🌀',1,S,'裂け目2を得る。捨て札から1枚回収。',(a,b)=>{gain(a,'rift',2);recover(a,1)},'normal','setup',['rift','draw']);
 add('numeric','割り算の札','➗',1,A,'HPが最大の4分の1以下なら12ダメージ、それ以外は4。',(a,b)=>{hit(a,b,a.hp<=Math.floor(a.max/4)?12:4)},'normal','payoff',['numeric','attack']);
 add('energy','魔力の欠片・改','💎',0,S,'魔力1を得る。HPを2支払う。',(a,b)=>{mana(a,1);payLife(a,2)},'normal','setup',['energy','hp']);

 // ---- rare (27) ----
 add('shield','最後の守り','🛡️',2,D,'HPが最大の4分の1以下なら盾20、それ以外は盾6。',(a,b)=>{gain(a,'shield',a.hp<=Math.floor(a.max/4)?20:6)},'rare','defense',['shield','hp']);
 add('heal','満潮の誓い','🌊',2,S,'最大HP+4（現在HPも+4）。HPを4回復。',(a,b)=>{growMax(a,4);heal(a,4)},'rare','setup',['heal','grow']);
 add('poison','毒の盃','🍷',2,S,'最大HPの10%（最大8）を支払い、払った量×2の毒を敵に与える。',(a,b)=>{const paid=payLife(a,Math.min(8,pct(a.max,10)));gain(b,'poison',paid*2)},'rare','setup',['poison','hp']);
 add('debt','借金の鎖','⛓️',1,X,'敵に借金4。自分の借金を最大20消費し、消費量×2の盾。',(a,b)=>{gain(b,'debt',4);const d=spend(a,'debt',20);gain(a,'shield',d*2)},'rare','engine',['debt','shield']);
 add('bomb','遅延爆雷','⏲️',3,S,'敵に爆弾4。HPが最大の半分以下なら爆弾3を追加。',(a,b)=>{gain(b,'bomb',4);if(a.hp<=Math.floor(a.max/2))gain(b,'bomb',3)},'rare','payoff',['bomb','hp']);
 add('grave','墓守の儀式','🕯️',2,S,'捨て札から最大2枚回収。回収1枚につきHP3回復。',(a,b)=>{const n=recover(a,2);heal(a,n*3)},'rare','setup',['grave','heal']);
 add('chain','連鎖の輪','🔗',2,A,'前のカードが攻撃ならHP2回復し7ダメージ、それ以外は3ダメージ。',(a,b)=>{const same=a.lastType===A;if(same)heal(a,2);hit(a,b,same?7:3)},'rare','payoff',['chain','attack']);
 add('heat','熱の交換','🌋',1,S,'熱を最大4消費し、消費量×2の攻撃力。',(a,b)=>{gain(a,'power',spend(a,'heat',4)*2)},'rare','engine',['heat','attack']);
 add('frost','氷柱の盾','🧊',3,D,'盾10。HPが最大の半分以下なら敵に凍結1。',(a,b)=>{gain(a,'shield',10);if(a.hp<=Math.floor(a.max/2))gain(b,'frost',1)},'rare','defense',['frost','shield']);
 add('charge','充填の大槌','🔨',3,B,'充電を最大30消費し、消費量だけ攻撃力+。',(a,b)=>{gain(a,'power',spend(a,'charge',30))},'rare','engine',['charge','attack']);
 add('omen','凶運の使い','🦅',2,S,'敵に予兆2。HPを3支払えたら2枚引く。',(a,b)=>{gain(b,'omen',2);if(payLife(a,3)>0)draw(a,2)},'rare','setup',['omen','draw']);
 add('summon','召喚の交渉','🤝',3,S,'精霊を2体召喚。HPが満タンなら盾6。',(a,b)=>{summon(a,'spirit',2);if(a.hp>=a.max)gain(a,'shield',6)},'rare','setup',['summon','shield']);
 add('rift','裂け目の一閃','🌠',2,A,'裂け目2を得て、6ダメージ。',(a,b)=>{gain(a,'rift',2);hit(a,b,6)},'rare','payoff',['rift','attack']);
 add('numeric','比率の刃','⚖️',3,A,'自分のHPが敵より多いなら10ダメージ、それ以外は5。',(a,b)=>{hit(a,b,a.hp>b.hp?10:5)},'rare','payoff',['numeric','attack']);
 add('energy','魔力還元','🔋',1,S,'魔力2を得る。HPを3支払えたら盾6。',(a,b)=>{mana(a,2);if(payLife(a,3)>0)gain(a,'shield',6)},'rare','setup',['energy','shield']);
 add('slayer','審判の一閃','🗡️',3,A,'敵の罪を最大20消費し、消費量×2の固定ダメージ。',(a,b)=>{force(b,spend(b,'sin',20)*2)},'rare','payoff',['sin','force']);
 add('fiend','魂の取引','🕸️',2,S,'HPを6支払い、支払った量だけ罪を得る。',(a,b)=>{const paid=payLife(a,6);gain(a,'sin',paid)},'rare','setup',['sin','hp']);
 add('blood','血の綱','🩸',2,S,'HPを4支払えたら盾8と1枚引く。',(a,b)=>{if(payLife(a,4)>0){gain(a,'shield',8);draw(a,1)}},'rare','setup',['hp','shield','draw']);
 add('poison','毒霧','🌫️',3,S,'敵に毒4。自分に毒2。',(a,b)=>{gain(b,'poison',4);gain(a,'poison',2)},'rare','setup',['poison']);
 add('bomb','火薬庫','🏚️',4,X,'自分に爆弾3。HPを6支払えたら攻撃力+4。',(a,b)=>{gain(a,'bomb',3);if(payLife(a,6)>0)gain(a,'power',4)},'rare','engine',['bomb','hp','attack']);
 add('shield','盾の誓約','📜',2,D,'HPを最大の10%（最大8）支払い、盾6＋支払った量。',(a,b)=>{const paid=payLife(a,Math.min(8,pct(a.max,10)));gain(a,'shield',6+paid)},'rare','defense',['shield','hp']);
 add('grave','墓場の掘削','⛏️',1,S,'捨て札から最大2枚回収。盾2。',(a,b)=>{recover(a,2);gain(a,'shield',2)},'rare','setup',['grave','shield']);
 add('heal','祈りの連鎖','📿',3,B,'HPを5回復。前のカードが強化なら、さらにHP5回復と最大HP+2。',(a,b)=>{heal(a,5);if(a.lastType===B){heal(a,5);growMax(a,2)}},'rare','payoff',['heal','grow']);
 add('frost','凍結の牙','🐺',2,A,'敵に凍結2。6ダメージ。敵の凍結が4以上なら+6。',(a,b)=>{gain(b,'frost',2);hit(a,b,6+(b.frost>=4?6:0))},'rare','payoff',['frost','attack']);
 add('charge','充電の蓄え・改','🔌',2,D,'充電3を得る。盾（充電×1、最大10）。',(a,b)=>{gain(a,'charge',3);gain(a,'shield',Math.min(a.charge,10))},'rare','defense',['charge','shield']);
 add('energy','魔力還し','♻️',0,S,'魔力1を得る。HPを1支払えたら魔力1を追加。',(a,b)=>{mana(a,1);if(payLife(a,1)>0)mana(a,1)},'rare','setup',['energy','hp']);
 add('slayer','罪喰らい','🦷',4,X,'敵の罪を最大30消費し、消費量×2の盾。',(a,b)=>{gain(a,'shield',spend(b,'sin',30)*2)},'rare','engine',['sin','shield']);

 // ---- epic (22) ----
 add('blood','血の契約','🩸',2,S,'最大HPの20%（最大30）を支払い、支払った量×2の盾。',(a,b)=>{const paid=payLife(a,Math.min(30,pct(a.max,20)));gain(a,'shield',paid*2)},'epic','setup',['hp','shield']);
 add('poison','猛毒の宴','🍄',4,A,'敵の毒を全て消費し、消費量×2の攻撃（最大60）。',(a,b)=>{hit(a,b,Math.min(spend(b,'poison',b.poison)*2,60))},'epic','payoff',['poison','attack']);
 add('debt','負債の天秤','⚖️',3,D,'自分の借金を最大20消費し、消費量×4の盾。消費量（最大10）だけHP回復。',(a,b)=>{const d=spend(a,'debt',20);gain(a,'shield',d*4);heal(a,Math.min(d,10))},'epic','defense',['debt','shield','heal']);
 add('bomb','爆縮','💥',4,A,'敵の爆弾を全て消費し、消費量×6ダメージ（最大48）。',(a,b)=>{hit(a,b,Math.min(spend(b,'bomb',b.bomb)*6,48))},'epic','payoff',['bomb','attack']);
 add('shield','鉄壁の誓い','🏰',3,D,'盾20。HPが最大の半分以下なら最大HPの10%（最大30）の盾を追加。',(a,b)=>{gain(a,'shield',20);if(a.hp<=Math.floor(a.max/2))gain(a,'shield',Math.min(30,pct(a.max,10)))},'epic','defense',['shield']);
 add('grave','墓所の大鐘','🔔',3,S,'捨て札から最大4枚回収し、回収1枚につき盾4。',(a,b)=>{const n=recover(a,4);gain(a,'shield',n*4)},'epic','setup',['grave','shield']);
 add('chain','連鎖の雷','🌩️',2,A,'前のカードが攻撃ならHP2を支払い14ダメージ、それ以外は5ダメージ。',(a,b)=>{const same=a.lastType===A;if(same)payLife(a,2);hit(a,b,same?14:5)},'epic','payoff',['chain','attack']);
 add('heal','不滅の泉','⛲',4,X,'最大HP+8（現在HPも+8）。HPを8回復。',(a,b)=>{growMax(a,8);heal(a,8)},'epic','setup',['heal','grow']);
 add('heat','灼熱の心臓・改','❤️‍🔥',3,X,'自分の熱を最大30消費し、消費量×2の固定ダメージ。',(a,b)=>{force(b,spend(a,'heat',30)*2)},'epic','payoff',['heat','force']);
 add('frost','氷極の果て','🌨️',4,A,'敵に凍結4。10ダメージ。敵の凍結×2（最大+10）。',(a,b)=>{gain(b,'frost',4);hit(a,b,10+Math.min(b.frost*2,10))},'epic','payoff',['frost','attack']);
 add('charge','充填された一撃','🌀',2,A,'充電を最大8消費し、消費量×2+4ダメージ。',(a,b)=>{hit(a,b,4+spend(a,'charge',8)*2)},'epic','payoff',['charge','attack']);
 add('omen','凶星の導き','🌟',3,B,'予兆を最大10消費し、消費量だけ攻撃力+、消費量×3の盾。',(a,b)=>{const s=spend(a,'omen',10);gain(a,'power',s);gain(a,'shield',s*3)},'epic','engine',['omen','attack','shield']);
 add('summon','群れの王','👑',5,S,'幻獣を3体召喚。眷属の総数×2の盾（最大24）。',(a,b)=>{summon(a,'beast',3);gain(a,'shield',Math.min(summonCount(a),12)*2)},'epic','setup',['summon','shield']);
 add('rift','裂けた世界','🌌',3,S,'裂け目を最大10消費し、消費量×3のHP回復（最大30）。',(a,b)=>{heal(a,spend(a,'rift',10)*3)},'epic','engine',['rift','heal']);
 add('numeric','半分の理','☯️',2,A,'自分のHPが敵より少ないなら14ダメージ、そうでなければ6。',(a,b)=>{hit(a,b,a.hp<b.hp?14:6)},'epic','payoff',['numeric','attack']);
 add('energy','魔導の循環','🌀',2,S,'最大HPの20%（最大20）を支払い、支払った量（最大6）の魔力を得る。',(a,b)=>{const paid=payLife(a,Math.min(20,pct(a.max,20)));mana(a,Math.min(6,paid))},'epic','engine',['energy','hp']);
 add('slayer','審判の鐘・改','🛎️',4,A,'10ダメージに、敵の罪（最大60）の半分（切り捨て）を追加。',(a,b)=>{hit(a,b,10+Math.floor(spend(b,'sin',60)/2))},'epic','payoff',['sin','attack']);
 add('fiend','魂喰い','👻',3,A,'HPを最大10支払い、支払った量×2の攻撃。',(a,b)=>{hit(a,b,payLife(a,10)*2)},'epic','payoff',['hp','attack']);
 add('blood','血煙の舞・改','🌺',3,A,'失ったHPの半分（最大20）に4を加えてダメージ。',(a,b)=>{hit(a,b,Math.min(20,Math.floor(lostHP(a)/2))+4)},'epic','payoff',['hp','attack']);
 add('shield','盾の聖域','🕊️',4,D,'盾を最大20消費し、消費量の半分（切り捨て）だけHP回復。盾10。',(a,b)=>{heal(a,Math.floor(spend(a,'shield',20)/2));gain(a,'shield',10)},'epic','defense',['shield','heal']);
 add('heal','巨木の再生','🌳',5,X,'最大HP+15（現在HPも+15）。HPを15回復。',(a,b)=>{growMax(a,15);heal(a,15)},'epic','setup',['heal','grow']);
 add('summon','竜の逆鱗・改','🐉',4,S,'竜を2体召喚。HPを10支払う。',(a,b)=>{summon(a,'dragon',2);payLife(a,10)},'epic','setup',['summon','hp']);

 // ---- legend (18) ----
 add('blood','満身の誇り','🏅',4,B,'最大HPの30%（最大60）だけ攻撃力+。',(a,b)=>{gain(a,'power',Math.min(60,pct(a.max,30)))},'legend','engine',['hp','attack']);
 add('blood','血の儀式','🩸',5,X,'最大HPの40%（最大60）を支払い、払った量×2の攻撃（最大120）。',(a,b)=>{const paid=payLife(a,Math.min(60,pct(a.max,40)));hit(a,b,Math.min(paid*2,120))},'legend','payoff',['hp','attack']);
 add('poison','毒の王冠','👑',6,S,'自分の毒を全て消費し、消費量×2の盾（消費量30まで）。消費量（最大20）だけ最大HPを増やす。',(a,b)=>{const p=spend(a,'poison',a.poison);gain(a,'shield',Math.min(p,30)*2);growMax(a,Math.min(p,20),false)},'legend','engine',['poison','shield','grow']);
 add('debt','借金の神殿','🏛️',5,D,'自分の借金を最大30消費し、消費量×3の盾（最大90）。',(a,b)=>{const d=spend(a,'debt',30);gain(a,'shield',d*3)},'legend','defense',['debt','shield']);
 add('bomb','星落とし','☄️',7,A,'敵に爆弾5を与え、敵の爆弾を全て消費して消費量×4ダメージ（最大100）。',(a,b)=>{gain(b,'bomb',5);hit(a,b,Math.min(spend(b,'bomb',b.bomb)*4,100))},'legend','payoff',['bomb','attack']);
 add('shield','不落の城','🏯',6,D,'盾30。最大HP+10（現在HPも+10）。',(a,b)=>{gain(a,'shield',30);growMax(a,10)},'legend','defense',['shield','grow']);
 add('grave','冥界からの帰還','🌑',6,S,'捨て札から最大5枚回収。回収1枚につき最大HP+2（現在HPも）。',(a,b)=>{const n=recover(a,5);growMax(a,n*2)},'legend','setup',['grave','grow']);
 add('chain','連鎖の嵐','🌪️',5,A,'前のカードが攻撃なら30ダメージ、それ以外は12。',(a,b)=>{hit(a,b,a.lastType===A?30:12)},'legend','payoff',['chain','attack']);
 add('heat','火山の鼓動','🌋',6,S,'自分の熱を最大50消費し、消費量×3の攻撃力。',(a,b)=>{gain(a,'power',spend(a,'heat',50)*3)},'legend','engine',['heat','attack']);
 add('frost','永久凍土・真','🏔️',4,A,'敵に凍結5。敵の凍結が10以上なら60の固定ダメージ、それ以外は10ダメージ。',(a,b)=>{gain(b,'frost',5);if(b.frost>=10)force(b,60);else hit(a,b,10)},'legend','payoff',['frost','force']);
 add('charge','雷神の太鼓','🥁',7,X,'充電を全て消費し、消費量×4ダメージ（最大100）と、消費量（最大25）×2の盾。',(a,b)=>{const c=spend(a,'charge',a.charge);hit(a,b,Math.min(c*4,100));gain(a,'shield',Math.min(c,25)*2)},'legend','payoff',['charge','shield','attack']);
 add('omen','運命の導き','🧭',5,B,'予兆を最大20消費し、消費量だけ攻撃力+と最大HP+（回復はしない）。',(a,b)=>{const s=spend(a,'omen',20);gain(a,'power',s);growMax(a,s,false)},'legend','engine',['omen','attack','grow']);
 add('summon','百鬼夜行・改','🎭',8,S,'幻獣・不死者・精霊を各2体召喚。',(a,b)=>{summon(a,'beast',2);summon(a,'undead',2);summon(a,'spirit',2)},'legend','setup',['summon']);
 add('rift','時空断層','🕳️',6,A,'裂け目を全て消費し、消費量×5ダメージ（最大100）。',(a,b)=>{hit(a,b,Math.min(spend(a,'rift',a.rift)*5,100))},'legend','payoff',['rift','attack']);
 add('numeric','黄金比','✨',4,A,'自分のHPが最大の半分以上なら40ダメージ、それ以外は8。',(a,b)=>{hit(a,b,a.hp>=a.max/2?40:8)},'legend','payoff',['numeric','attack']);
 add('energy','魔力の奔流・改','🌊',3,S,'魔力を最大20消費し、消費量×2の盾と、消費量の攻撃力+。',(a,b)=>{const k=spend(a,'energy',20);gain(a,'shield',k*2);gain(a,'power',k)},'legend','engine',['energy','shield','attack']);
 add('slayer','罪の矢','🏹',6,A,'敵の罪を全て消費し、消費量×2の貫通攻撃（最大60）。',(a,b)=>{hit(a,b,Math.min(spend(b,'sin',b.sin)*2,60),true)},'legend','payoff',['sin','pierce','attack']);
 add('fiend','邪神の供物','🩸',7,S,'最大HPの25%（最大40）を支払い、その量の罪と、その2倍の盾。',(a,b)=>{const paid=payLife(a,Math.min(40,pct(a.max,25)));gain(a,'sin',paid);gain(a,'shield',paid*2)},'legend','setup',['sin','shield','hp']);

 // ---- mythic / LR (5) ----
 add('heal','不滅の大聖堂','⛪',10,X,'最大HPを30%（最大+100）増やし、HPを全回復。',(a,b)=>{growMax(a,Math.min(100,pct(a.max,30)));heal(a,a.max)},'mythic','payoff',['heal','grow']);
 add('blood','血の業火','🔥',9,A,'最大HPの50%（最大100）を支払い、払った量×2の攻撃（最大150）。',(a,b)=>{const paid=payLife(a,Math.min(100,pct(a.max,50)));hit(a,b,Math.min(paid*2,150))},'mythic','payoff',['hp','attack']);
 add('fiend','深淵の心臓','🫀',12,X,'最大HPの40%（最大80）を支払い罪を得る。自分の罪を全て消費（最大120）の固定ダメージ。',(a,b)=>{const paid=payLife(a,Math.min(80,pct(a.max,40)));gain(a,'sin',paid);force(b,spend(a,'sin',120))},'mythic','payoff',['sin','hp','force']);
 add('shield','鉄壁の大聖堂','🏰',10,D,'盾60。最大HP+30（現在HPも+30）。HPを30回復。',(a,b)=>{gain(a,'shield',60);growMax(a,30);heal(a,30)},'mythic','defense',['shield','grow','heal']);
 add('heat','太陽神の再臨','☀️',11,S,'自分の熱を最大30消費し、消費量×4の固定ダメージ（最大120）と、消費量×2のHP回復（最大60）。',(a,b)=>{const k=spend(a,'heat',30);force(b,k*4);heal(a,k*2)},'mythic','payoff',['heat','force','heal']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
