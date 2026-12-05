/* 百花繚乱篇 cards-w-chain-2.js (連鎖 2): 100 cards, edition 'wave'.
 * Focus: mid-game combo and resource conversion. Chain counts (今ターン既使用 = a.played,
 * 同種別連続 = a.combo, 直前の種別 = a.lastType, 直前の支払コスト = a.prevCost) are turned into
 * mana, poison, heat, shield, draw and damage. Most cards are self-contained (一体型).
 * Only CONTRACT.md helpers are used (hit, force, heal, draw, mana, gain, spend, toss, peekCard,
 * payLife, rule). No new fighter fields, no recursion. Every variable term is capped with
 * Math.min in the description. Fixed damage stays <=60 and normal attacks are capped.
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('chain','連鎖の火打石','🪨',0,S,'自分に熱1。今ターン既使用が2枚以上なら魔力1。',a=>{gain(a,'heat',1);if(a.played>=2)mana(a,1);},'normal','setup',['heat','energy']);
 add('poison','蜘蛛糸の毒','🕷️',1,S,'敵に毒1。今ターン既使用枚数（最大4）だけ敵に毒を追加。',(a,b)=>{gain(b,'poison',1+Math.min(a.played,4));},'normal','setup',['poison']);
 add('shield','鎖帷子','⛓️',1,D,'盾3。今ターン既使用枚数（最大5）×2の盾を追加。',a=>{gain(a,'shield',3+Math.min(a.played,5)*2);},'normal','support',['shield','chain']);
 add('energy','直列の魔石','🔋',1,S,'魔力1を得る。直前のカードがスペルなら魔力+2。',a=>{mana(a,a.lastType===S?3:1);},'normal','support',['energy']);
 add('chain','手順の札','🃏',0,S,'1枚引く。直前のカードの支払コストが1以上なら魔力1。',a=>{draw(a,1);if(a.prevCost>=1)mana(a,1);},'normal','setup',['draw','energy']);
 add('heat','熱の連打','🔥',1,A,'敵に3ダメージ。今ターン既使用枚数（最大3）だけ自分に熱1。',(a,b)=>{hit(a,b,3);gain(a,'heat',Math.min(a.played,3));},'normal','setup',['attack','heat']);
 add('frost','凍てつく鎖','🧊',2,S,'敵に凍結1。直前のカードが攻撃なら敵に凍結をさらに2。',(a,b)=>{gain(b,'frost',a.lastType===A?3:1);},'normal','setup',['frost']);
 add('charge','雷の副鎖','⚡',1,A,'敵に4ダメージ。直前も攻撃なら自分に蓄電3。',(a,b)=>{hit(a,b,4);if(a.lastType===A)gain(a,'charge',3);},'normal','payoff',['attack','charge']);
 add('omen','予兆の並べ方','🔮',1,B,'自分に予兆2。今ターン既使用が偶数なら1枚引く。',a=>{gain(a,'omen',2);if(a.played%2===0)draw(a,1);},'normal','setup',['omen','draw']);
 add('chain','出し惜しみ','🫳',0,S,'手札が2枚以上なら盾2。それ以外は1枚引く。',a=>{if(a.hand.length>=2)gain(a,'shield',2);else draw(a,1);},'normal','support',['shield','draw']);
 add('heal','連続の癒やし','🩹',1,D,'HP4回復。直前のカードが防御なら盾4。',a=>{heal(a,4);if(a.lastType===D)gain(a,'shield',4);},'normal','support',['heal','shield']);
 add('poison','鎖の棘','🌵',1,A,'敵に2ダメージ。敵に毒（今ターン既使用枚数+1、最大4）。',(a,b)=>{hit(a,b,2);gain(b,'poison',Math.min(a.played+1,4));},'normal','setup',['attack','poison']);
 add('shield','小さな鎖の護符','📿',2,D,'盾4。同種別の連続が3枚以上になるなら盾+6。',a=>{const run=a.lastType===D?a.combo+1:1;gain(a,'shield',run>=3?10:4);},'normal','support',['shield']);
 add('energy','踏み台の魔術','🪜',0,S,'直前のカードが攻撃なら魔力2。それ以外は盾2。',a=>{if(a.lastType===A)mana(a,2);else gain(a,'shield',2);},'normal','setup',['energy','shield']);
 add('heat','余熱','🌡️',2,S,'自分の熱を最大3消費し、消費量×2の盾を得る。',a=>{gain(a,'shield',spend(a,'heat',3)*2);},'normal','payoff',['heat','shield']);
 add('poison','毒の導火線','🧨',2,A,'自分の毒を最大3消費。消費量×3ダメージ（最大9）。',(a,b)=>{hit(a,b,spend(a,'poison',3)*3);},'normal','payoff',['poison','attack']);
 add('shield','反復の守り','🛡️',2,D,'盾5。直前と同じ種別なら自分に熱2。',a=>{if(a.lastType===D)gain(a,'heat',2);gain(a,'shield',5);},'normal','support',['shield','heat']);
 add('chain','小石投げ','🥌',1,A,'敵に今ターン既使用枚数+2ダメージ（最大8）。',(a,b)=>{hit(a,b,Math.min(a.played+2,8));},'normal','setup',['attack']);
 add('chain','折り返しの札','🔁',1,S,'手札を1枚捨てる。捨てられた場合のみ2枚引く。',a=>{if(toss(a,1))draw(a,2);},'normal','setup',['discard','draw']);
 add('energy','追い風の魔石','💨',1,S,'魔力2を得る。今ターン既使用が0枚なら魔力+2。',a=>{mana(a,a.played===0?4:2);},'normal','support',['energy']);
 add('shield','鎖の見張り','👁️',1,D,'盾4。山札の一番上のコストが直前の支払コスト以下なら盾+4。',a=>{const id=peekCard(a);gain(a,'shield',4+(id!==null&&a.prevCost>=0&&cards[id].cost<=a.prevCost?4:0));},'normal','support',['shield']);
 add('frost','凍った手','🧤',2,S,'敵に凍結2。自分の凍結を最大3消費し、消費量だけ盾を得る。',(a,b)=>{gain(b,'frost',2);gain(a,'shield',spend(a,'frost',3));},'normal','setup',['frost','shield']);
 add('chain','無駄打ち','💫',0,A,'敵に2ダメージ。今ターン既使用が0枚なら1枚引く。',(a,b)=>{hit(a,b,2);if(a.played===0)draw(a,1);},'normal','setup',['attack','draw']);
 add('rift','循環の鍵','🗝️',2,S,'自分に裂隙1。手札が3枚以上なら1枚捨てて1枚引く。',a=>{gain(a,'rift',1);if(a.hand.length>=3)draw(a,toss(a,1));},'normal','setup',['rift','draw']);
 add('chain','連続の詠唱','🎶',2,B,'集中2。直前のカードと同じ種別なら魔力1。',a=>{gain(a,'focus',2);if(a.lastType===B)mana(a,1);},'normal','support',['focus','energy']);
 add('charge','溜め撃ち','🏹',2,A,'蓄電を最大3消費し、消費量×3ダメージ。',(a,b)=>{hit(a,b,spend(a,'charge',3)*3);},'normal','payoff',['charge','attack']);
 add('omen','小さな約束','📜',1,S,'予兆1。今ターン既使用が1枚以上なら蓄電2。',a=>{gain(a,'omen',1);if(a.played>=1)gain(a,'charge',2);},'normal','setup',['omen','charge']);
 add('chain','鎖の鞭','🎣',3,A,'今ターン既使用枚数×2+4ダメージ（最大18）。',(a,b)=>{hit(a,b,4+Math.min(a.played,7)*2);},'normal','payoff',['attack']);

 // ---- rare 27 (cost 0-4) ----
 add('chain','鎖の換金所','💰',2,S,'今ターン既使用枚数（最大5）だけ魔力を得て、その枚数だけ引く。',a=>{const k=Math.min(a.played,5);mana(a,k);draw(a,k);},'rare','payoff',['energy','draw']);
 add('poison','毒の連鎖','☠️',1,S,'敵の毒を最大4消費。消費量×2の盾を得て、敵に毒を今ターン既使用枚数（最大9）だけ。',(a,b)=>{const k=spend(b,'poison',4);gain(a,'shield',k*2);gain(b,'poison',Math.min(a.played,9));},'rare','payoff',['poison','shield']);
 add('heat','熱鎖の結び目','🪢',1,D,'自分の熱を最大4消費し、消費量×2の盾。直前も防御なら盾+6。',a=>{gain(a,'shield',spend(a,'heat',4)*2+(a.lastType===D?6:0));},'rare','setup',['heat','shield']);
 add('chain','逆流の連鎖','🌀',2,A,'今ターン既使用枚数×3ダメージ（最大18）。直前の支払コストが2以上なら自分に熱2。',(a,b)=>{hit(a,b,Math.min(a.played,6)*3);if(a.prevCost>=2)gain(a,'heat',2);},'rare','payoff',['attack','heat']);
 add('chain','連続魔術の印','✴️',2,R,'以後、自分がカードを使うたび魔力1。',a=>rule(a,'card','mana',1),'rare','engine',['rule','energy']);
 add('blood','血の両替','🩸',1,S,'HPを3支払い（1未満にはならない）、支払った量だけ魔力を得る。',a=>mana(a,payLife(a,3)),'rare','setup',['lifecost','energy']);
 add('chain','圧縮の一手','🗜️',1,A,'直前が攻撃なら敵に9ダメージ。それ以外は4ダメージ。',(a,b)=>hit(a,b,a.lastType===A?9:4),'rare','payoff',['attack']);
 add('shield','共鳴の盾','🔰',2,D,'盾6。直前と違う種別なら敵に熱1と盾4。',(a,b)=>{gain(a,'shield',6);if(a.lastType!==D&&a.lastType!==''){gain(b,'heat',1);gain(a,'shield',4);}},'rare','support',['shield','heat']);
 add('energy','補給路の札','🚚',1,S,'手札が3枚以下なら2枚引く。今ターン既使用が2枚以上なら魔力1。',a=>{if(a.hand.length<=3)draw(a,2);if(a.played>=2)mana(a,1);},'rare','support',['draw','energy']);
 add('chain','逆順の連打','🔁',2,A,'直前の支払コスト（最大3）×3ダメージ。直前がなければ3ダメージ。',(a,b)=>hit(a,b,a.prevCost<0?3:Math.min(a.prevCost,3)*3),'rare','payoff',['attack']);
 add('frost','凍結の糸','🧶',2,S,'敵の凍結を最大3消費し、消費量×2の強制ダメージ。',(a,b)=>force(b,spend(b,'frost',3)*2),'rare','payoff',['frost','force']);
 add('charge','蓄電の循環','♻️',2,S,'自分の蓄電を最大4消費。消費量の枚数だけ引く。',a=>draw(a,spend(a,'charge',4)),'rare','payoff',['charge','draw']);
 add('omen','予兆の道筋','🧭',1,S,'自分の予兆を最大2消費。消費量ごとに魔力1と盾2。',a=>{const k=spend(a,'omen',2);mana(a,k);gain(a,'shield',k*2);},'rare','payoff',['omen','energy','shield']);
 add('heat','熱気の連なり','🌋',3,A,'自分の熱を最大5消費し、消費量×2ダメージ（最大10）。',(a,b)=>hit(a,b,spend(a,'heat',5)*2),'rare','payoff',['heat','attack']);
 add('frost','霜の一行','❄️',1,A,'敵に3ダメージ。敵の凍結が2以上なら敵の盾を最大6削る。',(a,b)=>{hit(a,b,3);if(b.frost>=2)spend(b,'shield',6);},'rare','setup',['frost','attack']);
 add('chain','鎖の守護者','🗼',3,D,'盾8。今ターン既使用が4枚以上なら敵に毒2。',(a,b)=>{gain(a,'shield',8);if(a.played>=4)gain(b,'poison',2);},'rare','defense',['shield','poison']);
 add('chain','手鎖の交換','🔗',1,S,'手札を最大3枚捨てる。捨てた枚数×3の盾を得る。',a=>gain(a,'shield',toss(a,3)*3),'rare','setup',['discard','shield']);
 add('energy','残響の魔石','💠',1,S,'直前に使ったカードの支払コスト分の魔力（最大3）を得る。',a=>mana(a,Math.min(3,Math.max(0,a.prevCost))),'rare','support',['energy']);
 add('heat','紅蓮の連続','🔥',2,A,'自分の熱を最大4消費。消費量と同じ毒を敵へ与え、同量の通常攻撃を行う。',(a,b)=>{const k=spend(a,'heat',4);gain(b,'poison',k);hit(a,b,k);},'rare','payoff',['heat','poison','attack']);
 add('poison','毒の回転','🎡',2,S,'自分の毒を最大3消費し、同量の毒を敵へ移す。',(a,b)=>gain(b,'poison',spend(a,'poison',3)),'rare','setup',['poison','transfer']);
 add('chain','隠し札','🂠',0,S,'山札の一番上のコストが1以下なら1枚引く。それ以外は盾2。',a=>{const id=peekCard(a);if(id!==null&&cards[id].cost<=1)draw(a,1);else gain(a,'shield',2);},'rare','setup',['draw','shield']);
 add('chain','仕掛けの弾','🎯',1,X,'敵に5ダメージ。自分に熱1。このカードは使用後に除外される。',(a,b)=>{hit(a,b,5);gain(a,'heat',1);},'rare','setup',['attack','heat']);
 add('chain','連鎖の余白','📄',1,S,'今ターン既使用枚数（最大6）だけ盾を得る。1枚引く。',a=>{gain(a,'shield',Math.min(a.played,6));draw(a,1);},'rare','support',['shield','draw']);
 add('energy','二重の蓄積','🧮',3,S,'魔力3を得る。今ターン既使用が0枚なら自分に熱2。',a=>{mana(a,3);if(a.played===0)gain(a,'heat',2);},'rare','support',['energy','heat']);
 add('chain','白羽の札','🪶',0,S,'今ターン既使用が0枚なら2枚引く。それ以外は1枚引き盾1。',a=>{if(a.played===0)draw(a,2);else{draw(a,1);gain(a,'shield',1);}},'rare','setup',['draw']);
 add('chain','石化の連撃','🗿',3,A,'敵の盾を最大10削り、削った量の半分の通常攻撃を行う。',(a,b)=>hit(a,b,Math.floor(spend(b,'shield',10)/2)),'rare','payoff',['attack','shield']);
 add('heat','余剰の火種','🧯',2,D,'手札が4枚以上なら熱3と盾3。3枚以下なら熱1。',a=>{if(a.hand.length>=4){gain(a,'heat',3);gain(a,'shield',3);}else gain(a,'heat',1);},'rare','setup',['heat','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('chain','連鎖の大蛇','🐍',4,A,'今ターン既使用枚数×4+4ダメージ（最大32）。直前が攻撃なら毒3。',(a,b)=>{hit(a,b,4+Math.min(a.played,7)*4);if(a.lastType===A)gain(b,'poison',3);},'epic','payoff',['attack','poison']);
 add('energy','循環する魔脈','🔄',3,S,'今ターン既使用枚数（最大5）だけ魔力を得て、捨てた枚数だけ引く。手札を同数捨てる。',a=>{const k=Math.min(a.played,5);mana(a,k);draw(a,toss(a,k));},'epic','engine',['energy','discard','draw']);
 add('chain','三連鎖の祈り','🙏',3,S,'同じ種別のスペルが3枚続いたとき、盾20と魔力3。',a=>{if(a.lastType===S&&a.combo>=2){gain(a,'shield',20);mana(a,3);}},'epic','payoff',['shield','energy']);
 add('heat','熱の逆流','🌡️',2,D,'自分の熱を全て消費し、消費量×2の盾（最大30）。',a=>gain(a,'shield',Math.min(30,spend(a,'heat',999)*2)),'epic','payoff',['heat','shield']);
 add('poison','毒の年輪','🪵',3,S,'敵の毒を最大6消費し、消費量の半分（切り上げ）の魔力を得る。',(a,b)=>mana(a,Math.ceil(spend(b,'poison',6)/2)),'epic','payoff',['poison','energy']);
 add('chain','手順の反響','🔊',2,S,'直前のカードの支払コストと同数（1〜4枚）引く。',a=>draw(a,Math.min(4,Math.max(1,a.prevCost))),'epic','setup',['draw']);
 add('chain','連弾の反復','🪃',4,A,'今ターン既使用枚数（最大6）回、2ダメージ。敵が倒れたら止まる。',(a,b)=>{for(let i=0;i<Math.min(6,a.played)&&b.hp>0&&a.hp>0;i++)hit(a,b,2);},'epic','payoff',['attack']);
 add('heat','灼熱の交換','♨️',2,S,'自分の熱を最大5消費し、消費量×2の強制ダメージ（最大10）。',(a,b)=>force(b,spend(a,'heat',5)*2),'epic','payoff',['heat','force']);
 add('chain','鎖の連行','🪝',3,A,'敵に7ダメージ。直前が攻撃なら敵の盾を最大8削る。',(a,b)=>{hit(a,b,7);if(a.lastType===A)spend(b,'shield',8);},'epic','payoff',['attack','shield']);
 add('omen','予兆の反転','🌗',2,S,'自分の予兆を最大30消費。消費量と同じ魔力、消費量×2の盾（最大60）。',a=>{const k=spend(a,'omen',30);mana(a,k);gain(a,'shield',Math.min(60,k*2));},'epic','payoff',['omen','energy','shield']);
 add('frost','霜盾の連鎖','🧊',2,D,'敵の凍結を最大4消費し、消費量×3の盾。今ターン既使用が2枚以上なら敵に毒2。',(a,b)=>{gain(a,'shield',spend(b,'frost',4)*3);if(a.played>=2)gain(b,'poison',2);},'epic','payoff',['frost','shield','poison']);
 add('charge','仮の臨界','⏫',1,S,'自分の蓄電を最大4消費。消費量のHPを回復する。',a=>heal(a,spend(a,'charge',4)),'epic','support',['charge','heal']);
 add('chain','反復する約束','🔁',3,R,'以後、自分が1枚引くたび自分に熱1。',a=>rule(a,'draw','heat',1),'epic','engine',['rule','heat','draw']);
 add('chain','千年の一手','⌛',3,A,'直前のカードの支払コストが3以上なら敵に強制12。それ以外は強制4。',(a,b)=>force(b,a.prevCost>=3?12:4),'epic','payoff',['force']);
 add('chain','手札の鎖','⛓️',2,S,'手札を最大4枚捨て、捨てた枚数×2の毒を敵へ、盾2を得る。',(a,b)=>{const k=toss(a,4);gain(b,'poison',k*2);gain(a,'shield',2);},'epic','setup',['discard','poison']);
 add('heat','熱の再点火','🕯️',3,S,'自分の熱を最大6消費。その半分（切り捨て）を魔力、残りを盾にする。',a=>{const k=spend(a,'heat',6),e=Math.floor(k/2);mana(a,e);gain(a,'shield',k-e);},'epic','payoff',['heat','energy','shield']);
 add('chain','無色の連鎖','⬜',1,S,'今ターン既使用枚数×2の盾（最大20）。既使用が0枚なら1枚引く。',a=>{if(a.played===0)draw(a,1);else gain(a,'shield',Math.min(a.played,10)*2);},'epic','setup',['shield','draw']);
 add('poison','螺旋の狩り','🌀',4,A,'敵の毒を最大5消費し、消費量×2+3ダメージ。',(a,b)=>hit(a,b,3+spend(b,'poison',5)*2),'epic','payoff',['poison','attack']);
 add('heal','浄化の連続','🧼',3,S,'HPを今ターン既使用枚数×3（最大15）回復。自分の毒を1消費。',a=>{heal(a,Math.min(a.played,5)*3);spend(a,'poison',1);},'epic','support',['heal','poison']);
 add('chain','連続の狙い','🎯',2,B,'集中（今ターン既使用×2、最大10）と予兆2。',a=>{gain(a,'focus',Math.min(a.played*2,10));gain(a,'omen',2);},'epic','setup',['focus','omen']);
 add('chain','踊る鎖','💃',5,A,'今ターン既使用枚数×3+6ダメージ（最大30）。直前と同種別なら1枚引く。',(a,b)=>{hit(a,b,6+Math.min(a.played,8)*3);if(a.lastType===A)draw(a,1);},'epic','payoff',['attack','draw']);
 add('chain','鎖の完成','🏁',4,S,'今ターン既使用が3枚以上なら敵に強制10。魔力4と盾10を得る。',(a,b)=>{if(a.played>=3)force(b,10);mana(a,4);gain(a,'shield',10);},'epic','payoff',['force','energy','shield']);

 // ---- legend 18 (cost 3-9) ----
 add('chain','連鎖の大鐘','🔔',6,A,'今ターン既使用枚数×5ダメージ（最大40）。自分に熱2。',(a,b)=>{hit(a,b,Math.min(a.played,8)*5);gain(a,'heat',2);},'legend','payoff',['attack','heat']);
 add('energy','循環の女王','🏯',5,S,'手札を全て捨て、捨てた枚数だけ魔力を得て同数引く。',a=>{const k=toss(a,9);mana(a,k);draw(a,k);},'legend','engine',['energy','discard','draw']);
 add('heat','百火の散華','✨',7,A,'自分の熱を全て消費し、消費量×3ダメージ（最大60）。',(a,b)=>hit(a,b,Math.min(60,spend(a,'heat',999)*3)),'legend','payoff',['heat','attack']);
 add('chain','鎖を断つ刃','🗡️',6,A,'敵の盾と毒を全て消費し、消費量の合計ダメージ（最大50）。',(a,b)=>hit(a,b,Math.min(50,spend(b,'shield',999)+spend(b,'poison',999))),'legend','payoff',['attack','shield','poison']);
 add('chain','永続の回路','♾️',5,R,'以後、自分のターン終了時に魔力2と予兆1。',a=>{rule(a,'end','mana',2);rule(a,'end','omen',1);},'legend','engine',['rule','energy','omen']);
 add('heal','連鎖の心臓','💓',7,S,'今ターン既使用枚数×4のHP回復（最大32）。盾を既使用×2（最大20）。',a=>{heal(a,Math.min(a.played,8)*4);gain(a,'shield',Math.min(a.played,10)*2);},'legend','support',['heal','shield']);
 add('heat','三段の蒸気','♨️',4,S,'自分に熱4。今ターン既使用が3枚以上なら敵に毒4と自分に盾8。',(a,b)=>{gain(a,'heat',4);if(a.played>=3){gain(b,'poison',4);gain(a,'shield',8);}},'legend','payoff',['heat','poison','shield']);
 add('energy','魔石の大循環','💎',4,S,'魔力を最大10消費し、消費量の半分の枚数を引く。消費量×2の盾を得る。',a=>{const k=Math.min(a.energy,10);mana(a,-k);draw(a,Math.floor(k/2));gain(a,'shield',k*2);},'legend','engine',['energy','draw','shield']);
 add('shield','重奏の反射','🪞',5,D,'盾10。今ターン既使用が2枚以上なら反射5と盾20。',a=>{gain(a,'shield',10);if(a.played>=2){gain(a,'reflect',5);gain(a,'shield',20);}},'legend','defense',['shield','reflect']);
 add('poison','解けない鎖','⛓️',5,S,'敵に毒（今ターン既使用×3、最大18）と凍結2。',(a,b)=>{gain(b,'poison',Math.min(a.played,6)*3);gain(b,'frost',2);},'legend','payoff',['poison','frost']);
 add('chain','逆鱗の連弾','💢',6,A,'直前の支払コスト（0〜3）×6+2ダメージ。',(a,b)=>hit(a,b,2+Math.max(0,Math.min(3,a.prevCost))*6),'legend','payoff',['attack']);
 add('blood','循環する契約','📑',5,S,'HPを今ターン既使用枚数×3（最大15）支払い（1未満にはならない）、支払った量だけ引く。',a=>draw(a,payLife(a,Math.min(15,a.played*3))),'legend','engine',['lifecost','draw']);
 add('chain','熱狂の連鎖','🌟',6,A,'今ターン既使用枚数×2と自分の熱（全消費）を合計したダメージ（最大60）。',(a,b)=>{const h=spend(a,'heat',999);hit(a,b,Math.min(60,a.played*2+h));},'legend','payoff',['heat','attack']);
 add('frost','反応炉','⚛️',8,S,'自分の熱・予兆・蓄電を各3消費し、消費量×4の強制ダメージ。',(a,b)=>{const k=spend(a,'heat',3)+spend(a,'omen',3)+spend(a,'charge',3);force(b,k*4);},'legend','payoff',['heat','omen','charge','force']);
 add('chain','無尽の箱','📦',7,S,'今ターン既使用枚数（最大5）+1枚引く。',a=>draw(a,Math.min(a.played,5)+1),'legend','engine',['draw']);
 add('chain','灰色の鎖','🌫️',3,S,'今ターン既使用が偶数なら魔力5と盾5。奇数なら敵に毒5。',(a,b)=>{if(a.played%2===0){mana(a,5);gain(a,'shield',5);}else gain(b,'poison',5);},'legend','setup',['energy','poison']);
 add('chain','鎖の帝王','🦂',9,A,'今ターン既使用枚数×4+12ダメージ（最大60）。直前と同種別なら2枚引く。',(a,b)=>{hit(a,b,12+Math.min(a.played,12)*4);if(a.lastType===A)draw(a,2);},'legend','payoff',['attack','draw']);
 add('chain','連打の余韻','🎐',3,A,'今ターン既使用枚数（最大6）×2ダメージ。同数の盾を得る。',(a,b)=>{const k=Math.min(a.played,6)*2;hit(a,b,k);gain(a,'shield',k);},'legend','payoff',['attack','shield']);

 // ---- mythic 5 (cost 7-12) ----
 add('poison','毒の大供養','☠️',7,X,'敵の毒を全て消費し、消費量×2の強制ダメージ（最大60）。使用後に除外される。',(a,b)=>force(b,Math.min(60,spend(b,'poison',999)*2)),'mythic','payoff',['poison','force']);
 add('chain','連鎖の神域','⛩️',10,A,'今ターン既使用枚数×8ダメージ（最大120）。その後、魔力を最大20消費し同量の盾。',(a,b)=>{hit(a,b,Math.min(a.played,15)*8);const k=spend(a,'energy',20);gain(a,'shield',k);},'mythic','payoff',['attack','energy','shield']);
 add('chain','終焉の百連鎖','🌌',12,X,'今ターン既使用枚数（最大12）回、5ダメージ。使用後に除外される。',(a,b)=>{for(let i=0;i<Math.min(12,a.played)&&b.hp>0&&a.hp>0;i++)hit(a,b,5);},'mythic','payoff',['attack']);
 add('heat','熱殻の大王','🔥',8,D,'自分の熱を全消費。消費量×2の盾（最大200）と、同量の強制ダメージ（最大100）を敵へ。',(a,b)=>{const k=spend(a,'heat',999);gain(a,'shield',Math.min(200,k*2));force(b,Math.min(100,k));},'mythic','payoff',['heat','shield','force']);
 add('chain','連鎖の大聖歌','🎼',11,R,'以後、自分がカードを使うたび魔力1と盾2。ターン終了時に熱2。',a=>{rule(a,'card','mana',1);rule(a,'card','shield',2);rule(a,'end','heat',2);},'mythic','engine',['rule','energy','shield']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 連鎖2の登録数を確認してください: '+(cards.length-start));
}
