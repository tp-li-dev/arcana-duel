/* 百花繚乱篇 cards-w-shield-3: 100 cards, theme 'shield' (盾), edition 'wave'.
 * Focus: 終盤の切り札・降臨・召喚と大技（盾の崩壊爆発、機械兵・要塞の召喚、鉄壁からの反撃）.
 * Distribution: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Only CONTRACT.md helpers are used (gain, spend, hit, force, heal, smite, summon, summonCount, payLife, growMax, draw, toss).
 * No new fighter fields, no recursion. Every variable term is capped in the description.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('shield','鉄片の掻き集め','🔩',0,S,'盾2を得る。装甲1を得る。',(a,b)=>{gain(a,'shield',2);gain(a,'armor',1);},'normal','setup',['armor']);
 add('shield','錆びた胸当て','🪖',1,D,'盾5を得る。自分の装甲が0なら装甲2を得る。',(a,b)=>{gain(a,'shield',5);if(a.armor<=0)gain(a,'armor',2);},'normal','setup',['armor']);
 add('shield','城門の閂','🚪',1,D,'自分の盾を最大8消費し、消費量と同じ装甲を得る。',(a,b)=>{gain(a,'armor',spend(a,'shield',Math.min(8,a.shield)));},'normal','payoff',['armor']);
 add('shield','積層の木盾','🪵',1,D,'盾5を得る。盾が10以上なら、さらに盾4を得る。',(a,b)=>{const hadTen=a.shield>=10;gain(a,'shield',5);if(hadTen)gain(a,'shield',4);},'normal','setup',['shield']);
 add('shield','反射の鏡面','🪞',1,D,'反射2と盾2を得る。',(a,b)=>{gain(a,'reflect',2);gain(a,'shield',2);},'normal','setup',['reflect']);
 add('shield','硬皮の構え・改','🥋',2,D,'盾6を得る。軽減を10得る（軽減の上限90）。',(a,b)=>{gain(a,'shield',6);gain(a,'resist',Math.min(10,90-(a.resist||0)));},'normal','setup',['resist']);
 add('shield','盾突き・改','🛡️',1,A,'自分の盾の4分の1（最大8）の通常攻撃。盾は消費しない。',(a,b)=>{hit(a,b,Math.min(8,Math.floor(a.shield/4)));},'normal','payoff',['attack']);
 add('shield','土塁崩し','⛰️',2,A,'敵の盾を全て剥ぐ。剥いだ量の半分（最大6）の通常攻撃。',(a,b)=>{const s=spend(b,'shield',b.shield);hit(a,b,Math.min(6,Math.floor(s/2)));},'normal','payoff',['shield','attack']);
 add('shield','防壁の号令','📢',1,B,'盾3を得る。力を1得る。',(a,b)=>{gain(a,'shield',3);gain(a,'power',1);},'normal','setup',['power']);
 add('shield','熱い甲冑','🔥',2,D,'盾7を得る。自分に熱2。',(a,b)=>{gain(a,'shield',7);gain(a,'heat',2);},'normal','setup',['heat']);
 add('shield','凍てつく城壁','🧊',2,D,'盾8を得る。自分に霜3。',(a,b)=>{gain(a,'shield',8);gain(a,'frost',3);},'normal','setup',['frost']);
 add('shield','熱の吸収','♨️',1,S,'自分の熱を最大4消費。消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'heat',Math.min(4,a.heat)));},'normal','payoff',['heat']);
 add('shield','霜の外套','🧥',2,D,'自分の霜を最大6消費。消費量×2の盾を得る（最大12）。',(a,b)=>{gain(a,'shield',spend(a,'frost',Math.min(6,a.frost))*2);},'normal','payoff',['frost']);
 add('shield','盾の鎖','⛓️',2,S,'敵の盾を最大6消費。消費量と同じ盾を自分が得る。',(a,b)=>{gain(a,'shield',spend(b,'shield',Math.min(6,b.shield)));},'normal','payoff',['shield']);
 add('shield','傷の保護膜','🩹',1,D,'自分に毒2。盾6を得る。',(a,b)=>{gain(a,'poison',2);gain(a,'shield',6);},'normal','setup',['poison']);
 add('shield','借用の盾','🧾',0,D,'盾3を得る。自分に借金2。',(a,b)=>{gain(a,'shield',3);gain(a,'debt',2);},'normal','setup',['debt']);
 add('shield','反射の矢','🏹',2,A,'自分の反射を最大10消費し、消費量の貫通攻撃。',(a,b)=>{const n=spend(a,'reflect',Math.min(10,a.reflect));hit(a,b,n,true);},'normal','payoff',['reflect','pierce']);
 add('shield','小盾の連打','🥏',0,A,'自分の盾を最大3消費し、消費量の通常攻撃（最大3）。',(a,b)=>{hit(a,b,spend(a,'shield',Math.min(3,a.shield)));},'normal','payoff',['shield','attack']);
 add('shield','石工の補強','🪨',2,B,'装甲を3得る。盾3を得る。',(a,b)=>{gain(a,'armor',3);gain(a,'shield',3);},'normal','setup',['armor']);
 add('shield','罪の鉄板','⚖️',2,D,'盾5を得る。敵に罪1を刻む。',(a,b)=>{gain(a,'shield',5);gain(b,'sin',1);},'normal','setup',['sin']);
 add('shield','夜の盾番','🌙',1,D,'盾4を得る。自分の罪を最大3消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',4);gain(a,'shield',spend(a,'sin',Math.min(3,a.sin)));},'normal','payoff',['sin']);
 add('shield','釘打ちの板','📌',0,S,'敵の盾を2剥ぐ。',(a,b)=>{spend(b,'shield',2);},'normal','setup',['shield']);
 add('shield','砂の防壁','🏜️',1,D,'自分のHPが半分以下なら盾10、それ以外は盾3を得る。',(a,b)=>{gain(a,'shield',a.hp<=a.max/2?10:3);},'normal','setup',['shield']);
 add('shield','盾の補給車','🚚',2,S,'機械兵を1体召喚。盾3を得る。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',3);},'normal','setup',['summon','machine']);
 add('shield','腕の盾','💪',1,D,'盾3を得る。力を2得る。',(a,b)=>{gain(a,'shield',3);gain(a,'power',2);},'normal','setup',['power']);
 add('shield','見張り台','👁️',1,S,'自分の装甲1につき盾2を得る（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,a.armor*2));},'normal','payoff',['armor']);
 add('shield','城壁の杭','📍',1,S,'敵の盾を3剥ぎ、自分の盾を3得る。',(a,b)=>{spend(b,'shield',3);gain(a,'shield',3);},'normal','setup',['shield']);
 add('shield','鋼の誓い','⚔️',3,B,'盾6と装甲2を得る。自分のHPを2支払う（HPは1未満にならない）。',(a,b)=>{payLife(a,2);gain(a,'shield',6);gain(a,'armor',2);},'normal','setup',['armor','lifecost']);

 // ---- rare 27 (cost 0-4) ----
 add('shield','装甲の錬成','⚙️',1,S,'自分の装甲を最大6消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'armor',Math.min(6,a.armor)));},'rare','payoff',['armor']);
 add('shield','反撃の姿勢','🥊',2,D,'反射4と盾8を得る。',(a,b)=>{gain(a,'reflect',4);gain(a,'shield',8);},'rare','setup',['reflect']);
 add('shield','鉄壁の抱擁','🫂',2,D,'盾12を得る。自分に強制2ダメージ。',(a,b)=>{gain(a,'shield',12);force(a,2);},'rare','setup',['force']);
 add('shield','機械兵の整備','🔧',2,S,'機械兵を2体召喚。機械兵1体につき装甲2を得る（最大24）。',(a,b)=>{summon(a,'machine',2);gain(a,'armor',Math.min(24,summonCount(a,'machine')*2));},'rare','payoff',['summon','machine','armor']);
 add('shield','要塞の鍵','🗝️',3,S,'機械兵を3体召喚。盾を機械兵1体につき3得る（最大30）。',(a,b)=>{summon(a,'machine',3);gain(a,'shield',Math.min(30,summonCount(a,'machine')*3));},'rare','payoff',['summon','machine','shield']);
 add('shield','盾の大砲','🎯',2,A,'自分の盾の3分の1（最大12）の固定ダメージ。盾は消費しない。',(a,b)=>{force(b,Math.min(12,Math.floor(a.shield/3)));},'rare','payoff',['force']);
 add('shield','防壁崩し','🧱',2,A,'敵の盾を全て剥ぎ、剥いだ量÷3（最大10）の通常攻撃+3。',(a,b)=>{const s=spend(b,'shield',b.shield);hit(a,b,3+Math.min(10,Math.floor(s/3)));},'rare','payoff',['shield','attack']);
 add('shield','鏡の見張り','🪩',1,D,'反射3を得る。自分の盾が20以上なら、さらに盾5を得る。',(a,b)=>{const big=a.shield>=20;gain(a,'reflect',3);if(big)gain(a,'shield',5);},'rare','setup',['reflect']);
 add('shield','硬化の儀式','🗿',2,D,'軽減を15得る（軽減の上限90）。盾5を得る。',(a,b)=>{gain(a,'resist',Math.min(15,90-(a.resist||0)));gain(a,'shield',5);},'rare','setup',['resist']);
 add('shield','装甲の火花','✨',2,A,'自分の装甲を最大8消費し、消費量×2の通常攻撃（最大16）。',(a,b)=>{hit(a,b,Math.min(16,spend(a,'armor',Math.min(8,a.armor))*2));},'rare','payoff',['armor','attack']);
 add('shield','盾の鉄槌','🔨',3,A,'自分の盾の半分（最大12）を消費し、消費量×3/2（切り捨て、最大18）の通常攻撃。',(a,b)=>{const n=spend(a,'shield',Math.min(12,Math.floor(a.shield/2)));hit(a,b,Math.floor(n*3/2));},'rare','payoff',['shield','attack']);
 add('shield','凍結の壁','🧊',2,D,'盾9を得る。敵に霜2を与える。',(a,b)=>{gain(a,'shield',9);gain(b,'frost',2);},'rare','setup',['frost']);
 add('shield','熱の盾突き','🌋',2,A,'自分の熱を最大10消費し、消費量×2の盾を得る（最大20）。',(a,b)=>{gain(a,'shield',spend(a,'heat',Math.min(10,a.heat))*2);},'rare','payoff',['heat']);
 add('shield','罪人の盾','⚖️',2,D,'自分の罪を最大5消費し、消費量×2の盾を得る（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,spend(a,'sin',Math.min(5,a.sin))*2));},'rare','payoff',['sin']);
 add('shield','火薬の盾','🧨',2,D,'盾6を得る。自分に爆弾1個。',(a,b)=>{gain(a,'shield',6);gain(a,'bomb',1);},'rare','setup',['bomb']);
 add('shield','分厚い外殻','🐚',3,D,'盾10と装甲2を得る。',(a,b)=>{gain(a,'shield',10);gain(a,'armor',2);},'rare','setup',['armor']);
 add('shield','貯盾の蔵','🏚️',1,S,'自分の最大HPの10分の1（最大8）の盾を得る。',(a,b)=>{gain(a,'shield',Math.min(8,Math.floor(a.max/10)));},'rare','setup',['shield']);
 add('shield','鎧の売却','🪙',1,S,'自分の装甲を全消費し、消費量×3の盾を得る（最大30）。',(a,b)=>{gain(a,'shield',Math.min(30,spend(a,'armor',a.armor)*3));},'rare','payoff',['armor']);
 add('shield','盾の踏み台','🪜',2,S,'自分の盾を最大8消費し、消費量と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'shield',Math.min(8,a.shield)));},'rare','engine',['poison']);
 add('shield','鉄壁の眠り','😴',3,D,'盾12を得る。1枚引く。',(a,b)=>{gain(a,'shield',12);draw(a,1);},'rare','setup',['draw']);
 add('shield','負債の盾・改','📜',1,D,'自分の借金を最大6消費し、消費量×2の盾を得る（最大12）。',(a,b)=>{gain(a,'shield',Math.min(12,spend(a,'debt',Math.min(6,a.debt))*2));},'rare','payoff',['debt']);
 add('shield','跳ね返す装甲','🪬',3,D,'反射6と装甲4を得る。',(a,b)=>{gain(a,'reflect',6);gain(a,'armor',4);},'rare','setup',['reflect','armor']);
 add('shield','守りの崩落','💥',3,A,'自分の盾を全消費し、消費量の半分（最大15）の固定ダメージ。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(15,Math.floor(s/2)));},'rare','payoff',['shield','force']);
 add('shield','要塞の伝令','📣',2,S,'機械兵を1体召喚。敵に罪2を刻む。',(a,b)=>{summon(a,'machine',1);gain(b,'sin',2);},'rare','setup',['summon','sin']);
 add('shield','盾番の巡回','🔦',1,S,'盾3を得る。1枚引く。',(a,b)=>{gain(a,'shield',3);draw(a,1);},'rare','support',['draw']);
 add('shield','硬い手札・改','🧰',2,X,'手札を1枚捨てる。盾9を得る。',(a,b)=>{toss(a,1);gain(a,'shield',9);},'rare','setup',['discard']);
 add('shield','封じ込めの壁','🧿',4,D,'敵の毒を最大8消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(b,'poison',Math.min(8,b.poison)));},'rare','payoff',['poison']);

 // ---- epic 22 (cost 1-6) ----
 add('shield','不屈の城塞','🏯',4,D,'自分の最大HPの4分の1（最大40）の盾を得る。',(a,b)=>{gain(a,'shield',Math.min(40,Math.floor(a.max/4)));},'epic','defense',['shield']);
 add('shield','盾の崩壊連鎖','🌀',3,A,'自分の盾を全消費し、消費量の3分の1（最大20）の固定ダメージ。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(20,Math.floor(s/3)));},'epic','payoff',['shield','force']);
 add('shield','鉄の天蓋','⛺',3,D,'装甲5と盾8を得る。自分に熱1。',(a,b)=>{gain(a,'armor',5);gain(a,'shield',8);gain(a,'heat',1);},'epic','setup',['armor','heat']);
 add('shield','城塞の召喚門','🚪',4,S,'機械兵を4体召喚。盾を機械兵1体につき2得る（最大24）。',(a,b)=>{summon(a,'machine',4);gain(a,'shield',Math.min(24,summonCount(a,'machine')*2));},'epic','payoff',['summon','machine','shield']);
 add('shield','鉄壁からの初撃','🗡️',3,A,'自分の盾の半分（最大20）の通常攻撃。盾は消費しない。',(a,b)=>{hit(a,b,Math.min(20,Math.floor(a.shield/2)));},'epic','payoff',['attack']);
 add('shield','重装歩兵','🪖',3,D,'盾12を得る。軽減を10得る（軽減の上限90）。',(a,b)=>{gain(a,'shield',12);gain(a,'resist',Math.min(10,90-(a.resist||0)));},'epic','setup',['resist']);
 add('shield','盾の結晶化・改','💎',2,S,'自分の装甲を全消費し、消費量と同じ反射を得る（最大30）。',(a,b)=>{gain(a,'reflect',Math.min(30,spend(a,'armor',a.armor)));},'epic','payoff',['armor','reflect']);
 add('shield','機械仕掛けの礎','⚙️',3,S,'機械兵を2体召喚。敵の盾を最大12消費。',(a,b)=>{summon(a,'machine',2);spend(b,'shield',Math.min(12,b.shield));},'epic','setup',['summon','machine']);
 add('shield','鋼鉄の軍勢','🪖',5,S,'機械兵を5体召喚。装甲を機械兵1体につき2得る（最大40）。',(a,b)=>{summon(a,'machine',5);gain(a,'armor',Math.min(40,summonCount(a,'machine')*2));},'epic','payoff',['summon','machine','armor']);
 add('shield','守りの連環','⭕',3,D,'自分の盾を最大15消費し、消費量と同じHPを回復する。',(a,b)=>{heal(a,spend(a,'shield',Math.min(15,a.shield)));},'epic','engine',['heal']);
 add('shield','鉄壁の審判','⚖️',4,A,'敵の盾を全消費し、消費量（最大40）の固定ダメージ。',(a,b)=>{force(b,Math.min(40,spend(b,'shield',b.shield)));},'epic','payoff',['shield','force']);
 add('shield','反射の大鏡・改','🔮',4,D,'反射8と盾10を得る。',(a,b)=>{gain(a,'reflect',8);gain(a,'shield',10);},'epic','setup',['reflect']);
 add('shield','背水の鎧','🩸',2,D,'自分のHPが3分の1以下なら盾20、それ以外は盾5を得る。',(a,b)=>{gain(a,'shield',a.hp<=a.max/3?20:5);},'epic','payoff',['shield','lowhp']);
 add('shield','火打ち要塞','🏭',4,D,'盾10を得る。自分の熱を最大12消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',10);gain(a,'shield',spend(a,'heat',Math.min(12,a.heat)));},'epic','payoff',['heat']);
 add('shield','凍土の城','❄️',4,D,'盾12を得る。敵に霜5を与える。',(a,b)=>{gain(a,'shield',12);gain(b,'frost',5);},'epic','setup',['frost']);
 add('shield','装甲の反転・改','🔁',3,S,'自分の装甲を最大12消費し、その2倍の盾を得る（最大24）。',(a,b)=>{gain(a,'shield',Math.min(24,spend(a,'armor',Math.min(12,a.armor))*2));},'epic','payoff',['armor']);
 add('shield','機械の心臓','💗',3,S,'機械兵を1体召喚。機械兵1体につきHPを3回復（最大18）。',(a,b)=>{summon(a,'machine',1);heal(a,Math.min(18,summonCount(a,'machine')*3));},'epic','payoff',['summon','machine','heal']);
 add('shield','盾の黙示録','☄️',4,A,'自分の盾を全消費し、消費量（最大30）の貫通攻撃。',(a,b)=>{hit(a,b,Math.min(30,spend(a,'shield',a.shield)),true);},'epic','payoff',['shield','pierce']);
 add('shield','罪刻みの城壁','🏰',4,D,'敵に罪4を刻む。盾10を得る。',(a,b)=>{gain(b,'sin',4);gain(a,'shield',10);},'epic','setup',['sin']);
 add('shield','防壁の螺旋','🌀',5,D,'盾15、反射4、装甲4を得る。',(a,b)=>{gain(a,'shield',15);gain(a,'reflect',4);gain(a,'armor',4);},'epic','setup',['reflect','armor']);
 add('shield','鉄の執念','🧲',5,D,'自分の盾が30以上なら敵に固定12ダメージ。盾20を得る。',(a,b)=>{if(a.shield>=30)force(b,12);gain(a,'shield',20);},'epic','payoff',['force']);
 add('shield','城壁の倍化','🏗️',6,S,'自分の盾を現在値の分だけ得る（最大100）。',(a,b)=>{gain(a,'shield',Math.min(100,a.shield));},'epic','payoff',['shield']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('shield','不沈の大城壁','🏛️',7,D,'自分の最大HPの半分（最大120）の盾を得る。反射5。',(a,b)=>{gain(a,'shield',Math.min(120,Math.floor(a.max/2)));gain(a,'reflect',5);},'legend','setup',['reflect']);
 add('shield','鉄血の軍団','🛡️',6,S,'機械兵を6体召喚。盾を機械兵1体につき3得る（最大36）。',(a,b)=>{summon(a,'machine',6);gain(a,'shield',Math.min(36,summonCount(a,'machine')*3));},'legend','payoff',['summon','machine','shield']);
 add('shield','装甲の大聖堂','⛪',5,D,'自分の盾の半分（最大30）の装甲を得る。盾は消費しない。',(a,b)=>{gain(a,'armor',Math.min(30,Math.floor(a.shield/2)));},'legend','payoff',['armor']);
 add('shield','鉄壁の反撃','🪓',4,A,'自分の盾を全消費し、消費量の半分（最大30）の通常攻撃。',(a,b)=>{const s=spend(a,'shield',a.shield);hit(a,b,Math.min(30,Math.floor(s/2)));},'legend','payoff',['shield','attack']);
 add('shield','鋼の守護神','🗿',6,D,'盾25と装甲10を得る。軽減を15得る（軽減の上限90）。',(a,b)=>{gain(a,'shield',25);gain(a,'armor',10);gain(a,'resist',Math.min(15,90-(a.resist||0)));},'legend','setup',['armor','resist']);
 add('shield','機械の竜骨','🦴',5,S,'機械兵を4体召喚。盾を機械兵1体につき4得る（最大40）。',(a,b)=>{summon(a,'machine',4);gain(a,'shield',Math.min(40,summonCount(a,'machine')*4));},'legend','payoff',['summon','machine','shield']);
 add('shield','要塞の大門','🏯',7,S,'敵の盾を全消費し、消費量と同じ装甲を得る（最大60）。',(a,b)=>{gain(a,'armor',Math.min(60,spend(b,'shield',b.shield)));},'legend','payoff',['armor']);
 add('shield','鉄の嵐','🌪️',6,A,'敵の盾を全消費し、消費量の半分（最大40）の固定ダメージ。通常攻撃4。',(a,b)=>{force(b,Math.min(40,Math.floor(spend(b,'shield',b.shield)/2)));hit(a,b,4);},'legend','payoff',['shield','force']);
 add('shield','反射の大聖堂','🕍',5,D,'反射10、盾10、装甲5を得る。',(a,b)=>{gain(a,'reflect',10);gain(a,'shield',10);gain(a,'armor',5);},'legend','setup',['reflect','armor']);
 add('shield','凍結する防壁','🧊',6,D,'盾20を得る。敵に霜6を与える。',(a,b)=>{gain(a,'shield',20);gain(b,'frost',6);},'legend','engine',['frost']);
 add('shield','火砲の要塞','🔥',7,A,'自分の熱を最大20消費し、消費量×3の固定ダメージ（最大60）。',(a,b)=>{force(b,Math.min(60,spend(a,'heat',Math.min(20,a.heat))*3));},'legend','payoff',['heat','force']);
 add('shield','盾の終局','🌑',8,S,'自分の盾を最大50消費し、消費量の固定ダメージ。消費量と同じ装甲を得る。',(a,b)=>{const n=spend(a,'shield',Math.min(50,a.shield));force(b,n);gain(a,'armor',n);},'legend','payoff',['shield','force','armor']);
 add('shield','不死の砦','⚰️',8,D,'自分に強制10ダメージ。盾40を得る。不死者を2体召喚。',(a,b)=>{force(a,10);gain(a,'shield',40);summon(a,'undead',2);},'legend','setup',['undead','summon']);
 add('shield','鉄壁の供物','🕯️',5,S,'自分のHPを半分（切り捨て）支払い、支払った量×2の盾を得る（最大200）。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));gain(a,'shield',Math.min(200,paid*2));},'legend','payoff',['lifecost','shield']);
 add('shield','城砦の号砲','📯',6,S,'機械兵を3体召喚。敵の盾を全て剥ぎ、剥いだ量の半分（最大20）の固定ダメージ。',(a,b)=>{summon(a,'machine',3);force(b,Math.min(20,Math.floor(spend(b,'shield',b.shield)/2)));},'legend','payoff',['summon','force']);
 add('shield','防衛の大義','⚜️',9,D,'盾30と装甲10を得る。機械兵を2体召喚。',(a,b)=>{gain(a,'shield',30);gain(a,'armor',10);summon(a,'machine',2);},'legend','setup',['summon','armor']);
 add('shield','機械仕掛けの王城','🏯',8,D,'機械兵を3体召喚。盾25を得る。機械兵1体につき装甲2を得る（最大30）。',(a,b)=>{summon(a,'machine',3);gain(a,'shield',25);gain(a,'armor',Math.min(30,summonCount(a,'machine')*2));},'legend','payoff',['summon','machine','armor']);
 add('shield','罪を鍛える炉','🏺',7,S,'敵の罪を全消費し、消費量×3の盾を得る（最大120）。',(a,b)=>{gain(a,'shield',Math.min(120,spend(b,'sin',b.sin)*3));},'legend','payoff',['sin','shield']);

 // ---- mythic (LR) 5 (cost 7-12): 切り札・降臨 ----
 add('shield','盾の崩壊爆発','💣',10,A,'自分の盾を全消費し、消費量×3の固定ダメージ（最大150）。消費10につき機械兵1体を召喚（最大6）。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(150,s*3));summon(a,'machine',Math.min(6,Math.floor(s/10)));},'mythic','payoff',['shield','force','summon']);
 add('shield','不落の大要塞・改','🏰',11,D,'最大HPを+20（満タンまで回復）。盾を最大HPの半分得る（最大200）。反射5。',(a,b)=>{growMax(a,20);gain(a,'shield',Math.min(200,Math.floor(a.max/2)));gain(a,'reflect',5);},'mythic','payoff',['growmax','reflect']);
 add('shield','機巧の大進軍','🏭',9,S,'機械兵を8体召喚。装甲を機械兵1体につき3得る（最大60）。',(a,b)=>{summon(a,'machine',8);gain(a,'armor',Math.min(60,summonCount(a,'machine')*3));},'mythic','payoff',['summon','machine','armor']);
 add('shield','鉄壁からの総反撃','⚡',12,A,'自分の盾と装甲を全消費。合計の半分（最大150）の固定ダメージ。合計の4分の1（最大50）のHPを回復。',(a,b)=>{const k=spend(a,'shield',a.shield)+spend(a,'armor',a.armor);force(b,Math.min(150,Math.floor(k/2)));heal(a,Math.min(50,Math.floor(k/4)));},'mythic','payoff',['shield','armor','force','heal']);
 add('shield','天穹の最終防壁','🌌',10,D,'最大HPを+15（満タンまで回復）。機械兵を4体召喚。盾を最大HPと同量得る（最大300）。',(a,b)=>{growMax(a,15);summon(a,'machine',4);gain(a,'shield',Math.min(300,a.max));},'mythic','payoff',['growmax','summon','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
