/* 百花繚乱篇 slayer-2 (cards-w-slayer-2.js): 100 cards, edition 'wave'.
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し。敵の罪・軽減・盾を毒/熱/凍結/盾/回復/攻撃力へ変え、
 * 神罰を罪の量で伸ばし、攻撃力(power)を神罰・貫通へ活かす。
 * 罪を使う神罰は必ず spend で上限を掛けてから force する（罪の値に比例する無制限ダメージを作らない）。
 * 使用ヘルパー: gain / spend / hit / force / heal / payLife / summon / draw / rule / smite（罪を上限付きで消費した後のみ）。
 * 新しいトップレベル識別子は作らない。ブロック内に閉じる。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('poison','罪の蒸留','🧪',1,S,'敵の罪を最大3消費し、同量の毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(b,'sin',3))},'normal','setup',['sin','poison']);
 add('heat','煤けた祈り','🕯️',0,S,'自分に熱1。敵の罪を最大2消費し、同量の熱を敵に与える。',(a,b)=>{gain(a,'heat',1);gain(b,'heat',spend(b,'sin',2))},'normal','setup',['heat','sin']);
 add('shield','盾の錬成・改','🔨',2,D,'敵の盾を最大4消費し、消費量の半分（切り上げ）の盾を得る。',(a,b)=>{gain(a,'shield',Math.ceil(spend(b,'shield',4)/2))},'normal','payoff',['shield']);
 add('slayer','刃の錬金','⚗️',1,A,'敵の罪を最大4消費し、消費量の半分（切り捨て）の攻撃力を得て3ダメージ。',(a,b)=>{gain(a,'power',Math.floor(spend(b,'sin',4)/2));hit(a,b,3)},'normal','payoff',['sin','power','attack']);
 add('heal','祈りの灰','🌫️',2,S,'敵の毒を最大3消費し、消費量×2のHP回復。',(a,b)=>{heal(a,spend(b,'poison',3)*2)},'normal','payoff',['poison','heal']);
 add('energy','熱の結晶','💎',0,S,'自分の熱を最大2消費し、同量の魔力を得る。',(a)=>{gain(a,'energy',spend(a,'heat',2))},'normal','setup',['heat','energy']);
 add('debt','借り物の刃・改','🪙',1,A,'自分に借金2。敵に4ダメージ。',(a,b)=>{gain(a,'debt',2);hit(a,b,4)},'normal','setup',['debt','attack']);
 add('frost','凍てつく罪・改','🧊',2,S,'敵に凍結1。敵の罪を最大3消費し、同量の凍結を敵に与える。',(a,b)=>{gain(b,'frost',1);gain(b,'frost',spend(b,'sin',3))},'normal','setup',['frost','sin']);
 add('slayer','永遠の誓約','📜',2,R,'以後、自分のターン開始時に盾1を得る。',(a)=>{rule(a,'start','shield',1)},'normal','support',['rule','shield']);
 add('numeric','攻撃力の奪取','🥷',1,S,'敵の攻撃力を最大3奪い、自分の攻撃力に加える。',(a,b)=>{gain(a,'power',spend(b,'power',3))},'normal','payoff',['power']);
 add('shield','薄明の護り','🌘',1,D,'盾2。自分の熱を最大6消費し、消費量分の盾を得る。',(a)=>{gain(a,'shield',2);gain(a,'shield',spend(a,'heat',6))},'normal','setup',['shield','heat']);
 add('heal','罪の供物・改','🩸',0,S,'自分に罪2。敵の罪を最大2消費し、同量HP回復。',(a,b)=>{gain(a,'sin',2);heal(a,spend(b,'sin',2))},'normal','setup',['sin','heal']);
 add('summon','不死の灰','🥀',1,S,'不死者1体を召喚。自分の熱を最大8消費し、同量の盾を得る。',(a)=>{summon(a,'undead',1);gain(a,'shield',spend(a,'heat',8))},'normal','setup',['summon','heat','shield']);
 add('shield','血の爪牙','🦴',2,A,'自分の盾を最大4消費し、消費量×2ダメージ（最大8）。',(a,b)=>{hit(a,b,Math.min(8,spend(a,'shield',4)*2))},'normal','payoff',['shield','attack']);
 add('shield','装甲の反撃','🛡️',2,A,'自分の装甲を最大6消費し、2＋消費量×2の貫通ダメージ（最大14）。',(a,b)=>{hit(a,b,2+Math.min(12,spend(a,'armor',6)*2),true)},'normal','payoff',['armor','pierce']);
 add('slayer','神罰の残火','🔥',3,S,'敵の罪を最大3消費し、2＋消費量×2の固定ダメージ。敵に毒2。',(a,b)=>{const s=spend(b,'sin',3);force(b,2+s*2);gain(b,'poison',2)},'normal','payoff',['sin','force','poison']);
 add('shield','鉄の祈り','⛪',2,D,'盾3。自分の攻撃力1につき盾1（最大5）。',(a)=>{gain(a,'shield',3+Math.min(5,a.power))},'normal','setup',['shield','power']);
 add('slayer','罪の鉱脈','⛏️',0,S,'敵に罪1を刻み、自分に熱1。',(a,b)=>{gain(b,'sin',1);gain(a,'heat',1)},'normal','setup',['sin','heat']);
 add('heat','熱の刃・改','🗡️',1,A,'3＋自分の熱を最大4消費した量のダメージ。',(a,b)=>{hit(a,b,3+spend(a,'heat',4))},'normal','payoff',['heat','attack']);
 add('frost','凍土の囁き','❄️',2,S,'敵に凍結2。敵の盾を最大4消費し、消費量分の凍結を追加。',(a,b)=>{gain(b,'frost',2+spend(b,'shield',4))},'normal','setup',['frost','shield']);
 add('poison','毒の寄生','🪱',2,R,'以後、自分のターン終了時に敵へ毒1。',(a)=>{rule(a,'end','poison',1,'enemy')},'normal','support',['rule','poison']);
 add('numeric','毒の換羽','🪶',2,S,'自分の毒を最大3消費し、同量の攻撃力を得る。',(a)=>{gain(a,'power',spend(a,'poison',3))},'normal','payoff',['poison','power']);
 add('frost','守りの冷気','🌬️',1,D,'盾2。敵に凍結1。',(a,b)=>{gain(a,'shield',2);gain(b,'frost',1)},'normal','setup',['shield','frost']);
 add('frost','足止めの鎖','⛓️',1,S,'敵に凍結2。1枚引く。',(a,b)=>{gain(b,'frost',2);draw(a,1)},'normal','setup',['frost','draw']);
 add('poison','飢えの爪','🐾',1,A,'敵の毒を最大2消費し、2＋消費量×2ダメージ。',(a,b)=>{hit(a,b,2+spend(b,'poison',2)*2)},'normal','payoff',['poison','attack']);
 add('heal','心臓の鼓動','💓',0,S,'自分のHPを1支払う（1未満にはならない）。HP3回復。',(a)=>{payLife(a,1);heal(a,3)},'normal','setup',['heal','lifecost']);
 add('shield','守りの錬金','⚱️',2,D,'敵の毒を最大3消費し、同量の装甲を得る。',(a,b)=>{gain(a,'armor',spend(b,'poison',3))},'normal','payoff',['poison','armor']);
 add('summon','神域の灯','🏮',1,S,'精霊1体を召喚。自分の熱を最大5消費し、同量の罪を敵に刻む。',(a,b)=>{summon(a,'spirit',1);gain(b,'sin',spend(a,'heat',5))},'normal','setup',['summon','heat','sin']);

 // ---- rare 27 (cost 0-4) ----
 add('shield','鎖の盾剥ぎ','🪝',2,S,'敵の盾を最大6消費し、消費量の半分（切り捨て）の攻撃力を得る。',(a,b)=>{gain(a,'power',Math.floor(spend(b,'shield',6)/2))},'rare','payoff',['shield','power']);
 add('poison','毒の聖杯','🏺',2,S,'敵の罪を最大6消費し、同量の毒を敵に与える。自分の毒を最大10消費し、同量HP回復。',(a,b)=>{gain(b,'poison',spend(b,'sin',6));heal(a,spend(a,'poison',10))},'rare','payoff',['sin','poison','heal']);
 add('heat','焔の審判','🔥',3,A,'敵の罪を最大5消費し、消費量×2の熱を敵に与える。3ダメージ。',(a,b)=>{gain(b,'heat',spend(b,'sin',5)*2);hit(a,b,3)},'rare','payoff',['sin','heat','attack']);
 add('shield','罪を映す鏡','🪞',3,D,'敵の罪を最大4消費し、消費量×2の盾を得る。',(a,b)=>{gain(a,'shield',spend(b,'sin',4)*2)},'rare','payoff',['sin','shield']);
 add('poison','毒の吸い上げ','🩸',2,S,'敵の毒を最大5消費し、消費量×1.5（切り捨て）のHP回復。',(a,b)=>{heal(a,Math.floor(spend(b,'poison',5)*3/2))},'rare','payoff',['poison','heal']);
 add('energy','熱の魔石','💎',1,S,'自分の熱を全て消費し、消費量÷3（切り捨て、最大3）の魔力を得る。',(a)=>{gain(a,'energy',Math.min(3,Math.floor(spend(a,'heat',999)/3)))},'rare','payoff',['heat','energy']);
 add('debt','借りた神罰','📜',2,A,'自分に借金3。敵の罪を最大6消費し、4＋消費量×2の固定ダメージ。',(a,b)=>{gain(a,'debt',3);const s=spend(b,'sin',6);force(b,4+s*2)},'rare','payoff',['debt','sin','force']);
 add('frost','凍てつく審問','🧊',2,A,'敵に凍結2。敵の罪を最大4消費し、消費量の固定ダメージ。',(a,b)=>{gain(b,'frost',2);force(b,spend(b,'sin',4))},'rare','payoff',['frost','sin','force']);
 add('numeric','攻撃力の結晶','💠',3,R,'自分の攻撃力+2。以後、自分のターン開始時に攻撃力+1。',(a)=>{gain(a,'power',2);rule(a,'start','power',1)},'rare','engine',['rule','power']);
 add('omen','前兆の罪','🔮',1,S,'自分の前兆を最大3消費し、消費量×2の罪を敵に刻む（最大6）。',(a,b)=>{gain(b,'sin',Math.min(6,spend(a,'omen',3)*2))},'rare','setup',['omen','sin']);
 add('rift','裂け目の神罰','🕳️',2,A,'自分の裂け目を最大3消費し、消費量×2の貫通ダメージ（最大6）。',(a,b)=>{hit(a,b,Math.min(6,spend(a,'rift',3)*2),true)},'rare','payoff',['rift','pierce']);
 add('charge','蓄積の刃','⚡',1,A,'自分の蓄積を最大4消費し、2＋消費量の貫通ダメージ。',(a,b)=>{hit(a,b,2+spend(a,'charge',4),true)},'rare','payoff',['charge','pierce']);
 add('summon','聖なる誓い','🕊️',2,S,'精霊1体を召喚。敵の罪を最大3消費し、消費量だけHP回復。',(a,b)=>{summon(a,'spirit',1);heal(a,spend(b,'sin',3))},'rare','setup',['summon','sin','heal']);
 add('slayer','罪の帰還','🔄',3,S,'自分の罪を最大4消費し、消費量の盾を得る。敵に罪2。',(a,b)=>{gain(a,'shield',spend(a,'sin',4));gain(b,'sin',2)},'rare','payoff',['sin','shield']);
 add('slayer','守りの連撃','🥋',2,R,'以後、自分が攻撃するたび盾1を得る。',(a)=>{rule(a,'attack','shield',1)},'rare','support',['rule','shield','attack']);
 add('poison','毒の反骨','🐍',2,R,'以後、自分がダメージを受けるたび敵に毒1。',(a)=>{rule(a,'hurt','poison',1,'enemy')},'rare','support',['rule','poison']);
 add('frost','軽減の瓦解','🌫️',3,A,'敵の軽減を全て剥ぎ、2＋剥いだ軽減10％につき+2（最大+20）ダメージ。',(a,b)=>{hit(a,b,2+Math.min(20,Math.floor(spend(b,'resist',999)/10)*2))},'rare','payoff',['resist','attack']);
 add('shield','盾と罪の換装','⚖️',2,D,'自分の盾を全て消費し、消費量の半分（切り捨て、最大5）の罪を敵に刻む。',(a,b)=>{gain(b,'sin',Math.min(5,Math.floor(spend(a,'shield',999)/2)))},'rare','payoff',['shield','sin']);
 add('shield','祝福の甲','🪖',1,D,'装甲2。自分の毒を最大3消費し、同量の盾を得る。',(a)=>{gain(a,'armor',2);gain(a,'shield',spend(a,'poison',3))},'rare','setup',['armor','poison']);
 add('slayer','罪の大声','📣',2,A,'敵に罪2を刻む。刻んだ後の敵の罪が5以上なら4ダメージ。',(a,b)=>{gain(b,'sin',2);if(b.sin>=5)hit(a,b,4)},'rare','payoff',['sin','attack']);
 add('heat','熱の捧げ','♨️',2,A,'自分の熱を最大4消費し、消費量×2の貫通ダメージ（最大8）。',(a,b)=>{hit(a,b,Math.min(8,spend(a,'heat',4)*2),true)},'rare','payoff',['heat','pierce']);
 add('slayer','神罰の残響','🔔',2,S,'敵の罪を全て消費し、消費量の半分（切り捨て、最大10）の固定ダメージ。',(a,b)=>{force(b,Math.min(10,Math.floor(spend(b,'sin',999)/2)))},'rare','payoff',['sin','force']);
 add('shield','罪の盾鎧','🛡️',4,D,'敵の罪を最大6消費し、消費量分の盾を得る。装甲1。',(a,b)=>{gain(a,'shield',spend(b,'sin',6));gain(a,'armor',1)},'rare','payoff',['sin','shield','armor']);
 add('poison','毒の浄化','🧼',1,S,'自分の毒を全て消す。消した量の半分（切り捨て、最大8）HP回復。',(a)=>{heal(a,Math.min(8,Math.floor(spend(a,'poison',999)/2)))},'rare','setup',['poison','heal']);
 add('frost','凍土の鉄槌','🔨',3,A,'敵の凍結を最大3消費し、消費量×3の固定ダメージ。',(a,b)=>{force(b,spend(b,'frost',3)*3)},'rare','payoff',['frost','force']);
 add('poison','鎖断ち','🪢',2,A,'敵の凍結と毒を各最大3消費し、合計量の貫通ダメージ。',(a,b)=>{hit(a,b,spend(b,'frost',3)+spend(b,'poison',3),true)},'rare','payoff',['frost','poison','pierce']);
 add('numeric','罪の帳簿','📒',2,S,'敵の罪を最大4消費し、消費量の攻撃力を得て1枚引く。',(a,b)=>{gain(a,'power',spend(b,'sin',4));draw(a,1)},'rare','payoff',['sin','power','draw']);

 // ---- epic 22 (cost 1-6) ----
 add('slayer','灰罪の断頭','🪓',4,A,'敵の罪を最大8消費し、3＋消費量×2の固定ダメージ。消費量と同量の毒を敵に与える。',(a,b)=>{const s=spend(b,'sin',8);force(b,3+s*2);gain(b,'poison',s)},'epic','payoff',['sin','force','poison']);
 add('heat','熾火の神罰','🌋',3,A,'自分の熱を最大6消費し、消費量×2の固定ダメージ。盾・軽減を無視。',(a,b)=>{force(b,spend(a,'heat',6)*2)},'epic','payoff',['heat','force']);
 add('shield','祈りの盾返し','🙏',3,D,'敵の罪を最大4消費し、2＋消費量×2の固定ダメージ。与えた分（最大10）の盾を得る。',(a,b)=>{const s=spend(b,'sin',4);const dmg=force(b,2+s*2);gain(a,'shield',Math.min(10,dmg))},'epic','payoff',['sin','force','shield']);
 add('heal','罪焼きの祈り','🕯️',2,S,'敵の罪を最大5消費し、同量の熱を敵に与え、消費量の半分（切り捨て）HP回復。',(a,b)=>{const n=spend(b,'sin',5);gain(b,'heat',n);heal(a,Math.floor(n/2))},'epic','payoff',['sin','heat','heal']);
 add('numeric','剣に宿る罪','🗡️',2,A,'敵の罪を最大5消費し、消費量の攻撃力を得る。3ダメージ。',(a,b)=>{gain(a,'power',spend(b,'sin',5));hit(a,b,3)},'epic','payoff',['sin','power','attack']);
 add('numeric','攻撃力の刃','⚔️',1,A,'自分の攻撃力を2倍（最大+20）し、貫通3ダメージ。',(a,b)=>{gain(a,'power',Math.min(20,a.power));hit(a,b,3,true)},'epic','payoff',['power','pierce']);
 add('rift','裂け目の虚無','🌀',3,S,'自分の裂け目を全て消費し、消費量×3の固定ダメージ（最大30）。',(a,b)=>{force(b,Math.min(30,spend(a,'rift',999)*3))},'epic','payoff',['rift','force']);
 add('summon','竜との契約','🐲',4,S,'竜1体を召喚。敵の罪を最大6消費し、消費量の貫通ダメージ。',(a,b)=>{summon(a,'dragon',1);hit(a,b,spend(b,'sin',6),true)},'epic','payoff',['summon','sin','pierce']);
 add('summon','幻獣の追撃','🐺',2,A,'幻獣1体を召喚。敵の罪を最大4消費し、消費量×2の貫通ダメージ（最大8）。',(a,b)=>{summon(a,'beast',1);hit(a,b,Math.min(8,spend(b,'sin',4)*2),true)},'epic','payoff',['summon','sin','pierce']);
 add('summon','不死の呪縛','🦴',3,S,'不死者2体を召喚。自分の盾を最大5消費し、消費量×2の罪を敵に刻む（最大10）。',(a,b)=>{summon(a,'undead',2);gain(b,'sin',Math.min(10,spend(a,'shield',5)*2))},'epic','setup',['summon','shield','sin']);
 add('debt','借金の刃・改','🪙',3,A,'自分に借金4。敵の盾を全て消費し、敵に貫通6ダメージ。',(a,b)=>{gain(a,'debt',4);spend(b,'shield',999);hit(a,b,6,true)},'epic','setup',['debt','shield','pierce']);
 add('poison','毒の錬金炉','⚗️',3,R,'以後、自分のターン開始時に敵へ毒2。',(a)=>{rule(a,'start','poison',2,'enemy')},'epic','engine',['rule','poison']);
 add('frost','凍てつく神域','🏔️',3,R,'以後、自分のターン終了時に敵へ凍結2。',(a)=>{rule(a,'end','frost',2,'enemy')},'epic','engine',['rule','frost']);
 add('heal','癒しの連鎖','🌿',4,R,'以後、自分のターン開始時にHP2回復。自分が回復するたび敵に毒1。',(a)=>{rule(a,'start','heal',2);rule(a,'heal','poison',1,'enemy')},'epic','engine',['rule','heal','poison']);
 add('charge','蓄積の爆縮','💥',3,S,'自分の蓄積を全て消費し、消費量×2の盾（最大20）。消費量と同じ罪（最大10）を敵に刻む。',(a,b)=>{const n=spend(a,'charge',999);gain(a,'shield',Math.min(20,n*2));gain(b,'sin',Math.min(10,n))},'epic','payoff',['charge','shield','sin']);
 add('shield','不滅の装甲','🏰',4,D,'装甲3。敵の罪1につき盾1（最大10）。敵の罪は消費しない。',(a,b)=>{gain(a,'armor',3);gain(a,'shield',Math.min(10,b.sin))},'epic','payoff',['armor','shield','sin']);
 add('shield','鏡の神殿','🏯',5,D,'敵の毒を全て消費し、同量の盾。敵の盾を全て消費し、同量の装甲。',(a,b)=>{gain(a,'shield',spend(b,'poison',999));gain(a,'armor',spend(b,'shield',999))},'epic','payoff',['poison','shield','armor']);
 add('blood','命を削る聖槍','🩸',3,A,'自分のHPを4支払う（1未満にはならない）。支払った量×3の貫通ダメージ（最大30）。',(a,b)=>{const paid=payLife(a,4);hit(a,b,Math.min(30,paid*3),true)},'epic','payoff',['lifecost','pierce']);
 add('slayer','神罰の号令・改','📯',4,S,'敵の罪を最大10消費し、5＋消費量×2の固定ダメージ。自分の攻撃力+3。',(a,b)=>{const s=spend(b,'sin',10);force(b,5+s*2);gain(a,'power',3)},'epic','payoff',['sin','force','power']);
 add('shield','盾の贖い','🪔',2,S,'自分の盾を全て消費し、消費量の固定ダメージ（最大12）。',(a,b)=>{force(b,Math.min(12,spend(a,'shield',999)))},'epic','payoff',['shield','force']);
 add('slayer','罪を纏う鎧','🧥',3,D,'自分に罪3。敵の罪1につき盾2（最大12）。',(a,b)=>{gain(a,'sin',3);gain(a,'shield',Math.min(12,b.sin*2))},'epic','setup',['sin','shield']);
 add('frost','凍と毒の刃','🥶',4,A,'敵の凍結と毒を全て消費し、消費量×2の貫通ダメージ（最大30）。',(a,b)=>{hit(a,b,Math.min(30,(spend(b,'frost',999)+spend(b,'poison',999))*2),true)},'epic','payoff',['frost','poison','pierce']);

 // ---- legend 18 (cost 3-9) ----
 add('slayer','神殺しの大戦鎚','🔨',5,A,'敵の盾を全て消費し、消費量の固定ダメージ（最大20）。敵に罪3。',(a,b)=>{force(b,Math.min(20,spend(b,'shield',999)));gain(b,'sin',3)},'legend','payoff',['shield','force','sin']);
 add('slayer','天罰の王冠','👑',6,S,'敵の罪を全て消費し、消費量×3の固定ダメージ（最大60）。自分の攻撃力+2。',(a,b)=>{force(b,Math.min(60,spend(b,'sin',999)*3));gain(a,'power',2)},'legend','payoff',['sin','force','power']);
 add('heat','焔神の審判','☀️',6,A,'自分の熱を全て消費し、消費量×2の貫通ダメージ（最大60）。',(a,b)=>{hit(a,b,Math.min(60,spend(a,'heat',999)*2),true)},'legend','payoff',['heat','pierce']);
 add('poison','毒神の大杯','🍶',5,S,'敵の毒を全て消費し、消費量×2のHP回復（最大30）。',(a,b)=>{heal(a,Math.min(30,spend(b,'poison',999)*2))},'legend','payoff',['poison','heal']);
 add('shield','神殺しの大楯','🛡️',5,D,'敵の罪を最大10消費し、消費量×2の盾（最大20）。装甲3。',(a,b)=>{gain(a,'shield',Math.min(20,spend(b,'sin',10)*2));gain(a,'armor',3)},'legend','payoff',['sin','shield','armor']);
 add('summon','神獣の狩り','🦌',7,A,'幻獣3体を召喚。敵の盾を全て消費し、消費量の貫通ダメージ（最大40）。',(a,b)=>{summon(a,'beast',3);hit(a,b,Math.min(40,spend(b,'shield',999)),true)},'legend','payoff',['summon','shield','pierce']);
 add('summon','竜の冠','🐉',7,S,'竜2体を召喚。敵の罪を全て消費し、消費量×2の固定ダメージ（最大50）。',(a,b)=>{summon(a,'dragon',2);force(b,Math.min(50,spend(b,'sin',999)*2))},'legend','payoff',['summon','sin','force']);
 add('poison','永劫の毒炉','☣️',8,R,'以後、自分のターン開始時に敵へ毒3。自分のターン終了時に攻撃力+1。',(a)=>{rule(a,'start','poison',3,'enemy');rule(a,'end','power',1)},'legend','engine',['rule','poison','power']);
 add('numeric','攻撃力の大聖','🌟',6,S,'自分の攻撃力を2倍（最大+40）。敵に罪3。',(a,b)=>{gain(a,'power',Math.min(40,a.power));gain(b,'sin',3)},'legend','payoff',['power','sin']);
 add('rift','裂け目の神殺し','🌌',6,A,'自分の裂け目を全て消費し、消費量×4の貫通ダメージ（最大40）。',(a,b)=>{hit(a,b,Math.min(40,spend(a,'rift',999)*4),true)},'legend','payoff',['rift','pierce']);
 add('heal','不死の聖域','🏛️',7,S,'敵の罪を全て消費し、消費量×2のHP回復（最大40）。装甲4。',(a,b)=>{heal(a,Math.min(40,spend(b,'sin',999)*2));gain(a,'armor',4)},'legend','payoff',['sin','heal','armor']);
 add('debt','借金の神殿・改','🏚️',4,D,'自分に借金6。盾12と装甲4。',(a)=>{gain(a,'debt',6);gain(a,'shield',12);gain(a,'armor',4)},'legend','payoff',['debt','shield','armor']);
 add('frost','絶対零度の審判','🧊',6,A,'敵に凍結8。敵の盾を全て消費し、消費量の貫通ダメージ（最大20）。',(a,b)=>{gain(b,'frost',8);hit(a,b,Math.min(20,spend(b,'shield',999)),true)},'legend','payoff',['frost','shield','pierce']);
 add('energy','神殺しの魔力炉','🔋',4,R,'以後、自分のターン開始時に魔力1を得る。',(a)=>{rule(a,'start','mana',1)},'legend','engine',['rule','energy']);
 add('charge','蓄積の聖火','✨',5,A,'自分の蓄積を全て消費し、消費量×2の貫通ダメージ（最大60）。',(a,b)=>{hit(a,b,Math.min(60,spend(a,'charge',999)*2),true)},'legend','payoff',['charge','pierce']);
 add('blood','血の神器','🩸',6,S,'自分のHPを5支払う（1未満にはならない）。支払った量×3の固定ダメージ（最大45）。',(a,b)=>{force(b,Math.min(45,payLife(a,5)*3))},'legend','payoff',['lifecost','force']);
 add('numeric','数の神殺し','🧮',8,A,'敵の罪×2の貫通ダメージ（最大40）。攻撃力は加算される。',(a,b)=>{hit(a,b,Math.min(40,b.sin*2),true)},'legend','payoff',['sin','pierce','power']);
 add('shield','守護の竜鱗','🐲',7,D,'自分の盾を最大20消費し、消費量の攻撃力を得る。装甲4。',(a)=>{gain(a,'power',spend(a,'shield',20));gain(a,'armor',4)},'legend','payoff',['shield','power','armor']);

 // ---- mythic 5 (cost 7-12) ----
 add('slayer','神殺しの終焉・改','🌑',10,S,'敵の罪を最大30消費し、消費量×4の固定ダメージ（最大120）。敵の盾・軽減・攻撃力を全て剥ぐ。',(a,b)=>{const s=spend(b,'sin',30);force(b,Math.min(120,s*4));spend(b,'shield',999);spend(b,'resist',999);spend(b,'power',999)},'mythic','payoff',['sin','force','shield','resist']);
 add('summon','竜騎士の降臨','🏇',9,A,'竜2体と幻獣2体を召喚。敵の罪を全て消費し、消費量×2の貫通ダメージ（最大60）。',(a,b)=>{summon(a,'dragon',2);summon(a,'beast',2);hit(a,b,Math.min(60,spend(b,'sin',999)*2),true)},'mythic','payoff',['summon','sin','pierce']);
 add('poison','毒神の降臨','☠️',8,S,'敵の毒を全て消費し、消費量×3の固定ダメージ（最大90）。自分の毒を全て消費し、同量HP回復（最大30）。',(a,b)=>{force(b,Math.min(90,spend(b,'poison',999)*3));heal(a,Math.min(30,spend(a,'poison',999)))},'mythic','payoff',['poison','force','heal']);
 add('heat','炎神の大祭','🌞',10,S,'自分の熱を全て消費し、消費量×2の盾（最大40）。消費量と同じ熱を敵に与える（最大40）。',(a,b)=>{const n=spend(a,'heat',999);gain(a,'shield',Math.min(40,n*2));gain(b,'heat',Math.min(40,n))},'mythic','payoff',['heat','shield']);
 add('slayer','終末の聖火','☄️',12,S,'敵の罪を最大30消費し、10＋消費量×3の固定ダメージ（最大100）。敵の盾を全て消費する。',(a,b)=>{const s=spend(b,'sin',30);force(b,Math.min(100,10+s*3));spend(b,'shield',999)},'mythic','payoff',['sin','force','shield']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 slayer-2 の登録数を確認してください: '+(cards.length-start));
}
