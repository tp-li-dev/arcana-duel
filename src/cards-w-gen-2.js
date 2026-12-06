/* 百花繚乱篇 cards-w-gen-2 (汎用・魔力コスト操作): 100 cards, edition 'wave'.
 * Focus: 魔力・コスト操作（コスト軽減の返還、次の札の実質無料化、魔力の借用と返済、上限突破）。
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Costs: normal 0-3, rare 0-4, epic 1-6, legend 4-9, mythic 9-12.
 * Only CONTRACT.md helpers and existing status fields (energy, tax, boost, cap via mana) are used.
 * "次の札を無料に" is modelled as refunding the cheapest card in hand (max cap in description).
 * No recursion, no new fighter fields, no U type. Every variable term is capped in the description.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('energy','小銭の還元','🪙',0,S,'手札で最も安い札のコスト分の魔力を返す（最大2）。',(a,b)=>{mana(a,Math.min(2,a.hand.length?Math.min(...a.hand.map(i=>cards[i].cost)):0));},'normal','setup',['energy','refund']);
 add('debt','魔力の立て替え','🧾',1,S,'魔力2を得る。次ターンの魔力-2。',(a,b)=>{gain(a,'energy',2);gain(a,'tax',2);},'normal','setup',['energy','tax']);
 add('blood','血の両替・真','🩸',0,S,'HPを2支払う（1未満にはならない）。支払った量だけ魔力を得る。',(a,b)=>{const p=payLife(a,2);mana(a,p);},'normal','setup',['lifecost','energy']);
 add('bomb','導火の魔石','💣',1,S,'魔力1を得る。自分に爆弾1。',(a,b)=>{mana(a,1);gain(a,'bomb',1);},'normal','setup',['energy','bomb']);
 add('shield','重ね借りの盾','🛡️',1,D,'盾4。次ターンの魔力-1。',(a,b)=>{gain(a,'shield',4);gain(a,'tax',1);},'normal','defense',['shield','tax']);
 add('grave','墓場の契約','⚰️',1,S,'捨て札1枚につき魔力1を得る（最大3）。',(a,b)=>{mana(a,Math.min(3,a.discard.length));},'normal','setup',['discard','energy']);
 add('chain','連鎖の余剰','⛓️',2,A,'敵に4ダメージ。前の札が攻撃なら魔力2を得る。',(a,b)=>{hit(a,b,4);if(a.lastType===A)mana(a,2);},'normal','setup',['attack','energy']);
 add('heal','微かな再生','💚',1,S,'HPを3回復。魔力1を得る。',(a,b)=>{heal(a,3);mana(a,1);},'normal','setup',['heal','energy']);
 add('heat','熱の帳簿','🌡️',1,S,'自分に熱2。魔力2を得る。',(a,b)=>{gain(a,'heat',2);mana(a,2);},'normal','setup',['heat','energy']);
 add('frost','凍てつく両替','❄️',0,S,'自分に凍結1。魔力1を得る。',(a,b)=>{gain(a,'frost',1);mana(a,1);},'normal','setup',['frost','energy']);
 add('charge','蓄電の前借り','⚡',2,S,'魔力3を得る。自分に蓄電2。',(a,b)=>{mana(a,3);gain(a,'charge',2);},'normal','setup',['charge','energy']);
 add('omen','予兆の余白','🔮',0,S,'次ターンの魔力+1。魔力1を得る。',(a,b)=>{gain(a,'boost',1);mana(a,1);},'normal','setup',['omen','boost']);
 add('summon','小さな使い魔・真','🐾',1,S,'幻獣1体を召喚。魔力1を得る。',(a,b)=>{summon(a,'beast',1);mana(a,1);},'normal','setup',['summon','energy']);
 add('rift','裂け目の財布','🕳️',1,S,'魔力2を得る。自分に裂け目1。',(a,b)=>{mana(a,2);gain(a,'rift',1);},'normal','setup',['rift','energy']);
 add('numeric','端数の計算','🧮',1,S,'残り魔力の半分（最大5）を固定ダメージで敵に与える。',(a,b)=>{force(b,Math.min(5,Math.floor(a.energy/2)));},'normal','payoff',['force','energy']);
 add('shield','魔力の分割払い','🧱',2,D,'魔力を最大3消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'energy',3));},'normal','defense',['energy','shield']);
 add('slayer','罪の値引き','🔆',1,S,'敵に罪2を刻む。魔力1を得る。',(a,b)=>{gain(b,'sin',2);mana(a,1);},'normal','setup',['sin','energy']);
 add('fiend','負の両替','🖤',1,S,'自分に罪2。魔力2を得る。',(a,b)=>{gain(a,'sin',2);mana(a,2);},'normal','setup',['sin','energy']);
 add('poison','毒の前払い','🧪',1,S,'敵に毒2。魔力1を得る。',(a,b)=>{gain(b,'poison',2);mana(a,1);},'normal','setup',['poison','energy']);
 add('grave','骨の値引き','🦴',0,S,'自分の捨て札を1枚回収し、魔力1を得る。',(a,b)=>{recover(a,1);mana(a,1);},'normal','setup',['discard','energy']);
 add('heal','癒やしの備蓄','🌿',2,S,'HPを2回復。次ターンの魔力+1。',(a,b)=>{heal(a,2);gain(a,'boost',1);},'normal','setup',['heal','boost']);
 add('blood','血染めの支払い','🩸',2,A,'HPを3支払う（1未満にはならない）。敵に支払い量×2のダメージ（最大12）。魔力1を得る。',(a,b)=>{const p=payLife(a,3);hit(a,b,Math.min(12,p*2));mana(a,1);},'normal','payoff',['lifecost','attack']);
 add('chain','鎖の数珠','📿',0,S,'前の札がスペルなら魔力1。違えば盾2。',(a,b)=>{if(a.lastType===S)mana(a,1);else gain(a,'shield',2);},'normal','setup',['chain','energy']);
 add('bomb','爆薬の見積もり','💥',2,S,'自分の爆弾を全て消費し、消費量の魔力を得る（最大6）。',(a,b)=>{mana(a,Math.min(6,spend(a,'bomb',a.bomb||0)));},'normal','payoff',['bomb','energy']);
 add('frost','氷の差し引き','🧊',2,A,'敵の凍結1につき魔力1を得る（最大3）。敵に凍結2と3ダメージ。',(a,b)=>{mana(a,Math.min(3,b.frost||0));gain(b,'frost',2);hit(a,b,3);},'normal','payoff',['frost','attack','energy']);
 add('numeric','浪費の分配','🎁',1,S,'魔力を3消費し、消費量の半分（切捨て）を固定ダメージで敵に与える。',(a,b)=>{force(b,Math.floor(spend(a,'energy',3)/2));},'normal','payoff',['energy','force']);
 add('summon','召喚の割引','🪶',1,S,'精霊1体を召喚。次ターンの魔力-1。魔力1を得る。',(a,b)=>{summon(a,'spirit',1);gain(a,'tax',1);mana(a,1);},'normal','setup',['summon','tax']);
 add('debt','借金の前倒し','📑',3,S,'自分に借金5。魔力5を得る。次ターンの魔力-3。',(a,b)=>{gain(a,'debt',5);mana(a,5);gain(a,'tax',3);},'normal','setup',['debt','energy','tax']);

 // ---- rare 27 (cost 0-4) ----
 add('energy','手札の余剰金','💰',2,S,'手札1枚につき魔力1を得る（最大4）。',(a,b)=>{mana(a,Math.min(4,a.hand.length));},'rare','payoff',['energy','hand']);
 add('debt','借金の立替払い','🏦',2,S,'借金を最大4消費し、消費量の魔力を得る。',(a,b)=>{mana(a,spend(a,'debt',4));},'rare','payoff',['debt','energy']);
 add('blood','血の日当','🩸',1,S,'HPを4支払う（1未満にはならない）。支払い量の半分（切捨て）の魔力を得る。',(a,b)=>{const p=payLife(a,4);mana(a,Math.floor(p/2));},'rare','setup',['lifecost','energy']);
 add('bomb','二重の導火線','🧨',2,S,'自分に爆弾2。魔力2を得る。以後、自分が札を使うたび魔力1。',(a,b)=>{gain(a,'bomb',2);mana(a,2);rule(a,'card','mana',1);},'rare','engine',['bomb','rule']);
 add('shield','盾の両替・改','🪙',1,D,'盾を最大5消費し、消費量の魔力を得る。',(a,b)=>{mana(a,spend(a,'shield',5));},'rare','defense',['shield','energy']);
 add('grave','墓の貸し出し','🪦',2,S,'捨て札の枚数（最大4）の魔力を得る。以後、自分が捨てるたび魔力1。',(a,b)=>{mana(a,Math.min(4,a.discard.length));rule(a,'discard','mana',1);},'rare','engine',['discard','rule']);
 add('chain','連鎖の帯','🎗️',1,S,'前の札がスペルなら魔力2。攻撃なら敵に2ダメージ。',(a,b)=>{if(a.lastType===S)mana(a,2);else if(a.lastType===A)hit(a,b,2);},'rare','setup',['chain','energy']);
 add('heal','再生の利息','🌱',2,S,'再生2を得る。魔力1を得る。次ターンの魔力+1。',(a,b)=>{gain(a,'regen',2);mana(a,1);gain(a,'boost',1);},'rare','setup',['heal','regen']);
 add('heat','熱の両替所','♨️',3,S,'自分の熱を全て消費し、消費量の半分（切捨て）の魔力を得る。',(a,b)=>{mana(a,Math.floor(spend(a,'heat',a.heat||0)/2));},'rare','payoff',['heat','energy']);
 add('frost','凍土の蓄え','🏔️',2,D,'自分に凍結2。盾5。次ターンの魔力+2。',(a,b)=>{gain(a,'frost',2);gain(a,'shield',5);gain(a,'boost',2);},'rare','defense',['frost','shield','boost']);
 add('charge','蓄電池の増設','🔋',3,S,'自分の蓄電を最大5消費し、消費量の魔力を得る。',(a,b)=>{mana(a,spend(a,'charge',5));},'rare','payoff',['charge','energy']);
 add('omen','予兆の換金','🎴',3,S,'自分の予兆を全て消費し、消費量の魔力を得る（最大6）。',(a,b)=>{mana(a,Math.min(6,spend(a,'omen',a.omen||0)));},'rare','payoff',['omen','energy']);
 add('rift','裂け目の上限','🌀',3,S,'次ターンの魔力+3。自分に裂け目2。',(a,b)=>{gain(a,'boost',3);gain(a,'rift',2);},'rare','setup',['rift','boost']);
 add('summon','幻獣の小銭入れ','🦌',2,S,'幻獣2体を召喚。次ターンの魔力-2。魔力2を得る。',(a,b)=>{summon(a,'beast',2);gain(a,'tax',2);mana(a,2);},'rare','setup',['summon','tax']);
 add('numeric','割り算の一撃','➗',2,A,'残り魔力の半分（切上げ）を消費し、消費量を固定ダメージ（最大10）。',(a,b)=>{force(b,Math.min(10,spend(a,'energy',Math.ceil(a.energy/2))));},'rare','payoff',['energy','force']);
 add('slayer','罪の割賦','📜',2,S,'敵に罪3を刻む。魔力を最大2消費し、消費量と同じ罪を敵に加える。',(a,b)=>{gain(b,'sin',3);gain(b,'sin',spend(a,'energy',2));},'rare','setup',['sin','energy']);
 add('fiend','負債の値引き','🕯️',1,S,'自分に借金4。次ターンの魔力+2。',(a,b)=>{gain(a,'debt',4);gain(a,'boost',2);},'rare','setup',['debt','boost']);
 add('poison','毒の帳消し','🧴',2,S,'敵の毒を最大4消費し、消費量の魔力を得る。',(a,b)=>{mana(a,spend(b,'poison',4));},'rare','payoff',['poison','energy']);
 add('energy','魔力の差し替え','🔄',3,S,'自分の魔力を3消費し、敵に3ダメージ。魔力を2得る。',(a,b)=>{spend(a,'energy',3);hit(a,b,3);mana(a,2);},'rare','payoff',['energy','attack']);
 add('heal','微笑みの返却','😊',1,S,'HPを4回復。次ターンの魔力-1。',(a,b)=>{heal(a,4);gain(a,'tax',1);},'rare','setup',['heal','tax']);
 add('shield','盾の余熱','🔥',1,D,'盾3。盾の現在値の3分の1（最大3）の魔力を得る。',(a,b)=>{gain(a,'shield',3);mana(a,Math.min(3,Math.floor(a.shield/3)));},'rare','defense',['shield','energy']);
 add('blood','血の割増','🗡️',3,A,'HPを3支払う（1未満にはならない）。敵に支払い量×3の固定ダメージ（最大18）。',(a,b)=>{force(b,Math.min(18,payLife(a,3)*3));},'rare','payoff',['lifecost','force']);
 add('debt','負債の回転','🔁',2,S,'借金を3消費し、消費量だけ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'debt',3));},'rare','defense',['debt','shield']);
 add('energy','手札の両替・真','💱',2,S,'手札を1枚捨て、魔力2を得る。',(a,b)=>{toss(a,1);mana(a,2);},'rare','setup',['energy','discard']);
 add('charge','充電の札束','💵',1,S,'蓄電1を得る。魔力2を得る。',(a,b)=>{gain(a,'charge',1);mana(a,2);},'rare','setup',['charge','energy']);
 add('chain','連鎖の利息','📈',4,A,'前の札が攻撃なら敵に6ダメージ。それ以外なら魔力3を得る。',(a,b)=>{if(a.lastType===A)hit(a,b,6);else mana(a,3);},'rare','payoff',['chain','attack']);
 add('slayer','神殺しの値引き','🏷️',3,S,'敵の罪を最大4消費し、消費量の魔力を得る。',(a,b)=>{mana(a,spend(b,'sin',4));},'rare','payoff',['sin','energy']);

 // ---- epic 22 (cost 1-6) ----
 add('energy','魔力の大取引','🏪',4,S,'魔力を最大6消費し、消費量を固定ダメージ。消費量が4以上なら魔力3を得る。',(a,b)=>{const s=spend(a,'energy',6);force(b,s);if(s>=4)mana(a,3);},'epic','payoff',['energy','force']);
 add('debt','借金の利ざや','💹',3,S,'借金を最大8消費し、消費量の半分（切捨て）の魔力と同量の盾を得る。',(a,b)=>{const d=spend(a,'debt',8);const h=Math.floor(d/2);mana(a,h);gain(a,'shield',h);},'epic','payoff',['debt','energy','shield']);
 add('blood','血の貸借','🩸',2,S,'HPを5支払う（1未満にはならない）。支払い量と同じ魔力と盾を得る。',(a,b)=>{const p=payLife(a,5);mana(a,p);gain(a,'shield',p);},'epic','setup',['lifecost','energy','shield']);
 add('bomb','爆薬の前借り','🧯',4,S,'次ターンの魔力+3。自分に爆弾4。',(a,b)=>{gain(a,'boost',3);gain(a,'bomb',4);},'epic','setup',['bomb','boost']);
 add('shield','盾の両替所','🏛️',4,D,'盾を全て消費し、消費量の半分（切捨て・最大12）を魔力に変える。',(a,b)=>{mana(a,Math.min(12,Math.floor(spend(a,'shield',a.shield||0)/2)));},'epic','payoff',['shield','energy']);
 add('grave','墓所の財源','⛰️',3,S,'捨て札を最大6回収し、回収枚数と同じ魔力を得る。',(a,b)=>{const n=recover(a,Math.min(6,a.discard.length));mana(a,n);},'epic','payoff',['discard','energy']);
 add('chain','連鎖の金庫','🏦',3,A,'前の札が攻撃なら敵に8ダメージ。それ以外なら魔力4を得る。',(a,b)=>{if(a.lastType===A)hit(a,b,8);else mana(a,4);},'epic','payoff',['chain','attack']);
 add('heal','生命の換金','💎',3,S,'HPを最大5支払い（1未満にはならない）。支払い量×2の魔力（上限8）。',(a,b)=>{mana(a,Math.min(8,payLife(a,5)*2));},'epic','payoff',['lifecost','energy']);
 add('heat','熱量の還元','🌋',2,S,'自分の熱を全て消費し、消費量の魔力を得る（最大8）。',(a,b)=>{mana(a,Math.min(8,spend(a,'heat',a.heat||0)));},'epic','payoff',['heat','energy']);
 add('frost','凍結の貸付','🧊',3,S,'敵に凍結3。魔力1を得る。次ターンの魔力+2。',(a,b)=>{gain(b,'frost',3);mana(a,1);gain(a,'boost',2);},'epic','setup',['frost','boost']);
 add('charge','蓄電の上限','🌩️',5,S,'蓄電を全て消費し、消費量の魔力を得る（最大10）。次ターンの魔力+2。',(a,b)=>{mana(a,Math.min(10,spend(a,'charge',a.charge||0)));gain(a,'boost',2);},'epic','payoff',['charge','energy','boost']);
 add('omen','予兆の余剰','🌙',3,S,'予兆を全て消費し、消費量×2の固定ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,spend(a,'omen',a.omen||0)*2));},'epic','payoff',['omen','force']);
 add('summon','幻獣の大財布','🐗',5,S,'幻獣3体を召喚。次ターンの魔力-2。魔力を5得る。',(a,b)=>{summon(a,'beast',3);gain(a,'tax',2);mana(a,5);},'epic','setup',['summon','energy']);
 add('rift','裂け目の借用','🌑',3,S,'裂け目を全て消費し、消費量の魔力を得る（最大8）。次ターンの魔力-2。',(a,b)=>{mana(a,Math.min(8,spend(a,'rift',a.rift||0)));gain(a,'tax',2);},'epic','payoff',['rift','energy','tax']);
 add('numeric','桁上がりの一撃','🔢',4,A,'残り魔力×2の攻撃（最大20）。',(a,b)=>{hit(a,b,Math.min(20,a.energy*2));},'epic','payoff',['energy','attack']);
 add('slayer','罪の値札','🏷️',4,S,'敵の罪を最大6消費し、消費量の魔力を得る。敵に罪2。',(a,b)=>{mana(a,spend(b,'sin',6));gain(b,'sin',2);},'epic','payoff',['sin','energy']);
 add('fiend','負の財布','👛',4,S,'自分に罪3と借金3。魔力4を得る。',(a,b)=>{gain(a,'sin',3);gain(a,'debt',3);mana(a,4);},'epic','setup',['sin','debt','energy']);
 add('poison','毒の両替・改','⚗️',3,S,'敵の毒を最大6消費し、消費量の半分の魔力を得る。消費量の半分の盾を剥ぐ。',(a,b)=>{const q=spend(b,'poison',6);mana(a,Math.floor(q/2));spend(b,'shield',Math.floor(q/2));},'epic','payoff',['poison','energy']);
 add('shield','盾の前借り','🪨',2,D,'盾6。次ターンの魔力-2。自分に借金2。',(a,b)=>{gain(a,'shield',6);gain(a,'tax',2);gain(a,'debt',2);},'epic','defense',['shield','tax']);
 add('heal','再生の両替','🌺',4,S,'再生を最大5消費し、消費量だけHP回復。同量の魔力（上限5）を得る。',(a,b)=>{const r=spend(a,'regen',5);heal(a,r);mana(a,Math.min(5,r));},'epic','payoff',['regen','energy']);
 add('bomb','爆弾の値札','💣',4,S,'自分の爆弾を全て消費し、消費量×2の固定ダメージ（最大24）。',(a,b)=>{force(b,Math.min(24,spend(a,'bomb',a.bomb||0)*2));},'epic','payoff',['bomb','force']);
 add('energy','魔力の上限解放','🌅',5,S,'次ターンの魔力上限+4。魔力を4得る。以後、自分が札を使うたび盾1。',(a,b)=>{gain(a,'boost',4);mana(a,4);rule(a,'card','shield',1);},'epic','engine',['energy','boost','rule']);

 // ---- legend 18 (cost 4-9, UR) ----
 add('debt','魔力の大貸付','🏧',5,S,'魔力を5得る。次ターンの魔力-4。以後、自分のターン開始時に魔力1。',(a,b)=>{mana(a,5);gain(a,'tax',4);rule(a,'start','mana',1);},'legend','engine',['debt','energy','rule']);
 add('fiend','負の天秤','⚖️',6,A,'自分の借金を全て消費し、消費量の固定ダメージ（最大30）。',(a,b)=>{force(b,Math.min(30,spend(a,'debt',a.debt||0)));},'legend','payoff',['debt','force']);
 add('blood','流血の契約','📕',4,S,'HPを最大8支払い（1未満にはならない）。支払い量×2の魔力を得る。敵の盾を支払い量剥ぐ。',(a,b)=>{const p=payLife(a,8);mana(a,p*2);spend(b,'shield',p);},'legend','payoff',['lifecost','energy']);
 add('bomb','爆心地','☢️',7,S,'自分の爆弾を全て消費し、消費量×3の固定ダメージ（最大45）。消費量と同じ魔力（最大9）。',(a,b)=>{const q=spend(a,'bomb',a.bomb||0);force(b,Math.min(45,q*3));mana(a,Math.min(9,q));},'legend','payoff',['bomb','force','energy']);
 add('omen','天井の予兆','🌌',4,D,'盾10。魔力を3得る。次ターンの魔力+2。',(a,b)=>{gain(a,'shield',10);mana(a,3);gain(a,'boost',2);},'legend','defense',['shield','boost']);
 add('grave','墓の大宴','🎭',6,S,'捨て札を最大10枚回収し、回収枚数と同じ魔力を得る（最大10）。',(a,b)=>{const n=recover(a,Math.min(10,a.discard.length));mana(a,Math.min(10,n));},'legend','payoff',['discard','energy']);
 add('chain','連鎖の大鐘・改','🔔',5,A,'前の札が攻撃なら敵に16ダメージ。それ以外なら魔力6を得る。',(a,b)=>{if(a.lastType===A)hit(a,b,16);else mana(a,6);},'legend','payoff',['chain','attack']);
 add('heal','生命の大還流','🌳',6,S,'HPを12回復。魔力を全て消費し、消費量だけHP回復（最大30）。',(a,b)=>{heal(a,12);const q=spend(a,'energy',a.energy);heal(a,Math.min(30,q));},'legend','payoff',['heal','energy']);
 add('frost','凍土の王冠','👑',6,A,'敵の凍結1につき固定1ダメージ（最大20）。敵に凍結6。',(a,b)=>{const f=b.frost||0;force(b,Math.min(20,f));gain(b,'frost',6);},'legend','payoff',['frost','force']);
 add('charge','蓄電の大爆発・改','💥',7,S,'蓄電を全て消費し、消費量と同じ魔力を得る（最大9）。消費量と同じ固定ダメージ（最大30）。',(a,b)=>{const q=spend(a,'charge',a.charge||0);mana(a,Math.min(9,q));force(b,Math.min(30,q));},'legend','payoff',['charge','energy','force']);
 add('omen','予兆の大帳','📖',5,S,'予兆を全て消費し、消費量×2の魔力（最大12）。次ターンの魔力+2。',(a,b)=>{mana(a,Math.min(12,spend(a,'omen',a.omen||0)*2));gain(a,'boost',2);},'legend','payoff',['omen','energy','boost']);
 add('summon','幻獣の大軍','🦁',7,S,'幻獣4体と精霊2体を召喚。次ターンの魔力-3。',(a,b)=>{summon(a,'beast',4);summon(a,'spirit',2);gain(a,'tax',3);},'legend','setup',['summon','tax']);
 add('rift','裂け目の大蔵','🌌',6,S,'裂け目を全て消費し、消費量×2の盾を得る（最大16）。消費量の魔力（最大8）。',(a,b)=>{const q=spend(a,'rift',a.rift||0);gain(a,'shield',Math.min(16,q*2));mana(a,Math.min(8,q));},'legend','payoff',['rift','shield','energy']);
 add('numeric','桁の大計算','🧾',8,A,'残り魔力の3倍を攻撃（最大45）。',(a,b)=>{hit(a,b,Math.min(45,a.energy*3));},'legend','payoff',['energy','attack']);
 add('slayer','神殺しの値下げ','🕊️',6,S,'敵の罪を全て消費し、消費量と同じ魔力（最大9）。消費量の4倍を固定ダメージ（最大40）。',(a,b)=>{const s=spend(b,'sin',b.sin||0);mana(a,Math.min(9,s));force(b,Math.min(40,s*4));},'legend','payoff',['sin','force','energy']);
 add('fiend','負の大回転','🌀',7,S,'自分に罪4と毒3。魔力を4得る。次ターンの魔力+2。',(a,b)=>{gain(a,'sin',4);gain(a,'poison',3);mana(a,4);gain(a,'boost',2);},'legend','setup',['sin','poison','energy']);
 add('poison','毒の大鍋','🫕',6,S,'敵の毒を全て消費し、消費量×2の固定ダメージ（最大40）。敵に毒3。',(a,b)=>{force(b,Math.min(40,spend(b,'poison',b.poison||0)*2));gain(b,'poison',3);},'legend','payoff',['poison','force']);
 add('charge','魔力の大天秤','🪐',9,S,'魔力を全て消費し、消費量の半分の固定ダメージ（最大40）。同量の盾を得る（最大40）。',(a,b)=>{const q=spend(a,'energy',a.energy);const h=Math.floor(q/2);force(b,Math.min(40,h));gain(a,'shield',Math.min(40,h));},'legend','payoff',['energy','force','shield']);

 // ---- mythic 5 (cost 9-12, LR) ----
 add('debt','天上の借用証書','📜',12,S,'魔力を10得る。次ターンの魔力-8。以後、自分が札を使うたび盾3。',(a,b)=>{mana(a,10);gain(a,'tax',8);rule(a,'card','shield',3);},'mythic','payoff',['debt','energy','rule']);
 add('energy','上限を越える潮','🌊',9,S,'次ターンの魔力上限+6。魔力を全て消費し、消費量×2の固定ダメージ（最大100）。',(a,b)=>{gain(a,'boost',6);force(b,Math.min(100,spend(a,'energy',a.energy)*2));},'mythic','payoff',['energy','boost','force']);
 add('summon','万魔の借金王','🐲',10,S,'幻獣・精霊・不死者を各3体召喚。借金8を得る。次ターンの魔力-4。',(a,b)=>{summon(a,'beast',3);summon(a,'spirit',3);summon(a,'undead',3);gain(a,'debt',8);gain(a,'tax',4);},'mythic','payoff',['summon','debt','tax']);
 add('slayer','神殺しの大焼却','🔥',11,A,'敵の罪・毒・盾を全て消費し、合計の半分の固定ダメージ（最大120）。合計の魔力（最大10）。',(a,b)=>{const s=spend(b,'sin',b.sin||0),p=spend(b,'poison',b.poison||0),d=spend(b,'shield',b.shield||0);const t=s+p+d;force(b,Math.min(120,Math.floor(t/2)));mana(a,Math.min(10,t));},'mythic','payoff',['sin','poison','shield']);
 add('blood','血の供物の大洪水','🌧️',10,S,'HPを最大10支払い（1未満にはならない）。支払い量の魔力を得る。支払い量×3の固定ダメージ（最大120）。',(a,b)=>{const p=payLife(a,10);mana(a,p);force(b,Math.min(120,p*3));},'mythic','payoff',['lifecost','energy','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
