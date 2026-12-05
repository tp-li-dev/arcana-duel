/* 百花繚乱篇 cards-w-omen-2: 100 cards (omen 予兆 / 中盤のコンボ・資源変換・他テーマ資源との橋渡し).
 * normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5. Only CONTRACT.md helpers and fixed integer formulas.
 * Every variable term is capped in the description. No new helpers, no recursion, no new fighter fields.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 ----
 add('omen','予兆の火口','🌋',0,S,'予兆2と熱1を得る。',(a,b)=>{gain(a,'omen',2);gain(a,'heat',1)},'normal','setup',['omen','heat']);
 add('omen','薄明の蓄え','🌒',1,B,'予兆2を得る。次の自ターン魔力＋1。',(a,b)=>{gain(a,'omen',2);gain(a,'boost',1)},'normal','setup',['omen','energy']);
 add('omen','占いの砂時計','⏳',1,S,'予兆を最大3消費し、消費量と同じ蓄電を得る。',(a,b)=>{const n=spend(a,'omen',3);gain(a,'charge',n)},'normal','support',['omen','charge']);
 add('heat','火種の転写','🔥',1,S,'予兆を最大2消費し、消費量と同じ熱を得る。',(a,b)=>{const n=spend(a,'omen',2);gain(a,'heat',n)},'normal','support',['omen','heat']);
 add('frost','霜の書き込み','❄️',1,S,'予兆を最大2消費し、消費量と同じ霜を敵に与える。',(a,b)=>{const n=spend(a,'omen',2);gain(b,'frost',n)},'normal','support',['omen','frost']);
 add('poison','毒薬の予言','🧪',1,S,'予兆を最大3消費し、消費量と同じ毒を敵に与える。',(a,b)=>{const n=spend(a,'omen',3);gain(b,'poison',n)},'normal','support',['omen','poison']);
 add('omen','星図の一撃','⭐',1,A,'予兆を最大4消費し、消費量×2ダメージ。',(a,b)=>{const n=spend(a,'omen',4);hit(a,b,n*2)},'normal','payoff',['omen','attack']);
 add('omen','凶星の矢','🏹',2,A,'4ダメージ。自分の予兆1につき1追加（予兆は最大4まで数える）。',(a,b)=>{hit(a,b,4+Math.min(a.omen,4))},'normal','payoff',['omen','attack']);
 add('omen','見えざる盾','🛡️',1,D,'盾5を得る。予兆1を得る。',(a,b)=>{gain(a,'shield',5);gain(a,'omen',1)},'normal','setup',['omen','shield']);
 add('omen','予兆の守り','🧿',2,D,'盾を予兆1につき2得る（予兆は最大4まで数える）。予兆は消費しない。',(a,b)=>{gain(a,'shield',Math.min(a.omen,4)*2)},'normal','defense',['omen','shield']);
 add('energy','空の水晶','🔮',0,S,'残り魔力が1以上なら1消費して予兆2を得る。',(a,b)=>{if(spend(a,'energy',1))gain(a,'omen',2)},'normal','setup',['energy','omen']);
 add('charge','蓄電の呼び声','🔋',2,S,'蓄電3を得る。予兆があれば蓄電をさらに2得る。',(a,b)=>{gain(a,'charge',3);if(a.omen>0)gain(a,'charge',2)},'normal','support',['charge','omen']);
 add('heat','熱の占い','🌡️',2,S,'熱2と予兆2を得る。',(a,b)=>{gain(a,'heat',2);gain(a,'omen',2)},'normal','setup',['heat','omen']);
 add('heat','火の羽根ペン','🪶',1,A,'2ダメージ。敵に熱1を与える。',(a,b)=>{hit(a,b,2);gain(b,'heat',1)},'normal','payoff',['heat','attack']);
 add('omen','予言の書き写し','📖',2,S,'予兆を最大3消費し、消費量と同じ枚数引く。',(a,b)=>{const n=spend(a,'omen',3);draw(a,n)},'normal','support',['omen','draw']);
 add('energy','魔力の予告','📣',0,S,'魔力1を得る。予兆1を得る。',(a,b)=>{mana(a,1);gain(a,'omen',1)},'normal','setup',['energy','omen']);
 add('omen','断片の祈り','🙏',1,S,'捨て札1枚を手札に戻す。予兆1を得る。',(a,b)=>{recover(a,1);gain(a,'omen',1)},'normal','support',['omen','draw']);
 add('omen','沈黙の札束','🗂️',1,S,'手札の左端1枚を捨て、予兆2を得る。',(a,b)=>{toss(a,1);gain(a,'omen',2)},'normal','engine',['omen','discard']);
 add('omen','溜め込みの指','🫳',0,S,'予兆1を得る。HP1回復。',(a,b)=>{gain(a,'omen',1);heal(a,1)},'normal','setup',['omen','heal']);
 add('shield','一抹の灰','🌫️',2,D,'予兆を最大4消費し、消費量の半分（切り捨て）の盾を得る。',(a,b)=>{const n=spend(a,'omen',4);gain(a,'shield',Math.floor(n/2))},'normal','defense',['omen','shield']);
 add('heat','燃え残りの予言','🕯️',2,A,'熱1と予兆2を得る。4ダメージ。',(a,b)=>{gain(a,'heat',1);gain(a,'omen',2);hit(a,b,4)},'normal','payoff',['heat','omen','attack']);
 add('omen','穏やかな水鏡','💧',1,S,'HP2回復。予兆1を得る。',(a,b)=>{heal(a,2);gain(a,'omen',1)},'normal','support',['omen','heal']);
 add('omen','燻る羽音','🐦',1,A,'3ダメージ。予兆を1消費できれば、さらに2ダメージ。',(a,b)=>{hit(a,b,3);if(spend(a,'omen',1))hit(a,b,2)},'normal','payoff',['omen','attack']);
 add('omen','占い師の杖','🪄',3,A,'6ダメージ。予兆が3以上なら予兆3を消費し、敵に毒3。',(a,b)=>{hit(a,b,6);if(a.omen>=3){spend(a,'omen',3);gain(b,'poison',3)}},'normal','payoff',['omen','attack','poison']);
 add('energy','予兆への逆流','🌀',2,S,'残り魔力を最大3消費し、同量の予兆を得る。',(a,b)=>{const n=spend(a,'energy',3);gain(a,'omen',n)},'normal','support',['energy','omen']);
 add('omen','浮かぶ予感','🎈',1,S,'1枚引く。予兆1を得る。',(a,b)=>{draw(a,1);gain(a,'omen',1)},'normal','support',['omen','draw']);
 add('shield','鈍い盾石','🪨',2,D,'盾4。予兆が4以上なら盾をさらに4。',(a,b)=>{gain(a,'shield',4);if(a.omen>=4)gain(a,'shield',4)},'normal','defense',['omen','shield']);
 add('heat','火花の転送','⚡',3,S,'熱を最大3消費し、同量の予兆と盾を得る。',(a,b)=>{const n=spend(a,'heat',3);gain(a,'omen',n);gain(a,'shield',n)},'normal','engine',['heat','omen','shield']);

 // ---- rare 27 ----
 add('omen','未来の鏡','🪞',2,R,'以後、自分が札を使うたび予兆1。',(a,b)=>{rule(a,'card','omen',1)},'rare','setup',['omen','rule']);
 add('heat','溜め火の印','🔥',2,R,'以後、自分のターン終了時に熱1。',(a,b)=>{rule(a,'end','heat',1)},'rare','engine',['heat','rule']);
 add('charge','蓄電の聖印','🪙',3,R,'以後、自分のターン開始時に蓄電2。',(a,b)=>{rule(a,'start','charge',2)},'rare','engine',['charge','rule']);
 add('omen','霜の予測','🔭',2,R,'以後、自分がドローするたび予兆1。',(a,b)=>{rule(a,'draw','omen',1)},'rare','engine',['omen','draw','rule']);
 add('omen','捨て札の囁き','🌑',2,R,'以後、自分が捨てるたび予兆1。',(a,b)=>{rule(a,'discard','omen',1)},'rare','engine',['omen','discard','rule']);
 add('poison','毒を孕む予言','🫧',2,R,'以後、自分のターン終了時に敵へ毒1。',(a,b)=>{rule(a,'end','poison',1,'enemy')},'rare','engine',['poison','omen','rule']);
 add('energy','魔力の残響','🎐',3,R,'以後、自分のターン開始時に魔力1。',(a,b)=>{rule(a,'start','mana',1)},'rare','engine',['energy','rule']);
 add('omen','予兆の螺旋','🌀',3,R,'以後、自分が攻撃するたび予兆2。',(a,b)=>{rule(a,'attack','omen',2)},'rare','engine',['omen','attack','rule']);
 add('heat','熱の番人','🧯',3,R,'以後、自分が被弾するたび熱1。',(a,b)=>{rule(a,'hurt','heat',1)},'rare','defense',['heat','rule']);
 add('frost','凍てつく記録','📓',3,R,'以後、自分のターン終了時に敵へ霜2。',(a,b)=>{rule(a,'end','frost',2,'enemy')},'rare','engine',['frost','rule']);
 add('shield','封じ込めの書','📕',3,R,'以後、自分のターン開始時に盾2。',(a,b)=>{rule(a,'start','shield',2)},'rare','defense',['shield','rule']);
 add('omen','予兆の杭','📍',1,A,'予兆を1消費できれば3ダメージ、なければ1ダメージ。',(a,b)=>{if(spend(a,'omen',1))hit(a,b,3);else hit(a,b,1)},'rare','payoff',['omen','attack']);
 add('heat','篝火の占い','🏮',2,S,'熱を最大4消費し、消費量の半分（切り捨て）の予兆と盾を得る。',(a,b)=>{const n=spend(a,'heat',4);gain(a,'omen',Math.floor(n/2));gain(a,'shield',Math.floor(n/2))},'rare','support',['heat','omen','shield']);
 add('omen','魔導の手繰り','🧶',2,S,'1枚引く。予兆が2以上なら予兆2を消費し、さらに1枚引く。',(a,b)=>{draw(a,1);if(a.omen>=2){spend(a,'omen',2);draw(a,1)}},'rare','support',['omen','draw']);
 add('shield','凝結の水晶','💎',2,D,'盾6。次の自ターン魔力＋1。',(a,b)=>{gain(a,'shield',6);gain(a,'boost',1)},'rare','defense',['shield','energy']);
 add('heat','火の儀式','🕎',3,A,'熱を最大3消費し、4＋消費量×2ダメージ。',(a,b)=>{const n=spend(a,'heat',3);hit(a,b,4+n*2)},'rare','payoff',['heat','attack']);
 add('omen','冷却の予言','🧊',2,S,'敵の熱を最大3消費し、同量の予兆を得る。',(a,b)=>{const n=spend(b,'heat',3);gain(a,'omen',n)},'rare','support',['omen','heat']);
 add('charge','盗まれた霜','🦊',2,S,'敵の蓄電を最大3奪い、同量の予兆に変える。',(a,b)=>{const n=spend(b,'charge',3);gain(a,'omen',n)},'rare','support',['omen','charge']);
 add('omen','逆巻く書','📜',3,S,'自分の山札の一番上を1枚捨て、予兆2を得る。',(a,b)=>{mill(a,1);gain(a,'omen',2)},'rare','engine',['omen','discard']);
 add('omen','次の一頁','📃',2,S,'山札の一番上を1枚除外し、予兆1を得る。',(a,b)=>{mill(a,1,true);gain(a,'omen',1)},'rare','engine',['omen','exile']);
 add('energy','翌朝の手札','🌅',3,B,'次の自ターン魔力＋2。予兆2があれば2消費して1枚引く。',(a,b)=>{gain(a,'boost',2);if(a.omen>=2){spend(a,'omen',2);draw(a,1)}},'rare','support',['energy','omen','draw']);
 add('omen','予兆の帳簿','📒',1,S,'予兆2を得る。敵の罪を2刻む。',(a,b)=>{gain(a,'omen',2);gain(b,'sin',2)},'rare','setup',['omen','sin']);
 add('heat','熱の欠片','🔸',1,A,'盾2を得る。2ダメージ。自分に熱1。',(a,b)=>{gain(a,'shield',2);hit(a,b,2);gain(a,'heat',1)},'rare','payoff',['heat','shield','attack']);
 add('omen','星読みの調律','🎼',2,B,'予兆を最大4消費し、次の攻撃の威力を消費量の半分（切り捨て）増やす。',(a,b)=>{const n=spend(a,'omen',4);gain(a,'focus',Math.floor(n/2))},'rare','support',['omen','attack']);
 add('charge','蓄電の反射','🪞',3,D,'蓄電を最大4消費し、消費量と同じ盾を得る。',(a,b)=>{const n=spend(a,'charge',4);gain(a,'shield',n)},'rare','defense',['charge','shield']);
 add('poison','毒の転写','☣️',2,S,'自分の毒を最大3消費し、同量の予兆を得る。',(a,b)=>{const n=spend(a,'poison',3);gain(a,'omen',n)},'rare','support',['poison','omen']);
 add('omen','燃える予兆','🔥',3,A,'予兆を最大4消費し、消費量のダメージ。消費量の半分の熱を得る。',(a,b)=>{const n=spend(a,'omen',4);hit(a,b,n);gain(a,'heat',Math.floor(n/2))},'rare','payoff',['omen','heat','attack']);

 // ---- epic 22 ----
 add('omen','永劫の占星','🌌',4,S,'予兆を最大8消費し、消費量×2の蓄電と同量の盾を得る。',(a,b)=>{const n=spend(a,'omen',8);gain(a,'charge',n*2);gain(a,'shield',n)},'epic','payoff',['omen','charge','shield']);
 add('frost','凍てつく天秤・真','⚖️',3,A,'敵の霜と自分の予兆の少ない方（最大10）を両方消費し、×3の固定ダメージ。',(a,b)=>{const k=Math.min(b.frost,a.omen,10);spend(a,'omen',k);spend(b,'frost',k);force(b,k*3)},'epic','payoff',['frost','omen','force']);
 add('heat','熱の祭壇','🕍',4,A,'熱を最大6消費し、消費量×2ダメージ。消費量と同じHPを回復。',(a,b)=>{const n=spend(a,'heat',6);hit(a,b,n*2);heal(a,n)},'epic','payoff',['heat','attack','heal']);
 add('omen','予兆の鎖','⛓️',3,R,'以後、自分のターン終了時に予兆2。札を使うたび蓄電1。',(a,b)=>{rule(a,'end','omen',2);rule(a,'card','charge',1)},'epic','engine',['omen','charge','rule']);
 add('charge','蓄電の炉','🏭',4,R,'以後、自分のターン開始時に蓄電2と魔力1。',(a,b)=>{rule(a,'start','charge',2);rule(a,'start','mana',1)},'epic','engine',['charge','energy','rule']);
 add('omen','墓所の予言','⚰️',3,S,'捨て札を最大2枚手札に戻す。戻した枚数と同じ予兆を得る。',(a,b)=>{const n=recover(a,2);gain(a,'omen',n)},'epic','engine',['omen','draw']);
 add('omen','霧の検算','🌁',2,S,'予兆を全て消費し、消費量と同じ盾を得る。残り魔力が0なら1枚引く。',(a,b)=>{const n=spend(a,'omen',a.omen);gain(a,'shield',n);if(a.energy===0)draw(a,1)},'epic','support',['omen','shield','draw']);
 add('heat','灰の天使','👼',4,D,'盾10。自分の熱を最大20消費し、消費量と同じ盾をさらに得る。',(a,b)=>{gain(a,'shield',10);const n=spend(a,'heat',20);gain(a,'shield',n)},'epic','defense',['heat','shield']);
 add('frost','霜の王冠','👑',5,A,'敵の霜を最大30消費し、消費量×3の固定ダメージ。',(a,b)=>{const n=spend(b,'frost',30);force(b,n*3)},'epic','payoff',['frost','force']);
 add('omen','予兆の巻物','📜',2,S,'予兆を最大4消費し、消費量と同じ毒を敵に与え、その半分の盾を得る。',(a,b)=>{const n=spend(a,'omen',4);gain(b,'poison',n);gain(a,'shield',Math.floor(n/2))},'epic','support',['omen','poison','shield']);
 add('heat','二重の火種','🧨',3,A,'熱を最大4消費し、消費量×2＋3ダメージ。',(a,b)=>{const n=spend(a,'heat',4);hit(a,b,n*2+3)},'epic','payoff',['heat','attack']);
 add('omen','鏡の盟約','🔁',4,R,'以後、自分が札を使うたび予兆1。攻撃するたび魔力1。',(a,b)=>{rule(a,'card','omen',1);rule(a,'attack','mana',1)},'epic','engine',['omen','energy','rule']);
 add('energy','時間の凍結','⌛',4,X,'敵の魔力を最大3奪い、自分の魔力にする。',(a,b)=>{const n=spend(b,'energy',3);mana(a,n)},'epic','engine',['energy','exile']);
 add('omen','奪い合う予言','🦅',3,S,'敵の予兆を最大3奪い、自分の予兆にする。',(a,b)=>{const n=spend(b,'omen',3);gain(a,'omen',n)},'epic','support',['omen']);
 add('omen','星の爆縮','💥',5,A,'予兆を全て消費し、消費量×2の強制ダメージ（最大60）。',(a,b)=>{const n=spend(a,'omen',a.omen);force(b,Math.min(n,30)*2)},'epic','payoff',['omen','force']);
 add('heat','熱と冷の調和','☯️',4,S,'自分の熱と霜を少ない方（最大5）ずつ消費し、同量の予兆とHPを得る。',(a,b)=>{const k=Math.min(a.heat,a.frost,5);spend(a,'heat',k);spend(a,'frost',k);gain(a,'omen',k);heal(a,k)},'epic','engine',['heat','frost','omen']);
 add('charge','蓄電の蛇','🐍',2,A,'蓄電を最大5消費し、消費量の2ダメージ。消費量と同じ予兆を得る。',(a,b)=>{const n=spend(a,'charge',5);hit(a,b,n*2);gain(a,'omen',n)},'epic','payoff',['charge','omen','attack']);
 add('omen','予兆の盟主','👑',5,B,'予兆を最大6消費し、攻撃力を消費量の半分（切り捨て）上げる。',(a,b)=>{const n=spend(a,'omen',6);gain(a,'power',Math.floor(n/2))},'epic','payoff',['omen','attack']);
 add('frost','霜の牢獄・改','🔒',4,S,'敵に霜4と毒2。予兆を最大3消費し、同量の毒を敵に追加。',(a,b)=>{gain(b,'frost',4);gain(b,'poison',2);const n=spend(a,'omen',3);gain(b,'poison',n)},'epic','payoff',['frost','poison','omen']);
 add('shield','穏やかな心臓','💗',3,D,'盾4を得る。HP6回復。予兆2を得る。',(a,b)=>{gain(a,'shield',4);heal(a,6);gain(a,'omen',2)},'epic','defense',['shield','heal','omen']);
 add('heat','転生の熱','♨️',4,A,'熱を最大20消費し、消費量×2ダメージ。消費量の半分（切り捨て）の予兆を得る。',(a,b)=>{const n=spend(a,'heat',20);hit(a,b,n*2);gain(a,'omen',Math.floor(n/2))},'epic','payoff',['heat','omen','attack']);
 add('omen','深淵の書架','📚',6,R,'以後、自分のターン終了時に予兆3。被弾するたび盾2。',(a,b)=>{rule(a,'end','omen',3);rule(a,'hurt','shield',2)},'epic','engine',['omen','shield','rule']);

 // ---- legend (UR) 18 ----
 add('omen','神託の螺旋','🌠',6,S,'予兆を最大6消費し、2倍の蓄電と同量の熱を得る。',(a,b)=>{const n=spend(a,'omen',6);gain(a,'charge',n*2);gain(a,'heat',n)},'legend','payoff',['omen','charge','heat']);
 add('omen','予兆崩し','🗡️',5,A,'予兆を最大6消費し、消費量×5の貫通攻撃。',(a,b)=>{const n=spend(a,'omen',6);hit(a,b,n*5,true)},'legend','payoff',['omen','attack','pierce']);
 add('omen','占星の大砲','🎇',7,A,'予兆を最大8消費し、消費量×4ダメージ。',(a,b)=>{const n=spend(a,'omen',8);hit(a,b,n*4)},'legend','payoff',['omen','attack']);
 add('summon','竜の熱炉','🐲',5,S,'竜を2体召喚し、熱3を得る。',(a,b)=>{summon(a,'dragon',2);gain(a,'heat',3)},'legend','setup',['summon','heat']);
 add('shield','霜の秤','⚖️',4,D,'予兆2につき盾3を得る（予兆は最大6まで数える）。',(a,b)=>{gain(a,'shield',Math.floor(Math.min(a.omen,6)/2)*3)},'legend','defense',['omen','shield']);
 add('omen','供物の書','🕯️',3,X,'手札を全て捨てる。捨てた枚数×2の予兆を得る（最大18）。',(a,b)=>{const n=toss(a,a.hand.length);gain(a,'omen',Math.min(n,9)*2)},'legend','engine',['omen','discard']);
 add('charge','魔導の逆回転','🌪️',6,S,'捨て札を最大4枚手札に戻し、戻した枚数と同じ蓄電を得る。',(a,b)=>{const n=recover(a,4);gain(a,'charge',n)},'legend','engine',['charge','draw']);
 add('omen','無限の演算','∞',9,A,'予兆・蓄電・熱を全て消費し、消費量の合計（最大60）×2の強制ダメージ。',(a,b)=>{const n=spend(a,'omen',a.omen)+spend(a,'charge',a.charge)+spend(a,'heat',a.heat);force(b,Math.min(n,60)*2)},'legend','payoff',['omen','charge','heat','force']);
 add('energy','夜明けの祈願','🌄',5,B,'HP3回復。次の自ターン魔力＋2。予兆を全て消費し、消費量だけHP回復。',(a,b)=>{heal(a,3);gain(a,'boost',2);const n=spend(a,'omen',a.omen);heal(a,n)},'legend','support',['omen','heal','energy']);
 add('poison','毒の予言者','🧫',6,A,'予兆を全て消費し、消費量と同じ毒（最大12）を敵に与える。',(a,b)=>{const n=spend(a,'omen',a.omen);gain(b,'poison',Math.min(n,12))},'legend','payoff',['omen','poison','attack']);
 add('energy','鏡の天秤','🪞',4,S,'自分と敵の予兆を入れ替える。',(a,b)=>{const n=spend(a,'omen',a.omen);const m=spend(b,'omen',b.omen);gain(a,'omen',m);gain(b,'omen',n)},'legend','engine',['omen','energy']);
 add('charge','滅びの蓄電','🌩️',7,X,'蓄電を最大30消費し、消費量×3の強制ダメージ（最大90）。',(a,b)=>{const n=spend(a,'charge',30);force(b,n*3)},'legend','payoff',['charge','force']);
 add('frost','凍りつく王朝','🏰',6,B,'敵に霜6を与える。魔力を2増やす。次の自ターン魔力＋1。',(a,b)=>{gain(b,'frost',6);mana(a,2);gain(a,'boost',1)},'legend','setup',['frost','energy']);
 add('heat','無情の炉心','🔩',8,D,'盾20。自分の熱を最大20消費し、消費量×2の盾を得る。',(a,b)=>{gain(a,'shield',20);const n=spend(a,'heat',20);gain(a,'shield',n*2)},'legend','defense',['heat','shield']);
 add('omen','予兆の遺産','🏛️',5,S,'予兆を最大10消費し、消費量の半分（切り捨て）枚引く。消費量と同じHPを回復。',(a,b)=>{const n=spend(a,'omen',10);draw(a,Math.floor(n/2));heal(a,n)},'legend','payoff',['omen','draw','heal']);
 add('omen','星海の書記','🖋️',4,R,'以後、自分が札を使うたび予兆2と蓄電1。',(a,b)=>{rule(a,'card','omen',2);rule(a,'card','charge',1)},'legend','engine',['omen','charge','rule']);
 add('summon','翼竜の審判','🦖',7,S,'竜を3体召喚。敵の罪を最大20消費し、消費量×3の固定ダメージ。',(a,b)=>{summon(a,'dragon',3);const n=spend(b,'sin',20);force(b,n*3)},'legend','payoff',['summon','sin','force']);
 add('heat','霜焔の反転','🌗',5,A,'自分の熱と霜を全て消費し、合計（最大50）×2の固定ダメージ。',(a,b)=>{const n=spend(a,'heat',a.heat)+spend(a,'frost',a.frost);force(b,Math.min(n,50)*2)},'legend','payoff',['heat','frost','force']);

 // ---- mythic (LR) 5 ----
 add('omen','天啓の神火','☄️',12,A,'予兆を最大30消費し、消費量×4の固定ダメージ（最大120）。',(a,b)=>{const n=spend(a,'omen',30);force(b,n*4)},'mythic','payoff',['omen','force','attack']);
 add('summon','大予言の波紋','🌊',10,S,'精霊を5体召喚。予兆を最大10消費し、消費量と同じ蓄電を得る。',(a,b)=>{summon(a,'spirit',5);const n=spend(a,'omen',10);gain(a,'charge',n)},'mythic','payoff',['summon','omen','charge']);
 add('heal','世界樹の霊泉','🌳',9,S,'最大HPを6増やし同量回復。予兆を最大6消費し、消費量×2のHP回復。',(a,b)=>{growMax(a,6);const n=spend(a,'omen',6);heal(a,n*2)},'mythic','payoff',['omen','heal','maxhp']);
 add('energy','夜空を織る手','🌌',11,S,'残り魔力を全て予兆に変え、その数の半分（最大5）枚引く。',(a,b)=>{const n=spend(a,'energy',a.energy);gain(a,'omen',n);draw(a,Math.min(Math.floor(n/2),5))},'mythic','payoff',['energy','omen','draw']);
 add('charge','星蝕の天罰','🌑',12,X,'予兆・蓄電・熱・霜を全て消費し、合計（最大60）×2の強制ダメージ。',(a,b)=>{const n=spend(a,'omen',a.omen)+spend(a,'charge',a.charge)+spend(a,'heat',a.heat)+spend(a,'frost',a.frost);force(b,Math.min(n,60)*2)},'mythic','payoff',['omen','charge','heat','frost','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
