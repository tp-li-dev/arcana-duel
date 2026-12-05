/* 百花繚乱篇 cards-w-energy-3: 100 cards, theme 'energy' (魔力), edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技（魔力を全て注ぎ込む巨大な一撃、魔力炉の召喚、魔力上限の解放）。
 * 魔力は支払い後の値を読み、spend で支払う。可変値は必ず上限を設け説明文に明記する。
 * CONTRACT.md の既存ヘルパーのみ使用。新しいトップレベル識別子・新フィールド・再帰は無し。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };
 const pay=(a,max)=>spend(a,'energy',max);

 // ---- normal (28): cost 0-3 ----
 add('energy','灯火の小炉','🪔',1,S,'魔力を最大2支払う。支払量×2の盾を得る。',a=>{gain(a,'shield',pay(a,2)*2)},'normal','support',['shield']);
 add('energy','小型炉の組立','🔧',1,S,'魔力1を支払い、機械兵1体を召喚する。支払えなければ何も起きない。',a=>{if(pay(a,1))summon(a,'machine',1)},'normal','setup',['machine','summon']);
 add('energy','余熱の号砲','🔫',2,A,'魔力を最大3支払う。支払量×3の通常攻撃。',(a,b)=>{hit(a,b,pay(a,3)*3)},'normal','payoff',['attack']);
 add('energy','空の灯籠','🏮',0,D,'残り魔力が0なら盾6。1以上なら魔力1を支払い、盾2を得る。',a=>{if(a.energy===0)gain(a,'shield',6);else{pay(a,1);gain(a,'shield',2)}},'normal','defense',['shield']);
 add('energy','魔力の火種袋','🌱',0,S,'魔力1を得る。次の自ターンの魔力上限+1。',a=>{mana(a,1);gain(a,'boost',1)},'normal','setup',['boost']);
 add('energy','炉端の番人','🛡️',2,D,'残り魔力1につき盾2（残り魔力は10まで数え、盾は最大20）。魔力は消費しない。',a=>{gain(a,'shield',Math.min(a.energy,10)*2)},'normal','defense',['shield']);
 add('energy','瞬きの火花','✨',1,S,'魔力を2支払えたなら1枚引く。',a=>{if(pay(a,2)===2)draw(a,1)},'normal','engine',['draw']);
 add('energy','積み炭の一撃','⚫',3,A,'魔力を最大4支払う。3＋支払量×2の通常攻撃（最大11）。',(a,b)=>{hit(a,b,3+pay(a,4)*2)},'normal','payoff',['attack']);
 add('energy','余燼の再点火','🔥',1,B,'残り魔力の半分（切り捨て）を、次の自ターンの魔力上限に加える。',a=>{gain(a,'boost',Math.floor(a.energy/2))},'normal','setup',['boost']);
 add('energy','小銭の魔導書','📗',0,S,'魔力1を支払えたら1枚引く。支払えなければ魔力1を得る。',a=>{if(pay(a,1))draw(a,1);else mana(a,1)},'normal','engine',['draw']);
 add('energy','白い灯台','🕯️',2,S,'HP4回復。残り魔力1につきさらにHP1回復（最大6）。',a=>{heal(a,4+Math.min(a.energy,6))},'normal','support',['heal']);
 add('energy','魔力の吐息','💨',1,A,'残り魔力の半分（切り捨て、最大10）を支払い、支払量×2の通常攻撃。',(a,b)=>{const n=pay(a,Math.min(Math.floor(a.energy/2),10));hit(a,b,n*2)},'normal','payoff',['attack']);
 add('energy','盾の蓄え床','🧱',2,D,'盾3を得る。魔力1を支払えたら、さらに盾3を得る。',a=>{gain(a,'shield',3);if(pay(a,1))gain(a,'shield',3)},'normal','defense',['shield']);
 add('energy','乾いた呪札','📜',1,S,'魔力1を支払えたら、敵に罪2を刻む。',(a,b)=>{if(pay(a,1))gain(b,'sin',2)},'normal','setup',['sin']);
 add('energy','墓の魔石','🪨',2,S,'捨て札1枚につき魔力1を得る（捨て札は3枚まで数える）。',a=>{mana(a,Math.min(a.discard.length,3))},'normal','setup',['discard']);
 add('energy','澄んだ魔泉','💧',0,S,'魔力1を得て、HP1回復する。',a=>{mana(a,1);heal(a,1)},'normal','support',['heal']);
 add('energy','疾風の魔線','⚡',1,A,'魔力を最大2支払う。3＋支払量×3の通常攻撃（最大9）。',(a,b)=>{hit(a,b,3+pay(a,2)*3)},'normal','payoff',['attack']);
 add('energy','残響の盾','🔰',1,D,'使用後の残り魔力が3以上なら盾9を得る。',a=>{if(a.energy>=3)gain(a,'shield',9)},'normal','defense',['shield']);
 add('energy','ひだまりの両替','☀️',0,S,'魔力1を支払えたら、HP3回復し盾2を得る。',a=>{if(pay(a,1)){heal(a,3);gain(a,'shield',2)}},'normal','support',['heal','shield']);
 add('energy','空の箱','📦',2,D,'魔力を最大20支払う。支払量×2の盾（最大40）。',a=>{gain(a,'shield',pay(a,20)*2)},'normal','defense',['shield']);
 add('energy','泥濘の火打','🔥',0,A,'魔力1を支払えたら、2ダメージ。',(a,b)=>{if(pay(a,1))hit(a,b,2)},'normal','payoff',['attack']);
 add('energy','夜明けの汽笛','📯',2,B,'次の自ターンの魔力上限+2。魔力1を得る。',a=>{gain(a,'boost',2);mana(a,1)},'normal','setup',['boost']);
 add('energy','小銭の硬貨','🪙',1,D,'魔力を最大2支払う。支払量×3の盾（最大6）。',a=>{gain(a,'shield',pay(a,2)*3)},'normal','defense',['shield']);
 add('energy','鉄の魔導器','⚙️',3,D,'機械兵1体を召喚。残り魔力1につき盾1（残り魔力は10まで数える）。',a=>{summon(a,'machine',1);gain(a,'shield',Math.min(a.energy,10))},'normal','defense',['machine','shield']);
 add('energy','精霊の灯し','🧚',2,S,'精霊1体を召喚し、魔力1を得る。',a=>{summon(a,'spirit',1);mana(a,1)},'normal','setup',['spirit']);
 add('energy','幻獣の遠吠え','🐺',2,A,'幻獣1体を召喚。自分の幻獣1体につき2ダメージ（幻獣は3体まで数え、最大6）。',(a,b)=>{summon(a,'beast',1);hit(a,b,Math.min(summonCount(a,'beast'),3)*2)},'normal','payoff',['beast','attack']);
 add('energy','無色の鍵','🗝️',1,R,'以後、自分が札を使うたび魔力1を得る。',a=>{rule(a,'card','mana',1)},'normal','engine',['rule']);
 add('energy','小さな遠見','👁️',1,S,'1枚引く。魔力1を支払えたら、さらに1枚引く。',a=>{draw(a,1);if(pay(a,1))draw(a,1)},'normal','engine',['draw']);

 // ---- rare (27): cost 0-4 ----
 add('energy','魔力炉の点火','🔥',2,R,'以後、自分のターン開始時に魔力1を得る。',a=>{rule(a,'start','mana',1)},'rare','engine',['rule','mana']);
 add('energy','炉心の機械兵','⚙️',3,S,'機械兵2体を召喚。魔力を最大2支払い、支払量×3の通常攻撃。',(a,b)=>{summon(a,'machine',2);hit(a,b,pay(a,2)*3)},'rare','payoff',['machine','attack']);
 add('energy','余熱の大鍋','🍲',1,S,'残り魔力を消費せず、その量（最大10）を次の自ターンの魔力上限に加える。',a=>{gain(a,'boost',Math.min(a.energy,10))},'rare','setup',['boost']);
 add('energy','竜の火口','🌋',2,A,'竜1体を召喚。竜1体につき3ダメージ（竜は3体まで数え、最大9）。',(a,b)=>{summon(a,'dragon',1);hit(a,b,Math.min(summonCount(a,'dragon'),3)*3)},'rare','payoff',['dragon','attack']);
 add('energy','小竜の炉','🐲',2,S,'竜1体を召喚。自分に熱1を与え、魔力1を得る。',a=>{summon(a,'dragon',1);gain(a,'heat',1);mana(a,1)},'rare','setup',['dragon','heat']);
 add('energy','不眠の炉','🌙',1,R,'以後、自分のターン終了時に盾4を得る。',a=>{rule(a,'end','shield',4)},'rare','defense',['rule','shield']);
 add('energy','魔力の杭','📌',1,B,'次の自ターンの魔力上限+3。',a=>{gain(a,'boost',3)},'rare','setup',['boost']);
 add('energy','一滴の深淵','💧',0,S,'魔力1を支払えたら、敵の罪を最大3消費し、消費量×4の固定ダメージ。',(a,b)=>{if(pay(a,1))force(b,spend(b,'sin',3)*4)},'rare','payoff',['sin','force']);
 add('energy','空中庭園の火','🌿',2,S,'残り魔力1につきHP1回復（残り魔力は8まで数える）。魔力は消費しない。',a=>{heal(a,Math.min(a.energy,8))},'rare','support',['heal']);
 add('energy','白夜の号令','🌅',3,B,'精霊1体と幻獣1体を召喚。次の自ターンの魔力上限+1。',a=>{summon(a,'spirit',1);summon(a,'beast',1);gain(a,'boost',1)},'rare','setup',['spirit','beast','boost']);
 add('energy','魔力吸い込み','🌀',2,A,'敵の盾を最大8消費し、消費量＋2の通常攻撃。',(a,b)=>{hit(a,b,spend(b,'shield',8)+2)},'rare','payoff',['shield','attack']);
 add('energy','煤けた炉蓋','🫕',1,D,'盾5を得る。自分の熱を1消費する。',a=>{gain(a,'shield',5);spend(a,'heat',1)},'rare','defense',['shield','heat']);
 add('energy','熱の還流','♨️',1,S,'自分の熱を最大3消費し、消費量×3の盾を得る。',a=>{gain(a,'shield',spend(a,'heat',3)*3)},'rare','support',['heat','shield']);
 add('energy','落ち葉の施錠','🍂',2,D,'盾6を得る。敵の盾を2消費する。',(a,b)=>{gain(a,'shield',6);spend(b,'shield',2)},'rare','defense',['shield']);
 add('energy','薪の燃え差し','🪵',2,S,'自分の熱を最大2消費し、消費量×3のHPを回復する。',a=>{heal(a,spend(a,'heat',2)*3)},'rare','support',['heat','heal']);
 add('energy','精霊の宿り','🌳',3,D,'精霊1体を召喚。残り魔力1につき盾1（残り魔力は8まで数える）。',a=>{summon(a,'spirit',1);gain(a,'shield',Math.min(a.energy,8))},'rare','defense',['spirit','shield']);
 add('energy','不死の燃え殻','🥀',2,A,'不死者2体を召喚。自分の不死者1体につき2ダメージ（不死者は4体まで数え、最大8）。',(a,b)=>{summon(a,'undead',2);hit(a,b,Math.min(summonCount(a,'undead'),4)*2)},'rare','payoff',['undead','attack']);
 add('energy','竜の心臓','💗',3,R,'以後、自分のターン終了時にHP2回復する。',a=>{rule(a,'end','heal',2)},'rare','engine',['rule','heal']);
 add('energy','魔導書の頁めくり','📖',1,B,'魔力1を得る。1枚引く。',a=>{mana(a,1);draw(a,1)},'rare','engine',['draw']);
 add('energy','飢えた残火','🕯️',3,A,'残り魔力1につき2ダメージ（残り魔力は12まで数える）。魔力は消費しない。',(a,b)=>{hit(a,b,Math.min(a.energy,12)*2)},'rare','payoff',['attack']);
 add('energy','砕けた盾の欠片','🔩',2,S,'自分の盾を最大6消費し、消費量の固定ダメージ。',(a,b)=>{force(b,spend(a,'shield',6))},'rare','payoff',['shield','force']);
 add('energy','夜の灯籠祭','🏮',4,B,'次の自ターンの魔力上限+4。HP4回復。',a=>{gain(a,'boost',4);heal(a,4)},'rare','setup',['boost','heal']);
 add('energy','竜眼の観測','🔭',2,S,'1枚引く。魔力2を支払えたら、さらに1枚引く。',a=>{draw(a,1);if(pay(a,2)===2)draw(a,1)},'rare','engine',['draw']);
 add('energy','機械兵の号令','📣',3,D,'機械兵1体を召喚。自分の機械兵2体につき盾4（機械兵は6体まで数え、盾は最大12）。',a=>{summon(a,'machine',1);gain(a,'shield',Math.floor(Math.min(summonCount(a,'machine'),6)/2)*4)},'rare','defense',['machine','shield']);
 add('energy','沈む残光','🌑',0,S,'魔力1を支払えたら、敵の盾を3消費する。',(a,b)=>{if(pay(a,1))spend(b,'shield',3)},'rare','setup',['shield']);
 add('energy','竜息の瞬き','🐉',4,A,'竜1体を召喚。自分の熱1につき1ダメージ（熱は10まで数える）を加えた6＋熱の通常攻撃。',(a,b)=>{summon(a,'dragon',1);hit(a,b,6+Math.min(a.heat,10))},'rare','payoff',['dragon','heat','attack']);
 add('energy','乾いた大火','🔥',4,X,'自分の熱を最大20消費し、消費量×2の固定ダメージ（最大40）。',(a,b)=>{force(b,spend(a,'heat',20)*2)},'rare','payoff',['heat','force']);

 // ---- epic (22): cost 2-6 ----
 add('energy','魔力炉の召喚','🏭',4,S,'機械兵3体を召喚。以後、自分のターン終了時に魔力2を得る。',a=>{summon(a,'machine',3);rule(a,'end','mana',2)},'epic','engine',['machine','rule','mana']);
 add('energy','灼炉の一閃','☄️',3,A,'魔力を最大12支払い、支払量×2の通常攻撃（最大24）。',(a,b)=>{hit(a,b,pay(a,12)*2)},'epic','payoff',['attack']);
 add('energy','召喚炉の開炉','🪔',5,S,'精霊・幻獣・機械兵を各1体召喚。魔力を最大4支払い、支払量×3の盾（最大12）。',a=>{summon(a,'spirit',1);summon(a,'beast',1);summon(a,'machine',1);gain(a,'shield',pay(a,4)*3)},'epic','setup',['summon','shield']);
 add('energy','魔力上限の解放','🔓',2,B,'次の自ターンの魔力上限+4。今ターン魔力を3得る（上限を超えて保持できる）。',a=>{gain(a,'boost',4);mana(a,3)},'epic','setup',['boost']);
 add('energy','大炉の逆流','🌊',4,X,'魔力を最大15支払う。支払量と同じHPを回復し、同じ量の盾を得る。',a=>{const n=pay(a,15);heal(a,n);gain(a,'shield',n)},'epic','payoff',['heal','shield']);
 add('energy','盾割りの魔弾','🔨',2,A,'敵の盾を最大60消費し、消費量の貫通攻撃。',(a,b)=>{hit(a,b,spend(b,'shield',60),true)},'epic','payoff',['shield','pierce','attack']);
 add('energy','機械兵の護陣','🤖',3,D,'機械兵2体を召喚。自分の機械兵1体につき盾3（機械兵は4体まで数え、盾は最大12）。',a=>{summon(a,'machine',2);gain(a,'shield',Math.min(summonCount(a,'machine'),4)*3)},'epic','defense',['machine','shield']);
 add('energy','竜炉の吐息','🐉',5,A,'竜2体を召喚。魔力を最大5支払い、支払量×3の通常攻撃（最大15）。',(a,b)=>{summon(a,'dragon',2);hit(a,b,pay(a,5)*3)},'epic','payoff',['dragon','attack']);
 add('energy','不死の燃料','💀',3,S,'不死者2体を召喚。魔力を最大8支払い、支払量と同じHPを回復する。',a=>{summon(a,'undead',2);heal(a,pay(a,8))},'epic','support',['undead','heal']);
 add('energy','輝石の集光','💎',3,B,'次の自ターンの魔力上限+5。残り魔力が10以上なら盾10を得る。',a=>{gain(a,'boost',5);if(a.energy>=10)gain(a,'shield',10)},'epic','setup',['boost','shield']);
 add('energy','魔力の献杯','🍷',2,S,'HPを最大6支払う（HPは1を残す）。支払った量と同じ魔力を得る。',a=>{mana(a,payLife(a,6,1))},'epic','engine',['lifecost','mana']);
 add('energy','残火の大号','🔔',4,S,'残り魔力1につき敵に固定1ダメージ（残り魔力は20まで数える）。魔力は消費しない。',(a,b)=>{force(b,Math.min(a.energy,20))},'epic','payoff',['force']);
 add('energy','神罰の燃料','🔥',4,X,'敵の罪を最大40消費し、消費量の固定ダメージ。その半分（切り捨て）の魔力を得る。',(a,b)=>{const s=spend(b,'sin',40);force(b,s);mana(a,Math.floor(s/2))},'epic','payoff',['sin','force','mana']);
 add('energy','炉心の吸収','🧲',3,S,'敵の盾を最大10消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(b,'shield',10))},'epic','support',['shield']);
 add('energy','竜の燃焼路','🪽',4,S,'竜1体を召喚。以後、自分のターン終了時に自分へ熱1を与える。',a=>{summon(a,'dragon',1);rule(a,'end','heat',1)},'epic','engine',['dragon','rule','heat']);
 add('energy','魔力流転の印','🔄',3,R,'以後、自分が札を使うたび盾2を得て、魔力1を得る。',a=>{rule(a,'card','shield',2);rule(a,'card','mana',1)},'epic','engine',['rule','shield','mana']);
 add('energy','空の大甕','🏺',5,S,'魔力を最大20支払う。支払量×2のHPを回復する。',a=>{heal(a,pay(a,20)*2)},'epic','support',['heal']);
 add('energy','沈黙の爆炉','💣',6,S,'機械兵3体を召喚。魔力を最大10支払い、支払量×4の固定ダメージ（最大40）。',(a,b)=>{summon(a,'machine',3);force(b,pay(a,10)*4)},'epic','payoff',['machine','force']);
 add('energy','幻獣の狩猟炉','🦌',4,A,'幻獣3体を召喚。敵の盾を最大30消費し、消費量の貫通攻撃。',(a,b)=>{summon(a,'beast',3);hit(a,b,spend(b,'shield',30),true)},'epic','payoff',['beast','shield','pierce']);
 add('energy','魔力の残照','🌇',2,D,'残り魔力1につき盾3（残り魔力は10まで数え、盾は最大30）。魔力は消費しない。',a=>{gain(a,'shield',Math.min(a.energy,10)*3)},'epic','defense',['shield']);
 add('energy','溶岩の回路','🌋',5,S,'自分に熱3を与える。魔力を最大6支払い、支払量×2の固定ダメージ（最大12）。',(a,b)=>{gain(a,'heat',3);force(b,pay(a,6)*2)},'epic','payoff',['heat','force']);
 add('energy','最後の炉火','🕯️',6,X,'魔力を最大20支払い、支払量×3の固定ダメージ（最大60）。その後、魔力が0なら盾20を得る。',(a,b)=>{force(b,pay(a,20)*3);if(a.energy===0)gain(a,'shield',20)},'epic','payoff',['force','shield']);

 // ---- legend (18): cost 4-9 ----
 add('energy','無尽の炉心','🔥',7,S,'機械兵3体を召喚。以後、自分のターン開始時に魔力2を得る。',a=>{summon(a,'machine',3);rule(a,'start','mana',2)},'legend','engine',['machine','rule','mana']);
 add('energy','魔力炉の大召喚','🏭',8,S,'機械兵4体と竜2体を召喚。魔力を最大10支払い、支払量×3の固定ダメージ（最大30）。',(a,b)=>{summon(a,'machine',4);summon(a,'dragon',2);force(b,pay(a,10)*3)},'legend','payoff',['machine','dragon','force']);
 add('energy','天井の解放','🌌',6,B,'次の自ターンの魔力上限+8。残り魔力1につき盾1（残り魔力は10まで数える）。',a=>{gain(a,'boost',8);gain(a,'shield',Math.min(a.energy,10))},'legend','setup',['boost','shield']);
 add('energy','銀河炉の一撃','✴️',9,A,'魔力を最大15支払い、支払量×4の貫通攻撃（最大60）。攻撃力は加算される。',(a,b)=>{hit(a,b,pay(a,15)*4,true)},'legend','payoff',['pierce','attack']);
 add('energy','竜王の炉心','🐲',7,S,'竜3体を召喚。自分の熱を最大20消費し、消費量×5の固定ダメージ（最大100）。',(a,b)=>{summon(a,'dragon',3);force(b,spend(a,'heat',20)*5)},'legend','payoff',['dragon','heat','force']);
 add('energy','砕けた天球','🌕',6,A,'自分の盾を最大60消費し、消費量×2の貫通攻撃（最大120）。',(a,b)=>{hit(a,b,spend(a,'shield',60)*2,true)},'legend','payoff',['shield','pierce']);
 add('energy','不死の大聖炉','⚱️',6,S,'不死者4体を召喚。不死者1体につきHP4回復（不死者は12体まで数え、最大48）。',a=>{summon(a,'undead',4);heal(a,Math.min(summonCount(a,'undead'),12)*4)},'legend','support',['undead','heal']);
 add('energy','精霊炉の祝福','🕊️',4,B,'精霊3体を召喚。以後、自分のターン終了時にHP3回復する。',a=>{summon(a,'spirit',3);rule(a,'end','heal',3)},'legend','engine',['spirit','rule','heal']);
 add('energy','増殖の炉','🍄',5,R,'以後、自分のターン終了時に幻獣1体を召喚し、魔力1を得る。',a=>{rule(a,'end','minions',1);rule(a,'end','mana',1)},'legend','engine',['rule','minions','mana']);
 add('energy','拡張型魔導炉','⚗️',4,R,'以後、自分のターン開始時に盾6を得る。',a=>{rule(a,'start','shield',6)},'legend','defense',['rule','shield']);
 add('energy','深淵の上限','🌑',8,X,'魔力を最大20支払い、支払量×2の固定ダメージ（最大40）。支払量と同じHPを支払う（HPは1を残す）。',(a,b)=>{const n=pay(a,20);force(b,n*2);payLife(a,n,1)},'legend','payoff',['force','lifecost']);
 add('energy','竜の灼熱誓約','🔥',6,S,'竜2体を召喚。自分に熱4を与え、盾10を得る。',a=>{summon(a,'dragon',2);gain(a,'heat',4);gain(a,'shield',10)},'legend','setup',['dragon','heat','shield']);
 add('energy','灼熱の天蓋','☀️',7,D,'盾30を得る。自分の熱を最大20消費し、消費量と同じ盾を加える。',a=>{gain(a,'shield',30);gain(a,'shield',spend(a,'heat',20))},'legend','defense',['heat','shield']);
 add('energy','魔力の供犠台','🩸',7,A,'自分の精霊と幻獣を全て生贄にし、生贄1体につき敵に8の固定ダメージ（生贄は12体まで数え、最大96）。',(a,b)=>{const n=sacrifice(a,summonCount(a,'spirit'),'spirit')+sacrifice(a,summonCount(a,'beast'),'beast');force(b,Math.min(n,12)*8)},'legend','payoff',['summon','sacrifice','force']);
 add('energy','竜骨の王冠','👑',8,B,'次の自ターンの魔力上限+6。竜を2体召喚。',a=>{gain(a,'boost',6);summon(a,'dragon',2)},'legend','setup',['dragon','boost']);
 add('energy','黄金の魔力戦鎚','🔨',9,X,'敵の盾を全て消費する。魔力を最大25支払い、支払量×2の貫通攻撃（最大50）。',(a,b)=>{spend(b,'shield',b.shield);hit(a,b,pay(a,25)*2,true)},'legend','payoff',['shield','pierce']);
 add('energy','無限螺旋の魔炉','🌀',6,R,'以後、自分が札を使うたびHP1回復し、自分のターン終了時に盾5を得る。',a=>{rule(a,'card','heal',1);rule(a,'end','shield',5)},'legend','engine',['rule','heal','shield']);
 add('energy','星炉の天蓋','✨',9,S,'残り魔力1につきHP2回復（残り魔力は20まで数える）。魔力は消費しない。',a=>{heal(a,Math.min(a.energy,20)*2)},'legend','support',['heal']);

 // ---- mythic (5): cost 9-12 ----
 add('energy','魔力炉の降臨','🌋',12,S,'機械兵4体と竜2体を召喚。魔力を最大25支払い、支払量×3の固定ダメージ（最大75）。最大HPを10増やす（全回復）。',(a,b)=>{summon(a,'machine',4);summon(a,'dragon',2);force(b,pay(a,25)*3);growMax(a,10)},'mythic','payoff',['machine','dragon','force','growmax']);
 add('energy','魔力上限の大解放','🌌',10,B,'次の自ターンの魔力上限+10。今ターン魔力を10得る。以後、自分のターン開始時に魔力3を得る。',a=>{gain(a,'boost',10);mana(a,10);rule(a,'start','mana',3)},'mythic','engine',['boost','rule','mana']);
 add('energy','灼炉神の大爆発','☀️',9,A,'魔力を最大30支払い、支払量×3の貫通攻撃（最大90）。攻撃力は加算される。',(a,b)=>{hit(a,b,pay(a,30)*3,true)},'mythic','payoff',['pierce','attack']);
 add('energy','不滅の魔導炉心','🏛️',11,S,'精霊3体と不死者3体を召喚。最大HPを20増やす（全回復）。',a=>{summon(a,'spirit',3);summon(a,'undead',3);growMax(a,20)},'mythic','payoff',['spirit','undead','growmax']);
 add('energy','星墜つる竜炉','☄️',12,X,'竜4体を召喚。敵の盾・反射・軽減を全て剥ぐ。魔力を最大25支払い、支払量×3の固定ダメージ（最大75）。',(a,b)=>{summon(a,'dragon',4);spend(b,'shield',b.shield);spend(b,'reflect',b.reflect);spend(b,'resist',b.resist);force(b,pay(a,25)*3)},'mythic','payoff',['dragon','force','resist']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
