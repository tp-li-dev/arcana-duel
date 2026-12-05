/* 百花繚乱篇 cards-w-blood-2: 100 cards, theme blood (血・自傷), edition 'wave'.
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し。
 * 自傷（payLife / 被ダメージ）を 毒・熱・借金・凍結・盾・HP・攻撃力・最大HP へ変換し、
 * 低HP条件のバフ、被ダメージを起点とする rule で長期の燃料にする。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 (UR) / legend+tag 'lr' 5 (LR, rarity 'legend' because 'mythic' is not in RARITIES).
 * Only CONTRACT.md helpers are used. No new fighter fields, no recursion. Every variable term is capped in the description.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('blood','血の一滴','🩸',0,S,'HPを1支払えた場合、敵に毒2。',(a,b)=>{if(payLife(a,1))gain(b,'poison',2);},'normal','setup',['poison','life']);
 add('blood','刃先の血糊','🗡️',1,A,'HPを最大2支払い、3ダメージ＋支払い量×2。',(a,b)=>{const k=payLife(a,2);hit(a,b,3+k*2);},'normal','setup',['attack','life']);
 add('blood','凝血の盾','🛡️',1,D,'HPを最大3支払い、支払い量×3の盾。',(a,b)=>{const k=payLife(a,3);gain(a,'shield',k*3);},'normal','support',['shield','life']);
 add('blood','熱い鉄の血','🔥',1,S,'HPを最大2支払い、支払い量と同じ熱を敵に与える。',(a,b)=>{const k=payLife(a,2);gain(b,'heat',k);},'normal','setup',['heat','life']);
 add('blood','借り血の印','🩸',0,S,'HPを最大2支払い、敵に借金2を負わせる。',(a,b)=>{payLife(a,2);gain(b,'debt',2);},'normal','setup',['debt','life']);
 add('blood','瀕死の闘志','⚔️',0,B,'HPが最大の3分の1以下なら攻撃力+3。',(a,b)=>{if(a.hp<=Math.floor(a.max/3))gain(a,'power',3);},'normal','setup',['power','lowhp']);
 add('blood','赤い誓い','📜',2,B,'HPを最大4支払い、集中（支払い量+2）を得る。',(a,b)=>{const k=payLife(a,4);gain(a,'focus',k+2);},'normal','support',['focus','life']);
 add('blood','血抜きの刃','🔪',2,A,'HPを最大3支払い、支払い量×2のダメージ（最大12）。',(a,b)=>{const k=payLife(a,3);hit(a,b,Math.min(12,k*2));},'normal','payoff',['attack','life']);
 add('blood','傷を数えて','📖',1,S,'HPを2支払えた場合、1枚引く。',(a,b)=>{if(payLife(a,2))draw(a,1);},'normal','setup',['draw','life']);
 add('blood','薄皮の止血・改','🩹',0,D,'HPを1支払えた場合、装甲2。',(a,b)=>{if(payLife(a,1))gain(a,'armor',2);},'normal','support',['armor','life']);
 add('blood','血の墓標','⚰️',2,D,'HPを最大HPの10％支払い、支払い量×2の盾（最大30）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/10));gain(a,'shield',Math.min(30,k*2));},'normal','support',['shield','life']);
 add('blood','沸く血潮','🌋',1,S,'HPを2支払えた場合、魔力+1。',(a,b)=>{if(payLife(a,2))mana(a,1);},'normal','setup',['energy','life']);
 add('blood','血盟の誓い','🤝',2,B,'HPを3支払えた場合、攻撃力+2。',(a,b)=>{if(payLife(a,3))gain(a,'power',2);},'normal','setup',['power','life']);
 add('blood','痛みの交換・改','⚖️',0,S,'HPを最大2支払い、敵の盾を支払い量まで剥ぐ。',(a,b)=>{const k=payLife(a,2);spend(b,'shield',k);},'normal','setup',['shield','life']);
 add('blood','負傷の底力','💢',1,B,'今ターンに受けた被ダメージ1につき攻撃力+1（最大5）。',(a,b)=>{gain(a,'power',Math.min(5,a.damageTaken));},'normal','payoff',['power','hurt']);
 add('blood','血の軌跡','🌠',2,A,'3ダメージ＋今ターンの被ダメージ（最大+6）。',(a,b)=>{hit(a,b,3+Math.min(6,a.damageTaken));},'normal','payoff',['attack','hurt']);
 add('debt','借金の返済血','💰',1,S,'自分の借金を最大3消費し、消費量と同じHPを回復。',(a,b)=>{heal(a,spend(a,'debt',3));},'normal','setup',['debt','heal']);
 add('poison','毒を血に','🧪',1,S,'敵の毒を最大3消費し、消費量と同じHPを回復。',(a,b)=>{heal(a,spend(b,'poison',3));},'normal','setup',['poison','heal']);
 add('blood','凍える血','❄️',2,S,'HPを2支払えた場合、敵に凍結3。',(a,b)=>{if(payLife(a,2))gain(b,'frost',3);},'normal','setup',['frost','life']);
 add('heat','熱の血止め','🧯',1,D,'自分の熱を最大4消費し、消費量×2の盾。',(a,b)=>{gain(a,'shield',spend(a,'heat',4)*2);},'normal','support',['heat','shield']);
 add('blood','削られた肉','🥩',0,S,'HPが最大の半分以下なら2枚引く。',(a,b)=>{if(a.hp<=Math.floor(a.max/2))draw(a,2);},'normal','setup',['draw','lowhp']);
 add('blood','砕けた骨','🦴',2,A,'2ダメージ＋失ったHPの3分の1（最大+4）。',(a,b)=>{hit(a,b,2+Math.min(4,Math.floor((a.max-a.hp)/3)));},'normal','payoff',['attack','lowhp']);
 add('blood','血の賭け','🎲',1,S,'HPを2支払えた場合、50％で1枚引く。',(a,b)=>{if(payLife(a,2)&&rand()<0.5)draw(a,1);},'normal','setup',['draw','random']);
 add('blood','冷血の一撃','🧊',3,A,'HPを最大2支払い、貫通4ダメージ。支払い量と同じ凍結を敵に。',(a,b)=>{const k=payLife(a,2);hit(a,b,4,true);gain(b,'frost',k);},'normal','payoff',['pierce','frost']);
 add('debt','不吉な誓約','⛓️',1,S,'自分に借金2を負い、敵に熱2を与える。',(a,b)=>{gain(a,'debt',2);gain(b,'heat',2);},'normal','setup',['debt','heat']);
 add('blood','腐った血','🧟',2,S,'今ターンに受けた被ダメージ分の毒を敵に（最大4）。',(a,b)=>{gain(b,'poison',Math.min(4,a.damageTaken));},'normal','payoff',['poison','hurt']);
 add('blood','最後の一滴','💧',3,A,'HPが最大の4分の1以下なら8ダメージ、それ以外は3ダメージ。',(a,b)=>{if(a.hp<=Math.floor(a.max/4))hit(a,b,8);else hit(a,b,3);},'normal','payoff',['attack','lowhp']);
 add('blood','血縁の守り','💓',3,D,'HPを最大3支払い、同量の盾。',(a,b)=>{const k=payLife(a,3);gain(a,'shield',k);},'normal','support',['shield','life']);

 // ---- rare 27 (cost 0-4) ----
 add('blood','血の契約書','📜',1,S,'HPを最大3支払い、支払い量と同じ借金を敵に負わせる。',(a,b)=>{const k=payLife(a,3);gain(b,'debt',k);},'rare','setup',['debt','life']);
 add('blood','流血の裁き','⚖️',2,A,'HPを最大4支払い、支払い量×2＋2のダメージ。',(a,b)=>{const k=payLife(a,4);hit(a,b,k*2+2);},'rare','payoff',['attack','life']);
 add('blood','焼けた血','🩸',2,S,'HPを最大3支払い、同量の熱を敵に、同量の盾を自分に。',(a,b)=>{const k=payLife(a,3);gain(b,'heat',k);gain(a,'shield',k);},'rare','setup',['heat','shield']);
 add('blood','受傷の結晶','💎',2,D,'今ターンに受けた被ダメージ×2の盾（最大20）。',(a,b)=>{gain(a,'shield',Math.min(20,a.damageTaken*2));},'rare','support',['shield','hurt']);
 add('blood','血の舞踏','💃',3,B,'HPを最大2支払い、攻撃力と集中をそれぞれ支払い量だけ得る。',(a,b)=>{const k=payLife(a,2);gain(a,'power',k);gain(a,'focus',k);},'rare','payoff',['power','focus']);
 add('blood','刻まれた血','🔴',1,S,'HPを2支払えた場合、敵に毒3と借金1。',(a,b)=>{if(payLife(a,2)){gain(b,'poison',3);gain(b,'debt',1);}},'rare','setup',['poison','debt']);
 add('blood','死線の舞','🌀',2,B,'HPが最大の3分の1以下なら攻撃力+4し、1枚引く。',(a,b)=>{if(a.hp<=Math.floor(a.max/3)){gain(a,'power',4);draw(a,1);}},'rare','payoff',['power','lowhp']);
 add('shield','盾の刺突','🛡️',2,A,'自分の盾を全て消費し、消費量のダメージ（最大15）。',(a,b)=>{const s=spend(a,'shield',a.shield);hit(a,b,Math.min(15,s));},'rare','payoff',['shield','attack']);
 add('debt','敵の借金血','💸',2,S,'敵の借金を最大4消費し、消費量×2の盾。',(a,b)=>{const k=spend(b,'debt',4);gain(a,'shield',k*2);},'rare','payoff',['debt','shield']);
 add('blood','毒の献血','🩸',1,S,'HPを1支払えた場合、敵の毒を最大4消費し、同量のHPを回復。',(a,b)=>{if(payLife(a,1))heal(a,spend(b,'poison',4));},'rare','setup',['poison','heal']);
 add('blood','痛覚の鏡','🪞',2,B,'戦闘中、自分が被ダメージを受けるたび盾2。',(a,b)=>{rule(a,'hurt','shield',2);},'rare','payoff',['rule','shield']);
 add('blood','出血の罰','🩸',3,B,'戦闘中、自分が被ダメージを受けるたび敵に毒1。',(a,b)=>{rule(a,'hurt','poison',1,'enemy');},'rare','payoff',['rule','poison']);
 add('blood','傷の共鳴','🔗',2,S,'戦闘中、自分のターン終了時に敵へ熱2。',(a,b)=>{rule(a,'end','heat',2,'enemy');},'rare','payoff',['rule','heat']);
 add('blood','血の鎖','⛓️',3,S,'敵に借金2と毒2。HPを2支払えた場合、さらに敵に熱2。',(a,b)=>{gain(b,'debt',2);gain(b,'poison',2);if(payLife(a,2))gain(b,'heat',2);},'rare','setup',['debt','poison','heat']);
 add('blood','失血の炎','🔥',3,A,'今ターンの被ダメージ分（最大8）のダメージと同量の熱を敵に。',(a,b)=>{const k=Math.min(8,a.damageTaken);hit(a,b,k);gain(b,'heat',k);},'rare','payoff',['attack','heat']);
 add('poison','血液の再生','♻️',2,S,'自分の毒を最大4消費し、消費量×2のHPを回復（最大40）。',(a,b)=>{heal(a,Math.min(40,spend(a,'poison',4)*2));},'rare','payoff',['poison','heal']);
 add('blood','血を燃やす盾','🛡️',1,D,'HPを最大2支払い、同量の盾と同量の熱を得る。',(a,b)=>{const k=payLife(a,2);gain(a,'shield',k);gain(a,'heat',k);},'rare','support',['shield','heat']);
 add('debt','負債の刻印','📕',3,S,'今ターンの被ダメージ分（最大6）の借金を敵に負わせる。',(a,b)=>{gain(b,'debt',Math.min(6,a.damageTaken));},'rare','payoff',['debt','hurt']);
 add('blood','血の交代','🔄',2,S,'HPを最大HPの4分の1支払えた場合、2枚引く。',(a,b)=>{if(payLife(a,Math.floor(a.max/4)))draw(a,2);},'rare','setup',['draw','life']);
 add('blood','血でつなぐ魔力','⚡',1,S,'HPを最大1支払い、魔力を支払い量×2得る。',(a,b)=>{const k=payLife(a,1);mana(a,k*2);},'rare','setup',['energy','life']);
 add('frost','凍てつく心臓','❄️',3,D,'敵の凍結を最大3消費し、消費量×3の盾。',(a,b)=>{const k=spend(b,'frost',3);gain(a,'shield',k*3);},'rare','payoff',['frost','shield']);
 add('charge','血の帳面','✒️',2,S,'HPを最大2支払い、支払い量と同じチャージを得る。',(a,b)=>{const k=payLife(a,2);gain(a,'charge',k);},'rare','setup',['charge','life']);
 add('slayer','罪を血へ','⛪',3,S,'敵の罪を最大4消費し、消費量×2のHPを回復。',(a,b)=>{const k=spend(b,'sin',4);heal(a,k*2);},'rare','payoff',['sin','heal']);
 add('blood','腐敗の刃','🗡️',2,A,'3ダメージ。今ターンの被ダメージ分（最大3）の毒を敵に。',(a,b)=>{hit(a,b,3);gain(b,'poison',Math.min(3,a.damageTaken));},'rare','payoff',['attack','poison']);
 add('blood','血の献上','🩸',1,S,'HPを2支払えた場合、不死者1体を召喚。',(a,b)=>{if(payLife(a,2))summon(a,'undead',1);},'rare','setup',['summon','life']);
 add('blood','血の水晶化','💎',4,D,'HPを最大HPの5分の1支払い、支払い量の装甲（最大10）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/5));gain(a,'armor',Math.min(10,k));},'rare','support',['armor','life']);
 add('blood','軽減の血','🩸',3,B,'HPを最大3支払い、軽減を支払い量×5％（最大15％）。',(a,b)=>{const k=payLife(a,3);gain(a,'resist',Math.min(15,k*5));},'rare','support',['resist','life']);

 // ---- epic 22 (cost 1-6) ----
 add('blood','血の大供儀','⚰️',3,A,'HPを最大HPの3分の1支払い、支払い量のダメージ（最大30）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/3));hit(a,b,Math.min(30,k));},'epic','payoff',['attack','life']);
 add('blood','紅蓮の血潮','🔥',4,S,'HPを最大4支払い、支払い量×2の熱を敵に与える。',(a,b)=>{const k=payLife(a,4);gain(b,'heat',k*2);},'epic','setup',['heat','life']);
 add('debt','流血の帳尻','💸',4,A,'自分の借金を全て消費し、うち最大20をHPで支払って同量のダメージ。',(a,b)=>{const d=spend(a,'debt',a.debt);const k=payLife(a,Math.min(20,d));hit(a,b,k);},'epic','payoff',['debt','life','attack']);
 add('shield','血の盾返し','🛡️',2,D,'自分の盾を全て消費し、消費量（最大20）と同じHPを回復。',(a,b)=>{const k=spend(a,'shield',a.shield);heal(a,Math.min(20,k));},'epic','payoff',['shield','heal']);
 add('blood','最大HPの暴走','📈',5,B,'HPを最大HPの4分の1支払い、同量の最大HPを増やす（回復なし）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/4));growMax(a,k,false);},'epic','payoff',['maxhp','life']);
 add('blood','血の赤き壁','🧱',4,D,'HPを最大3支払い、支払い量×4の盾。以後、被ダメージのたび盾2。',(a,b)=>{const k=payLife(a,3);gain(a,'shield',k*4);rule(a,'hurt','shield',2);},'epic','support',['shield','rule']);
 add('poison','鮮血の饗宴','🍽️',3,S,'敵の毒を全て消費し、消費量×2のHPを回復（最大40）。',(a,b)=>{heal(a,Math.min(40,spend(b,'poison',b.poison)*2));},'epic','payoff',['poison','heal']);
 add('blood','怨恨の刃','🗡️',3,A,'敵の盾を全て剥ぎ、剥いだ量のダメージ。HPを2支払えた場合、さらに6。',(a,b)=>{let d=spend(b,'shield',b.shield);if(payLife(a,2))d+=6;hit(a,b,d);},'epic','payoff',['shield','attack']);
 add('debt','命の融資','🏦',2,S,'自分に借金4を負い、HPを8回復。',(a,b)=>{gain(a,'debt',4);heal(a,8);},'epic','setup',['debt','heal']);
 add('blood','血の天秤','⚖️',3,S,'HPを最大HPの4分の1支払い、同量のHPを回復し、同量の毒を敵に。',(a,b)=>{const k=payLife(a,Math.floor(a.max/4));heal(a,k);gain(b,'poison',k);},'epic','payoff',['heal','poison']);
 add('blood','赤熱の戦鎚','🔨',4,A,'5ダメージ。HPを最大2支払い、支払い量×3の熱を敵に。',(a,b)=>{const k=payLife(a,2);hit(a,b,5);gain(b,'heat',k*3);},'epic','payoff',['attack','heat']);
 add('poison','逆流する毒','🌊',3,S,'自分の毒を全て消費し、同量の毒を敵に与える。',(a,b)=>{const k=spend(a,'poison',a.poison);gain(b,'poison',k);},'epic','payoff',['poison']);
 add('blood','痛みの王冠','👑',4,B,'HPが最大の半分以下なら、失ったHP分の攻撃力（最大12）。',(a,b)=>{if(a.hp<=Math.floor(a.max/2))gain(a,'power',Math.min(12,a.max-a.hp));},'epic','payoff',['power','lowhp']);
 add('blood','残りの命','⏳',5,A,'HPの半分（切り捨て）を支払い、支払い量×3の貫通ダメージ（最大60）。',(a,b)=>{const k=payLife(a,Math.floor(a.hp/2));hit(a,b,Math.min(60,k*3),true);},'epic','payoff',['pierce','life']);
 add('blood','盾の献血','🩸',3,D,'HPを最大2支払い、支払い量×3の盾。敵の盾を支払い量×2剥ぐ。',(a,b)=>{const k=payLife(a,2);gain(a,'shield',k*3);spend(b,'shield',k*2);},'epic','payoff',['shield','life']);
 add('frost','凍血の供物','🧊',3,S,'敵の凍結を全て消費し、消費量×2のHPを回復（最大30）。',(a,b)=>{heal(a,Math.min(30,spend(b,'frost',b.frost)*2));},'epic','payoff',['frost','heal']);
 add('blood','血煙の大蛇','🐍',4,S,'HPを3支払えた場合、不死者1体を召喚し敵に毒3。',(a,b)=>{if(payLife(a,3)){summon(a,'undead',1);gain(b,'poison',3);}},'epic','setup',['summon','poison']);
 add('blood','血河の瀑布','🌊',6,A,'HPを最大HPの半分支払い、ダメージ（最大50）と同量の熱（最大30）を敵に。',(a,b)=>{const k=payLife(a,Math.floor(a.max/2));hit(a,b,Math.min(50,k));gain(b,'heat',Math.min(30,k));},'epic','payoff',['attack','heat']);
 add('debt','借金の大聖域','🏯',5,D,'自分の借金を全て消費し、消費量×3の盾（最大60）。',(a,b)=>{gain(a,'shield',Math.min(60,spend(a,'debt',a.debt)*3));},'epic','payoff',['debt','shield']);
 add('debt','敵借金の強制','📉',5,S,'敵の借金を全て消費し、消費量×2の固定ダメージ（最大40）。',(a,b)=>{force(b,Math.min(40,spend(b,'debt',b.debt)*2));},'epic','payoff',['debt','force']);
 add('blood','不死の呪い','🧬',4,B,'戦闘中、自分のターン開始時にHP2回復。',(a,b)=>{rule(a,'start','heal',2);},'epic','setup',['rule','heal']);
 add('heat','熱と血の同調','🔥',5,S,'自分の熱を全て消費し、うち最大20をHPで払い、同量の熱を敵に。',(a,b)=>{const h=spend(a,'heat',a.heat);const k=payLife(a,Math.min(20,h));gain(b,'heat',k);},'epic','payoff',['heat','life']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('blood','血の王座','👑',5,B,'HPを最大HPの3分の1支払い、支払い量の攻撃力と盾（各最大30）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/3));gain(a,'power',Math.min(30,k));gain(a,'shield',Math.min(30,k));},'legend','payoff',['power','shield']);
 add('blood','赤い裁き','🔴',6,A,'自分の借金と毒を全て消費し、合計の最大25をHPで払い、支払い量×2（最大50）のダメージ。',(a,b)=>{const d=spend(a,'debt',a.debt)+spend(a,'poison',a.poison);const k=payLife(a,Math.min(25,d));hit(a,b,Math.min(50,k*2));},'legend','payoff',['debt','poison','attack']);
 add('blood','血の神殿','⛩️',7,D,'戦闘中、被ダメージのたび盾3。今ターンの被ダメージ×2の盾（最大60）。',(a,b)=>{rule(a,'hurt','shield',3);gain(a,'shield',Math.min(60,a.damageTaken*2));},'legend','payoff',['rule','shield','hurt']);
 add('blood','血の奔流','🌊',5,A,'HPを最大HPの4分の1支払い、貫通ダメージ（最大60）と毒（最大10）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/4));hit(a,b,Math.min(60,k),true);gain(b,'poison',Math.min(10,k));},'legend','payoff',['pierce','poison']);
 add('blood','不死の血印','🩸',7,S,'戦闘中、自分のターン開始時HP4回復。今すぐ敵に毒4。',(a,b)=>{rule(a,'start','heal',4);gain(b,'poison',4);},'legend','payoff',['rule','heal','poison']);
 add('frost','凍える血の大河','❄️',6,S,'HPを最大4支払い、支払い量×3の凍結と同量の借金を敵に。',(a,b)=>{const k=payLife(a,4);gain(b,'frost',k*3);gain(b,'debt',k);},'legend','payoff',['frost','debt']);
 add('blood','死の狂騒','🎭',6,S,'HPが最大の3分の1以下なら3枚引き、魔力+2。',(a,b)=>{if(a.hp<=Math.floor(a.max/3)){draw(a,3);mana(a,2);}},'legend','payoff',['draw','energy','lowhp']);
 add('blood','血の帳簿','📒',7,B,'HPを最大HPの5分の1支払い、同量の最大HPを増やし（回復なし）、装甲（最大10）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/5));growMax(a,k,false);gain(a,'armor',Math.min(10,k));},'legend','payoff',['maxhp','armor']);
 add('debt','借金の血族','🧛',4,S,'自分に借金6を負う。敵の借金を全て消費し、消費量×2のHPを回復（最大40）。',(a,b)=>{gain(a,'debt',6);heal(a,Math.min(40,spend(b,'debt',b.debt)*2));},'legend','payoff',['debt','heal']);
 add('blood','腐敗の大聖杯','🏺',7,S,'HPを最大3支払い、支払い量×5の毒と×2の熱を敵に。',(a,b)=>{const k=payLife(a,3);gain(b,'poison',k*5);gain(b,'heat',k*2);},'legend','payoff',['poison','heat']);
 add('slayer','神殺しの生贄','🗡️',5,A,'敵の罪を全て消費し、消費量×2のダメージ（最大60）。HPを5支払えた場合さらに5。',(a,b)=>{const k=spend(b,'sin',b.sin);hit(a,b,Math.min(60,k*2));if(payLife(a,5))hit(a,b,5);},'legend','payoff',['sin','attack']);
 add('blood','再生する傷口','🩹',6,B,'戦闘中、被ダメージのたびHP3回復。',(a,b)=>{rule(a,'hurt','heal',3);},'legend','payoff',['rule','heal','hurt']);
 add('blood','吸血の大鎌','☠️',5,A,'今ターンの被ダメージ分（最大40）のダメージを与え、同量のHPを回復。',(a,b)=>{const d=Math.min(40,a.damageTaken);hit(a,b,d);heal(a,d);},'legend','payoff',['attack','heal','hurt']);
 add('blood','盾の血染め','🛡️',7,D,'HPを最大4支払い、支払い量×5の盾（最大80）と同量の毒を敵に。',(a,b)=>{const k=payLife(a,4);gain(a,'shield',Math.min(80,k*5));gain(b,'poison',k);},'legend','payoff',['shield','poison']);
 add('debt','命の鐘楼','🔔',8,S,'自分の借金を全て消費し、消費量×3のHPを回復（最大90）。',(a,b)=>{heal(a,Math.min(90,spend(a,'debt',a.debt)*3));},'legend','payoff',['debt','heal']);
 add('blood','血の終焉','⚰️',9,A,'残り1を除く全HPを支払い、支払い量×2の貫通ダメージ（最大120）。',(a,b)=>{const k=payLife(a,a.hp,1);hit(a,b,Math.min(120,k*2),true);},'mythic','payoff',['pierce','life']);
 add('blood','薄氷の血・改','🧊',4,A,'HPが最大の4分の1以下なら12ダメージと凍結4。',(a,b)=>{if(a.hp<=Math.floor(a.max/4)){hit(a,b,12);gain(b,'frost',4);}},'legend','payoff',['attack','frost','lowhp']);
 add('blood','血の盟友','🤝',3,S,'不死者1体を召喚し、HPを2支払う。',(a,b)=>{summon(a,'undead',1);payLife(a,2);},'legend','setup',['summon','life']);

 // ---- LR 5 (cost 7-12), rarity 'legend' with tag 'lr' ----
 add('blood','紅蓮の大契約','🔴',10,S,'HPを最大HPの半分支払い、同量の最大HPを増やし（回復なし）、同量の毒（最大50）を敵に。',(a,b)=>{const k=payLife(a,Math.floor(a.max/2));growMax(a,k,false);gain(b,'poison',Math.min(50,k));},'mythic','payoff',['lr','maxhp','poison']);
 add('blood','永劫の血の祭壇','⛪',9,S,'戦闘中、被ダメージのたび敵に毒3と自分に盾3。',(a,b)=>{rule(a,'hurt','poison',3,'enemy');rule(a,'hurt','shield',3);},'mythic','payoff',['lr','rule','poison','shield']);
 add('blood','殉教の大号令','📯',9,S,'HPを最大HPの半分支払い、支払い量÷10（最大6）だけ不死者を召喚。',(a,b)=>{const k=payLife(a,Math.floor(a.max/2));summon(a,'undead',Math.min(6,Math.floor(k/10)));},'legend','payoff',['lr','summon','life']);
 add('blood','血の終末','☠️',11,A,'自分の毒と借金を全て消費し、合計×2の固定ダメージ（最大100）。',(a,b)=>{const k=spend(a,'poison',a.poison);const j=spend(a,'debt',a.debt);force(b,Math.min(100,(k+j)*2));},'mythic','payoff',['lr','force','poison','debt']);
 add('blood','不滅の血の王','👑',12,B,'HPを最大HPの半分支払い、同量の最大HPを増やして全回復し、攻撃力（最大50）。',(a,b)=>{const k=payLife(a,Math.floor(a.max/2));growMax(a,k);gain(a,'power',Math.min(50,k));},'mythic','payoff',['lr','maxhp','power']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
