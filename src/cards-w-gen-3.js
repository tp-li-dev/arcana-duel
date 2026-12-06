/* 百花繚乱篇 cards-w-gen-3 (汎用・盾/軽減/装甲/回復/耐える): 100 cards, edition 'wave'.
 * Focus: shield, resist (軽減%), armor (turn-start shield), heal, regen, and survival (不死鳥 guard / 強制致死耐性 forceGuard).
 * Themes spread over 18 resource themes (primary resource of each card). Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 * Only CONTRACT.md helpers and fixed integer formulas are used. No recursion, no new fighter fields, no U type.
 * Every variable term is capped in the description. Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('shield','薄紙の盾','🧻',0,D,'盾2。',(a)=>{gain(a,'shield',2);},'normal','setup',['shield']);
 add('shield','石肌の鎧','🪨',1,D,'盾3。装甲2（自分のターン開始時、盾は装甲の値になる）。',(a)=>{gain(a,'shield',3);gain(a,'armor',2);},'normal','setup',['shield','armor']);
 add('chain','鎖の岩壁','🧱',2,D,'敵の盾を2剥ぎ、盾7と装甲1を得る。',(a,b)=>{spend(b,'shield',2);gain(a,'shield',7);gain(a,'armor',1);},'normal','setup',['shield','armor']);
 add('numeric','軽装の心得','🎒',0,S,'軽減5%。盾1。',(a)=>{gain(a,'resist',5);gain(a,'shield',1);},'normal','setup',['resist']);
 add('numeric','砂時計の守り','⏳',1,S,'軽減10%。',(a)=>{gain(a,'resist',10);},'normal','setup',['resist']);
 add('heal','小さな祈り','🙏',1,S,'HP4回復。',(a)=>{heal(a,4);},'normal','setup',['heal']);
 add('heal','蔦の守り','🌿',2,D,'盾3。HP2回復。',(a)=>{gain(a,'shield',3);heal(a,2);},'normal','setup',['heal','shield']);
 add('summon','騎士の号令','🎺',2,S,'幻獣1体を召喚。盾3。',(a)=>{summon(a,'beast',1);gain(a,'shield',3);},'normal','setup',['summon','shield']);
 add('rift','裂け目の鈴','🔔',1,S,'裂け目を最大2消費し、消費量×2のHP回復。',(a)=>{heal(a,spend(a,'rift',2)*2);},'normal','setup',['rift','heal']);
 add('grave','灰色の帰還','🪦',2,S,'HP3回復。捨札が5枚以上なら盾4。',(a)=>{heal(a,3);if(a.discard.length>=5)gain(a,'shield',4);},'normal','setup',['grave','heal']);
 add('grave','死者の杖','🦯',1,A,'敵に2ダメージ。自分が不死者を持つなら盾2。',(a,b)=>{hit(a,b,2);if(summonCount(a,'undead')>0)gain(a,'shield',2);},'normal','setup',['summon','shield']);
 add('frost','霜の結界','❄️',2,D,'盾4。凍結2を得る。',(a)=>{gain(a,'shield',4);gain(a,'frost',2);},'normal','setup',['frost','shield']);
 add('frost','凍てつく壁','🧊',3,D,'凍結を最大3消費し、消費量×2の盾（最大6）。',(a)=>{gain(a,'shield',Math.min(6,spend(a,'frost',3)*2));},'normal','setup',['frost','shield']);
 add('debt','借金の代償','📜',0,S,'借金を2得る。盾4。',(a)=>{gain(a,'debt',2);gain(a,'shield',4);},'normal','setup',['debt','shield']);
 add('debt','借金の帳面','📒',2,S,'借金を最大3消費し、消費量だけHP回復。',(a)=>{heal(a,spend(a,'debt',3));},'normal','setup',['debt','heal']);
 add('energy','魔力の盾','🔷',2,D,'魔力を最大3消費し、消費量×2の盾。',(a)=>{gain(a,'shield',spend(a,'energy',3)*2);},'normal','setup',['energy','shield']);
 add('energy','魔力の雫','💧',1,S,'魔力を最大1消費し、消費量×3のHP回復。',(a)=>{heal(a,spend(a,'energy',1)*3);},'normal','setup',['energy','heal']);
 add('slayer','聖光の祈り','✨',2,S,'敵に罪2を刻み、HP3回復。',(a,b)=>{gain(b,'sin',2);heal(a,3);},'normal','setup',['sin','heal']);
 add('slayer','罪の帷子','🥋',1,D,'敵に罪1を刻み、盾3。',(a,b)=>{gain(b,'sin',1);gain(a,'shield',3);},'normal','setup',['sin','shield']);
 add('fiend','堕落の護符','📿',1,D,'自分の罪を最大2消費し、消費量×2のHP回復（最大4）。',(a)=>{heal(a,spend(a,'sin',2)*2);},'normal','setup',['sin','heal']);
 add('poison','毒の護符','🧪',1,D,'自分の毒を最大3消費し、消費量のHP回復。',(a)=>{heal(a,spend(a,'poison',3));},'normal','setup',['poison','heal']);
 add('poison','毒抜きの布','🧽',2,D,'自分の毒を最大4消費し、消費量の盾。',(a)=>{gain(a,'shield',spend(a,'poison',4));},'normal','setup',['poison','shield']);
 add('blood','血の止血','🩹',1,D,'HPを2払い、盾5。',(a)=>{payLife(a,2);gain(a,'shield',5);},'normal','setup',['lifecost','shield']);
 add('bomb','爆薬の盾','💣',2,D,'自分の爆弾を最大2消費し、消費量×3の盾。',(a)=>{gain(a,'shield',spend(a,'bomb',2)*3);},'normal','setup',['bomb','shield']);
 add('heat','熱の蒸気','♨️',1,D,'熱を最大4消費し、消費量の盾。',(a)=>{gain(a,'shield',spend(a,'heat',4));},'normal','setup',['heat','shield']);
 add('charge','充電の防壁','🔋',2,D,'蓄電を最大5消費し、消費量×2の盾（最大10）。',(a)=>{gain(a,'shield',Math.min(10,spend(a,'charge',5)*2));},'normal','setup',['charge','shield']);
 add('omen','予兆の盾','🔮',2,D,'予兆を最大4消費し、消費量×2の盾（最大8）。',(a)=>{gain(a,'shield',Math.min(8,spend(a,'omen',4)*2));},'normal','setup',['omen','shield']);
 add('rift','裂け目の隠れ蓑','🌀',2,D,'裂け目を最大3消費し、消費量×2の盾（最大6）。',(a)=>{gain(a,'shield',Math.min(6,spend(a,'rift',3)*2));},'normal','setup',['rift','shield']);

 // ---- rare 27 (cost 0-4) ----
 add('chain','鎖の鉄壁','🛡️',3,D,'敵の盾を1剥ぎ、盾6と装甲1を得る。',(a,b)=>{spend(b,'shield',1);gain(a,'shield',6);gain(a,'armor',1);},'rare','support',['shield','armor']);
 add('shield','盾の連鎖・改','🪬',3,D,'現在の盾の4分の1（最大12）を追加し、盾4。',(a)=>{gain(a,'shield',Math.min(12,Math.floor(a.shield/4))+4);},'rare','payoff',['shield']);
 add('shield','装甲の磨き','🪞',2,D,'装甲3を得る。現在の装甲1につき盾1（最大6）。',(a)=>{gain(a,'armor',3);gain(a,'shield',Math.min(6,a.armor));},'rare','payoff',['armor','shield']);
 add('numeric','鋼糸の結界','🕸️',3,S,'軽減15%。盾4。',(a)=>{gain(a,'resist',15);gain(a,'shield',4);},'rare','setup',['resist','shield']);
 add('numeric','軽減の儀式','🧘',3,S,'軽減10%を得る。軽減が30以上なら盾8。',(a)=>{gain(a,'resist',10);if(a.resist>=30)gain(a,'shield',8);},'rare','payoff',['resist']);
 add('heal','癒しの泉','⛲',2,S,'HP6回復。',(a)=>{heal(a,6);},'rare','setup',['heal']);
 add('blood','血の再生','🩸',2,S,'HPを6払い、再生3を得る（ターン開始ごとに回復し、毎回1減る）。',(a)=>{payLife(a,6);gain(a,'regen',3);},'rare','payoff',['regen','lifecost']);
 add('heal','命の杯','🍶',3,D,'HP4回復。盾を最大10消費し、消費量のHP回復。',(a)=>{heal(a,4);heal(a,spend(a,'shield',10));},'rare','payoff',['heal','shield']);
 add('rift','裂け目の狼煙','🏕️',3,S,'裂け目を最大3消費し、消費量の幻獣を召喚。盾4。',(a)=>{const k=spend(a,'rift',3);if(k)summon(a,'beast',k);gain(a,'shield',4);},'rare','setup',['rift','summon','shield']);
 add('summon','墓所の守護者','🗿',4,S,'不死者2体を召喚。HP4回復。',(a)=>{summon(a,'undead',2);heal(a,4);},'rare','setup',['summon','heal']);
 add('grave','骸の鎧','💀',2,D,'召喚物を1体生贄にし、盾8。',(a)=>{if(spend(a,'minions',1))gain(a,'shield',8);},'rare','payoff',['summon','shield']);
 add('rift','墓標の裂け目','🪦',3,S,'捨札1枚につきHP2回復（最大12）。裂け目を1得る。',(a)=>{heal(a,Math.min(12,a.discard.length*2));gain(a,'rift',1);},'rare','setup',['grave','heal']);
 add('frost','氷河の城壁','🧊',3,D,'盾5。凍結4を得る。',(a)=>{gain(a,'shield',5);gain(a,'frost',4);},'rare','setup',['frost','shield']);
 add('frost','永凍の守り','🥶',4,D,'凍結を最大6消費し、消費量×2の盾（最大12）と消費量÷2のHP回復。',(a)=>{const k=spend(a,'frost',6);gain(a,'shield',Math.min(12,k*2));heal(a,Math.floor(k/2));},'rare','payoff',['frost','shield','heal']);
 add('debt','借金の盾・改','💴',2,D,'借金を最大4消費し、消費量×3の盾（最大12）。',(a)=>{gain(a,'shield',Math.min(12,spend(a,'debt',4)*3));},'rare','payoff',['debt','shield']);
 add('debt','返済の誓い','📝',3,S,'借金を最大20消費し、消費量のHP回復。',(a)=>{heal(a,spend(a,'debt',20));},'rare','payoff',['debt','heal']);
 add('energy','魔力の城壁','🏯',3,D,'魔力を最大5消費し、消費量×3の盾（最大15）。',(a)=>{gain(a,'shield',Math.min(15,spend(a,'energy',5)*3));},'rare','payoff',['energy','shield']);
 add('energy','魔力の再生','♻️',2,S,'魔力を最大4消費し、消費量×5の軽減%（最大20%）を得る。',(a)=>{gain(a,'resist',Math.min(20,spend(a,'energy',4)*5));},'rare','setup',['energy','resist']);
 add('slayer','聖なる遮蔽','✝️',2,D,'敵に罪3を刻み、盾5。',(a,b)=>{gain(b,'sin',3);gain(a,'shield',5);},'rare','setup',['sin','shield']);
 add('slayer','神罰の守護','⚜️',3,D,'自分の罪を全て消費し、消費量×2の盾（最大20）。',(a)=>{gain(a,'shield',Math.min(20,spend(a,'sin',a.sin)*2));},'rare','payoff',['sin','shield']);
 add('fiend','血涙の代償','😭',2,D,'HPを最大12払い、払った量×2の盾（最大24）。',(a)=>{const p=payLife(a,12);gain(a,'shield',Math.min(24,p*2));},'rare','payoff',['lifecost','shield']);
 add('fiend','魔契の守り','📜',4,S,'自分の罪を全て消費。消費量10以上なら強制致死を1度耐え、盾6。',(a)=>{const k=spend(a,'sin',a.sin);if(k>=10)gain(a,'forceGuard',1);gain(a,'shield',6);},'rare','payoff',['sin','forceguard']);
 add('poison','毒薬の結界','⚗️',2,D,'毒を最大5消費し、消費量×2の盾（最大10）。',(a)=>{gain(a,'shield',Math.min(10,spend(a,'poison',5)*2));},'rare','setup',['poison','shield']);
 add('poison','毒の血清','💉',3,S,'毒を最大12消費し、消費量のHP回復。軽減10%。',(a)=>{heal(a,spend(a,'poison',12));gain(a,'resist',10);},'rare','payoff',['poison','heal','resist']);
 add('blood','血の保険','🧾',3,D,'HPを最大8払い、不死鳥を得る（通常致死を1度HP1で耐える）。盾4。',(a)=>{payLife(a,8);gain(a,'guard',1);gain(a,'shield',4);},'rare','defense',['guard','lifecost']);
 add('bomb','爆砕の盾','🧨',3,D,'自分の爆弾を最大3消費し、消費量×4の盾（最大12）。',(a)=>{gain(a,'shield',Math.min(12,spend(a,'bomb',3)*4));},'rare','payoff',['bomb','shield']);
 add('heat','熱耐性の鎧','🔥',2,D,'熱を最大6消費し、消費量の盾と消費量÷2のHP回復。',(a)=>{const k=spend(a,'heat',6);gain(a,'shield',k);heal(a,Math.floor(k/2));},'rare','payoff',['heat','shield','heal']);

 // ---- epic 22 (cost 1-6) ----
 add('charge','蓄電の大盾','⚡',4,D,'蓄電を最大8消費し、消費量×2の盾（最大16）と消費量÷2の軽減%（最大10%）。',(a)=>{const k=spend(a,'charge',8);gain(a,'shield',Math.min(16,k*2));gain(a,'resist',Math.min(10,Math.floor(k/2)));},'epic','payoff',['charge','shield','resist']);
 add('omen','予知の聖壁','👁️',4,D,'予兆を最大6消費し、消費量×3の盾（最大18）。6消費なら強制致死を1度耐える。',(a)=>{const k=spend(a,'omen',6);gain(a,'shield',Math.min(18,k*3));if(k>=6)gain(a,'forceGuard',1);},'epic','payoff',['omen','shield','forceguard']);
 add('chain','鎖の大門','🚪',3,D,'敵の盾を全て消費し、消費量の半分（最大15）の盾と装甲2を得る。',(a,b)=>{const k=spend(b,'shield',b.shield);gain(a,'shield',Math.min(15,Math.floor(k/2)));gain(a,'armor',2);},'epic','payoff',['shield','armor']);
 add('rift','裂け目の守護','🌌',3,D,'裂け目を最大4消費し、消費量×3の盾（最大12）と軽減10%。',(a)=>{gain(a,'shield',Math.min(12,spend(a,'rift',4)*3));gain(a,'resist',10);},'epic','payoff',['rift','shield','resist']);
 add('bomb','爆弾の要塞','🏰',5,D,'爆弾を最大3消費し、消費量×4の盾（最大12）。盾10と装甲1を得る。',(a)=>{gain(a,'shield',Math.min(12,spend(a,'bomb',3)*4)+10);gain(a,'armor',1);},'epic','payoff',['bomb','shield','armor']);
 add('shield','盾の審判','⚖️',4,D,'敵の盾を全て消費し、消費量だけ自分の盾を得る（最大20）。',(a,b)=>{gain(a,'shield',Math.min(20,spend(b,'shield',b.shield)));},'epic','payoff',['shield']);
 add('numeric','軽減の大結界','🕸',4,S,'軽減25%を得る。軽減が50以上ならHP10回復。',(a)=>{gain(a,'resist',25);if(a.resist>=50)heal(a,10);},'epic','payoff',['resist']);
 add('numeric','百分の鎧','💯',3,S,'軽減20%を得る。盾（現在の軽減%と同じ値、最大20）を得る。',(a)=>{gain(a,'resist',20);gain(a,'shield',Math.min(20,a.resist));},'epic','payoff',['resist','shield']);
 add('charge','蓄電の聖水','🫗',3,S,'蓄電を最大6消費し、消費量×2のHP回復と再生2を得る。',(a)=>{heal(a,spend(a,'charge',6)*2);gain(a,'regen',2);},'epic','payoff',['charge','heal','regen']);
 add('heat','熱の大樹','🌳',4,S,'熱を最大8消費し、消費量×2のHP回復（最大16）と消費量÷2の盾。',(a)=>{const k=spend(a,'heat',8);heal(a,k*2);gain(a,'shield',Math.floor(k/2));},'epic','payoff',['heat','heal','shield']);
 add('summon','不死軍の守り','💀',3,S,'不死者2体を召喚。不死鳥を得る（通常致死を1度HP1で耐える）。',(a)=>{summon(a,'undead',2);gain(a,'guard',1);},'epic','payoff',['summon','guard']);
 add('omen','予兆の御幸','🧚',4,S,'予兆を最大4消費し、消費量の精霊を召喚。精霊1体につきHP2回復（最大10）。',(a)=>{const k=spend(a,'omen',4);if(k)summon(a,'spirit',k);heal(a,Math.min(10,summonCount(a,'spirit')*2));},'epic','payoff',['omen','summon','heal']);
 add('grave','墓場の聖域','⛩️',2,D,'捨札1枚につき盾2（最大12）。',(a)=>{gain(a,'shield',Math.min(12,a.discard.length*2));},'epic','payoff',['grave','shield']);
 add('grave','死者の盾壁','🛡️',5,D,'召喚物を最大3体生贄にし、1体につき盾6とHP2回復。',(a)=>{const k=spend(a,'minions',3);gain(a,'shield',k*6);heal(a,k*2);},'epic','payoff',['summon','shield','heal']);
 add('frost','氷結の鎧','🫧',3,D,'凍結を最大9消費し、消費量×2の盾（最大18）。装甲1を得る。',(a)=>{gain(a,'shield',Math.min(18,spend(a,'frost',9)*2));gain(a,'armor',1);},'epic','payoff',['frost','shield','armor']);
 add('energy','魔力の祝福','💫',3,S,'魔力を最大10消費し、消費量の盾と消費量÷2のHP回復。',(a)=>{const k=spend(a,'energy',10);gain(a,'shield',k);heal(a,Math.floor(k/2));},'epic','payoff',['energy','shield','heal']);
 add('slayer','神殺しの盾','🪓',4,D,'敵に罪4を刻む。敵の盾を全て消費し、消費量×2の自分の盾（最大30）。',(a,b)=>{gain(b,'sin',4);gain(a,'shield',Math.min(30,spend(b,'shield',b.shield)*2));},'epic','payoff',['sin','shield']);
 add('fiend','堕ちた誓約','🕯️',4,D,'HPを最大20払い、払った量の半分の盾と不死鳥（致死を1度耐える）。',(a)=>{const p=payLife(a,20);gain(a,'shield',Math.floor(p/2));gain(a,'guard',1);},'epic','payoff',['lifecost','shield','guard']);
 add('poison','毒の守護神','🐍',5,D,'毒を最大10消費し、消費量×2の盾（最大20）と同量のHP回復。',(a)=>{const k=spend(a,'poison',10);gain(a,'shield',k*2);heal(a,k);},'epic','payoff',['poison','shield','heal']);
 add('blood','血の封印','🧷',2,D,'HPを最大6払い、軽減15%と不死鳥（致死を1度耐える）を得る。',(a)=>{payLife(a,6);gain(a,'resist',15);gain(a,'guard',1);},'epic','payoff',['lifecost','resist','guard']);
 add('bomb','爆心の盾','💥',4,D,'爆弾を最大6消費し、消費量×3の盾（最大18）。',(a)=>{gain(a,'shield',Math.min(18,spend(a,'bomb',6)*3));},'epic','payoff',['bomb','shield']);
 add('heat','灼熱の守護','🌋',3,D,'熱を最大10消費し、消費量×2の盾（最大20）。',(a)=>{gain(a,'shield',Math.min(20,spend(a,'heat',10)*2));},'epic','payoff',['heat','shield']);

 // ---- legend 18 (cost 3-9) ----
 add('numeric','不屈の鋼','🔩',5,D,'軽減30%を得る。盾15とHP6回復。',(a)=>{gain(a,'resist',30);gain(a,'shield',15);heal(a,6);},'legend','payoff',['resist','shield','heal']);
 add('rift','次元の聖域','🌠',6,D,'裂け目を最大8消費し、消費量×3の盾（最大24）と同量のHP回復。',(a)=>{const k=spend(a,'rift',8);gain(a,'shield',Math.min(24,k*3));heal(a,k);},'legend','payoff',['rift','shield','heal']);
 add('debt','借金の泉','💰',5,S,'借金を最大15消費し、消費量のHP回復と同量の盾。',(a)=>{const k=spend(a,'debt',15);heal(a,k);gain(a,'shield',k);},'legend','payoff',['debt','heal','shield']);
 add('heal','大聖堂の加護','⛪',8,S,'HP12回復。最大HP+10（回復なし）。盾10。',(a)=>{heal(a,12);growMax(a,10,false);gain(a,'shield',10);},'legend','payoff',['heal','maxhp','shield']);
 add('summon','不死の大守護','🧟',7,S,'不死者3体を召喚。盾8と不死鳥（致死を1度耐える）。',(a)=>{summon(a,'undead',3);gain(a,'shield',8);gain(a,'guard',1);},'legend','payoff',['summon','shield','guard']);
 add('summon','竜王の守護','🐉',8,S,'竜1体と幻獣2体を召喚。盾10とHP6回復。',(a)=>{summon(a,'dragon',1);summon(a,'beast',2);gain(a,'shield',10);heal(a,6);},'legend','payoff',['summon','shield','heal']);
 add('grave','墓石の城壁','⚰️',6,D,'召喚物を最大6体生贄にし、1体につき盾8とHP2回復。',(a)=>{const k=spend(a,'minions',6);gain(a,'shield',k*8);heal(a,k*2);},'legend','payoff',['summon','shield','heal']);
 add('omen','予兆の帰還','🌙',5,S,'予兆を最大9消費し、消費量×3のHP回復（最大27）と消費量÷2の盾。',(a)=>{const k=spend(a,'omen',9);heal(a,k*3);gain(a,'shield',Math.floor(k/2));},'legend','payoff',['omen','heal','shield']);
 add('frost','永久凍土','🏔️',7,D,'凍結を最大12消費し、消費量×2の盾（最大24）。敵に凍結を消費量÷2（最大6）。',(a,b)=>{const k=spend(a,'frost',12);gain(a,'shield',Math.min(24,k*2));gain(b,'frost',Math.min(6,Math.floor(k/2)));},'legend','payoff',['frost','shield']);
 add('debt','借金の要塞','🗼',6,D,'借金を最大20消費し、消費量×2の盾（最大40）。',(a)=>{gain(a,'shield',Math.min(40,spend(a,'debt',20)*2));},'legend','payoff',['debt','shield']);
 add('energy','魔力の聖堂','🕍',6,D,'魔力を最大8消費し、消費量×4の盾（最大32）と消費量のHP回復。',(a)=>{const k=spend(a,'energy',8);gain(a,'shield',Math.min(32,k*4));heal(a,k);},'legend','payoff',['energy','shield','heal']);
 add('slayer','神殺しの聖壁','✡️',7,D,'敵の罪を全て消費し、消費量×2の盾（最大40）。敵に罪6を刻む。',(a,b)=>{const k=spend(b,'sin',b.sin);gain(a,'shield',Math.min(40,k*2));gain(b,'sin',6);},'legend','payoff',['sin','shield']);
 add('fiend','邪神の聖餐','🍽️',8,S,'HPを最大25払い、払った量×2の盾（最大50）と同量の最大HP（回復なし）。',(a)=>{const p=payLife(a,25);gain(a,'shield',Math.min(50,p*2));growMax(a,p,false);},'legend','payoff',['lifecost','shield','maxhp']);
 add('bomb','毒爆の結晶','💎',6,S,'毒を最大15消費し、消費量×2の盾（最大30）と消費量÷3の爆弾。',(a)=>{const k=spend(a,'poison',15);gain(a,'shield',Math.min(30,k*2));gain(a,'bomb',Math.floor(k/3));},'legend','payoff',['poison','shield','bomb']);
 add('blood','血の不死鳥','🪶',9,D,'HPを最大20払い、不死鳥と強制致死耐性（各1度）を得る。盾10。',(a)=>{payLife(a,20);gain(a,'guard',1);gain(a,'forceGuard',1);gain(a,'shield',10);},'legend','payoff',['lifecost','guard','forceguard']);
 add('charge','蓄電の大城','🔌',5,D,'蓄電を最大12消費し、消費量×2の盾（最大24）と消費量÷2の軽減%（最大30%）。',(a)=>{const k=spend(a,'charge',12);gain(a,'shield',Math.min(24,k*2));gain(a,'resist',Math.min(30,Math.floor(k/2)));},'legend','payoff',['charge','shield','resist']);
 add('omen','予兆の大聖壁','🪄',4,D,'予兆を最大10消費し、消費量×3の盾（最大30）。10消費なら強制致死を1度耐える。',(a)=>{const k=spend(a,'omen',10);gain(a,'shield',Math.min(30,k*3));if(k>=10)gain(a,'forceGuard',1);},'legend','payoff',['omen','shield','forceguard']);
 add('chain','鎖の大鎧','⛓️',5,D,'敵の軽減を全て剥ぎ、剥いだ量×2の盾（最大60）と装甲3を得る。',(a,b)=>{const cut=spend(b,'resist',b.resist);gain(a,'shield',Math.min(60,cut*2));gain(a,'armor',3);},'legend','payoff',['resist','shield','armor']);

 // ---- mythic 5 (cost 7-12) ----
 add('summon','千軍の陣','🏹',10,S,'五種族をそれぞれ2体ずつ召喚。召喚物1体につき盾6（総数12体まで、最大72）。',(a)=>{for(const r of ['spirit','beast','dragon','undead','machine'])summon(a,r,2);gain(a,'shield',Math.min(12,summonCount(a))*6);},'mythic','payoff',['summon','shield']);
 add('shield','不滅の大城壁','🏛️',11,D,'盾30と装甲8、不死鳥（致死を1度耐える）を得る。最大HP+20（回復込み）。',(a)=>{gain(a,'shield',30);gain(a,'armor',8);gain(a,'guard',1);growMax(a,20,true);},'mythic','payoff',['shield','armor','maxhp']);
 add('heal','永久の癒し樹','🌸',9,S,'HP30回復。再生5を得る。最大HP+15（回復なし）。',(a)=>{heal(a,30);gain(a,'regen',5);growMax(a,15,false);},'mythic','payoff',['heal','regen','maxhp']);
 add('fiend','魔神の殉教','👿',12,D,'HPを最大50払い、払った量×2の盾（最大100）と強制致死耐性を1度得る。',(a)=>{const p=payLife(a,50);gain(a,'shield',Math.min(100,p*2));gain(a,'forceGuard',1);},'mythic','payoff',['lifecost','shield','forceguard']);
 add('grave','墓所の不死王','👑',10,S,'召喚物を最大12体生贄にし、1体につき盾10とHP3回復。不死鳥を得る。',(a)=>{const k=spend(a,'minions',12);gain(a,'shield',k*10);heal(a,k*3);gain(a,'guard',1);},'mythic','payoff',['summon','shield','heal']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
