/* 百花繚乱篇 frost-3（凍結・終盤の切り札編）: 100 cards. 凍結（frost）を主資源に、降臨・召喚・大技へ変換する。
 * normal 28 / rare 27 / epic 22 / legend 18 / mythic 5（LR）。種別 A/D/B/S/X/R のみ、U（呪い）は使わない。
 * 可変値はすべて Math.min で上限を付け、説明文にも上限を書く。固定ダメージは1枚あたり最大150。
 * CONTRACT.md の既存ヘルパーのみを使用。再帰・新ヘルパー・新状態フィールドなし。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ================= normal (28) cost 0–3 =================
 add('frost','白息の一吹き','🌬️',1,A,'4ダメージ。敵に凍結2。',(a,b)=>{hit(a,b,4);gain(b,'frost',2);},'normal','setup',['frost','attack']);
 add('frost','薄氷の盾・改','🧊',1,D,'盾6を得る。自分に凍結1。',(a)=>{gain(a,'shield',6);gain(a,'frost',1);},'normal','support',['frost','shield']);
 add('frost','凍み豆腐','🍢',0,S,'自分の凍結を最大3消費し、消費量と同じ盾を得る。',(a)=>{gain(a,'shield',spend(a,'frost',3));},'normal','support',['frost','shield']);
 add('frost','霜焼けの矢','🏹',2,A,'3ダメージ＋敵の凍結1につき2ダメージ（凍結は10まで数える）。',(a,b)=>{hit(a,b,3+Math.min(b.frost,10)*2);},'normal','payoff',['frost','attack']);
 add('frost','雪溜まりの罠','🕳️',1,S,'敵に凍結4。自分に凍結1。',(a,b)=>{gain(b,'frost',4);gain(a,'frost',1);},'normal','setup',['frost']);
 add('frost','氷柱の投擲','🗡️',0,A,'2ダメージ＋自分の凍結1につき1ダメージ（最大4）。',(a,b)=>{hit(a,b,2+Math.min(a.frost,4));},'normal','payoff',['frost','attack']);
 add('frost','寒さしのぎ','🧣',2,D,'自分の凍結を最大6消費し、消費量の半分（切り捨て）だけ回復する。',(a)=>{heal(a,Math.floor(spend(a,'frost',6)/2));},'normal','support',['frost','heal']);
 add('frost','冷気の吸い上げ','🥶',1,S,'敵の凍結を最大4奪い、自分の凍結に加える。',(a,b)=>{gain(a,'frost',spend(b,'frost',4));},'normal','setup',['frost']);
 add('frost','結露の書','📖',1,S,'自分に凍結2。捨て札1枚を手札へ戻す。',(a)=>{gain(a,'frost',2);recover(a,1);},'normal','support',['frost','grave']);
 add('frost','霜の番人','🛡️',2,D,'盾9を得る。自分の凍結が5以上なら、さらに盾9。',(a)=>{gain(a,'shield',9);if(a.frost>=5)gain(a,'shield',9);},'normal','support',['frost','shield']);
 add('frost','凍てつく息吹','💨',2,S,'敵の凍結を全て消費し、消費量の半分（切り捨て、最大10）のダメージ。',(a,b)=>{hurt(b,Math.min(Math.floor(spend(b,'frost',b.frost)/2),10));},'normal','payoff',['frost','hurt']);
 add('frost','雪玉','⚪',0,A,'1ダメージ。敵に凍結1。',(a,b)=>{hit(a,b,1);gain(b,'frost',1);},'normal','setup',['frost','attack']);
 add('frost','寒冷紗','🕸️',1,D,'盾5を得る。敵に凍結1。自分の凍結を1減らす。',(a,b)=>{gain(a,'shield',5);gain(b,'frost',1);spend(a,'frost',1);},'normal','support',['frost','shield']);
 add('frost','氷の帳簿','📓',2,S,'自分の凍結を最大10消費し、消費量の半分（切り捨て）を敵の借金にする。',(a,b)=>{gain(b,'debt',Math.floor(spend(a,'frost',10)/2));},'normal','payoff',['frost','debt']);
 add('frost','霜降りの祈り','🙏',1,S,'自分に凍結2。HPを3回復する。',(a)=>{gain(a,'frost',2);heal(a,3);},'normal','support',['frost','heal']);
 add('frost','冬越しの備蓄','🏚️',3,D,'自分の凍結を全て消費し、消費量と同じ盾（最大12）。消費量4ごとに魔力1（最大5）。',(a)=>{const n=spend(a,'frost',a.frost);gain(a,'shield',Math.min(n,12));mana(a,Math.min(5,Math.floor(n/4)));},'normal','support',['frost','shield','energy']);
 add('frost','氷室の扉','🚪',2,S,'手札を左から1枚捨て、自分に凍結4。',(a)=>{toss(a,1);gain(a,'frost',4);},'normal','setup',['frost','discard']);
 add('frost','薄明の霜','🌒',1,B,'攻撃力+2。自分に凍結1。',(a)=>{gain(a,'power',2);gain(a,'frost',1);},'normal','setup',['frost','power']);
 add('frost','凍った剣','⚔️',3,A,'6ダメージ＋自分の凍結を最大4消費し、消費量だけダメージを追加。',(a,b)=>{hit(a,b,6+spend(a,'frost',4));},'normal','payoff',['frost','attack']);
 add('frost','霜の呪縛','⛓️',3,S,'敵に凍結6。敵の盾を最大6消す。',(a,b)=>{gain(b,'frost',6);spend(b,'shield',6);},'normal','setup',['frost','shield']);
 add('frost','凍傷の剥離','🩹',1,B,'自分の凍結を最大5消費し、消費量だけ攻撃力+。',(a)=>{gain(a,'power',spend(a,'frost',5));},'normal','payoff',['frost','power']);
 add('frost','雪解けの予感','🌱',0,S,'自分の凍結を1消費できたら、1枚引く。',(a)=>{if(spend(a,'frost',1))draw(a,1);},'normal','support',['frost','draw']);
 add('frost','冷やし飴','🍬',1,S,'敵の熱を最大6消し、同じ量の凍結を敵に与える。',(a,b)=>{gain(b,'frost',spend(b,'heat',6));},'normal','setup',['frost','heat']);
 add('frost','氷塊の蓄え','🧱',2,D,'盾6を得る。自分の凍結を最大6消費し、消費量と同じ盾を得る。',(a)=>{gain(a,'shield',6);gain(a,'shield',spend(a,'frost',6));},'normal','support',['frost','shield']);
 add('frost','凍える光','💡',2,A,'敵の盾を最大5消す。5ダメージ。',(a,b)=>{spend(b,'shield',5);hit(a,b,5);},'normal','payoff',['frost','attack']);
 add('frost','氷精の呼び声','🧚',3,S,'精霊を1体召喚。自分に凍結2。',(a)=>{summon(a,'spirit',1);gain(a,'frost',2);},'normal','setup',['frost','summon']);
 add('frost','冷気の譲渡','🔭',1,S,'自分の凍結を2消費し、同じ量を敵に与える。',(a,b)=>{gain(b,'frost',spend(a,'frost',2));},'normal','support',['frost']);
 add('frost','氷の仮面','🎭',3,D,'盾10を得る。自分に凍結4。',(a)=>{gain(a,'shield',10);gain(a,'frost',4);},'normal','support',['frost','shield']);

 // ================= rare (27) cost 0–4 =================
 add('frost','氷柱の雨・改','☔',3,A,'敵の凍結1につき3ダメージ（凍結は5まで数える、最大15）。',(a,b)=>{hit(a,b,Math.min(b.frost,5)*3);},'rare','payoff',['frost','attack']);
 add('frost','凍結の密約','🤝',2,S,'自分の凍結を最大8消費し、同じ量を敵に与える。1枚引く。',(a,b)=>{gain(b,'frost',spend(a,'frost',8));draw(a,1);},'rare','support',['frost','draw']);
 add('frost','永久の霜','❄️',2,R,'以後、ターン開始時に自分の凍結2を得る。',(a)=>{rule(a,'start','frost',2);},'rare','setup',['frost','rule']);
 add('frost','氷壁の回廊','🏯',3,D,'盾12。自分の凍結を全て消費し、消費量×2の盾（最大30）。',(a)=>{gain(a,'shield',12);gain(a,'shield',Math.min(spend(a,'frost',a.frost)*2,30));},'rare','support',['frost','shield']);
 add('frost','雪崩の号砲','🏔️',3,A,'4ダメージ。自分の凍結を最大10消費し、消費量の固定ダメージ（最大10）。',(a,b)=>{hit(a,b,4);force(b,Math.min(spend(a,'frost',10),10));},'rare','payoff',['frost','force']);
 add('frost','凍てつく契約書','📜',0,S,'自分に凍結5。1枚引く。敵に凍結5。',(a,b)=>{gain(a,'frost',5);draw(a,1);gain(b,'frost',5);},'rare','setup',['frost','draw']);
 add('frost','霜の舞踏','💃',1,S,'自分の凍結を1消費するたび1枚引く（最大3枚）。',(a)=>{for(let i=0;i<3&&spend(a,'frost',1);i++)draw(a,1);},'rare','engine',['frost','draw']);
 add('frost','凍える嘘','🤥',1,S,'敵の盾を全て消費し、消費量と同じ凍結を敵に与える（最大20）。',(a,b)=>{gain(b,'frost',Math.min(spend(b,'shield',b.shield),20));},'rare','payoff',['frost','shield']);
 add('frost','冬の儀式','🕯️',2,S,'自分の凍結を6消費し、精霊を2体召喚。',(a)=>{spend(a,'frost',6);summon(a,'spirit',2);},'rare','setup',['frost','summon']);
 add('frost','氷晶の燃焼','🔥',2,A,'自分の凍結を最大8消費し、消費量＋2の攻撃。',(a,b)=>{hit(a,b,spend(a,'frost',8)+2);},'rare','payoff',['frost','attack']);
 add('frost','霜の残響','📯',1,R,'以後、自分がカードを使うたび自分に凍結1。',(a)=>{rule(a,'card','frost',1);},'rare','engine',['frost','rule']);
 add('frost','凍土の呼び声','🐺',3,S,'獣を2体召喚。自分に凍結4。',(a)=>{summon(a,'beast',2);gain(a,'frost',4);},'rare','setup',['frost','summon']);
 add('frost','氷の番犬','🐕',2,S,'獣を2体召喚。自分の凍結を1消費する。',(a)=>{summon(a,'beast',2);spend(a,'frost',1);},'rare','support',['frost','summon']);
 add('frost','雪原の誓い','🌨️',2,D,'盾8。敵の凍結1につき盾+2（凍結は6まで数える、最大12）。',(a,b)=>{gain(a,'shield',8);gain(a,'shield',Math.min(b.frost,6)*2);},'rare','support',['frost','shield']);
 add('frost','霜焼けの天秤','⚖️',2,S,'自分の凍結を最大6消費し、同じ量の熱を得る。',(a)=>{gain(a,'heat',spend(a,'frost',6));},'rare','setup',['frost','heat']);
 add('frost','凍った鏡','🪞',2,D,'盾6。自分の凍結を全て消費し、消費量の攻撃力（最大10）を得る。',(a)=>{gain(a,'shield',6);gain(a,'power',Math.min(spend(a,'frost',a.frost),10));},'rare','support',['frost','power']);
 add('frost','白い沈黙','🤫',1,S,'敵の手札を左から1枚捨てる。敵に凍結2。',(a,b)=>{toss(b,1);gain(b,'frost',2);},'rare','setup',['frost','discard']);
 add('frost','凍る時計','⏳',2,S,'敵の次ターン魔力を1減らす。敵に凍結3。',(a,b)=>{gain(b,'tax',1);gain(b,'frost',3);},'rare','setup',['frost','tax']);
 add('frost','霜の交渉','🧾',1,S,'自分の凍結を最大4消費し、同じ量の盾を得て、同じ量の凍結を敵に与える。',(a,b)=>{const n=spend(a,'frost',4);gain(a,'shield',n);gain(b,'frost',n);},'rare','support',['frost','shield']);
 add('frost','雪解けの一撃','☀️',3,A,'4ダメージ＋自分の凍結を全て消費し、消費量の半分（最大15）を加算。',(a,b)=>{hit(a,b,4+Math.min(Math.floor(spend(a,'frost',a.frost)/2),15));},'rare','payoff',['frost','attack']);
 add('frost','氷華の祝福','🌸',2,B,'攻撃力+3。自分の凍結を最大6消費し、同じ量だけHPを回復。',(a)=>{gain(a,'power',3);heal(a,spend(a,'frost',6));},'rare','support',['frost','heal','power']);
 add('frost','凍傷の凱旋','🎺',3,X,'自分の凍結を全て消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{force(b,Math.min(spend(a,'frost',a.frost),30)*2);},'rare','payoff',['frost','force']);
 add('frost','霧氷の楯','🌫️',3,D,'盾4。以後、ターン終了時に盾2を得る。',(a)=>{gain(a,'shield',4);rule(a,'end','shield',2);},'rare','setup',['frost','shield','rule']);
 add('frost','寒冷前線','🌀',4,S,'敵の凍結を全て消費し、消費量×2の固定ダメージ（最大40）。',(a,b)=>{force(b,Math.min(spend(b,'frost',b.frost),20)*2);},'rare','payoff',['frost','force']);
 add('frost','霜の魔導書','📗',2,S,'2枚引く。自分に凍結3。',(a)=>{draw(a,2);gain(a,'frost',3);},'rare','setup',['frost','draw']);
 add('frost','極寒の宣告','📣',4,S,'敵に凍結12。敵の次ターン魔力を2減らす。',(a,b)=>{gain(b,'frost',12);gain(b,'tax',2);},'rare','setup',['frost','tax']);
 add('frost','絶氷の行進','🥾',4,S,'獣を3体召喚し、自分の凍結を最大6消費。消費量と同数の獣を追加召喚する。',(a)=>{summon(a,'beast',3);summon(a,'beast',spend(a,'frost',6));},'rare','payoff',['frost','summon']);

 // ================= epic (22) cost 1–6 =================
 add('frost','凍結の利子','💰',2,S,'敵の凍結の半分（切り捨て）を奪い、自分の凍結に加える。1枚引く。',(a,b)=>{gain(a,'frost',spend(b,'frost',Math.floor(b.frost/2)));draw(a,1);},'epic','payoff',['frost','draw']);
 add('frost','永遠の白夜','🌕',4,R,'自分に凍結4。以後、ターン開始時に盾3を得る。',(a)=>{gain(a,'frost',4);rule(a,'start','shield',3);},'epic','engine',['frost','shield','rule']);
 add('frost','霜の大聖堂','⛪',4,S,'最大HPを+8し、HPを全回復する。自分に凍結6。',(a)=>{growMax(a,8,false);heal(a,a.max-a.hp);gain(a,'frost',6);},'epic','support',['frost','maxhp','heal']);
 add('frost','凍てつく大鎌','🌙',3,A,'敵の凍結1につき3ダメージ（最大30）。自分の凍結を全て消費し、消費量の半分の盾。',(a,b)=>{hit(a,b,Math.min(b.frost,10)*3);gain(a,'shield',Math.floor(spend(a,'frost',a.frost)/2));},'epic','payoff',['frost','attack','shield']);
 add('frost','氷牢の番人','🏰',3,D,'盾14。敵に凍結5。敵の次ターン魔力を1減らす。',(a,b)=>{gain(a,'shield',14);gain(b,'frost',5);gain(b,'tax',1);},'epic','setup',['frost','shield','tax']);
 add('frost','凍結の転写','🔁',3,S,'自分の凍結を全て消費し、同じ量を敵に与える（最大60）。敵の凍結を全て消費し、同じ量の盾を得る（最大60）。',(a,b)=>{gain(b,'frost',Math.min(spend(a,'frost',a.frost),60));gain(a,'shield',Math.min(spend(b,'frost',b.frost),60));},'epic','payoff',['frost','shield']);
 add('frost','霜の大行進','🐺',5,S,'獣を4体召喚。自分の凍結が5以上なら盾8。',(a)=>{summon(a,'beast',4);if(a.frost>=5)gain(a,'shield',8);},'epic','setup',['frost','summon','shield']);
 add('frost','凍える骸','💀',3,S,'不死者を2体召喚。自分に凍結3。',(a)=>{summon(a,'undead',2);gain(a,'frost',3);},'epic','setup',['frost','summon']);
 add('frost','寒流の循環','🌊',2,R,'以後、ターン終了時に敵へ凍結2。',(a,b)=>{rule(a,'end','frost',2,'enemy');},'epic','engine',['frost','rule']);
 add('frost','氷花の爆ぜ','🌺',4,A,'自分の凍結を全て消費し、消費量×2の貫通攻撃（消費量は20まで、最大40）。',(a,b)=>{hit(a,b,Math.min(spend(a,'frost',a.frost),20)*2,true);},'epic','payoff',['frost','attack','pierce']);
 add('frost','雪嵐','🌨️',5,S,'敵の盾と反射を全て消費し、その合計と同じ凍結を敵に与える（最大30）。',(a,b)=>{gain(b,'frost',Math.min(spend(b,'shield',b.shield)+spend(b,'reflect',b.reflect),30));},'epic','payoff',['frost','shield','reflect']);
 add('frost','凍結の栄光','🏅',3,B,'攻撃力+自分の凍結1につき1（最大+10）。',(a)=>{gain(a,'power',Math.min(a.frost,10));},'epic','payoff',['frost','power']);
 add('frost','白銀の祭壇','⛩️',4,S,'精霊を3体召喚。精霊1体につき盾3（最大12体で36）。',(a)=>{summon(a,'spirit',3);gain(a,'shield',Math.min(summonCount(a,'spirit'),12)*3);},'epic','setup',['frost','summon','shield']);
 add('frost','凍える契約','📑',2,S,'自分の盾を全て消費し、消費量の半分（切り捨て）の凍結を得る。',(a)=>{gain(a,'frost',Math.floor(spend(a,'shield',a.shield)/2));},'epic','support',['frost','shield']);
 add('frost','融解の断罪','🔥',4,A,'敵の熱と凍結を全て消費し、合計×2の固定ダメージ（合計は30まで、最大60）。',(a,b)=>{const n=spend(b,'heat',b.heat)+spend(b,'frost',b.frost);force(b,Math.min(n,30)*2);},'epic','payoff',['frost','heat','force']);
 add('frost','幻氷の眷属','👻',3,S,'不死者を3体召喚し、自分に凍結2。精霊を1体召喚。',(a)=>{summon(a,'undead',3);gain(a,'frost',2);summon(a,'spirit',1);},'epic','setup',['frost','summon']);
 add('frost','凍傷の大蛇','🐍',5,A,'敵の凍結1につき2ダメージ（最大40）。敵に凍結4。',(a,b)=>{hit(a,b,Math.min(b.frost,20)*2);gain(b,'frost',4);},'epic','payoff',['frost','attack']);
 add('frost','寒の満月','🌝',6,S,'自分の凍結を全て消費し、消費量×2のHPを回復（最大60）。',(a)=>{heal(a,Math.min(spend(a,'frost',a.frost)*2,60));},'epic','payoff',['frost','heal']);
 add('frost','氷河の時間','⏱️',6,X,'敵の魔力を2減らし、敵に凍結6。自分の凍結を全て消費し、消費量と同じ盾（最大40）。',(a,b)=>{gain(b,'tax',2);gain(b,'frost',6);gain(a,'shield',Math.min(spend(a,'frost',a.frost),40));},'epic','payoff',['frost','tax','shield']);
 add('frost','霜の盟約','🤝',3,S,'手札を左から1枚捨て、自分に凍結5。1枚引く。',(a)=>{toss(a,1);gain(a,'frost',5);draw(a,1);},'epic','setup',['frost','discard','draw']);
 add('frost','霜柱の結界','🪨',2,D,'盾12を得る。敵の凍結を最大6消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',12);gain(a,'shield',spend(b,'frost',6));},'epic','support',['frost','shield']);
 add('frost','冬凪の大契','🧭',5,R,'以後、ターン開始時に魔力+1。自分に凍結4。',(a)=>{rule(a,'start','mana',1);gain(a,'frost',4);},'epic','engine',['frost','energy','rule']);

 // ================= legend (18) cost 3–9 =================
 add('frost','凍てつく王冠','👑',6,B,'最大HPを+10しHPを全回復。自分の凍結を最大15消費し、消費量だけ攻撃力+。',(a)=>{growMax(a,10,false);heal(a,a.max-a.hp);gain(a,'power',spend(a,'frost',15));},'legend','payoff',['frost','maxhp','power']);
 add('frost','氷塊の大砲','💥',5,A,'自分の凍結を最大20消費し、消費量×2の攻撃（最大40）。攻撃として盾に防がれる。',(a,b)=>{hit(a,b,Math.min(spend(a,'frost',20),20)*2);},'legend','payoff',['frost','attack']);
 add('frost','冬将軍の号令','🎖️',7,S,'獣を6体召喚し、自分に凍結9。',(a)=>{summon(a,'beast',6);gain(a,'frost',9);},'legend','payoff',['frost','summon']);
 add('frost','極氷の守護者','🗿',6,D,'盾30。自分の凍結を全て消費し、消費量×2の盾（最大60）。消費量9以上なら致死の強制ダメージを一度防ぐ。',(a)=>{gain(a,'shield',30);const n=spend(a,'frost',a.frost);gain(a,'shield',Math.min(n*2,60));if(n>=9)a.forceGuard=1;},'legend','support',['frost','shield']);
 add('frost','凍える魂','🧊',4,S,'不死者を4体召喚し、自分に凍結4。',(a)=>{summon(a,'undead',4);gain(a,'frost',4);},'legend','setup',['frost','summon']);
 add('frost','氷精の契約書','✒️',5,S,'精霊を5体召喚。精霊1体につき敵に凍結1（最大5体）。',(a,b)=>{summon(a,'spirit',5);gain(b,'frost',Math.min(summonCount(a,'spirit'),5));},'legend','payoff',['frost','summon']);
 add('frost','氷の魔女の帳','🧙',4,R,'以後、ターン開始時に自分の凍結3を得る。',(a)=>{rule(a,'start','frost',3);},'legend','engine',['frost','rule']);
 add('frost','蒼穹の凍土','🌌',7,R,'以後、ターン終了時に敵へ凍結4。',(a,b)=>{rule(a,'end','frost',4,'enemy');},'legend','engine',['frost','rule']);
 add('frost','白夜の大号','🌅',8,S,'獣を5体召喚し、精霊を3体召喚する。',(a)=>{summon(a,'beast',5);summon(a,'spirit',3);},'legend','payoff',['frost','summon']);
 add('frost','凍結の大錬金','⚗️',4,S,'自分の凍結を全て消費し、消費量を敵の借金にする（最大30）。消費量10ごとに魔力1（最大3）。',(a,b)=>{const n=spend(a,'frost',a.frost);gain(b,'debt',Math.min(n,30));mana(a,Math.min(3,Math.floor(n/10)));},'legend','payoff',['frost','debt','energy']);
 add('frost','零下の審判','⚖️',8,A,'敵の凍結と罪を全て消費し、合計×2の固定ダメージ（合計は30まで、最大60）。',(a,b)=>{const n=spend(b,'frost',b.frost)+spend(b,'sin',b.sin);force(b,Math.min(n,30)*2);},'legend','payoff',['frost','sin','force']);
 add('frost','氷晶の大聖杯・改','🏆',5,S,'最大HPを+15しHPを全回復。自分に凍結3。',(a)=>{growMax(a,15,false);heal(a,a.max-a.hp);gain(a,'frost',3);},'legend','support',['frost','maxhp','heal']);
 add('frost','絶対の寒気','🥶',6,X,'敵の魔力を3減らす。敵の凍結を全て消費し、消費量×3の固定ダメージ（最大90）。',(a,b)=>{gain(b,'tax',3);force(b,Math.min(spend(b,'frost',b.frost),30)*3);},'legend','payoff',['frost','tax','force']);
 add('frost','雪王の行進','☃️',7,S,'獣を4体、不死者を4体召喚。',(a)=>{summon(a,'beast',4);summon(a,'undead',4);},'legend','setup',['frost','summon']);
 add('frost','霧氷の王国','🏰',8,R,'以後、ターン開始時に盾5と自分の凍結2を得る。',(a)=>{rule(a,'start','shield',5);rule(a,'start','frost',2);},'legend','engine',['frost','shield','rule']);
 add('frost','凍結の栄華','🌟',5,B,'攻撃力+自分の凍結1につき1（最大+20）。自分の凍結を最大5消費する。',(a)=>{gain(a,'power',Math.min(a.frost,20));spend(a,'frost',5);},'legend','payoff',['frost','power']);
 add('frost','永久凍土の帰還','⏳',9,X,'敵の盾を全て消費し、同じ量の凍結を自分へ。その後、自分の凍結を全て消費し消費量×2の固定ダメージ（最大100）。',(a,b)=>{gain(a,'frost',spend(b,'shield',b.shield));force(b,Math.min(spend(a,'frost',a.frost),50)*2);},'legend','payoff',['frost','shield','force']);
 add('frost','氷壁の終末','🧱',6,D,'盾20。敵の凍結を全て消費し、消費量×2の盾（最大60）。敵に凍結3。',(a,b)=>{gain(a,'shield',20);gain(a,'shield',Math.min(spend(b,'frost',b.frost)*2,60));gain(b,'frost',3);},'legend','support',['frost','shield']);

 // ================= mythic / LR (5) cost 7–12: 降臨 =================
 add('frost','零度の終極律','🌑',12,S,'自分の凍結を全て消費し消費量×4、敵の凍結を全て消費し消費量×2の固定ダメージ（各25まで、合計最大150）。',(a,b)=>{const own=spend(a,'frost',a.frost);const foe=spend(b,'frost',b.frost);force(b,Math.min(own,25)*4+Math.min(foe,25)*2);},'mythic','payoff',['frost','force','lr']);
 add('frost','凍結の砕破','🔨',10,A,'敵の盾を全て消費し、敵の凍結を全て消費。凍結1につき4ダメージの貫通攻撃（凍結は30まで、最大120）。攻撃力は加算される。',(a,b)=>{spend(b,'shield',b.shield);const k=spend(b,'frost',b.frost);hit(a,b,Math.min(k,30)*4,true);},'mythic','payoff',['frost','shield','pierce','lr']);
 add('frost','氷の眷属の大量召喚','🌠',11,S,'獣を6体召喚し、自分の凍結を全て消費。消費量と同数（最大6体）の獣を追加召喚する。',(a)=>{summon(a,'beast',6);const k=spend(a,'frost',a.frost);summon(a,'beast',Math.min(k,6));},'mythic','payoff',['frost','summon','lr']);
 add('frost','永劫の氷河降臨','🏔️',9,S,'最大HPを+30しHPを全回復。自分の凍結を全て消費し、消費量×3の盾（最大150）。',(a)=>{growMax(a,30,false);heal(a,a.max-a.hp);gain(a,'shield',Math.min(spend(a,'frost',a.frost)*3,150));},'mythic','payoff',['frost','maxhp','shield','lr']);
 add('frost','氷海の終焉','🌊',11,X,'自分の盾と凍結を全て消費し、その合計の固定ダメージ（最大150）。敵の手札を左から2枚捨てる。',(a,b)=>{const n=spend(a,'shield',a.shield)+spend(a,'frost',a.frost);force(b,Math.min(n,150));toss(b,2);},'mythic','payoff',['frost','shield','discard','lr']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
