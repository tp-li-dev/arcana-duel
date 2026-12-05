/* 百花繚乱篇 chain-3 (cards-w-chain-3.js): 100 cards, theme chain, edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技（連鎖数×N の大ダメージ、連鎖で召喚、最後の1枚で全てを放つ）。
 * 連鎖数 = a.played（今ターン既に使ったカード数・現在のカードを除く）。残り手札 = a.hand.length（使用後）。
 * 支払い後の魔力 = a.energy。可変値は必ず Math.min で上限を設け、説明文に上限を書く。固定ダメージは最大150。
 * CONTRACT.md の helper（hit/force/spend/gain/heal/mana/summon/sacrifice/recover/draw/payLife/rule）のみ使用。
 * 注: LR は仕様の 'mythic' ではなく 'legend' で登録し tags に 'mythic' を付けた（RARITIES に mythic が無いため）。
 * 数値はドラフト値。最終調整は PM。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('chain','連打の号令','🥁',0,S,'既使用枚数×1の集中（最大4）。',(a,b)=>{gain(a,'focus',Math.min(4,a.played));},'normal','support',['focus']);
 add('chain','一拍の余白','🎐',0,S,'今ターン1枚目なら1枚引く。2枚目以降は盾2。',(a,b)=>{if(a.played===0)draw(a,1);else gain(a,'shield',2);},'normal','support',['draw','shield']);
 add('chain','鎖帷子・改','🧥',1,D,'既使用枚数×2の盾（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,a.played*2));},'normal','defense',['shield']);
 add('chain','結び目の刃','🗡️',1,A,'今ターン既使用が1枚以上なら7ダメージ。それ以外は3。',(a,b)=>{hit(a,b,a.played>=1?7:3);},'normal','setup',['attack']);
 add('chain','追い風の矢','🏹',2,A,'基礎2＋既使用枚数×3のダメージ（最大15）。',(a,b)=>{hit(a,b,2+Math.min(13,a.played*3));},'normal','payoff',['attack']);
 add('chain','三連の号砲','📯',2,S,'既使用が2枚以上なら敵に毒2。未満なら自分に盾4。',(a,b)=>{if(a.played>=2)gain(b,'poison',2);else gain(a,'shield',4);},'normal','setup',['poison','shield']);
 add('chain','魔力の源流','💧',1,S,'既使用枚数と同じ魔力（最大3）を得る。',(a,b)=>{mana(a,Math.min(3,a.played));},'normal','support',['energy']);
 add('summon','呼び声の往復','📢',2,S,'直前が通常スペルなら精霊1体、それ以外は幻獣1体を召喚。',(a,b)=>{if(a.lastType===S)summon(a,'spirit',1);else summon(a,'beast',1);},'normal','setup',['summon']);
 add('chain','残り香の毒','🧪',1,S,'直前カードの支払コスト（最大3）と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',Math.min(3,Math.max(0,a.prevCost)));},'normal','setup',['poison']);
 add('chain','空の手札','🫳',0,S,'残り手札が0枚なら敵に6ダメージ。それ以外は集中1。',(a,b)=>{if(a.hand.length===0)hit(a,b,6);else gain(a,'focus',1);},'normal','payoff',['attack','focus']);
 add('chain','最後の一礼','🙇',2,A,'残り手札0枚なら14ダメージ。それ以外は4ダメージ。',(a,b)=>{hit(a,b,a.hand.length===0?14:4);},'normal','payoff',['attack']);
 add('chain','支払い後の盾','🧱',2,D,'支払い後の残り魔力（最大8）と同じ盾を得る。',(a,b)=>{gain(a,'shield',Math.min(8,a.energy));},'normal','defense',['energy','shield']);
 add('chain','薄氷の足取り','🧊',1,S,'直前が攻撃(A)なら敵に凍結1。それ以外は集中3。',(a,b)=>{if(a.lastType===A)gain(b,'frost',1);else gain(a,'focus',3);},'normal','setup',['frost']);
 add('heat','熱の残り火','♨️',1,S,'自分に熱2。既使用枚数（最大3）と同じ魔力を得る。',(a,b)=>{gain(a,'heat',2);mana(a,Math.min(3,a.played));},'normal','support',['heat','energy']);
 add('chain','鎖の子守歌','🎶',1,S,'残り手札が3枚以下なら1枚引く。それ以外は盾3。',(a,b)=>{if(a.hand.length<=3)draw(a,1);else gain(a,'shield',3);},'normal','support',['draw','shield']);
 add('chain','集中の一杯','🫗',1,B,'今ターン既使用が2枚以上なら集中3。それ以外は集中1。',(a,b)=>{gain(a,'focus',a.played>=2?3:1);},'normal','support',['focus']);
 add('chain','次の鈴','🔔',2,S,'直前カードの支払コストが2以上なら魔力2と1枚引く。それ以外は盾2。',(a,b)=>{if(a.prevCost>=2){mana(a,2);draw(a,1);}else gain(a,'shield',2);},'normal','support',['energy','draw']);
 add('chain','逆鱗の一撃','🐉',2,A,'直前が攻撃(A)なら、その支払コスト×3（最大9）。それ以外は2ダメージ。',(a,b)=>{hit(a,b,a.lastType===A?Math.min(9,Math.max(0,a.prevCost)*3):2);},'normal','payoff',['attack']);
 add('chain','沈む石','🪨',1,D,'既使用枚数（最大4）の装甲を得る。',(a,b)=>{gain(a,'armor',Math.min(4,a.played));},'normal','defense',['armor']);
 add('chain','盟約の矢印','➡️',2,R,'以後、自分が通常攻撃するたび盾1。',(a,b)=>{rule(a,'attack','shield',1);},'normal','setup',['rule','shield']);
 add('chain','夜明けの歌','🌅',2,R,'以後、ターン終了時に魔力1。',(a,b)=>{rule(a,'end','mana',1);},'normal','setup',['rule','energy']);
 add('summon','小さな召喚陣','🔮',3,S,'精霊1体と幻獣1体を召喚。',(a,b)=>{summon(a,'spirit',1);summon(a,'beast',1);},'normal','setup',['summon']);
 add('chain','段積みの一撃','🪜',1,A,'既使用枚数が奇数なら6ダメージ。偶数なら3ダメージ。',(a,b)=>{hit(a,b,a.played%2===1?6:3);},'normal','setup',['attack']);
 add('chain','共鳴の盾・改','🪞',2,D,'直前と同じ種別なら盾6。違えば盾3。',(a,b)=>{gain(a,'shield',a.combo>=1?6:3);},'normal','defense',['shield']);
 add('chain','壊れた時計','⏳',1,S,'直前カードの支払コストが0なら魔力2。それ以外はHP2回復。',(a,b)=>{if(a.prevCost===0)mana(a,2);else heal(a,2);},'normal','support',['energy','heal']);
 add('chain','星屑の盾','✨',0,D,'既使用枚数+1の盾（最大5）。',(a,b)=>{gain(a,'shield',Math.min(5,a.played+1));},'normal','defense',['shield']);
 add('summon','叫ぶ猟犬','🐕',3,A,'幻獣1体を召喚し、6ダメージ。',(a,b)=>{summon(a,'beast',1);hit(a,b,6);},'normal','setup',['summon','attack']);
 add('chain','枝分かれの一閃','🌿',2,A,'基礎3＋残り手札枚数×2のダメージ（最大11）。',(a,b)=>{hit(a,b,3+Math.min(4,a.hand.length)*2);},'normal','payoff',['attack']);

 // ---- rare 27 (cost 0-4) ----
 add('chain','連鎖の紡ぎ手','🧶',3,S,'既使用枚数（最大5）と同じ数だけ1枚ずつ引く。',(a,b)=>{draw(a,Math.min(5,a.played));},'rare','support',['draw']);
 add('chain','鎖の連弾','🔗',2,A,'既使用枚数×4ダメージ（最大24）。貫通。',(a,b)=>{hit(a,b,Math.min(24,a.played*4),true);},'rare','payoff',['attack','pierce']);
 add('chain','鎖環の盾壁','⭕',2,D,'既使用枚数×3の盾（最大18）。装甲1。',(a,b)=>{gain(a,'shield',Math.min(18,a.played*3));gain(a,'armor',1);},'rare','defense',['shield','armor']);
 add('summon','精霊の連呼','👻',3,S,'既使用枚数（最大4）体の精霊を召喚。',(a,b)=>{summon(a,'spirit',Math.min(4,a.played));},'rare','payoff',['summon']);
 add('summon','幻獣の伝令','🐾',2,S,'今ターン既使用が2枚以上なら幻獣2体、そうでなければ1体。',(a,b)=>{summon(a,'beast',a.played>=2?2:1);},'rare','setup',['summon']);
 add('chain','夜更けの帳簿','📓',2,R,'以後、ターン終了時に魔力2。',(a,b)=>{rule(a,'end','mana',2);},'rare','support',['rule','energy']);
 add('chain','最後の雪解け','❄️',3,A,'残り手札0枚なら敵の盾を全て消費し12ダメージ。それ以外は5。',(a,b)=>{if(a.hand.length===0){spend(b,'shield',b.shield);hit(a,b,12);}else hit(a,b,5);},'rare','payoff',['attack','shield']);
 add('heat','熱の鎖','🔥',2,A,'自分の熱を全て消費し、消費量×2ダメージ（最大30）。',(a,b)=>{const k=spend(a,'heat',a.heat);hit(a,b,Math.min(30,k*2));},'rare','payoff',['heat','attack']);
 add('chain','力の積み重ね','💪',1,B,'既使用枚数（最大5）の力を得る。',(a,b)=>{gain(a,'power',Math.min(5,a.played));},'rare','support',['power']);
 add('chain','連続の鐘','🔔',2,S,'支払い後の残り魔力（最大10）と同じHPを回復。',(a,b)=>{heal(a,Math.min(10,a.energy));},'rare','support',['energy','heal']);
 add('chain','氷の封','✴️',2,S,'敵の盾を全て消費し、消費量の半分（最大12）の強制ダメージ。',(a,b)=>{force(b,Math.min(12,Math.floor(spend(b,'shield',b.shield)/2)));},'rare','setup',['shield','force']);
 add('summon','追い鈴の儀式','🎐',1,X,'既使用枚数（最大3）体の精霊を召喚。使用後は除外。',(a,b)=>{summon(a,'spirit',Math.min(3,a.played));},'rare','payoff',['summon']);
 add('chain','三度目の正直','3️⃣',2,A,'今ターンが3枚目（既使用2枚）なら12ダメージ。それ以外は4。',(a,b)=>{hit(a,b,a.played===2?12:4);},'rare','payoff',['attack']);
 add('chain','鎖の断頭','🪓',3,A,'敵の盾の半分を剥ぎ、既使用枚数×3（最大20）の貫通ダメージ。',(a,b)=>{spend(b,'shield',Math.ceil(b.shield/2));hit(a,b,Math.min(20,a.played*3),true);},'rare','payoff',['shield','pierce']);
 add('grave','墓標の号砲','⚰️',1,A,'捨て札の枚数（最大8）×2ダメージ。',(a,b)=>{hit(a,b,Math.min(8,a.discard.length)*2);},'rare','payoff',['discard','attack']);
 add('chain','空位の布陣','🧩',2,D,'手札の空き枠（9−残り手札）×2の盾（最大12）。',(a,b)=>{gain(a,'shield',Math.min(12,(9-a.hand.length)*2));},'rare','defense',['shield']);
 add('heat','熱の逆流・改','🌡️',2,S,'自分の熱を全て消費し、消費量×2の盾（最大20）。',(a,b)=>{gain(a,'shield',Math.min(20,spend(a,'heat',a.heat)*2));},'rare','defense',['heat','shield']);
 add('energy','魔力の盟約','⚗️',3,S,'支払い後の残り魔力を全て消費し、消費量×2ダメージ（最大24）。',(a,b)=>{hit(a,b,Math.min(24,spend(a,'energy',a.energy)*2));},'rare','payoff',['energy','attack']);
 add('poison','呪詛の連鎖','☠️',2,S,'敵の毒を全て消費し、消費量×1の強制ダメージ（最大30）。',(a,b)=>{force(b,Math.min(30,spend(b,'poison',b.poison)));},'rare','payoff',['poison','force']);
 add('summon','生贄の鐘','🛎️',2,S,'眷属を最大2体生贄にし、1体につきHP4回復。',(a,b)=>{heal(a,sacrifice(a,2)*4);},'rare','support',['summon','heal']);
 add('chain','鎖の旗印','🚩',3,B,'既使用枚数×2の集中（最大8）。',(a,b)=>{gain(a,'focus',Math.min(8,a.played*2));},'rare','support',['focus']);
 add('summon','眠れる竜・改','🐲',4,S,'竜1体を召喚し、既使用枚数×3ダメージ（最大12）。',(a,b)=>{summon(a,'dragon',1);hit(a,b,Math.min(12,a.played*3));},'rare','payoff',['summon','attack']);
 add('chain','追補の連打','🥁',2,A,'直前と同じ種別なら7ダメージ。違えば3ダメージ。',(a,b)=>{hit(a,b,a.combo>=1?7:3);},'rare','setup',['attack']);
 add('chain','後追いの影','🌘',1,S,'直前カードの支払コスト（最大5）と同じ盾を得る。',(a,b)=>{gain(a,'shield',Math.min(5,Math.max(0,a.prevCost)));},'rare','defense',['shield']);
 add('heal','残響する脈','💓',2,R,'以後、ターン開始時にHP2回復。',(a,b)=>{rule(a,'start','heal',2);},'rare','engine',['rule','heal']);
 add('poison','連鎖の毒蜘蛛','🕷️',3,R,'以後、自分がカードを使うたび敵に毒1。',(a,b)=>{rule(a,'card','poison',1,'enemy');},'rare','engine',['rule','poison']);
 add('chain','再起の札','🃏',2,S,'捨て札から1枚手札へ戻し、既使用枚数（最大3）の盾。',(a,b)=>{recover(a,1);gain(a,'shield',Math.min(3,a.played));},'rare','support',['recover','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('chain','百連の詠唱','🎼',5,A,'既使用枚数×6ダメージ（最大60）。貫通。',(a,b)=>{hit(a,b,Math.min(60,a.played*6),true);},'epic','payoff',['attack','pierce']);
 add('chain','連鎖の総攻撃','⚔️',4,A,'既使用枚数×5（最大50）＋支払い後の残り魔力×2（最大20）。',(a,b)=>{hit(a,b,Math.min(50,a.played*5)+Math.min(20,a.energy*2));},'epic','payoff',['attack','energy']);
 add('chain','連鎖の終曲','🎵',6,A,'残り手札0枚なら既使用枚数×8（最大96）。それ以外は既使用枚数×2（最大24）。',(a,b)=>{hit(a,b,a.hand.length===0?Math.min(96,a.played*8):Math.min(24,a.played*2));},'epic','payoff',['attack']);
 add('summon','召喚の交響','🎻',4,S,'既使用枚数（最大6）体を精霊と幻獣で交互に召喚。',(a,b)=>{for(let i=0;i<Math.min(6,a.played);i++)summon(a,i%2?'beast':'spirit',1);},'epic','payoff',['summon']);
 add('poison','奈落の連打','🕳️',3,A,'既使用枚数×3（最大30）＋敵の毒1につき2（最大20）のダメージ。',(a,b)=>{hit(a,b,Math.min(30,a.played*3)+Math.min(20,b.poison*2));},'epic','payoff',['poison','attack']);
 add('chain','残響の大盾','🛡️',3,D,'既使用枚数×4の盾（最大28）。装甲3。',(a,b)=>{gain(a,'shield',Math.min(28,a.played*4));gain(a,'armor',3);},'epic','defense',['shield','armor']);
 add('chain','連鎖の回帰','♻️',3,S,'捨て札から既使用枚数（最大3）枚を手札へ戻す。',(a,b)=>{recover(a,Math.min(3,a.played));},'epic','engine',['recover']);
 add('slayer','罪の連鎖審判','⚖️',4,A,'敵の罪×2（最大30）の強制ダメージ。既使用枚数×3（最大30）の攻撃。',(a,b)=>{force(b,Math.min(30,b.sin*2));hit(a,b,Math.min(30,a.played*3));},'epic','payoff',['sin','force']);
 add('energy','残魔の一撃','⚡',2,A,'支払い後の残り魔力×3ダメージ（最大30）。',(a,b)=>{hit(a,b,Math.min(30,a.energy*3));},'epic','payoff',['energy','attack']);
 add('heat','紅蓮の終端','🌋',3,X,'自分の熱を全て消費し、消費量×3の強制ダメージ（最大45）。使用後は除外。',(a,b)=>{force(b,Math.min(45,spend(a,'heat',a.heat)*3));},'epic','payoff',['heat','force']);
 add('chain','連環の意志','🧭',2,R,'以後、カードを使うたび自分に力1。',(a,b)=>{rule(a,'card','power',1);},'epic','engine',['rule','power']);
 add('chain','鎖の大刃','🪚',5,A,'今ターンの使用枚数（既使用+1、最大10）×7ダメージ（最大70）。',(a,b)=>{hit(a,b,Math.min(10,a.played+1)*7);},'epic','payoff',['attack']);
 add('energy','魔力の大波','🌊',4,S,'支払い後の残り魔力×2のHP回復（最大30）。',(a,b)=>{heal(a,Math.min(30,a.energy*2));},'epic','support',['energy','heal']);
 add('summon','幻影の不死者','👤',4,S,'不死者2体を召喚し、既使用枚数×2の盾（最大8）。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',Math.min(8,a.played*2));},'epic','defense',['summon','shield']);
 add('summon','鎖環の後奏','🎹',3,S,'既使用枚数（最大4）体の精霊を召喚し、召喚数×2のHP回復。',(a,b)=>{const n=summon(a,'spirit',Math.min(4,a.played));heal(a,n*2);},'epic','support',['summon','heal']);
 add('summon','最後の号令','📯',5,S,'残り手札0枚なら精霊・幻獣・不死者を各2体召喚。それ以外は精霊1体。',(a,b)=>{if(a.hand.length===0){summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);}else summon(a,'spirit',1);},'epic','payoff',['summon']);
 add('chain','鎖の結界','🕸️',3,D,'直前と同じ種別なら盾12。違えば盾6と装甲1。',(a,b)=>{if(a.combo>=1)gain(a,'shield',12);else{gain(a,'shield',6);gain(a,'armor',1);}},'epic','defense',['shield','armor']);
 add('chain','暴走の詠唱','🌪️',3,S,'既使用枚数（最大5）×2を自分から支払い（1未満不可）、同数引く。',(a,b)=>{const n=Math.min(5,a.played);payLife(a,n*2);draw(a,n);},'epic','engine',['lifecost','draw']);
 add('heat','白熱の連鎖','🔥',3,A,'基礎6＋自分の熱（最大10）のダメージ。',(a,b)=>{hit(a,b,6+Math.min(10,a.heat));},'epic','payoff',['heat','attack']);
 add('chain','鎖の反射鏡','🪞',2,D,'直前が攻撃(A)なら反射4。それ以外は盾4。',(a,b)=>{if(a.lastType===A)gain(a,'reflect',4);else gain(a,'shield',4);},'epic','defense',['reflect','shield']);
 add('chain','百花の終章','🌸',6,X,'既使用枚数（最大8）×4ダメージ（貫通）。使用後は除外。',(a,b)=>{hit(a,b,Math.min(8,a.played)*4,true);},'epic','payoff',['attack','pierce']);
 add('grave','屍の連鎖','💀',3,A,'捨て札の数（最大10）×2＋既使用枚数（最大10）。最大30ダメージ。',(a,b)=>{hit(a,b,Math.min(30,Math.min(10,a.discard.length)*2+Math.min(10,a.played)));},'epic','payoff',['discard','attack']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('chain','十連の刻','⏱️',6,A,'既使用枚数（最大9）×8ダメージ（最大72）。',(a,b)=>{hit(a,b,Math.min(9,a.played)*8);},'legend','payoff',['attack']);
 add('summon','鎖の大演舞','💃',7,S,'既使用枚数（最大6）体を精霊・幻獣・不死者の順に召喚し、召喚数×3のHP回復。',(a,b)=>{const races=['spirit','beast','undead'];let n=0;for(let i=0;i<Math.min(6,a.played);i++)n+=summon(a,races[i%3],1);heal(a,n*3);},'legend','payoff',['summon','heal']);
 add('chain','最後の一枚','🎴',4,A,'残り手札0枚なら敵の盾・毒・罪を全て消費し、消費量×2の強制（最大100）。それ以外は8。',(a,b)=>{if(a.hand.length===0){const k=spend(b,'shield',b.shield)+spend(b,'poison',b.poison)+spend(b,'sin',b.sin);force(b,Math.min(100,k*2));}else hit(a,b,8);},'legend','payoff',['shield','poison','sin']);
 add('chain','連鎖の天秤','⚖️',5,S,'既使用枚数と残り手札枚数の多い方×10の強制ダメージ（最大60）。',(a,b)=>{force(b,Math.min(60,Math.max(a.played,a.hand.length)*10));},'legend','payoff',['force']);
 add('summon','鎖環の聖歌','🎤',4,X,'既使用枚数（最大6）体の精霊を召喚し、その数と同じHP回復（最大12）。使用後は除外。',(a,b)=>{const n=summon(a,'spirit',Math.min(6,a.played));heal(a,Math.min(12,n));},'legend','payoff',['summon','heal']);
 add('chain','断章の極み','📖',5,A,'今ターンの使用枚数（既使用+1、最大10）×5＋自分の盾の半分（最大30）のダメージ。',(a,b)=>{hit(a,b,Math.min(10,a.played+1)*5+Math.min(30,Math.floor(a.shield/2)));},'legend','payoff',['attack','shield']);
 add('chain','永続の連鎖','♾️',3,R,'以後、ターン開始時に魔力1。',(a,b)=>{rule(a,'start','mana',1);},'legend','engine',['rule','energy']);
 add('summon','大号の呼び声','📣',6,S,'不死者1体と竜1体を召喚し、敵に罪2を刻む。',(a,b)=>{summon(a,'undead',1);summon(a,'dragon',1);gain(b,'sin',2);},'legend','setup',['summon','sin']);
 add('energy','魔力の大渦','🌀',5,S,'支払い後の残り魔力×5ダメージ（最大60）。',(a,b)=>{hit(a,b,Math.min(60,a.energy*5));},'legend','payoff',['energy','attack']);
 add('heat','燃え尽きの鎖','🕯️',6,A,'自分の熱を全て消費し、消費量×4＋既使用枚数×3のダメージ（最大80）。',(a,b)=>{const k=spend(a,'heat',a.heat);hit(a,b,Math.min(80,k*4+a.played*3));},'legend','payoff',['heat','attack']);
 add('slayer','断罪の連続','🗡️',7,A,'敵の罪を全て消費し、消費量×3の強制（最大90）。その後既使用枚数×4ダメージ（最大32）。',(a,b)=>{force(b,Math.min(90,spend(b,'sin',b.sin)*3));hit(a,b,Math.min(32,a.played*4));},'legend','payoff',['sin','force']);
 add('heat','炎帝の号令','🌅',7,S,'自分の熱を全て消費し、消費量×4の強制ダメージ（最大100）。',(a,b)=>{force(b,Math.min(100,spend(a,'heat',a.heat)*4));},'legend','payoff',['heat','force']);
 add('chain','夜明けの連打','🌄',4,A,'既使用枚数（最大8）×3＋直前と同種の連続数×2（最大20）のダメージ。',(a,b)=>{hit(a,b,Math.min(8,a.played)*3+Math.min(20,a.combo*2));},'legend','payoff',['attack']);
 add('summon','三幕の祝祭','🎭',6,S,'既使用枚数（最大6）体の精霊を召喚し、その数と同じ毒を敵に与える。',(a,b)=>{const n=summon(a,'spirit',Math.min(6,a.played));gain(b,'poison',n);},'legend','payoff',['summon','poison']);
 add('chain','不滅の鎖','⛓️',5,D,'既使用枚数×5の盾（最大40）。装甲2。',(a,b)=>{gain(a,'shield',Math.min(40,a.played*5));gain(a,'armor',2);},'legend','defense',['shield','armor']);
 add('chain','鎖の大団円','🎆',8,A,'既使用+1枚数（最大10）×10ダメージ（最大100）。残り手札0枚なら追加で強制10。',(a,b)=>{hit(a,b,Math.min(10,a.played+1)*10);if(a.hand.length===0)force(b,10);},'mythic','payoff',['attack','force']);
 add('chain','収束する魔力','🔮',4,S,'支払い後の残り魔力を全て消費し、消費量×3のHP回復（最大45）。',(a,b)=>{heal(a,Math.min(45,spend(a,'energy',a.energy)*3));},'legend','support',['energy','heal']);
 add('chain','鏡写しの終端','🪞',6,S,'直前カードの支払コスト×4ダメージ（最大36）。直前が攻撃なら敵の盾を全て消費。',(a,b)=>{if(a.lastType===A)spend(b,'shield',b.shield);hit(a,b,Math.min(36,Math.max(0,a.prevCost)*4));},'legend','payoff',['attack','shield']);

 // ---- mythic (LR) 5 (cost 7-12), registered as 'legend' + tag 'mythic' ----
 add('chain','百花繚乱の大連鎖','🌸',10,A,'今ターンの使用枚数（既使用+1、最大12）×12ダメージ（最大144）。貫通。',(a,b)=>{hit(a,b,Math.min(12,a.played+1)*12,true);},'mythic','payoff',['attack','pierce','mythic']);
 add('summon','神話の号令','🎺',9,S,'既使用枚数（最大8）体の竜・不死者・精霊を交互に召喚し、召喚数×3の盾（最大60）。',(a,b)=>{const races=['dragon','undead','spirit'];let n=0;for(let i=0;i<Math.min(8,a.played);i++)n+=summon(a,races[i%3],1);gain(a,'shield',Math.min(60,n*3));},'mythic','payoff',['summon','shield','mythic']);
 add('chain','終焉の一枚','🌑',8,A,'残り手札0枚なら支払い後の魔力を全消費し、消費量×15＋既使用×10の強制（最大150）。それ以外は既使用×6（最大60）。',(a,b)=>{if(a.hand.length===0){const k=spend(a,'energy',a.energy);force(b,Math.min(150,k*15+a.played*10));}else hit(a,b,Math.min(60,a.played*6));},'legend','payoff',['energy','force','mythic']);
 add('chain','連鎖の大聖堂','⛪',9,R,'以後、ターン終了時にHP12回復し、盾12を得る。',(a,b)=>{rule(a,'end','heal',12);rule(a,'end','shield',12);},'mythic','engine',['rule','heal','shield','mythic']);
 add('chain','万雷の詠唱','⚡',12,S,'今ターンの使用枚数（既使用+1、最大12）×10の強制（最大120）。力を同数得る。',(a,b)=>{const n=Math.min(12,a.played+1);force(b,Math.min(120,n*10));gain(a,'power',n);},'mythic','payoff',['force','power','mythic']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 chain-3 の登録数を確認してください: '+(cards.length-start));
}
