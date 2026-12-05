/* 百花繚乱篇 cards-w-energy-1.js: 100 cards, theme energy (魔力), edition 'wave'.
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。魔力を増やしてその場で使い切る・次ターンへ持ち越す・上限を伸ばす。
 * 可変値は必ず Math.min で上限を設け説明文に明記。CONTRACT.md の helper のみ使用。再帰なし。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };
 // ---- normal 28 (cost 0-3) ----
 add('energy','灯心の小瓶','🫙',0,S,'魔力1を得る。自分に熱1。',a=>{mana(a,1);gain(a,'heat',1)},'normal','setup',['heat']);
 add('energy','半分の貯金箱','🏺',1,B,'残り魔力の半分（切り捨て）を次の自ターン魔力へ回す。',a=>{gain(a,'boost',Math.floor(a.energy/2))},'normal','setup',['boost']);
 add('energy','手のひらの火','🔥',1,A,'魔力を最大2支払う。支払量×2+1のダメージ。',(a,b)=>{const n=spend(a,'energy',2);hit(a,b,n*2+1)},'normal','payoff',['attack']);
 add('energy','ぬるい井戸水','💧',0,S,'魔力1を得る。HP2回復。',a=>{mana(a,1);heal(a,2)},'normal','setup',['heal']);
 add('energy','小銭の一瞥','🪙',0,S,'1枚引く。魔力を1支払う（0なら支払わない）。',a=>{draw(a,1);spend(a,'energy',1)},'normal','engine',['draw']);
 add('energy','空っぽの火鉢','♨️',0,S,'残り魔力が0なら魔力2を得る。そうでなければ自分に熱1。',a=>{if(a.energy===0)mana(a,2);else gain(a,'heat',1)},'normal','engine',['heat']);
 add('energy','薄い盾の札','🛡️',1,D,'残り魔力1につき盾2（最大10）。魔力は消費しない。',a=>{gain(a,'shield',Math.min(5,a.energy)*2)},'normal','defense',['shield']);
 add('energy','寄せ集めの一撃','⚡',2,A,'魔力を最大3支払う。支払量×2ダメージ。',(a,b)=>{hit(a,b,spend(a,'energy',3)*2)},'normal','payoff',['attack']);
 add('energy','余りの見積もり','📋',1,S,'残り魔力1につき1枚引く（最大2枚）。',a=>{draw(a,Math.min(2,a.energy))},'normal','engine',['draw']);
 add('energy','跳ね返る灯り','🏮',1,S,'魔力を1支払えたら、敵の次の自ターン魔力-1。',(a,b)=>{if(spend(a,'energy',1))gain(b,'tax',1)},'normal','support',['tax']);
 add('energy','朝一番のマッチ','🪄',1,S,'魔力1を得る。次の自ターン魔力+2。',a=>{mana(a,1);gain(a,'boost',2)},'normal','setup',['boost']);
 add('energy','乾いた薪','🪵',1,S,'魔力を最大2支払う。支払量と同じ盾を得る。',a=>{gain(a,'shield',spend(a,'energy',2))},'normal','engine',['shield']);
 add('energy','寝かせた酒','🍶',1,S,'魔力を最大2支払う。支払量ぶんHP回復。',a=>{heal(a,spend(a,'energy',2))},'normal','support',['heal']);
 add('energy','灰色の砂時計','⏳',2,B,'次の自ターン魔力+2。自分に凍結1。',a=>{gain(a,'boost',2);gain(a,'frost',1)},'normal','setup',['boost','frost']);
 add('energy','コイン投げ','🎲',0,S,'魔力1を支払う。50%で敵に3ダメージ、残りは魔力1を得る。',(a,b)=>{if(spend(a,'energy',1)){if(rand()<0.5)hit(a,b,3);else mana(a,1)}},'normal','engine',['attack']);
 add('energy','ため込みの鍋','🍲',2,D,'魔力を2支払う。残り魔力×2の盾（最大30）。',a=>{spend(a,'energy',2);gain(a,'shield',Math.min(30,a.energy*2))},'normal','defense',['shield']);
 add('energy','蛍火の数え','🪲',1,S,'手札を1枚捨てる。次の自ターン魔力+2。',a=>{toss(a,1);gain(a,'boost',2)},'normal','engine',['discard','boost']);
 add('energy','茶色の水差し','🫗',1,S,'魔力1を支払う。HP4回復。',a=>{if(spend(a,'energy',1))heal(a,4)},'normal','support',['heal']);
 add('energy','錆びた歯車','⚙️',2,X,'魔力4を得る。使用後、このカードを除外する。',a=>{mana(a,4)},'normal','support',['exile']);
 add('energy','ひと匙の電気','🔌',1,A,'残り魔力×2ダメージ（最大16）。自分に熱1。',(a,b)=>{hit(a,b,Math.min(16,a.energy*2));gain(a,'heat',1)},'normal','payoff',['attack','heat']);
 add('energy','底の抜けた鍋','🥣',2,S,'魔力を全て支払い、支払量の半分（切り捨て）枚数を引く。',a=>{draw(a,Math.floor(spend(a,'energy',a.energy)/2))},'normal','engine',['draw']);
 add('energy','逆さの砂','🏖️',1,S,'魔力2を得る。自分の次の自ターン魔力-1。',a=>{mana(a,2);gain(a,'tax',1)},'normal','setup',['tax']);
 add('energy','小さな約束・改','🤏',1,B,'次の自ターン魔力+1。敵に借金2。',(a,b)=>{gain(a,'boost',1);gain(b,'debt',2)},'normal','setup',['debt']);
 add('energy','ほころびの火花','✨',2,A,'敵に4ダメージ。魔力1を得る。',(a,b)=>{hit(a,b,4);mana(a,1)},'normal','payoff',['attack']);
 add('energy','ためる息','💨',0,D,'魔力1を支払えたら盾4。',a=>{if(spend(a,'energy',1))gain(a,'shield',4)},'normal','defense',['shield']);
 add('energy','角砂糖','🍬',0,S,'魔力1を得る。直前の札が技（S）なら、さらに魔力1。',a=>{mana(a,a.lastType==='S'?2:1)},'normal','engine',['chain']);
 add('energy','冷めた紅茶','🍵',2,B,'自分の凍結を最大2消費し、消費量ぶん次の自ターン魔力+（最大3）。',a=>{gain(a,'boost',Math.min(3,spend(a,'frost',2)))},'normal','support',['frost','boost']);
 add('energy','小さな夕映え','🌇',3,B,'魔力2を得る。次の自ターン魔力+3。',a=>{mana(a,2);gain(a,'boost',3)},'normal','setup',['boost']);
 // ---- rare 27 (cost 0-4) ----
 add('energy','持ち越しの箱','📦',2,B,'魔力を最大4支払う。支払量ぶん次の自ターン魔力+。',a=>{gain(a,'boost',spend(a,'energy',4))},'rare','setup',['boost']);
 add('energy','上限の種','🌱',3,B,'次の自ターン魔力+3。盾5。',a=>{gain(a,'boost',3);gain(a,'shield',5)},'rare','setup',['boost','shield']);
 add('energy','焚き付け','🧨',1,A,'魔力を最大3支払う。支払量×3ダメージ。支払えたら自分に熱1。',(a,b)=>{const n=spend(a,'energy',3);hit(a,b,n*3);if(n)gain(a,'heat',1)},'rare','payoff',['attack','heat']);
 add('energy','薄氷の火打ち石','🪨',1,A,'残り魔力が偶数なら敵に8ダメージ、奇数なら魔力2を得る。',(a,b)=>{if(a.energy%2===0)hit(a,b,8);else mana(a,2)},'rare','payoff',['attack']);
 add('energy','手札の両替','💱',1,S,'手札1枚を捨てる。魔力2を得て1枚引く。',a=>{toss(a,1);mana(a,2);draw(a,1)},'rare','engine',['discard','draw']);
 add('energy','貯め絵','🖼️',2,D,'魔力1を支払う。残り魔力×3の盾（最大45）。',a=>{spend(a,'energy',1);gain(a,'shield',Math.min(45,a.energy*3))},'rare','defense',['shield']);
 add('energy','精霊の請求書','🧾',1,S,'魔力を最大3支払う。支払量ぶん敵に借金。',(a,b)=>{gain(b,'debt',spend(a,'energy',3))},'rare','engine',['debt']);
 add('energy','燃え尽きる灯台','🗼',3,A,'魔力を全て支払い、支払量×2ダメージ（最大60）。自分に熱2。',(a,b)=>{const n=spend(a,'energy',a.energy);hit(a,b,Math.min(60,n*2));gain(a,'heat',2)},'rare','payoff',['attack','heat']);
 add('energy','循環の鍵・改','🗝️',2,S,'捨て札の最後の1枚を手札へ戻す。魔力1を得る。',a=>{recover(a,1);mana(a,1)},'rare','engine',['recover']);
 add('energy','遅延する火球','☄️',2,A,'敵に3ダメージ。次の自ターン魔力+1。',(a,b)=>{hit(a,b,3);gain(a,'boost',1)},'rare','setup',['attack','boost']);
 add('energy','残光の貯金','🌅',1,B,'残り魔力（最大3）を次の自ターン魔力へ加算。今の魔力は減らない。',a=>{gain(a,'boost',Math.min(3,a.energy))},'rare','setup',['boost']);
 add('energy','水車の歯','🎡',1,S,'魔力を最大4支払う。支払量×2の盾。',a=>{gain(a,'shield',spend(a,'energy',4)*2)},'rare','engine',['shield']);
 add('energy','寄り道の歌','🎵',1,S,'手札を1枚捨て、2枚引く。魔力1を得る。',a=>{toss(a,1);draw(a,2);mana(a,1)},'rare','engine',['discard','draw']);
 add('energy','赤い封蝋・改','🔴',2,D,'盾8。自分の次の自ターン魔力-1。',a=>{gain(a,'shield',8);gain(a,'tax',1)},'rare','defense',['shield','tax']);
 add('energy','煙の魔導書','📕',2,R,'以後、自分が札を使うたび盾1を得る。',a=>{rule(a,'card','shield',1)},'rare','setup',['rule','shield']);
 add('energy','薄い塩水','🧂',0,S,'魔力1を支払う。敵の魔力を1消費する。',(a,b)=>{spend(a,'energy',1);spend(b,'energy',1)},'rare','support',['energy']);
 add('energy','海図の一枚','🗺️',1,S,'魔力を最大2支払う。支払量ぶん山札から引く。',a=>{draw(a,spend(a,'energy',2))},'rare','engine',['draw']);
 add('energy','雪解けの水','💦',2,S,'凍結を全て消費し、消費量の半分（切り捨て）の魔力を得る。',a=>{mana(a,Math.floor(spend(a,'frost',a.frost)/2))},'rare','support',['frost']);
 add('energy','逆流する泉','🚰',3,A,'魔力を最大4支払う。支払量×2ダメージ。支払量ぶん盾を得る。',(a,b)=>{const n=spend(a,'energy',4);hit(a,b,n*2);gain(a,'shield',n)},'rare','payoff',['attack','shield']);
 add('energy','火蓋の鳴る音','🔔',0,A,'残り魔力が5以上なら敵に6ダメージ。',(a,b)=>{if(a.energy>=5)hit(a,b,6)},'rare','payoff',['attack']);
 add('energy','臨界の封','🔒',2,S,'残り魔力10以上なら次の自ターン魔力+2、5以上なら+1。',a=>{gain(a,'boost',a.energy>=10?2:a.energy>=5?1:0)},'rare','engine',['boost']);
 add('energy','崩れる積み木','🧱',3,S,'盾を最大10消費し、消費量の半分（切り捨て）の魔力を得る。',a=>{mana(a,Math.floor(spend(a,'shield',10)/2))},'rare','payoff',['shield']);
 add('energy','ねじれた時計','🕰️',3,B,'次の自ターン魔力+4。自分に借金2。',a=>{gain(a,'boost',4);gain(a,'debt',2)},'rare','setup',['boost','debt']);
 add('energy','無料の小屋','🛖',0,D,'残り魔力1につきHP1回復（最大4）。',a=>{heal(a,Math.min(4,a.energy))},'rare','defense',['heal']);
 add('energy','ぎこちない握手','🤝',2,S,'敵の魔力を最大2消費する。自分は魔力1を得る。',(a,b)=>{spend(b,'energy',2);mana(a,1)},'rare','support',['energy']);
 add('energy','切り株の魔石','🌳',3,D,'魔力を全て消費し、消費量×4の盾（最大40）。',a=>{gain(a,'shield',Math.min(40,spend(a,'energy',a.energy)*4))},'rare','defense',['shield']);
 add('energy','夕暮れの回り道','🌆',4,B,'次の自ターン魔力+4。1枚引き、手札を1枚捨てる。',a=>{gain(a,'boost',4);draw(a,1);toss(a,1)},'rare','support',['boost','draw']);
 // ---- epic 22 (cost 1-6) ----
 add('energy','連打の余韻・改','🥁',4,A,'魔力を最大5支払う。支払量の回数、敵に2ダメージ。',(a,b)=>{const n=spend(a,'energy',5);for(let i=0;i<n;i++)hit(a,b,2)},'epic','payoff',['attack']);
 add('energy','満杯の器','🏆',2,S,'支払い後の魔力が上限の半分以上なら、全て消費し支払量×3の固定ダメージ（最大90）。',(a,b)=>{if(a.energy*2>=a.cap){const n=spend(a,'energy',a.energy);force(b,Math.min(90,n*3))}},'epic','payoff',['force']);
 add('energy','夜明けの両替所','🏧',2,B,'手札を全て捨て、捨てた枚数×2の魔力を得る（最大10）。',a=>{const n=toss(a,9);mana(a,Math.min(10,n*2))},'epic','setup',['discard']);
 add('energy','霜と炎の両天秤','⚖️',3,S,'凍結と熱を最大2ずつ消費し、消費量の合計ぶん魔力を得る。',a=>{mana(a,spend(a,'frost',2)+spend(a,'heat',2))},'epic','support',['frost','heat']);
 add('energy','貯水池の決壊','🌊',3,A,'残り魔力×2ダメージ（最大40）。残り魔力（最大20）を次の自ターン魔力へ。',(a,b)=>{hit(a,b,Math.min(40,a.energy*2));gain(a,'boost',Math.min(20,a.energy))},'epic','payoff',['attack','boost']);
 add('energy','過剰な一晩','🌙',4,X,'魔力を全て消費し、消費量の枚数（最大5）だけ引く。使用後除外。',a=>{draw(a,Math.min(5,spend(a,'energy',a.energy)))},'epic','engine',['draw','exile']);
 add('energy','魔導の鉄床','⚒️',3,D,'残り魔力×3の盾（最大45）。次の自ターン魔力+1。',a=>{gain(a,'shield',Math.min(45,a.energy*3));gain(a,'boost',1)},'epic','defense',['shield','boost']);
 add('energy','幾何の陣','🔷',2,A,'直前に使った札の魔力コスト×2ダメージ（最大18）。魔力1を得る。',(a,b)=>{hit(a,b,Math.min(18,Math.max(0,a.prevCost)*2));mana(a,1)},'epic','payoff',['attack']);
 add('energy','尖塔の鐘撞き','🛎️',4,S,'魔力を最大4支払う。支払量の半分（切り上げ）枚引く。3以上なら敵に借金3。',(a,b)=>{const k=spend(a,'energy',4);draw(a,Math.ceil(k/2));if(k>=3)gain(b,'debt',3)},'epic','engine',['draw','debt']);
 add('energy','砕けた硝子の魔術','🔮',4,A,'魔力を最大6支払う。支払量×2ダメージ。手札を1枚捨てる。',(a,b)=>{const n=spend(a,'energy',6);hit(a,b,n*2);toss(a,1)},'epic','payoff',['attack','discard']);
 add('energy','逆時計の財布','💰',3,S,'借金を最大4消費し、消費量ぶん魔力を得る。',a=>{mana(a,spend(a,'debt',4))},'epic','engine',['debt']);
 add('energy','熱気球の帆','🎈',2,B,'自分に熱3。次の自ターン魔力+3。',a=>{gain(a,'heat',3);gain(a,'boost',3)},'epic','setup',['heat','boost']);
 add('energy','星図のめくり','📜',3,S,'1枚引く。残り魔力が5以上ならさらに1枚引く。',a=>{draw(a,1);if(a.energy>=5)draw(a,1)},'epic','engine',['draw']);
 add('energy','過去の帳簿','📒',2,S,'このターンに捨てた枚数×2の魔力を得る（最大12）。',a=>{mana(a,Math.min(12,a.discarded*2))},'epic','engine',['discard']);
 add('energy','三重の盾陣','🏰',3,D,'魔力を最大3支払う。支払量×4の盾。敵の次の自ターン魔力-支払量。',(a,b)=>{const n=spend(a,'energy',3);gain(a,'shield',n*4);gain(b,'tax',n)},'epic','defense',['shield','tax']);
 add('energy','冷たい計略','🧊',2,S,'敵に凍結2。自分の魔力2を得る。',(a,b)=>{gain(b,'frost',2);mana(a,2)},'epic','support',['frost']);
 add('energy','星屑の歌劇','🎭',4,B,'魔力を全て消費。消費量の半分（最大10）を次の自ターン魔力へ、消費量ぶんの盾（最大50）。',a=>{const n=spend(a,'energy',a.energy);gain(a,'boost',Math.min(10,Math.floor(n/2)));gain(a,'shield',Math.min(50,n))},'epic','setup',['boost','shield']);
 add('energy','大鍋の蓋','🥘',5,X,'残り魔力×3の盾（最大60）。以後、自分のターン開始時の魔力+1。使用後除外。',a=>{gain(a,'shield',Math.min(60,a.energy*3));rule(a,'start','mana',1)},'epic','engine',['shield','rule']);
 add('energy','遠回りの矢','🏹',3,A,'魔力を最大3支払う。支払量×2の固定ダメージ。',(a,b)=>{force(b,spend(a,'energy',3)*2)},'epic','payoff',['force']);
 add('energy','盤面の反転','♟️',4,S,'自分と敵の魔力を入れ替える（上限内）。',(a,b)=>{const m=a.energy,t=b.energy;mana(a,t-m);if(m>t)mana(b,m-t);else spend(b,'energy',t-m)},'epic','support',['energy']);
 add('energy','紙吹雪のマナ','🎊',1,S,'手札1枚につき魔力1を得る（最大5）。',a=>{mana(a,Math.min(5,a.hand.length))},'epic','engine',['energy']);
 add('energy','三日月の天秤','🌛',4,B,'自分の魔力が敵より多い分の半分（切り捨て、最大6）を次の自ターン魔力+。',(a,b)=>{gain(a,'boost',Math.min(6,Math.max(0,Math.floor((a.energy-b.energy)/2))))},'epic','support',['boost']);
 // ---- legend 18 (cost 3-9) ----
 add('energy','魔導炉の心臓','🔋',6,B,'残り魔力（最大15）ぶんの盾と、次の自ターン魔力+を得る。',a=>{const n=Math.min(15,a.energy);gain(a,'shield',n);gain(a,'boost',n)},'legend','payoff',['shield','boost']);
 add('energy','輝石の貯蔵庫','💎',5,B,'次の自ターン魔力+5。以後、自分のターン開始時の魔力+1。',a=>{gain(a,'boost',5);rule(a,'start','mana',1)},'legend','setup',['boost','rule']);
 add('energy','連鎖の魔導炉','🌀',5,R,'以後、自分が札を使うたび魔力2を得る。',a=>{rule(a,'card','mana',2)},'legend','engine',['rule']);
 add('energy','燃え上がる天蓋','🔥',6,A,'魔力を全て消費し、支払量×3ダメージ（最大120）。自分に熱3。',(a,b)=>{const n=spend(a,'energy',a.energy);hit(a,b,Math.min(120,n*3));gain(a,'heat',3)},'legend','payoff',['attack','heat']);
 add('energy','夢見る金庫','🏧',5,S,'魔力を最大10支払う。支払量の半分（切り捨て）だけ引き、同じ数を次の自ターン魔力へ。',a=>{const k=spend(a,'energy',10);draw(a,Math.floor(k/2));gain(a,'boost',Math.floor(k/2))},'legend','engine',['draw','boost']);
 add('energy','永遠の燭台','🕯️',4,X,'以後、自分のターン開始時の魔力+3。使用後除外。',a=>{rule(a,'start','mana',3)},'legend','engine',['rule','exile']);
 add('energy','反転する時計','⏱️',7,B,'次の自ターン魔力+6。敵の次の自ターン魔力-3。',(a,b)=>{gain(a,'boost',6);gain(b,'tax',3)},'legend','setup',['boost','tax']);
 add('energy','灰の女王','👑',8,S,'魔力を全て消費し、支払量×2の固定ダメージ（最大150）。',(a,b)=>{const n=spend(a,'energy',a.energy);force(b,Math.min(150,n*2))},'legend','payoff',['force']);
 add('energy','水晶の帳簿','📖',4,B,'手札を全て捨て、枚数×3の盾（最大999）。魔力1を得る。',a=>{const n=toss(a,9);gain(a,'shield',n*3);mana(a,1)},'legend','engine',['discard','shield']);
 add('energy','王冠の両替','🏅',6,S,'借金を全て消費し、消費量×2の魔力を得る（最大20）。',a=>{mana(a,Math.min(20,spend(a,'debt',999)*2))},'legend','payoff',['debt']);
 add('energy','星界の羅針','🧭',5,B,'自分の魔力が敵より多ければ次の自ターン魔力+3。そうでなければ敵の次の自ターン魔力-3。',(a,b)=>{if(a.energy>b.energy)gain(a,'boost',3);else gain(b,'tax',3)},'legend','support',['boost','tax']);
 add('energy','冬眠の灯','❄️',3,D,'凍結を全て消費し、消費量×3の盾（最大60）。',a=>{gain(a,'shield',Math.min(60,spend(a,'frost',999)*3))},'legend','defense',['frost','shield']);
 add('energy','神話の火床','🌋',7,A,'残り魔力×4ダメージ（最大100）。自分に熱4。次の自ターン魔力-2。',(a,b)=>{hit(a,b,Math.min(100,a.energy*4));gain(a,'heat',4);gain(a,'tax',2)},'legend','payoff',['attack','heat']);
 add('energy','時を刻む灯台','⛪',6,R,'以後、自分のターン開始時に盾5と魔力1を得る。',a=>{rule(a,'start','shield',5);rule(a,'start','mana',1)},'legend','setup',['rule','shield']);
 add('energy','海の底の金貨','🐚',6,B,'山札を3枚除外し、枚数×2の魔力を得る。',a=>{mana(a,mill(a,3,true)*2)},'legend','engine',['exile']);
 add('energy','赤い空の使者','🪐',8,A,'残り魔力×3の固定ダメージ（最大120）。自分の次の自ターン魔力-4。',(a,b)=>{force(b,Math.min(120,a.energy*3));gain(a,'tax',4)},'legend','payoff',['force','tax']);
 add('energy','凍てつく魔導炉','🥶',5,X,'魔力を全て消費し、消費量×2の凍結を敵へ（最大40）。使用後除外。',(a,b)=>{gain(b,'frost',Math.min(40,spend(a,'energy',a.energy)*2))},'legend','support',['frost','exile']);
 add('energy','大地の循環','🌍',9,S,'捨て札を最大9枚手札へ戻す。戻した枚数×2の魔力を得る（最大18）。',a=>{const n=recover(a,9);mana(a,Math.min(18,n*2))},'legend','payoff',['recover']);
 // ---- mythic 5 (cost 7-12) ----
 add('energy','魔力の終曲','🌌',10,A,'魔力を全て消費し、支払量×8の固定ダメージ（最大150）。支払量×2の盾（最大200）。',(a,b)=>{const n=spend(a,'energy',a.energy);force(b,Math.min(150,n*8));gain(a,'shield',Math.min(200,n*2))},'mythic','payoff',['force','shield']);
 add('energy','無尽蔵の貯蔵井戸','🏛️',9,B,'次の自ターン魔力+8。以後、自分のターン開始時の魔力+2。',a=>{gain(a,'boost',8);rule(a,'start','mana',2)},'mythic','setup',['boost','rule']);
 add('energy','星々の輪舞','🎆',11,S,'魔力を全て消費し、支払量の枚数（最大9）を引く。敵に借金（支払量×2、最大40）。',(a,b)=>{const n=spend(a,'energy',a.energy);draw(a,Math.min(9,n));gain(b,'debt',Math.min(40,n*2))},'mythic','payoff',['draw','debt']);
 add('energy','太陽の貯金','☀️',7,B,'残り魔力（最大15）を次の自ターン魔力へ。以後、自分のターン開始時の魔力+1。',a=>{gain(a,'boost',Math.min(15,a.energy));rule(a,'start','mana',1)},'mythic','setup',['boost','rule']);
 add('energy','終わらない夜明け','🌄',12,X,'魔力を全て消費し、支払量ぶんHP回復（最大60）。半分（最大10）を次の自ターン魔力へ。使用後除外。',a=>{const n=spend(a,'energy',a.energy);heal(a,Math.min(60,n));gain(a,'boost',Math.min(10,Math.floor(n/2)))},'mythic','payoff',['heal','exile']);
 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
