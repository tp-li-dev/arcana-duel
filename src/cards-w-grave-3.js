/* 百花繚乱篇 grave-3: 100 cards (theme grave, edition 'wave').
 * 焦点: 終盤の切り札・降臨・召喚と大技。墓地（捨て札）の枚数を力にする、不死者の大量召喚、除外した札の総攻撃。
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Only CONTRACT.md helpers are used (gain, spend, hit, force, heal, smite, summon, summonCount, sacrifice-via-spend,
 * payLife, growMax, draw, recover, toss, mill, rule, mana). No new fighter fields, no recursion.
 * Every variable term is capped in the description and in the code (fixed damage <= 120, hit caps stated).
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('grave','墓石の一撃・改','🪦',1,A,'3＋捨て札の枚数（最大+6、計9ダメージ）。',(a,b)=>hit(a,b,3+Math.min(a.discard.length,6)),'normal','payoff',['attack']);
 add('grave','土まんじゅう','🍙',1,D,'山札の上2枚を捨てる。捨てた枚数×3の盾。',(a)=>gain(a,'shield',mill(a,2)*3),'normal','setup',['shield','discard']);
 add('grave','香炉の祈り','🪔',0,S,'捨て札の最後の1枚を手札へ。HP2回復。',(a)=>{recover(a,1);heal(a,2)},'normal','support',['heal','draw']);
 add('grave','墓掘りの一歩','👣',1,S,'山札の上1枚を除外し、除外札の最後の1枚を手札へ。',(a)=>{mill(a,1,true);recover(a,1,'exile')},'normal','setup',['rift']);
 add('grave','腐りの花輪','💐',1,S,'自分に毒2。捨て札の最後の1枚を手札へ。',(a)=>{gain(a,'poison',2);recover(a,1)},'normal','support',['poison','draw']);
 add('grave','遺骨の鈴','🔔',2,S,'不死者1体を召喚。捨て札が3枚以上なら捨て札の最後の1枚を手札へ。',(a)=>{summon(a,'undead',1);if(a.discard.length>=3)recover(a,1)},'normal','setup',['summon','draw']);
 add('grave','墓場の鴉','🐦‍⬛',1,S,'眷属1体を生贄にできれば、捨て札の最後の2枚を手札へ。',(a)=>{if(spend(a,'minions',1)===1)recover(a,2)},'normal','engine',['sacrifice','draw']);
 add('grave','朽木の棍','🪵',0,A,'2＋除外枚数（最大+4、計6ダメージ）。',(a,b)=>hit(a,b,2+Math.min(a.exile.length,4)),'normal','payoff',['attack','rift']);
 add('grave','灰の目潰し','🌫️',1,S,'敵に熱2＋捨て札の枚数（最大+3）。',(a,b)=>gain(b,'heat',2+Math.min(3,a.discard.length)),'normal','setup',['heat']);
 add('grave','呪詛の墓碑','🗿',2,S,'敵に毒を捨て札の枚数（最大6）。',(a,b)=>gain(b,'poison',Math.min(6,a.discard.length)),'normal','setup',['poison']);
 add('grave','清めの塩','🧂',1,D,'山札の上2枚を除外。除外1枚につきHP2回復。',(a)=>heal(a,mill(a,2,true)*2),'normal','support',['heal','rift']);
 add('grave','空の棺','⚱️',0,D,'除外枚数×2の盾（最大8）。',(a)=>gain(a,'shield',Math.min(8,a.exile.length*2)),'normal','defense',['shield']);
 add('grave','骨の柵','🦴',2,D,'不死者1体を召喚。盾3。',(a)=>{summon(a,'undead',1);gain(a,'shield',3)},'normal','defense',['summon','shield']);
 add('grave','墓守の号令','📯',2,S,'捨て札1枚につき不死者1体を召喚（最大2体）。',(a)=>summon(a,'undead',Math.min(2,a.discard.length)),'normal','setup',['summon']);
 add('grave','空蝉の札','🫥',0,S,'左端の手札1枚を除外し、盾3。',(a)=>{toss(a,1,true);gain(a,'shield',3)},'normal','defense',['shield','rift']);
 add('grave','怨念の刃','🗡️',2,A,'4ダメージ。捨て札が5枚以上なら敵に熱3。',(a,b)=>{hit(a,b,4);if(a.discard.length>=5)gain(b,'heat',3)},'normal','payoff',['attack','heat']);
 add('grave','冷えた骨壺','🏺',1,S,'自分に凍結2。除外札の最後の1枚を手札へ。',(a)=>{gain(a,'frost',2);recover(a,1,'exile')},'normal','support',['frost','rift']);
 add('grave','焼けた名簿','📒',1,S,'左端の手札1枚を捨て、借金3。捨て札の最後の1枚を手札へ。',(a)=>{toss(a,1);gain(a,'debt',3);recover(a,1)},'normal','setup',['debt','draw']);
 add('grave','墓荒らし・轟','⛏️',3,A,'3ダメージ。捨て札が2枚以上なら捨て札の最後の1枚を手札へ。',(a,b)=>{hit(a,b,3);if(a.discard.length>=2)recover(a,1)},'normal','payoff',['attack','draw']);
 add('grave','静かな埋葬','⚰️',0,S,'山札の上1枚を除外し、1枚引く。',(a)=>{mill(a,1,true);draw(a,1)},'normal','setup',['rift','draw']);
 add('grave','冥界の鐘','🛎️',2,S,'山札の上2枚を捨て、捨てた枚数と同じ予兆を得る。',(a)=>gain(a,'omen',mill(a,2)),'normal','support',['omen']);
 add('grave','霊柩車','🚐',3,S,'不死者2体を召喚。左端の手札1枚を捨てる。',(a)=>{summon(a,'undead',2);toss(a,1)},'normal','setup',['summon','discard']);
 add('grave','墓場の涙','💧',1,D,'捨て札1枚につきHP2回復（最大5枚分）。',(a)=>heal(a,2*Math.min(5,a.discard.length)),'normal','defense',['heal']);
 add('grave','錆びた短剣','🔪',1,A,'2＋このターンに捨てた枚数×2（最大+14）のダメージ。',(a,b)=>hit(a,b,2+Math.min(7,a.discarded)*2),'normal','payoff',['attack','discard']);
 add('grave','忘却の杯','🍷',2,R,'以後、自分が1枚除外するたびHP2回復。',(a)=>rule(a,'exile','heal',2),'normal','setup',['rift','heal','rule']);
 add('grave','底無しの棺','🪹',2,R,'以後、自分が1枚捨てるたび盾2。',(a)=>rule(a,'discard','shield',2),'normal','setup',['shield','rule']);
 add('grave','死者の手紙','✉️',1,S,'除外札の最後の1枚を手札へ。蓄電2。',(a)=>{recover(a,1,'exile');gain(a,'charge',2)},'normal','support',['charge','rift']);
 add('grave','墓場の花','🌼',0,B,'山札の上1枚を捨て、攻撃力+1。',(a)=>{mill(a,1);gain(a,'power',1)},'normal','setup',['power','discard']);

 // ---- rare 27 (cost 0-4) ----
 add('grave','骨の大聖堂・改','⛪',3,S,'不死者2体を召喚。捨て札の枚数の盾（最大6）。',(a)=>{summon(a,'undead',2);gain(a,'shield',Math.min(6,a.discard.length))},'rare','setup',['summon','shield']);
 add('grave','除外の墓標','🪧',2,S,'除外枚数の固定ダメージを敵へ（最大10）。',(a,b)=>force(b,Math.min(10,a.exile.length)),'rare','payoff',['force','rift']);
 add('grave','死霊の市場','🛒',2,S,'眷属を最大3体生贄にし、生贄1体につき捨て札1枚を手札へ。',(a)=>recover(a,spend(a,'minions',3)),'rare','engine',['sacrifice','draw']);
 add('grave','眠る屍竜','🐉',4,S,'竜1体と不死者2体を召喚。捨て札の最後の1枚を手札へ。',(a)=>{summon(a,'dragon',1);summon(a,'undead',2);recover(a,1)},'rare','setup',['summon','draw']);
 add('grave','墓場の大鎌・改','⚔️',3,A,'捨て札1枚につき2ダメージ（最大12）。',(a,b)=>hit(a,b,Math.min(12,a.discard.length*2)),'rare','payoff',['attack']);
 add('grave','腐敗の花嫁','👰',2,D,'自分に毒2。山札の上2枚を捨て、捨てた枚数×2の盾。',(a)=>{gain(a,'poison',2);gain(a,'shield',mill(a,2)*2)},'rare','defense',['poison','shield','discard']);
 add('grave','墓碑の鋼','🧱',3,D,'装甲2。捨て札の最後の2枚を手札へ。',(a)=>{gain(a,'armor',2);recover(a,2)},'rare','defense',['armor','draw']);
 add('grave','白骨の抱擁','🦴',1,S,'山札の上3枚を除外。除外1枚につき盾2とHP1回復。',(a)=>{const k=mill(a,3,true);gain(a,'shield',k*2);heal(a,k)},'rare','support',['shield','heal','rift']);
 add('grave','冥府の帳簿・改','📖',2,R,'以後、自分が1枚除外するたび魔力1。',(a)=>rule(a,'exile','mana',1),'rare','setup',['rift','energy','rule']);
 add('grave','黒い葬列','⚰️',2,A,'眷属を最大2体生贄にし、1体につき5ダメージ。',(a,b)=>{const n=spend(a,'minions',2);hit(a,b,n*5)},'rare','payoff',['sacrifice','attack']);
 add('grave','灰色の嵐','🌪️',3,A,'捨て札と除外札の合計ダメージ（最大12、貫通）。',(a,b)=>hit(a,b,Math.min(12,a.discard.length+a.exile.length),true),'rare','payoff',['attack','pierce']);
 add('grave','遺言の鐘','📜',1,S,'捨て札の最後の1枚を手札へ。HP回復（除外枚数、最大4）。',(a)=>{recover(a,1);heal(a,Math.min(4,a.exile.length))},'rare','support',['heal','draw']);
 add('grave','地下墓所の蓋','🚪',2,D,'盾5。除外札が3枚以上なら盾をさらに5。',(a)=>{gain(a,'shield',5);if(a.exile.length>=3)gain(a,'shield',5)},'rare','defense',['shield']);
 add('grave','墓掘りの鋤','🪏',2,A,'山札の上2枚を捨て、捨てた枚数×3ダメージ。',(a,b)=>hit(a,b,mill(a,2)*3),'rare','payoff',['attack','discard']);
 add('grave','骸骨の伝令','💀',0,S,'不死者1体を召喚。捨て札の最後の1枚を手札へ。',(a)=>{summon(a,'undead',1);recover(a,1)},'rare','setup',['summon','draw']);
 add('grave','廃墟の遺書','📃',3,R,'以後、自分が1枚除外するたび眷属1体。',(a)=>rule(a,'exile','minions',1),'rare','setup',['summon','rule']);
 add('grave','凍てつく墓','❄️',2,S,'敵に凍結を除外枚数（最大4）。',(a,b)=>gain(b,'frost',Math.min(4,a.exile.length)),'rare','setup',['frost','rift']);
 add('grave','禁じられた墓','🚫',3,A,'6＋除外枚数（最大+8）のダメージ。',(a,b)=>hit(a,b,6+Math.min(8,a.exile.length)),'rare','payoff',['attack','rift']);
 add('grave','盗掘の鎖','🪝',1,A,'敵の盾を2剥ぎ、貫通2ダメージ。捨て札の最後の1枚を手札へ。',(a,b)=>{spend(b,'shield',2);hit(a,b,2,true);recover(a,1)},'rare','payoff',['shield','pierce','draw']);
 add('grave','鎮魂の詩','🎶',2,R,'以後、自分が1枚除外するたび攻撃力+1。',(a)=>rule(a,'exile','power',1),'rare','setup',['power','rift','rule']);
 add('grave','白紙の墓碑','🪨',1,D,'盾4。山札の上1枚を除外。',(a)=>{gain(a,'shield',4);mill(a,1,true)},'rare','defense',['shield','rift']);
 add('grave','死者の目録','📋',1,S,'1枚引く。捨て札が4枚以上なら捨て札の最後の1枚を手札へ。',(a)=>{draw(a,1);if(a.discard.length>=4)recover(a,1)},'rare','setup',['draw']);
 add('grave','暗い懐中時計','⌚',2,R,'以後、自分が1枚捨てるたびHP2回復。',(a)=>rule(a,'discard','heal',2),'rare','setup',['heal','rule']);
 add('grave','腐葉の冠','🍂',3,B,'捨て札1枚につき攻撃力+1（最大4）。',(a)=>gain(a,'power',Math.min(4,a.discard.length)),'rare','setup',['power']);
 add('grave','死と再生','🔄',3,X,'HP5を支払い、捨て札の最後の2枚を手札へ。',(a)=>{payLife(a,5);recover(a,2)},'rare','engine',['lifecost','draw']);
 add('grave','墓場の狩人','🏹',4,A,'不死者1体を生贄にできれば10ダメージ、できなければ4ダメージ。',(a,b)=>{const u=summonCount(a,'undead')>0?sacrifice(a,1,'undead'):0;hit(a,b,u?10:4)},'rare','payoff',['sacrifice','attack']);
 add('grave','死霊の看板','🪪',2,S,'不死者1体を召喚。以後、自分が1枚捨てるたび攻撃力+1。',(a)=>{summon(a,'undead',1);rule(a,'discard','power',1)},'rare','setup',['summon','power','rule']);

 // ---- epic 22 (cost 1-6) ----
 add('grave','屍山血河','🌊',4,A,'捨て札1枚につき3ダメージ（最大30）。貫通。',(a,b)=>hit(a,b,Math.min(30,a.discard.length*3),true),'epic','payoff',['attack','pierce']);
 add('grave','不死の大軍','☠️',5,S,'不死者4体を召喚。捨て札の最後の1枚を手札へ。',(a)=>{summon(a,'undead',4);recover(a,1)},'epic','setup',['summon','draw']);
 add('grave','墓場の祭壇','🕍',3,S,'眷属1体を生贄にできれば、捨て札の半分（切り捨て、最大6）を手札へ。',(a)=>{if(spend(a,'minions',1)===1)recover(a,Math.min(6,Math.floor(a.discard.length/2)))},'epic','engine',['sacrifice','draw']);
 add('grave','除外の総攻撃','🌑',5,A,'除外枚数×4のダメージ（最大40）。除外が10枚以上なら+10。貫通。',(a,b)=>hit(a,b,Math.min(40,a.exile.length*4)+(a.exile.length>=10?10:0),true),'epic','payoff',['attack','pierce','rift']);
 add('grave','墓石の大門','🚧',2,D,'捨て札1枚につき盾3（最大30）。',(a)=>gain(a,'shield',Math.min(30,a.discard.length*3)),'epic','defense',['shield']);
 add('grave','忘れられた大行進','🥁',4,S,'不死者2体と幻獣2体を召喚。',(a)=>{summon(a,'undead',2);summon(a,'beast',2)},'epic','setup',['summon']);
 add('grave','死霊の鎖','🔗',3,R,'以後、自分が1枚捨てるたび眷属1体。敵に罪2を刻む。',(a,b)=>{rule(a,'discard','minions',1);gain(b,'sin',2)},'epic','setup',['summon','sin','rule']);
 add('grave','灰燼の大嵐','🌋',4,A,'捨て札と除外札の合計×2ダメージ（最大30）。自分に熱4。',(a,b)=>{hit(a,b,Math.min(30,(a.discard.length+a.exile.length)*2));gain(a,'heat',4)},'epic','payoff',['attack','heat']);
 add('grave','墓所の帰還・改','🕳️',3,S,'除外札の最後の3枚までを手札へ。回収1枚につきHP2回復（最大10）。',(a)=>{const n=recover(a,3,'exile');heal(a,Math.min(10,n*2))},'epic','support',['draw','heal','rift']);
 add('grave','不滅の祭司','🧙',4,D,'不死者2体を召喚。捨て札1枚につきHP1回復（最大6）。',(a)=>{summon(a,'undead',2);heal(a,Math.min(6,a.discard.length))},'epic','defense',['summon','heal']);
 add('grave','怨霊の聖餐','👻',2,S,'敵に罪を捨て札の枚数（最大6）刻み、神罰（基礎3）。',(a,b)=>{gain(b,'sin',Math.min(6,a.discard.length));smite(a,b,3,2)},'epic','payoff',['sin','smite']);
 add('grave','大納棺','🛏️',4,S,'山札の上5枚を捨てる。捨てた枚数×2の盾。',(a)=>gain(a,'shield',mill(a,5)*2),'epic','defense',['shield','discard']);
 add('grave','死者の帰還行列','🚶',5,S,'捨て札の最後の4枚を手札へ。不死者1体を召喚。',(a)=>{recover(a,4);summon(a,'undead',1)},'epic','setup',['summon','draw']);
 add('grave','呪いの墓石','🪦',3,A,'6ダメージ。敵に毒を捨て札の枚数（最大8）。',(a,b)=>{hit(a,b,6);gain(b,'poison',Math.min(8,a.discard.length))},'epic','payoff',['attack','poison']);
 add('grave','永眠の宣告','📜',6,X,'捨て札1枚につき2の固定ダメージ（最大60）。自分に借金を与ダメージの半分。',(a,b)=>{const d=Math.min(60,a.discard.length*2);force(b,d);gain(a,'debt',Math.floor(d/2))},'epic','payoff',['force','debt']);
 add('grave','墓守の大聖杯','🏆',3,D,'除外枚数×3のHP回復（最大30）。',(a)=>heal(a,Math.min(30,a.exile.length*3)),'epic','defense',['heal','rift']);
 add('grave','忘却の総攻撃','🫧',5,A,'除外枚数×3の固定ダメージ（最大30）。',(a,b)=>force(b,Math.min(10,a.exile.length)*3),'epic','payoff',['force','rift']);
 add('grave','墓場の連弩','🎯',2,A,'捨て札が4枚以上なら超過分（最大8）のダメージを2回攻撃。',(a,b)=>{const d=Math.min(8,Math.max(0,a.discard.length-3));hit(a,b,d);hit(a,b,d)},'epic','payoff',['attack']);
 add('grave','冷酷な契約','🖋️',1,R,'以後、自分がドローするたび盾1。',(a)=>rule(a,'draw','shield',1),'epic','setup',['shield','draw','rule']);
 add('grave','夜の帳','🌃',4,X,'山札の上4枚を除外し、除外枚数と同じ罪を敵に刻む。',(a,b)=>gain(b,'sin',mill(a,4,true)),'epic','setup',['sin','rift']);
 add('grave','墓場の反転','🔁',3,B,'捨て札枚数の攻撃力（最大10）と除外枚数の盾（最大10）を得る。',(a)=>{gain(a,'power',Math.min(10,a.discard.length));gain(a,'shield',Math.min(10,a.exile.length))},'epic','setup',['power','shield']);
 add('grave','黄泉の大釣鐘','🔔',4,S,'捨て札の最後の3枚と、除外札の最後の3枚を手札へ。',(a)=>{recover(a,3);recover(a,3,'exile')},'epic','engine',['draw','rift']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('grave','大墓場の統率者','👑',5,A,'捨て札1枚につき4ダメージ（最大50）。不死者2体を召喚。',(a,b)=>{hit(a,b,Math.min(50,a.discard.length*4));summon(a,'undead',2)},'legend','payoff',['attack','summon']);
 add('grave','不死者の大軍勢','🧟',6,S,'不死者5体を召喚。以後、自分が1枚除外するたび盾3。',(a)=>{summon(a,'undead',5);rule(a,'exile','shield',3)},'legend','setup',['summon','shield','rule']);
 add('grave','除外の大葬送','🪦',7,A,'除外枚数×5のダメージ（最大80）。貫通。',(a,b)=>hit(a,b,Math.min(80,a.exile.length*5),true),'legend','payoff',['attack','pierce','rift']);
 add('grave','墓場の大爆発','💥',6,A,'捨て札枚数×6の固定ダメージ（最大60）。捨て札の最後の5枚を手札へ。',(a,b)=>{force(b,Math.min(10,a.discard.length)*6);recover(a,5)},'legend','payoff',['force','draw']);
 add('grave','冥王の帰還','🌒',8,X,'除外札の最後の5枚を手札へ。以後、自分が1枚除外するたび盾5。',(a)=>{recover(a,5,'exile');rule(a,'exile','shield',5)},'legend','engine',['draw','shield','rift']);
 add('grave','墓場の大鐘','🛎️',5,S,'捨て札1枚につきHP2回復（最大30）。山札の上3枚を除外。',(a)=>{heal(a,Math.min(30,a.discard.length*2));mill(a,3,true)},'legend','support',['heal','rift']);
 add('grave','死霊王の凱旋','🦴',9,A,'不死者3体を召喚。その後、不死者1体につき10＋5ダメージ（不死者は最大12体、計70まで）。',(a,b)=>{summon(a,'undead',3);hit(a,b,10+summonCount(a,'undead')*5)},'legend','payoff',['summon','attack']);
 add('grave','墓石の雪崩','🏔️',6,A,'捨て札と除外札の合計×3（最大60）。貫通。',(a,b)=>hit(a,b,Math.min(60,(a.discard.length+a.exile.length)*3),true),'legend','payoff',['attack','pierce']);
 add('grave','忘却の大剣','🗡️',7,A,'除外枚数×2まで（最大60）敵の盾を剥ぎ、剥いだ量の固定ダメージ。',(a,b)=>{const s=spend(b,'shield',Math.min(60,a.exile.length*2));force(b,s)},'legend','payoff',['shield','force','rift']);
 add('grave','墓守の大聖櫃','🗄️',4,D,'捨て札1枚につき盾4（最大40）。装甲1。',(a)=>{gain(a,'shield',Math.min(40,a.discard.length*4));gain(a,'armor',1)},'legend','defense',['shield','armor']);
 add('grave','回収の一閃','⚡',5,A,'捨て札の最後の4枚を手札へ。回収1枚につき5ダメージ。',(a,b)=>{const n=recover(a,4);hit(a,b,n*5)},'legend','payoff',['attack','draw']);
 add('grave','大深淵の吐息','🫁',5,A,'山札の上4枚を除外。除外1枚につき6ダメージ（最大24）。貫通。',(a,b)=>{const k=mill(a,4,true);hit(a,b,k*6,true)},'legend','payoff',['attack','pierce','rift']);
 add('grave','永き夜の墓守','🌙',6,D,'除外枚数×3のHP回復（最大40）。装甲3。',(a)=>{heal(a,Math.min(40,a.exile.length*3));gain(a,'armor',3)},'legend','defense',['heal','armor']);
 add('grave','戦死者の行進','🎖️',7,A,'不死者1体を生贄にし、基礎12＋残る不死者1体につき6のダメージ（最大78）。',(a,b)=>{if(summonCount(a,'undead')>0)sacrifice(a,1,'undead');hit(a,b,12+summonCount(a,'undead')*6)},'legend','payoff',['sacrifice','attack']);
 add('grave','墓標の大号令','🪧',5,S,'不死者3体を召喚。除外札の最後の3枚までを手札へ。',(a)=>{summon(a,'undead',3);recover(a,Math.min(3,a.exile.length),'exile')},'legend','setup',['summon','draw']);
 add('grave','灰の大帝','👑',8,X,'HPの半分（切り捨て）を支払い、支払った量×2の固定ダメージ（最大120）。捨て札の最後の3枚を手札へ。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));force(b,Math.min(120,paid*2));recover(a,3)},'legend','payoff',['lifecost','force','draw']);
 add('grave','呪われた墓穴の王','🪦',9,A,'捨て札と除外札の合計×4のダメージ（最大90）。自分に借金6。',(a,b)=>{hit(a,b,Math.min(90,(a.discard.length+a.exile.length)*4));gain(a,'debt',6)},'legend','payoff',['attack','debt']);
 add('grave','不死の女王','👸',7,S,'不死者4体を召喚。盾10。捨て札の枚数（最大20）だけHP回復。',(a)=>{summon(a,'undead',4);gain(a,'shield',10);heal(a,Math.min(20,a.discard.length))},'legend','setup',['summon','shield','heal']);

 // ---- mythic (LR) 5 (cost 7-12): そのデッキの切り札・降臨 ----
 add('grave','冥界の大降臨','🌌',12,S,'不死者12体まで召喚（空きの分）。除外1枚につき4ダメージ（最大30、貫通）。捨て札を最大10枚回収。',(a,b)=>{summon(a,'undead',12);hit(a,b,Math.min(30,a.exile.length*4),true);recover(a,Math.min(10,a.discard.length))},'mythic','payoff',['summon','pierce','draw']);
 add('grave','千骨の王','💀',10,S,'不死者6体を召喚。最大HPを捨て札枚数×3（最大30）増やし、その分を回復する。',(a)=>{summon(a,'undead',6);growMax(a,Math.min(30,a.discard.length*3))},'mythic','payoff',['summon','heal']);
 add('grave','終焉の大葬列','🌅',11,A,'眷属を最大12体生贄にし、1体につき10ダメージ（最大120、貫通）。捨て札と除外札の合計（最大40）だけHP回復。',(a,b)=>{const n=spend(a,'minions',12);hit(a,b,n*10,true);heal(a,Math.min(40,a.discard.length+a.exile.length))},'mythic','payoff',['sacrifice','pierce','heal']);
 add('grave','全除外の大神殿','🛕',9,A,'山札を最大40枚除外し、除外枚数×3のダメージ（最大120、貫通）。',(a,b)=>{mill(a,40,true);hit(a,b,Math.min(120,a.exile.length*3),true)},'mythic','payoff',['attack','pierce','rift']);
 add('grave','墓場の大復活','🪽',7,X,'HPを全回復し、捨て札の最後の10枚を手札へ。不死者2体を召喚。自分に借金10。',(a)=>{heal(a,a.max);recover(a,10);summon(a,'undead',2);gain(a,'debt',10)},'mythic','engine',['heal','draw','summon']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
