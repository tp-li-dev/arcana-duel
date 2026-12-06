/* 百花繚乱篇 cards-w-blood-3.js (blood 3): 100 cards, edition 'wave'.
 * Focus: 終盤の切り札・降臨・召喚と大技（血の代償を払った巨大な一撃、不死・耐える、血の眷属の召喚）。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Costs follow the spec ranges.
 * Only CONTRACT.md helpers are used (hit, force, payLife, heal, growMax, setHP, gain, spend, draw, toss,
 * recover, summon, summonCount, sacrifice, rule) plus the forceGuard flag. No recursion, no new fighter fields.
 * Every variable term is capped in the description. Fixed damage stays <=120.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('blood','血の種','🌱',0,S,'自分に強制2。不死者1体を召喚。',(a)=>{force(a,2);summon(a,'undead',1);},'normal','setup',['summon','lifecost']);
 add('blood','滴る誓い','💧',1,D,'HPを3支払う（1未満にはならない）。盾6。',(a)=>{payLife(a,3);gain(a,'shield',6);},'normal','defense',['shield','lifecost']);
 add('blood','血の盃','🍷',1,S,'自分に強制3。HPを4回復。',(a)=>{force(a,3);heal(a,4);},'normal','support',['heal','lifecost']);
 add('blood','墓守の眷属','⚰️',2,S,'不死者1体を召喚。捨て札を1枚手札に戻す。',(a)=>{summon(a,'undead',1);recover(a,1);},'normal','setup',['summon','grave']);
 add('blood','血の鎖帷子','🧥',2,D,'盾4。今ターンのHP損失（最大6）を盾に加える。',(a)=>{gain(a,'shield',4+Math.min(6,a.damageTaken));},'normal','defense',['shield']);
 add('blood','薄紅の刃','🗡️',1,A,'敵に4ダメージ。自分に強制2。',(a,b)=>{hit(a,b,4);force(a,2);},'normal','setup',['attack','lifecost']);
 add('blood','吸血の一突き','🦷',2,A,'敵に5ダメージ。与えたダメージの半分（切り捨て）を回復。',(a,b)=>{const n=hit(a,b,5);heal(a,Math.floor(n/2));},'normal','setup',['attack','heal']);
 add('blood','眷属の囁き','🦇',1,S,'不死者1体を召喚。1枚引く。',(a)=>{summon(a,'undead',1);draw(a,1);},'normal','setup',['summon','draw']);
 add('blood','余り血の補給','🫗',0,S,'HPが最大の半分以下なら盾10。それ以外は1枚引く。',(a)=>{if(a.hp<=a.max/2)gain(a,'shield',10);else draw(a,1);},'normal','support',['shield','draw']);
 add('blood','鉄の守護兵','⚙️',2,D,'機械兵1体を召喚。盾4。',(a)=>{summon(a,'machine',1);gain(a,'shield',4);},'normal','defense',['summon','shield']);
 add('blood','竜の産卵','🥚',3,S,'竜1体を召喚。自分に強制4。',(a)=>{summon(a,'dragon',1);force(a,4);},'normal','setup',['summon','lifecost']);
 add('blood','血の再配分','🔁',1,S,'自分の盾を最大8消費し、消費量だけHPを回復。',(a)=>{heal(a,spend(a,'shield',8));},'normal','support',['shield','heal']);
 add('blood','生傷の算盤','🧮',0,S,'このターンのHP損失（最大5）だけ攻撃力を得る。',(a)=>{gain(a,'power',Math.min(5,a.damageTaken));},'normal','setup',['power']);
 add('blood','死者の帳面','📖',1,S,'捨て札の枚数（最大4）だけ敵に1ダメージ。',(a,b)=>{hit(a,b,Math.min(4,a.discard.length));},'normal','setup',['discard','attack']);
 add('blood','不屈の傷跡','🩹',2,D,'盾8。HPが最大の3分の1以下なら強制致死を一度耐える。',(a)=>{gain(a,'shield',8);if(a.hp<=a.max/3)a.forceGuard=1;},'normal','defense',['shield','guard']);
 add('blood','血の献上・改','🕯️',2,X,'不死者を最大2体犠牲にし、1体につき敵に6ダメージ。',(a,b)=>{const k=sacrifice(a,Math.min(2,summonCount(a,'undead')),'undead');hit(a,b,k*6);},'normal','payoff',['summon','attack']);
 add('blood','凍える誓約','❄️',2,S,'敵に凍結2。自分に強制2。',(a,b)=>{gain(b,'frost',2);force(a,2);},'normal','setup',['frost','lifecost']);
 add('blood','熱い血潮・改','🌡️',1,B,'自分に熱2。攻撃力+2。',(a)=>{gain(a,'heat',2);gain(a,'power',2);},'normal','setup',['heat','power']);
 add('blood','脈拍の計量','💓',1,S,'自分の現在HP÷5（切り捨て、最大6）の盾を得る。',(a)=>{gain(a,'shield',Math.min(6,Math.floor(a.hp/5)));},'normal','defense',['shield']);
 add('blood','赤い手繰り','🧶',2,S,'手札が2枚以上なら左端を1枚捨て、2枚引く。',(a)=>{if(a.hand.length>=2){toss(a,1);draw(a,2);}},'normal','setup',['discard','draw']);
 add('blood','血縁の残響','📯',1,A,'このターンに使った札1枚につき敵に2ダメージ（最大8）。',(a,b)=>{hit(a,b,Math.min(8,a.played*2));},'normal','setup',['attack','chain']);
 add('blood','精霊の血清','💉',2,S,'精霊1体を召喚。HPを2回復。',(a)=>{summon(a,'spirit',1);heal(a,2);},'normal','support',['summon','heal']);
 add('blood','幻獣の誘い','🐺',3,S,'幻獣2体を召喚。自分に強制3。',(a)=>{summon(a,'beast',2);force(a,3);},'normal','setup',['summon','lifecost']);
 add('blood','最初の一撃','⚔️',1,A,'敵に7ダメージ。このターンHPを失っていなければ盾5。',(a,b)=>{hit(a,b,7);if(a.damageTaken===0)gain(a,'shield',5);},'normal','setup',['attack','shield']);
 add('blood','留め金の血','🔗',3,D,'盾12。自分の凍結を最大3消費し、消費量だけ盾を追加。',(a)=>{gain(a,'shield',12+spend(a,'frost',3));},'normal','defense',['shield','frost']);
 add('blood','赤い契印','🩸',0,S,'自分に強制1。1枚引く。',(a)=>{force(a,1);draw(a,1);},'normal','setup',['draw','lifecost']);
 add('blood','眠る骨','🦴',2,D,'不死者1体を召喚。自分の攻撃力を2減らす。',(a)=>{summon(a,'undead',1);spend(a,'power',2);},'normal','defense',['summon','power']);
 add('blood','予兆の血判','📜',1,S,'予兆2を得る。自分に強制2。',(a)=>{gain(a,'omen',2);force(a,2);},'normal','setup',['omen','lifecost']);

 // ---- rare 27 (cost 0-4) ----
 add('blood','不死の見張り番','👁️',2,R,'以後、自分のターン終了時に強制1を受け、幻獣1体を召喚。',(a)=>{rule(a,'end','force',1);rule(a,'end','minions',1);},'rare','setup',['summon','rule']);
 add('blood','癒やしの鍛錬','🏋️',1,R,'以後、自分がHPを回復するたび攻撃力+1。',(a)=>{rule(a,'heal','power',1);},'rare','setup',['power','rule']);
 add('blood','凝血の札','🩸',1,S,'自分の盾を最大5消費し、消費量の半分（切り捨て）を敵へ強制ダメージ。',(a,b)=>{force(b,Math.floor(spend(a,'shield',5)/2));},'rare','payoff',['shield','force']);
 add('blood','血液循環炉','♨️',3,S,'自分に強制5。失ったHPの2倍（最大20）を回復。',(a)=>{const lost=force(a,5);heal(a,Math.min(20,lost*2));},'rare','payoff',['heal','lifecost']);
 add('blood','眷属の招集','📣',2,S,'不死者2体を召喚。自分に強制2。',(a)=>{summon(a,'undead',2);force(a,2);},'rare','setup',['summon','lifecost']);
 add('blood','焦げた祈り','🙏',1,B,'自分の熱を最大3消費し、消費量×2の攻撃力（最大6）。',(a)=>{gain(a,'power',Math.min(6,spend(a,'heat',3)*2));},'rare','payoff',['heat','power']);
 add('blood','霜を溶かす血','🩸',2,X,'HPを2支払う。敵の凍結を最大4消費し、消費量×2の固定ダメージ。',(a,b)=>{payLife(a,2);force(b,Math.min(spend(b,'frost',4),4)*2);},'rare','payoff',['frost','lifecost','force']);
 add('blood','雨乞いの傷','🌧️',2,S,'敵に毒3。自分に強制3。',(a,b)=>{gain(b,'poison',3);force(a,3);},'rare','setup',['poison','lifecost']);
 add('blood','燃える骨格','🔥',2,S,'自分に熱3。機械兵1体を召喚。',(a)=>{gain(a,'heat',3);summon(a,'machine',1);},'rare','setup',['heat','summon']);
 add('blood','不滅の心音','💗',2,D,'HPが最大の半分以下なら盾14。それ以外は盾6とHP2回復。',(a)=>{if(a.hp<=a.max/2)gain(a,'shield',14);else{gain(a,'shield',6);heal(a,2);}},'rare','defense',['shield','heal']);
 add('blood','血吸いの眷属','🦇',3,A,'不死者1体につき敵に3ダメージ（最大12）。',(a,b)=>{hit(a,b,Math.min(12,summonCount(a,'undead')*3));},'rare','payoff',['summon','attack']);
 add('blood','三日月の傷','🌙',2,S,'自分に強制3。手札を1枚捨て、2枚引く。',(a)=>{force(a,3);toss(a,1);draw(a,2);},'rare','setup',['discard','draw']);
 add('blood','小さな竜','🦎',3,S,'竜1体を召喚。自分に熱2。',(a)=>{summon(a,'dragon',1);gain(a,'heat',2);},'rare','setup',['summon','heat']);
 add('blood','生贄の数え','🧾',1,S,'不死者を最大1体犠牲にし、1体につき盾4と予兆2を得る。',(a)=>{const k=sacrifice(a,Math.min(1,summonCount(a,'undead')),'undead');gain(a,'shield',k*4);gain(a,'omen',k*2);},'rare','payoff',['sacrifice','shield']);
 add('blood','血判の紙片','🧷',1,S,'HPを2支払い（1未満にはならない）、1枚引く。',(a)=>{payLife(a,2);draw(a,1);},'rare','setup',['draw','lifecost']);
 add('blood','守りの精霊','🧚',2,D,'精霊1体を召喚。盾6。',(a)=>{summon(a,'spirit',1);gain(a,'shield',6);},'rare','defense',['summon','shield']);
 add('blood','死線の一歩','🪜',2,D,'自分の現在HPが3以下なら盾20。それ以外は盾3。',(a)=>{gain(a,'shield',a.hp<=3?20:3);},'rare','defense',['shield']);
 add('blood','赤い繰り返し','🔁',3,A,'このターンの自分のHP損失÷2（切り捨て、最大10）を敵に与える。',(a,b)=>{hit(a,b,Math.min(10,Math.floor(a.damageTaken/2)));},'rare','payoff',['attack','lifecost']);
 add('blood','血の交渉','🤝',2,S,'敵のHPを3回復し、自分のHPを5回復。',(a,b)=>{heal(b,3);heal(a,5);},'rare','support',['heal']);
 add('blood','鼓動の蓄え','⚡',2,B,'自分の蓄電を最大4消費し、消費量×2の盾を得る。',(a)=>{gain(a,'shield',spend(a,'charge',4)*2);},'rare','defense',['charge','shield']);
 add('blood','不死の墓石','🪦',3,D,'捨て札を最大2枚手札に戻す。盾6。',(a)=>{recover(a,2);gain(a,'shield',6);},'rare','support',['grave','shield']);
 add('blood','鮮血の王冠','👑',4,B,'このターンのHP損失（最大12）だけ攻撃力を得る。',(a)=>{gain(a,'power',Math.min(12,a.damageTaken));},'rare','payoff',['power','lifecost']);
 add('blood','眠れる竜','🐲',4,S,'竜1体を召喚。自分に強制6。',(a)=>{summon(a,'dragon',1);force(a,6);},'rare','payoff',['summon','lifecost']);
 add('blood','贖いの鐘','🔔',3,S,'HPを5支払い（1未満にはならない）、敵に7ダメージ。',(a,b)=>{payLife(a,5);hit(a,b,7);},'rare','payoff',['attack','lifecost']);
 add('blood','墓場の使者','🕊️',2,S,'不死者1体を召喚。敵に負債2。',(a,b)=>{summon(a,'undead',1);gain(b,'debt',2);},'rare','setup',['summon','debt']);
 add('blood','過熱の儀式','⚗️',3,X,'自分の熱を最大6消費し、消費量の半分（切り捨て）の強制ダメージ。消費量×2の攻撃。',(a,b)=>{const k=spend(a,'heat',6);force(a,Math.floor(k/2));hit(a,b,k*2);},'rare','payoff',['heat','attack','lifecost']);
 add('blood','大地の鼓動','🌍',4,S,'機械兵を2体召喚。盾10。自分に強制3。',(a)=>{summon(a,'machine',2);gain(a,'shield',10);force(a,3);},'rare','defense',['summon','shield','lifecost']);

 // ---- epic 22 (cost 1-6) ----
 add('blood','血の大狩り','🏹',4,A,'自分の不死者1体につき敵に6ダメージ（最大36）。',(a,b)=>{hit(a,b,Math.min(36,summonCount(a,'undead')*6));},'epic','payoff',['summon','attack']);
 add('blood','痛みの召集令','📯',3,R,'以後、自分がHPを失うたび幻獣1体を召喚。',(a)=>{rule(a,'hurt','minions',1);},'epic','setup',['summon','rule']);
 add('blood','殉教の鐘','🔔',2,X,'不死者を全て犠牲にし、1体につき敵に7ダメージ。1体につき盾3。',(a,b)=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');hit(a,b,k*7);gain(a,'shield',k*3);},'epic','payoff',['sacrifice','attack','shield']);
 add('blood','赤き不死鳥','🐦‍🔥',5,S,'自分に強制8。竜1体を召喚し、HPを8回復。',(a)=>{force(a,8);summon(a,'dragon',1);heal(a,8);},'epic','payoff',['summon','heal','lifecost']);
 add('blood','血の聖域','⛪',2,D,'HPを5支払い（1未満にはならない）。盾20。',(a)=>{payLife(a,5);gain(a,'shield',20);},'epic','defense',['shield','lifecost']);
 add('blood','耐える骸','💀',3,D,'強制致死を一度耐える。盾10。不死者1体を召喚。',(a)=>{a.forceGuard=1;gain(a,'shield',10);summon(a,'undead',1);},'epic','defense',['guard','summon']);
 add('blood','紅の請求書','🧾',2,S,'敵の負債を全消費し、消費量×2の固定ダメージ（最大40）。自分に強制4。',(a,b)=>{force(b,Math.min(40,spend(b,'debt',b.debt)*2));force(a,4);},'epic','payoff',['debt','force','lifecost']);
 add('blood','竜血の盃','🍷',4,S,'竜1体を召喚。HPを最大の半分（最大15）支払い、支払った量だけ盾を得る。',(a)=>{summon(a,'dragon',1);const paid=payLife(a,Math.min(15,Math.floor(a.hp/2)));gain(a,'shield',paid);},'epic','payoff',['summon','shield','lifecost']);
 add('blood','生命の見積もり','📐',3,S,'HPを半分（切り上げ）にする。失った量（最大30）を盾に変換。',(a)=>{const lost=setHP(a,Math.ceil(a.hp/2));gain(a,'shield',Math.min(30,lost));},'epic','defense',['shield','rewrite']);
 add('blood','骸骨の大行進','🚶',5,S,'不死者2体と機械兵2体を召喚。自分に強制5。',(a)=>{summon(a,'undead',2);summon(a,'machine',2);force(a,5);},'epic','payoff',['summon','lifecost']);
 add('blood','釣り合いの刃','⚖️',3,A,'敵のHPが自分より多ければ敵に14ダメージ。そうでなければ自分に強制6。',(a,b)=>{if(b.hp>a.hp)hit(a,b,14);else force(a,6);},'epic','payoff',['attack','lifecost']);
 add('blood','血潮の大蛇','🐍',4,S,'精霊2体と幻獣2体を召喚。HPを6支払う（1未満にはならない）。',(a)=>{summon(a,'spirit',2);summon(a,'beast',2);payLife(a,6);},'epic','setup',['summon','lifecost']);
 add('blood','堅固な誓い','🧱',2,D,'盾10。最大HPが戦闘開始時より増えていれば盾をさらに10。',(a)=>{gain(a,'shield',10+(a.max>a.startHP?10:0));},'epic','defense',['shield']);
 add('blood','最後の盾','🪖',4,D,'強制致死を一度耐える。HPを最大の4分の1（最大20）回復。',(a)=>{a.forceGuard=1;heal(a,Math.min(20,Math.floor(a.max/4)));},'epic','defense',['guard','heal']);
 add('blood','紅蓮の心臓','❤️‍🔥',5,B,'自分の熱を最大8消費し、消費量×3の攻撃力（最大24）。消費量の半分を強制。',(a)=>{const k=spend(a,'heat',8);gain(a,'power',Math.min(24,k*3));force(a,Math.floor(k/2));},'epic','payoff',['heat','power','lifecost']);
 add('blood','不滅の枷','⛓️',4,D,'最大HP+10（同量回復）。自分に強制4。',(a)=>{growMax(a,10);force(a,4);},'epic','support',['maxhp','lifecost']);
 add('blood','血の寄生契約','🦠',3,R,'以後、自分のターン開始時に敵へ強制2。',(a)=>{rule(a,'start','force',2,'enemy');},'epic','payoff',['force','rule']);
 add('blood','大鎌の饗宴','🌘',3,X,'自分の不死者1体につき盾5（最大40）を得る。不死者は残る。',(a)=>{gain(a,'shield',Math.min(40,summonCount(a,'undead')*5));},'epic','defense',['summon','shield']);
 add('blood','朱の蝕','🌕',4,A,'自分の熱を全消費し、消費量×2の固定ダメージ（最大50）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(50,k*2));},'epic','payoff',['heat','force']);
 add('blood','眷属の暴走','🐾',4,A,'不死者1体につき敵に3ダメージ（最大30）。不死者を最大1体犠牲にする。',(a,b)=>{hit(a,b,Math.min(30,summonCount(a,'undead')*3));sacrifice(a,Math.min(1,summonCount(a,'undead')),'undead');},'epic','payoff',['summon','attack']);
 add('blood','死神の帳簿','📕',2,S,'捨て札の枚数（最大8）だけ敵に強制1ダメージ。',(a,b)=>{force(b,Math.min(8,a.discard.length));},'epic','payoff',['discard','force']);
 add('blood','竜の逆鱗','🔥',6,X,'竜を全て犠牲にし、1体につき敵に15ダメージ（最大60）。犠牲数だけ熱を得る。',(a,b)=>{const k=sacrifice(a,summonCount(a,'dragon'),'dragon');hit(a,b,Math.min(60,k*15));gain(a,'heat',k);},'epic','payoff',['summon','attack','heat']);

 // ---- legend 18 (cost 3-9) ----
 add('blood','血の大決壊','🩸',6,A,'HPの半分（最大25）を支払い、支払った量×3の固定ダメージ（最大75）。',(a,b)=>{const paid=payLife(a,Math.min(25,Math.floor(a.hp/2)));force(b,paid*3);},'legend','payoff',['lifecost','force']);
 add('blood','不死の大王','👑',7,S,'不死者3体を召喚。強制致死を一度耐える。HPを15回復。',(a)=>{summon(a,'undead',3);a.forceGuard=1;heal(a,15);},'legend','payoff',['summon','guard','heal']);
 add('blood','血族の大祭','🎪',6,S,'不死者を全て犠牲にし、1体につき敵に10ダメージ（最大100）。犠牲数×2の最大HPを得る。',(a,b)=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');hit(a,b,Math.min(100,k*10));growMax(a,k*2);},'legend','payoff',['sacrifice','attack','maxhp']);
 add('blood','竜の降臨','🐉',8,S,'竜を2体召喚。自分に強制10。熱6を得る。',(a)=>{summon(a,'dragon',2);force(a,10);gain(a,'heat',6);},'legend','payoff',['summon','lifecost','heat']);
 add('blood','血の墓標・改','🪦',5,D,'HPを半分（切り上げ）にし、失った量（最大60）を盾に。捨て札を最大4枚手札へ。',(a)=>{const lost=setHP(a,Math.ceil(a.hp/2));gain(a,'shield',Math.min(60,lost));recover(a,4);},'legend','defense',['shield','grave','rewrite']);
 add('blood','生贄の大祭壇','🕯️',7,X,'全ての眷属を犠牲にし、1体につき敵に8ダメージ（最大80）。',(a,b)=>{const k=sacrifice(a,a.minions,'undead');hit(a,b,Math.min(80,k*8));},'legend','payoff',['sacrifice','attack']);
 add('blood','不死者の凱旋','🏆',6,B,'不死者1体につき攻撃力+3（最大+30）。強制致死を一度耐える。',(a)=>{gain(a,'power',Math.min(30,summonCount(a,'undead')*3));a.forceGuard=1;},'legend','payoff',['summon','power','guard']);
 add('blood','血酒の献杯','🍶',4,S,'HPを最大の半分（最大30）支払い、支払った量だけ敵に強制ダメージ。',(a,b)=>{const paid=payLife(a,Math.min(30,Math.floor(a.max/2)));force(b,paid);},'legend','payoff',['lifecost','force']);
 add('blood','降臨の盟約','🌌',9,S,'精霊・幻獣・不死者を各2体召喚。最大HP+10（同量回復）。',(a)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);growMax(a,10);},'legend','payoff',['summon','maxhp']);
 add('blood','星落としの鍵','🗝️',7,A,'自分の蓄電と熱を全消費。合計×2の固定ダメージ（最大100）。',(a,b)=>{const k=spend(a,'charge',a.charge)+spend(a,'heat',a.heat);force(b,Math.min(100,k*2));},'legend','payoff',['charge','heat','force']);
 add('blood','不死の要塞','🏰',6,D,'強制致死を一度耐える。盾50。機械兵を3体召喚。',(a)=>{a.forceGuard=1;gain(a,'shield',50);summon(a,'machine',3);},'legend','defense',['guard','shield','summon']);
 add('blood','血の聖歌','🎶',5,S,'今ターンのHP損失（最大20）だけHPを回復し、同量の盾を得る。',(a)=>{const n=Math.min(20,a.damageTaken);heal(a,n);gain(a,'shield',n);},'legend','support',['heal','shield']);
 add('blood','裂隙の血流','🌀',5,X,'裂隙を最大15消費し、消費量×4の最大HPを得る（最大40）。消費量×2のHPを支払う（最大30）。',(a)=>{const k=spend(a,'rift',15);growMax(a,Math.min(40,k*4));payLife(a,Math.min(30,k*2));},'legend','payoff',['rift','maxhp','lifecost']);
 add('blood','殉葬の騎士','🛡️',5,D,'不死者を最大3体犠牲にし、1体につき盾15。1体以上で強制致死を一度耐える。',(a)=>{const k=sacrifice(a,Math.min(3,summonCount(a,'undead')),'undead');gain(a,'shield',k*15);if(k)a.forceGuard=1;},'legend','defense',['sacrifice','shield','guard']);
 add('blood','血の大災厄','🌋',8,X,'自分のHPを1にし、失った量×2の固定ダメージ（最大120）。',(a,b)=>{const n=setHP(a,1);force(b,Math.min(120,n*2));},'legend','payoff',['rewrite','force']);
 add('blood','無限の眷属','♾️',8,S,'幻獣・不死者・機械兵を各3体召喚。HPを8回復。',(a)=>{summon(a,'beast',3);summon(a,'undead',3);summon(a,'machine',3);heal(a,8);},'legend','payoff',['summon','heal']);
 add('blood','竜血の大鍋','🫕',6,B,'自分に強制8。攻撃力+10。竜1体を召喚。',(a)=>{force(a,8);gain(a,'power',10);summon(a,'dragon',1);},'legend','payoff',['summon','power','lifecost']);
 add('blood','殉教の大天使','👼',7,D,'精霊を3体召喚。強制致死を一度耐え、HPを最大まで回復する。',(a)=>{summon(a,'spirit',3);a.forceGuard=1;heal(a,a.max);},'legend','defense',['summon','guard','heal']);

 // ---- mythic 5 (cost 7-12) ----
 add('blood','血界の大降臨','🌌',10,S,'HPの半分（最大60）を支払い、支払った量×2の固定ダメージ（最大120）。竜2体と不死者3体を召喚。',(a,b)=>{const paid=payLife(a,Math.min(60,Math.floor(a.hp/2)));force(b,Math.min(120,paid*2));summon(a,'dragon',2);summon(a,'undead',3);},'mythic','payoff',['summon','lifecost','force']);
 add('blood','不死鳥の終焉','🔥',12,X,'自分のHPを1にし、失った量×3の固定ダメージ（最大120）。強制致死を一度耐える。盾30。',(a,b)=>{const n=setHP(a,1);force(b,Math.min(120,n*3));a.forceGuard=1;gain(a,'shield',30);},'mythic','payoff',['rewrite','force','guard']);
 add('blood','大血族の大宴','🎉',9,S,'不死者を全て犠牲にし、1体につき敵に15ダメージ（最大90）。HPを全快させる。',(a,b)=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');hit(a,b,Math.min(90,k*15));heal(a,a.max);},'mythic','payoff',['sacrifice','attack','heal']);
 add('blood','千の眷属の王','👑',11,S,'幻獣・精霊・不死者・機械兵・竜を各2体召喚。最大HP+20（同量回復）。',(a)=>{summon(a,'beast',2);summon(a,'spirit',2);summon(a,'undead',2);summon(a,'machine',2);summon(a,'dragon',2);growMax(a,20);},'mythic','payoff',['summon','maxhp']);
 add('blood','終末の血鐘','🔔',12,A,'HPを最大40まで支払い、支払った量×3の固定ダメージ（最大120）。手札を全て捨て、同数（最大5）引く。',(a,b)=>{const paid=payLife(a,Math.min(40,a.hp));force(b,Math.min(120,paid*3));draw(a,Math.min(5,toss(a,9)));},'mythic','payoff',['lifecost','force','discard','draw']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 blood 3の登録数を確認してください: '+(cards.length-start));
}
