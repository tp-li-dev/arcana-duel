/* ARCANA 400: eight new-resource / arithmetic schools, 18 distinct cards each. */
{
 const m=(rarity,role,tags=[])=>({theme:'heat',rarity,role,tags:['heat',...tags]});
 N('炉心点火','🔥',0,U,'自分に熱8。魔力+1。熱は次の自ターンに自傷する。',(a)=>{gain(a,'heat',8);mana(a,1)},m('normal','setup',['blood','energy']));
 N('焼却炉の呼吸','🏭',1,S,'左端の手札1枚を捨て、熱6を得る。2枚引く。',(a)=>{toss(a,1);gain(a,'heat',6);draw(a,2)},m('normal','setup',['grave']));
 N('余熱ナイフ','🔪',1,A,'4+自分の熱（加算上限12）ダメージ。熱は消費しない。',(a,b)=>hit(a,b,4+Math.min(12,a.heat)),m('normal','payoff'));
 N('冷却弁','🚰',0,D,'自分の熱を最大6消費。消費量の2倍の盾を得る。',(a)=>gain(a,'shield',spend(a,'heat',6)*2),m('normal','support',['shield']));
 N('溶鉱鎧','🥽',1,D,'盾10を得る。代償として自分に熱4。',(a)=>{gain(a,'shield',10);gain(a,'heat',4)},m('normal','setup',['shield']));
 N('熱交換器','♨️',1,S,'自分の熱を最大10敵へ移す。代償として自分に凍結3。',(a,b)=>{gain(b,'heat',spend(a,'heat',10));gain(a,'frost',3)},m('normal','support',['frost']));
 N('火種の手紙','💌',1,S,'敵に熱8。1枚引く。',(a,b)=>{gain(b,'heat',8);draw(a,1)},m('normal','setup'));
 N('熱傷発電','🔋',1,R,'以後、HPを失うたび蓄電3。設置時、自分に熱4。',(a)=>{rule(a,'hurt','charge',3);gain(a,'heat',4)},m('rare','setup',['charge','blood']));
 N('蒸気タービン','⚙️',1,S,'自分の熱と凍結を同量ずつ最大6消費。消費ペア数の魔力を得る。',(a)=>{const n=Math.min(6,a.heat,a.frost);spend(a,'heat',n);spend(a,'frost',n);mana(a,n)},m('rare','payoff',['frost','energy']));
 N('臨界予算','📊',0,U,'魔力を全消費。1点につき熱3を得る。2枚引く。',(a)=>{const n=a.energy;mana(a,-n);gain(a,'heat',n*3);draw(a,2)},m('rare','setup',['energy']));
 N('熱暴走','🌋',2,A,'自分の熱の2倍ダメージ。その後、自分に熱の3分の1（切り捨て）の強制ダメージ。',(a,b)=>{const n=a.heat;hit(a,b,n*2);force(a,Math.floor(n/3))},m('rare','payoff',['blood']));
 N('焼き直し','🪡',1,S,'熱を最大8消費。4以上なら捨て札2枚、未満なら1枚を手札へ。',(a)=>recover(a,spend(a,'heat',8)>=4?2:1),m('rare','support',['grave']));
 N('焼却予約','🗓️',1,R,'以後、カードを除外するたび敵に熱3。',(a)=>rule(a,'exile','heat',3,'enemy'),m('rare','setup',['rift']));
 N('燃料は我が身','🫀',0,U,'自分に強制9ダメージ。熱18と魔力2を得る。',(a)=>{force(a,9);gain(a,'heat',18);mana(a,2)},m('epic','setup',['blood','energy']));
 N('融解会計','🧾',2,S,'自分の熱を全消費。消費量の2倍だけ借金を減らし、消費量だけ盾を得る。',(a)=>{const n=spend(a,'heat',a.heat);spend(a,'debt',n*2);gain(a,'shield',n)},m('epic','support',['debt','shield']));
 N('灰からの産声','🐣',2,S,'自分の熱を全消費。4点につき眷属1（切り捨て）を得る。',(a)=>gain(a,'minions',Math.floor(spend(a,'heat',a.heat)/4)),m('epic','payoff',['summon']));
 N('灼熱の押し売り','☀️',2,X,'自分と敵の熱を交換する。その後、敵の熱を2倍にする。',(a,b)=>{const x=a.heat,y=b.heat;spend(a,'heat',x);spend(b,'heat',y);gain(a,'heat',y);gain(b,'heat',x*2)},m('epic','payoff'));
 N('星を燃やす炉','🌟',4,X,'双方の熱を全消費。合計の2倍を敵に強制ダメージ。自分の現在HPを半分（切り上げ）にする。',(a,b)=>{const n=spend(a,'heat',a.heat)+spend(b,'heat',b.heat);force(b,n*2);setHP(a,Math.ceil(a.hp/2))},m('legend','payoff',['blood','numeric']));
}
{
 const m=(rarity,role,tags=[])=>({theme:'frost',rarity,role,tags:['frost',...tags]});
 N('氷漬けの前借り','🧊',0,U,'魔力+3。代償として自分に凍結9。',(a)=>{mana(a,3);gain(a,'frost',9)},m('normal','setup',['energy']));
 N('霜の針','📍',1,A,'5ダメージ。敵に凍結3。',(a,b)=>{hit(a,b,5);gain(b,'frost',3)},m('normal','setup'));
 N('雪解け水','💧',1,D,'自分の凍結を最大9消費。消費量だけ回復する。',(a)=>heal(a,spend(a,'frost',9)),m('normal','support',['heal']));
 N('氷床展開','🏔️',1,D,'盾12を得る。自分と敵に凍結3。',(a,b)=>{gain(a,'shield',12);gain(a,'frost',3);gain(b,'frost',3)},m('normal','setup',['shield']));
 N('冷凍郵便','📮',1,S,'自分の凍結を最大9敵へ移す。1枚引く。',(a,b)=>{gain(b,'frost',spend(a,'frost',9));draw(a,1)},m('normal','support'));
 N('氷菓の契約','🍧',0,U,'自分に凍結6。1枚引き、予兆2を得る。',(a)=>{gain(a,'frost',6);draw(a,1);gain(a,'omen',2)},m('normal','setup',['omen']));
 N('氷上の踏み込み','⛸️',1,A,'自分に凍結があれば12、なければ4ダメージ。凍結は消費しない。',(a,b)=>hit(a,b,a.frost>0?12:4),m('normal','payoff'));
 N('冷却発電機','⚡',1,S,'自分の凍結を最大12消費。3点につき魔力1（切り捨て）を得る。',(a)=>mana(a,Math.floor(spend(a,'frost',12)/3)),m('rare','payoff',['energy']));
 N('凍傷の知識','📘',1,R,'以後、カードを引くたび敵に凍結1。',(a)=>rule(a,'draw','frost',1,'enemy'),m('rare','setup',['chain']));
 N('霜壁の交換','🔄',1,S,'自分の凍結と現在の盾を交換する。',(a)=>{const f=a.frost,s=a.shield;spend(a,'frost',f);spend(a,'shield',s);gain(a,'frost',s);gain(a,'shield',f)},m('rare','support',['shield']));
 N('氷河の圧力','🗻',2,A,'敵の凍結の2倍+4ダメージ。敵の凍結を3消費する。',(a,b)=>{const n=b.frost;spend(b,'frost',3);hit(a,b,n*2+4)},m('rare','payoff'));
 N('保存食の魔術','🥫',1,S,'自分に凍結4。捨て札1枚を手札へ戻す。',(a)=>{gain(a,'frost',4);recover(a,1)},m('rare','support',['grave']));
 N('寒波融資','💼',1,S,'自分の借金を最大12減らす。減らした分だけ敵に凍結を与える。',(a,b)=>gain(b,'frost',spend(a,'debt',12)),m('rare','support',['debt']));
 N('冬眠資本','🐻',2,R,'以後、ターン開始時に蓄電4。設置時、自分に凍結9。',(a)=>{rule(a,'start','charge',4);gain(a,'frost',9)},m('epic','setup',['charge']));
 N('融点越え','🌡️',2,S,'自分の熱と凍結を全消費。合計だけ敵に強制ダメージ。',(a,b)=>force(b,spend(a,'heat',a.heat)+spend(a,'frost',a.frost)),m('epic','payoff',['heat']));
 N('凍結決算','📉',2,X,'敵の凍結を全消費。消費量の3倍を敵の借金にする。',(a,b)=>gain(b,'debt',spend(b,'frost',b.frost)*3),m('epic','payoff',['debt']));
 N('氷の身代わり','🗿',2,D,'自分の凍結を全消費し、2倍の盾にする。消費量9以上なら強制ダメージの致死を一度防ぐ。',(a)=>{const n=spend(a,'frost',a.frost);gain(a,'shield',n*2);if(n>=9)a.forceGuard=1},m('epic','support',['shield']));
 N('永久凍土の王','👑',4,X,'双方の凍結を全消費。合計の2倍ダメージ。合計18以上なら敵の次ターン魔力を3減らす。',(a,b)=>{const n=spend(a,'frost',a.frost)+spend(b,'frost',b.frost);hit(a,b,n*2);if(n>=18)gain(b,'tax',3)},m('legend','payoff',['energy']));
}
{
 const m=(rarity,role,tags=[])=>({theme:'charge',rarity,role,tags:['charge',...tags]});
 N('手回し発電','🔧',0,B,'蓄電3を得る。',(a)=>gain(a,'charge',3),m('normal','setup'));
 N('雷の貯金箱','🐷',1,S,'魔力をさらに最大2消費。追加消費1点につき蓄電4を得る。',(a)=>{const n=Math.min(2,a.energy);mana(a,-n);gain(a,'charge',n*4)},m('normal','setup',['energy']));
 N('放電針','⚡',1,A,'蓄電を最大5消費。4+消費量×2ダメージ。',(a,b)=>hit(a,b,4+spend(a,'charge',5)*2),m('normal','payoff'));
 N('感電マッサージ','👐',1,D,'蓄電を最大6消費。消費量だけ回復し、同量の盾を得る。',(a)=>{const n=spend(a,'charge',6);heal(a,n);gain(a,'shield',n)},m('normal','support',['heal','shield']));
 N('漏電契約','🔌',0,U,'蓄電8を得る。自分に強制4ダメージ。',(a)=>{gain(a,'charge',8);force(a,4)},m('normal','setup',['blood']));
 N('磁気回収','🧲',1,S,'蓄電3を消費できれば捨て札2枚、できなければ1枚を手札へ。',(a)=>recover(a,spend(a,'charge',3)===3?2:1),m('normal','support',['grave']));
 N('電磁装甲','🛡️',1,D,'盾5+現在の蓄電（加算上限15）を得る。蓄電は消費しない。',(a)=>gain(a,'shield',5+Math.min(15,a.charge)),m('normal','support',['shield']));
 N('圧電の誓い','💎',1,R,'以後、HPを失うたび蓄電4。',(a)=>rule(a,'hurt','charge',4),m('rare','setup',['blood']));
 N('摩擦発電','🧤',1,R,'以後、通常攻撃を行うたび蓄電2。',(a)=>rule(a,'attack','charge',2),m('rare','setup',['chain']));
 N('逆送電','🔀',1,S,'蓄電を最大12消費。消費量の半分（切り捨て）の魔力を得る。',(a)=>mana(a,Math.floor(spend(a,'charge',12)/2)),m('rare','payoff',['energy']));
 N('落雷請求書','🧾',2,S,'蓄電を全消費。消費量の3倍を敵の借金にする。',(a,b)=>gain(b,'debt',spend(a,'charge',a.charge)*3),m('rare','payoff',['debt']));
 N('短絡思考','🧠',0,U,'蓄電を最大8消費。4点ごとに1枚引く。自分に熱4。',(a)=>{const n=spend(a,'charge',8);draw(a,Math.floor(n/4));gain(a,'heat',4)},m('rare','support',['heat']));
 N('雷鳴の連結','🔗',2,A,'蓄電を最大9消費。消費量3点ごとに4ダメージを1回行う。',(a,b)=>{const n=Math.floor(spend(a,'charge',9)/3);for(let i=0;i<n&&a.hp>0&&b.hp>0;i++)hit(a,b,4)},m('rare','payoff',['chain']));
 N('過充電の心臓','🫀',2,R,'以後、回復するたび蓄電5。設置時、自分に強制5ダメージ。',(a)=>{rule(a,'heal','charge',5);force(a,5)},m('epic','setup',['heal','blood']));
 N('電池泥棒','🥷',1,S,'敵の蓄電を最大12奪う。奪った量が0なら敵に熱6。',(a,b)=>{const n=spend(b,'charge',12);gain(a,'charge',n);if(n===0)gain(b,'heat',6)},m('epic','support',['heat']));
 N('電磁砲の反動','🔫',2,A,'蓄電を全消費。消費量の4倍の貫通ダメージ。自分に消費量と同じ強制ダメージ。',(a,b)=>{const n=spend(a,'charge',a.charge);hit(a,b,n*4,true);force(a,n)},m('epic','payoff',['blood']));
 N('予備電源','🔋',2,X,'蓄電10を消費できれば不死鳥を1回得てHP12回復。足りなければ消費せず蓄電4。',(a)=>{if(a.charge>=10){spend(a,'charge',10);a.guard=1;heal(a,12)}else gain(a,'charge',4)},m('epic','support',['heal']));
 N('雷神の停電','🌩️',4,X,'蓄電を全消費し、消費量の3倍を敵に強制ダメージ。自分の次ターン魔力を3減らす。',(a,b)=>{force(b,spend(a,'charge',a.charge)*3);gain(a,'tax',3)},m('legend','payoff',['energy']));
}
{
 const m=(rarity,role,tags=[])=>({theme:'omen',rarity,role,tags:['omen',...tags]});
 N('路地裏の占い','🔮',0,B,'予兆3を得る。',(a)=>gain(a,'omen',3),m('normal','setup'));
 N('奇数の予言','☯️',1,S,'山札の一番上が奇数コストなら予兆6、他は予兆2。1枚引く。',(a)=>{const id=peekCard(a);gain(a,'omen',id!==null&&cards[id].cost%2===1?6:2);draw(a,1)},m('normal','setup',['numeric']));
 N('偶数の予言','🎴',1,D,'山札の一番上が偶数コストなら盾14、他は盾5。1枚引く。',(a)=>{const id=peekCard(a);gain(a,'shield',id!==null&&cards[id].cost%2===0?14:5);draw(a,1)},m('normal','support',['numeric','shield']));
 N('運命の針','🪡',1,A,'予兆を最大4消費。3+消費量×3ダメージ。',(a,b)=>hit(a,b,3+spend(a,'omen',4)*3),m('normal','payoff'));
 N('予言の代償','👁️',0,U,'自分に強制5ダメージ。予兆7を得る。',(a)=>{force(a,5);gain(a,'omen',7)},m('normal','setup',['blood']));
 N('悪夢の返品','🛍️',1,S,'予兆を最大6消費。同量の毒と熱を自分から取り除く。',(a)=>{const n=spend(a,'omen',6);spend(a,'poison',n);spend(a,'heat',n)},m('normal','support',['poison','heat']));
 N('星読みの休息','🌌',1,D,'予兆を最大5消費。消費量の2倍回復する。',(a)=>heal(a,spend(a,'omen',5)*2),m('normal','support',['heal']));
 N('予言者の手記','📓',1,R,'以後、カードを引くたび予兆1。',(a)=>rule(a,'draw','omen',1),m('rare','setup',['chain']));
 N('不吉な処分','🕯️',1,R,'以後、手札や山札のカードを捨てるたび予兆2。',(a)=>rule(a,'discard','omen',2),m('rare','setup',['grave']));
 N('天気予報改竄','🌦️',1,S,'予兆を最大8消費。消費量だけ敵に熱、自分に蓄電を与える。',(a,b)=>{const n=spend(a,'omen',8);gain(b,'heat',n);gain(a,'charge',n)},m('rare','payoff',['heat','charge']));
 N('予言の前借り','📜',0,U,'予兆10を得る。次の自ターンのドローを2枚減らす。',(a)=>{gain(a,'omen',10);gain(a,'freeze',2)},m('rare','setup',['chain']));
 N('未確定の請求','💌',2,S,'予兆を全消費。敵に消費量の3倍の借金。',(a,b)=>gain(b,'debt',spend(a,'omen',a.omen)*3),m('rare','payoff',['debt']));
 N('分岐する未来','🔱',1,S,'予兆を最大9消費。3点につき1枚引く。消費量が0なら魔力+1。',(a)=>{const n=spend(a,'omen',9);draw(a,Math.floor(n/3));if(n===0)mana(a,1)},m('rare','support',['energy']));
 N('悪夢の実体化','👻',2,S,'予兆を全消費。3点ごとに眷属1（切り捨て）を得る。',(a)=>gain(a,'minions',Math.floor(spend(a,'omen',a.omen)/3)),m('epic','payoff',['summon']));
 N('未来の担保','🔑',2,D,'予兆を最大12消費。消費量の2倍の盾。9以上消費したら強制ダメージの致死を一度防ぐ。',(a)=>{const n=spend(a,'omen',12);gain(a,'shield',n*2);if(n>=9)a.forceGuard=1},m('epic','support',['shield']));
 N('最悪の予報','🌪️',2,S,'予兆を最大8消費。敵に消費量の凍結と、2倍の熱を与える。',(a,b)=>{const n=spend(a,'omen',8);gain(b,'frost',n);gain(b,'heat',n*2)},m('epic','payoff',['frost','heat']));
 N('予言の自己成就','🪞',2,R,'以後、通常攻撃を行うたび予兆3。設置時、予兆4を得る。',(a)=>{rule(a,'attack','omen',3);gain(a,'omen',4)},m('epic','setup',['chain']));
 N('運命の改稿','🖋️',4,X,'予兆を全消費。消費量の2倍を敵に強制ダメージ。同量だけ自分を回復。',(a,b)=>{const n=spend(a,'omen',a.omen);force(b,n*2);heal(a,n)},m('legend','payoff',['heal']));
}
{
 const m=(rarity,role,tags=[])=>({theme:'summon',rarity,role,tags:['summon',...tags]});
 N('紙の使い魔','🕊️',1,B,'眷属2を得る。眷属はターン終了時に数×2攻撃し、1体減る。',(a)=>gain(a,'minions',2),m('normal','setup'));
 N('命の小分け','🩸',0,U,'自分に強制6ダメージ。眷属3を得る。',(a)=>{force(a,6);gain(a,'minions',3)},m('normal','setup',['blood']));
 N('群れの突撃','🐾',1,A,'自分の眷属数×3+3ダメージ。眷属は消費しない。',(a,b)=>hit(a,b,a.minions*3+3),m('normal','payoff'));
 N('使い魔の救護','🩹',1,D,'眷属を最大2消費。1体につきHP5回復。',(a)=>heal(a,spend(a,'minions',2)*5),m('normal','support',['heal']));
 N('使い魔の献身','🛡️',0,D,'眷属1を消費できれば盾10。眷属がいなければ盾2。',(a)=>gain(a,'shield',spend(a,'minions',1)===1?10:2),m('normal','support',['shield']));
 N('餌は手札','🍖',0,U,'左端の手札1枚を捨てる。捨てられたら眷属3を得る。',(a)=>{if(toss(a,1)>0)gain(a,'minions',3)},m('normal','setup',['grave']));
 N('契約更新','🪶',1,S,'眷属1を得る。すでに眷属がいた場合はさらに1枚引く。',(a)=>{const n=a.minions;gain(a,'minions',1);if(n>0)draw(a,1)},m('normal','support',['chain']));
 N('群れの孵化場','🥚',2,R,'以後、自ターン開始時に眷属2を得る。',(a)=>rule(a,'start','minions',2),m('rare','setup'));
 N('葬送の卵','🥚',1,R,'以後、自分のカードを除外するたび眷属1を得る。',(a)=>rule(a,'exile','minions',1),m('rare','setup',['rift']));
 N('群狼の供物','🐺',2,A,'眷属を全消費。1体につき4ダメージを1回ずつ行う。',(a,b)=>{const n=spend(a,'minions',a.minions);for(let i=0;i<n&&a.hp>0&&b.hp>0;i++)hit(a,b,4)},m('rare','payoff',['chain']));
 N('小さな発電所','🏗️',1,S,'眷属を最大3消費。1体につき蓄電4と魔力1を得る。',(a)=>{const n=spend(a,'minions',3);gain(a,'charge',n*4);mana(a,n)},m('rare','payoff',['charge','energy']));
 N('病原の群れ','🦠',1,S,'敵に自分の眷属数と同量の毒を与える。自分にも毒2。',(a,b)=>{gain(b,'poison',a.minions);gain(a,'poison',2)},m('rare','payoff',['poison']));
 N('傭兵未払い','💸',0,U,'眷属5を得る。自分に借金15。',(a)=>{gain(a,'minions',5);gain(a,'debt',15)},m('rare','setup',['debt']));
 N('群れの反抗','📢',2,S,'自分と敵の眷属数を交換する。その後、自分に眷属2。',(a,b)=>{const x=a.minions,y=b.minions;spend(a,'minions',x);spend(b,'minions',y);gain(a,'minions',y+2);gain(b,'minions',x)},m('epic','support'));
 N('神託の巣','🪺',2,R,'以後、回復するたび眷属2。設置時、予兆4。',(a)=>{rule(a,'heal','minions',2);gain(a,'omen',4)},m('epic','setup',['heal','omen']));
 N('餌不足の進化','🦎',2,S,'山札を上から最大4枚除外。1枚につき眷属2、裂隙1を得る。',(a)=>{const n=mill(a,4,true);gain(a,'minions',n*2);gain(a,'rift',n)},m('epic','setup',['rift']));
 N('群れを残す遺言','📜',2,X,'自分のHPを1にする。失ったHP4ごとに眷属1を得る。端数は切り捨て。',(a)=>{const n=Math.max(0,a.hp-1);setHP(a,1);gain(a,'minions',Math.floor(n/4))},m('epic','setup',['blood']));
 N('百鬼の夜明け','🌙',4,X,'眷属を全消費。1体につき敵に強制5ダメージ、自分にHP2回復。',(a,b)=>{const n=spend(a,'minions',a.minions);force(b,n*5);heal(a,n*2)},m('legend','payoff',['heal']));
}
{
 const m=(rarity,role,tags=[])=>({theme:'rift',rarity,role,tags:['rift',...tags]});
 N('小さな穴','🕳️',0,B,'裂隙3を得る。',(a)=>gain(a,'rift',3),m('normal','setup'));
 N('記憶の燃料','📼',0,U,'左端の手札1枚を永久除外。除外できたら裂隙6と魔力1を得る。',(a)=>{if(toss(a,1,true)>0){gain(a,'rift',6);mana(a,1)}},m('normal','setup',['energy']));
 N('穴あきの槍','🔱',1,A,'裂隙を最大4消費。消費量×3の貫通ダメージ。',(a,b)=>hit(a,b,spend(a,'rift',4)*3,true),m('normal','payoff'));
 N('裏側の避難所','🚪',1,D,'裂隙を最大5消費。消費量×3の盾を得る。',(a)=>gain(a,'shield',spend(a,'rift',5)*3),m('normal','support',['shield']));
 N('忘却のしおり','🔖',1,S,'裂隙3を消費できれば除外札1枚を手札へ。足りなければ消費せず裂隙2。',(a)=>{if(a.rift>=3){spend(a,'rift',3);recover(a,1,'exile')}else gain(a,'rift',2)},m('normal','support'));
 N('隙間からの毒','🧪',1,S,'裂隙を最大6消費。消費量だけ敵に毒。',(a,b)=>gain(b,'poison',spend(a,'rift',6)),m('normal','payoff',['poison']));
 N('穴掘りの代償','⛏️',0,U,'自分に強制5ダメージ。裂隙7を得る。',(a)=>{force(a,5);gain(a,'rift',7)},m('normal','setup',['blood']));
 N('忘却の研究所','🔬',1,R,'以後、自分のカードを除外するたび裂隙2。',(a)=>rule(a,'exile','rift',2),m('rare','setup'));
 N('裂け目の書庫','📚',1,S,'山札上から3枚を除外。除外数だけ裂隙を得る。その後2枚引く。',(a)=>{gain(a,'rift',mill(a,3,true));draw(a,2)},m('rare','setup',['chain']));
 N('隔離された借金','🗄️',1,S,'裂隙を最大10消費。消費量の3倍まで自分の借金を消す。',(a)=>spend(a,'debt',spend(a,'rift',10)*3),m('rare','support',['debt']));
 N('裏面の電池','🔋',1,S,'裂隙を最大8消費。同量の蓄電と、半分（切り捨て）の魔力を得る。',(a)=>{const n=spend(a,'rift',8);gain(a,'charge',n);mana(a,Math.floor(n/2))},m('rare','payoff',['charge','energy']));
 N('真空斬り','🌪️',2,A,'裂隙を全消費。消費量×2+自分の除外札枚数×2ダメージ。',(a,b)=>hit(a,b,spend(a,'rift',a.rift)*2+a.exile.length*2),m('rare','payoff'));
 N('隠れた出入口','🪟',1,S,'左端の手札1枚を除外し、捨て札の末尾2枚を手札へ戻す。',(a)=>{toss(a,1,true);recover(a,2)},m('rare','support',['grave']));
 N('存在証明','🪪',2,D,'裂隙を最大10消費。消費量×2回復。8以上消費なら不死鳥を1回得る。',(a)=>{const n=spend(a,'rift',10);heal(a,n*2);if(n>=8)a.guard=1},m('epic','support',['heal']));
 N('次元の仕送り','📦',2,S,'裂隙を全消費。3点ごとに眷属1（切り捨て）。除外札1枚を手札へ。',(a)=>{gain(a,'minions',Math.floor(spend(a,'rift',a.rift)/3));recover(a,1,'exile')},m('epic','payoff',['summon']));
 N('過去を食う門','🌀',2,R,'以後、自分のカードを捨てるたび裂隙1。設置時、自分に借金8。',(a)=>{rule(a,'discard','rift',1);gain(a,'debt',8)},m('epic','setup',['grave','debt']));
 N('存在の差し押さえ','📛',2,X,'裂隙を最大12消費。4点ごとに敵の山札を上から1枚永久除外。除外1枚につき敵に強制6。',(a,b)=>{const n=Math.floor(spend(a,'rift',12)/4);force(b,mill(b,n,true)*6)},m('epic','payoff'));
 N('空白の終着点','🌌',4,X,'裂隙を全消費。消費量×3を敵に強制ダメージ。自分の残り手札もすべて永久除外する。',(a,b)=>{force(b,spend(a,'rift',a.rift)*3);toss(a,a.hand.length,true)},m('legend','payoff',['chain']));
}
{
 const m=(rarity,role,tags=[])=>({theme:'numeric',rarity,role,tags:['numeric',...tags]});
 const prime=isPrimeInteger;
 const sum=n=>String(Math.max(0,Math.floor(n))).split('').reduce((v,d)=>v+Number(d),0);
 N('端数の配当','🪙',0,D,'自分の現在HPの一の位と同量だけ回復する。',(a)=>heal(a,a.hp%10),m('normal','support',['heal']));
 N('偶奇の握手','🤝',1,S,'双方のHPの偶奇が同じなら自分に盾12。違うなら敵に強制8。',(a,b)=>{if(a.hp%2===b.hp%2)gain(a,'shield',12);else force(b,8)},m('normal','payoff',['shield']));
 N('四捨五入の暴君','🔢',1,S,'敵HPを最も近い10の倍数へ変更。端数5以上は切り上げ。最大HPは超えない。',(a,b)=>setHP(b,Math.round(b.hp/10)*10),m('normal','support'));
 N('剰余の剣','⚔️',1,A,'3+敵HPを7で割った余り×3ダメージ。',(a,b)=>hit(a,b,3+(b.hp%7)*3),m('normal','payoff'));
 N('三拍子の守り','🥁',1,D,'盾5。双方のHPを3で割った余りが同じなら、さらに盾12。',(a,b)=>gain(a,'shield',5+(a.hp%3===b.hp%3?12:0)),m('normal','support',['shield']));
 N('素数の貯蓄','🏦',1,S,'自分のHPが素数なら予兆5と魔力1。素数でなければ蓄電3。',(a)=>{if(prime(a.hp)){gain(a,'omen',5);mana(a,1)}else gain(a,'charge',3)},m('normal','setup',['omen','charge']));
 N('桁和の針','📍',1,A,'敵HPの各桁の数字の合計+2ダメージ。',(a,b)=>hit(a,b,sum(b.hp)+2),m('normal','payoff'));
 N('幸運の七','🍀',1,S,'自分のHPが7の倍数なら3枚、違うなら1枚引く。',(a)=>draw(a,a.hp%7===0?3:1),m('rare','support',['chain']));
 N('十進の避難','🛟',1,D,'自分HPを10の倍数へ切り捨てる。失ったHPの4倍の盾。HP10未満なら死亡。',(a)=>{const n=a.hp%10;setHP(a,a.hp-n);gain(a,'shield',n*4)},m('rare','setup',['blood','shield']));
 N('平均という暴力','⚖️',2,X,'双方の現在HPを、両者の現在HPの平均（切り捨て）へ変更。各最大HPまで。',(a,b)=>{const n=Math.floor((a.hp+b.hp)/2);setHP(a,n);setHP(b,n)},m('rare','support',['blood']));
 N('平方根の診断','√',2,S,'敵HPを「現在HPの平方根×3」の切り上げ値へ変更。HPが増える場合もある。',(a,b)=>setHP(b,Math.ceil(Math.sqrt(b.hp)*3)),m('rare','payoff'));
 N('対称な傷','🩸',1,A,'自分の失ったHPが偶数なら6ダメージを2回。奇数なら敵に強制9。',(a,b)=>{if((a.max-a.hp)%2===0){for(let i=0;i<2&&a.hp>0&&b.hp>0;i++)hit(a,b,6)}else force(b,9)},m('rare','payoff',['blood','chain']));
 N('桁の鏡','🪞',2,X,'敵の現在HPの数字を逆順にしてHPを変更する。最大HPは超えない。',(a,b)=>setHP(b,Number(String(b.hp).split('').reverse().join(''))),m('rare','support'));
 N('最大公約の盾','🛡️',2,D,'双方の現在HPの最大公約数×3の盾を得る。盾の獲得上限60。',(a,b)=>{let x=a.hp,y=b.hp;while(y){const t=x%y;x=y;y=t}gain(a,'shield',Math.min(60,x*3))},m('epic','payoff',['shield']));
 N('一桁への帰還','↩️',2,X,'自分のHPを一の位へ変更し、失ったHPだけ敵に強制ダメージ。一の位0なら自分も死亡。',(a,b)=>{const n=a.hp-a.hp%10;setHP(a,a.hp%10);force(b,n)},m('epic','payoff',['blood']));
 N('素数の祝祭','🎉',2,S,'双方のHPが素数なら敵に強制29。片方だけなら自分を13回復。両方違うなら双方に強制3。',(a,b)=>{const x=prime(a.hp),y=prime(b.hp);if(x&&y)force(b,29);else if(x||y)heal(a,13);else{force(a,3);force(b,3)}},m('epic','payoff',['heal','blood']));
 N('端数の回収業者','🧹',1,S,'双方のHPを一の位ぶん切り下げ、合計減少量だけ魔力を得る。HP10未満は死亡。',(a,b)=>{const x=a.hp%10,y=b.hp%10;setHP(a,a.hp-x);setHP(b,b.hp-y);mana(a,x+y)},m('epic','setup',['energy','blood']));
 N('計算不能の証明','∞',4,X,'双方のHPが同じなら敵HPを1にする。違うなら双方HPを小さい方にそろえる。',(a,b)=>{if(a.hp===b.hp)setHP(b,1);else{const n=Math.min(a.hp,b.hp);setHP(a,n);setHP(b,n)}},m('legend','payoff',['blood']));
}
{
 const m=(rarity,role,tags=[])=>({theme:'energy',rarity,role,tags:['energy',...tags]});
 N('空財布の魔術','👛',0,S,'今の魔力が0なら魔力3。残っているなら自分に借金6を負い、魔力1。',(a)=>{if(a.energy===0)mana(a,3);else{gain(a,'debt',6);mana(a,1)}},m('normal','setup',['debt']));
 N('小銭の刃','🗡️',1,A,'支払い後の魔力が0なら14、残っていれば5ダメージ。',(a,b)=>hit(a,b,a.energy===0?14:5),m('normal','payoff'));
 N('未使用の防壁','🧱',1,D,'支払い後の魔力1点につき盾4。魔力は消費しない。',(a)=>gain(a,'shield',a.energy*4),m('normal','support',['shield']));
 N('先払い領収書','🧾',0,U,'今の魔力を最大3消費。消費量+1を次ターンの追加魔力にする。',(a)=>{const n=Math.min(3,a.energy);mana(a,-n);gain(a,'boost',n+1)},m('normal','setup'));
 N('魔力の両替','💱',1,S,'自分の蓄電を最大6消費。消費量の半分（切り捨て）の魔力と、1枚ドロー。',(a)=>{mana(a,Math.floor(spend(a,'charge',6)/2));draw(a,1)},m('normal','support',['charge']));
 N('赤字の買い物','🛒',0,U,'魔力2を得る。次ターンの魔力を2減らす。',(a)=>{mana(a,2);gain(a,'tax',2)},m('normal','setup'));
 N('余り火','🕯️',1,S,'支払い後の魔力の2倍だけ敵に熱を与える。自分にも熱2。',(a,b)=>{gain(b,'heat',a.energy*2);gain(a,'heat',2)},m('normal','payoff',['heat']));
 N('カード利用明細','📒',1,R,'以後、自分がカードを捨てるたび魔力1。手札や山札からの廃棄に反応。',(a)=>rule(a,'discard','mana',1),m('rare','setup',['grave']));
 N('元気の配当','💚',1,R,'以後、自分が回復するたび魔力1。',(a)=>rule(a,'heal','mana',1),m('rare','setup',['heal']));
 N('赤字決算砲','📉',2,A,'支払い後の魔力が0なら24、残っていれば8ダメージ。自分に借金8。',(a,b)=>{hit(a,b,a.energy===0?24:8);gain(a,'debt',8)},m('rare','payoff',['debt']));
 N('逆張り投資','📈',1,S,'自分の魔力没収量を最大4減らす。減らした1点につき予兆3を得る。',(a)=>gain(a,'omen',spend(a,'tax',4)*3),m('rare','support',['omen']));
 N('財布の交換','🔄',1,X,'支払い後、自分と敵の現在の魔力を交換する。次ターン開始時は通常どおり補充。',(a,b)=>{const x=a.energy,y=b.energy;mana(a,y-x);mana(b,x-y)},m('rare','support'));
 N('刻限の追い込み','⌚',1,S,'このターンに既に4枚以上使っていれば魔力3と1枚ドロー。未満なら1枚ドローのみ。',(a)=>{if(a.played>=4)mana(a,3);draw(a,1)},m('rare','support',['chain']));
 N('魔力の退職金','🧳',2,X,'支払い後の魔力を全消費。1点につきHP3回復、盾3を得る。',(a)=>{const n=a.energy;mana(a,-n);heal(a,n*3);gain(a,'shield',n*3)},m('epic','payoff',['heal','shield']));
 N('借りた未来の請求','⏳',1,S,'自分の次ターン追加魔力を全消費。1点につき敵に強制5ダメージ。',(a,b)=>force(b,spend(a,'boost',a.boost)*5),m('epic','payoff'));
 N('魔力の寸止め','✋',0,S,'今の魔力を最大1まで減らす。減らした1点につき蓄電3を得る。',(a)=>{const n=Math.max(0,a.energy-1);mana(a,-n);gain(a,'charge',n*3)},m('epic','setup',['charge']));
 N('命で釣銭','🩸',0,U,'自分の現在HPの4分の1（切り捨て）を失う。HP4消費ごとに魔力1、さらに2枚引く。',(a)=>{const n=Math.floor(a.hp/4);setHP(a,a.hp-n);mana(a,Math.floor(n/4));draw(a,2)},m('epic','setup',['blood','chain']));
 N('魔力破産宣言','💥',3,X,'支払い後の自分と敵の魔力を全て0にする。合計消費魔力×6を敵に強制ダメージ。',(a,b)=>{const n=a.energy+b.energy;mana(a,-a.energy);mana(b,-b.energy);force(b,n*6)},m('legend','payoff'));
}

const COMBOS_B=[
 {name:'蒸気で借金返済',theme:'heat',cards:['炉心点火','氷漬けの前借り','蒸気タービン'],note:'熱と凍結の両方を抱えてから相殺し、ペア数を魔力へ変える。次ターンの自傷と魔力減少を避ける。'},
 {name:'燃やして保険金',theme:'heat',cards:['損失繰越','燃料は我が身','熱暴走','損害賠償'],note:'熱暴走の反動もHP損失として記録。自傷を追加の強制ダメージに変換する。'},
 {name:'寒波を融資にする',theme:'frost',cards:['氷漬けの前借り','冷凍郵便','凍結決算'],note:'自分に生じる凍結を敵へ移し、さらに借金へ変換。先に得た魔力はそのまま。'},
 {name:'盾を凍らせて撃つ',theme:'frost',cards:['過剰防衛','霜壁の交換','融点越え'],note:'大量の盾を凍結に交換して融点越えの弾薬にする。盾が消えるため使う順序が大切。'},
 {name:'痛みを電池に',theme:'charge',cards:['圧電の誓い','血の供物','漏電契約','電磁砲の反動'],note:'自傷のたび蓄電を増やし、貯めた電力で貫通射撃。反動のHP消費にも注意。'},
 {name:'充電から魔力へ',theme:'charge',cards:['手回し発電','雷の貯金箱','逆送電','ゼロ除算'],note:'魔力を蓄電として一時保存し、必要量だけ戻す。ゼロ除算は支払い後0の状態で。'},
 {name:'予兆をひなに変える',theme:'omen',cards:['予言者の手記','星の契約','分岐する未来','悪夢の実体化'],note:'ドローで予兆が増える。貯めた予兆を眷属へ変えるか、次のドローに回すかを選ぶ。'},
 {name:'悪夢の天気予報',theme:'omen',cards:['予言の前借り','最悪の予報','凍結決算'],note:'予兆を敵の熱と凍結へ変え、凍結をさらに借金に変換する。敵の次ターンには熱と借金の両方が迫る。'},
 {name:'未払いの傭兵団',theme:'summon',cards:['傭兵未払い','債権譲渡','群狼の供物'],note:'借金で雇った眷属を連続攻撃に使う。返済前に債権譲渡を使えば代償も敵へ移せる。'},
 {name:'回復するほど増える',theme:'summon',cards:['神託の巣','再生の泉','使い魔の救護','百鬼の夜明け'],note:'回復を眷属の補充に変換し、眷属を回復や強制ダメージへ再利用する。'},
 {name:'忘却の循環',theme:'rift',cards:['忘却の研究所','裂け目の書庫','忘却のしおり','忘却の軍勢'],note:'山札の除外で裂隙を蓄えつつ、必要な除外札を回収。回収すると除外枚数の火力は下がる。'},
 {name:'存在を盾に換金',theme:'rift',cards:['記憶の燃料','穴掘りの代償','裏側の避難所','盾の処刑'],note:'手札とHPを裂隙へ変換し、裂隙を盾、盾を強制ダメージへつなぐ。'},
 {name:'平均のあとに証明',theme:'numeric',cards:['平均という暴力','計算不能の証明','奇数禁止令'],note:'平均で双方のHPが一致すれば、計算不能の証明で敵HPを1へ。最大HP差で一致しない場合は成立しない。'},
 {name:'端数の二重利用',theme:'numeric',cards:['損失繰越','十進の避難','盾の処刑','損害賠償'],note:'自分の一の位を捨てて盾を4倍獲得。盾と損失記録を別々の攻撃に使える。'},
 {name:'財布を空にする技術',theme:'energy',cards:['魔力の寸止め','小銭の刃','空財布の魔術'],note:'魔力を1に整えて小銭の刃を強化。空になったら空財布の魔術で再始動する。'},
 {name:'前借りの踏み倒し',theme:'energy',cards:['赤字の買い物','逆張り投資','未確定の請求'],note:'次ターンの魔力減少を予兆に換え、予兆を敵の借金へ変える。'}
];
const PRESETS_B=[
 {name:'炉心暴走',theme:'heat',core:['炉心点火','焼却炉の呼吸','冷却弁','熱暴走','燃料は我が身','融解会計','星を燃やす炉','損失繰越'],note:'熱を抱えるほど大火力。次ターンに持ち越す熱は冷却か転売で処理。'},
 {name:'氷点融資',theme:'frost',core:['氷漬けの前借り','冷凍郵便','冷却発電機','氷河の圧力','凍結決算','氷の身代わり','永久凍土の王','蒸気タービン'],note:'自分への凍結を魔力・盾・敵の借金へ変え、行動不能を防ぐ。'},
 {name:'圧電レールガン',theme:'charge',core:['手回し発電','漏電契約','圧電の誓い','摩擦発電','逆送電','電磁砲の反動','予備電源','雷神の停電'],note:'被ダメージと連続攻撃で充電し、一撃のために蓄電を管理。'},
 {name:'運命の編集者',theme:'omen',core:['路地裏の占い','予言者の手記','予言の前借り','分岐する未来','悪夢の実体化','未来の担保','運命の改稿','星の契約'],note:'引くほど予兆が増える。手札・眷属・回復の三方向へ分岐。'},
 {name:'使い魔金融',theme:'summon',core:['紙の使い魔','餌は手札','群れの孵化場','傭兵未払い','群狼の供物','神託の巣','百鬼の夜明け','債権譲渡'],note:'眷属を残せば継続攻撃、消費すれば今すぐ大効果。借金の処理も忘れずに。'},
 {name:'忘却の回廊',theme:'rift',core:['小さな穴','記憶の燃料','忘却のしおり','忘却の研究所','裂け目の書庫','真空斬り','空白の終着点','忘却の軍勢'],note:'除外を資源にする編成。山札を削りすぎず、除外札の回収で持久戦にも対応。'},
 {name:'数学の暴君',theme:'numeric',core:['四捨五入の暴君','剰余の剣','素数の貯蓄','十進の避難','平均という暴力','桁の鏡','計算不能の証明','素数裁判'],note:'HPの偶奇、桁、素数を操作。数字を変える順序がコンボの成否を決める。'},
 {name:'残高ゼロの王',theme:'energy',core:['空財布の魔術','小銭の刃','赤字の買い物','逆張り投資','刻限の追い込み','魔力の寸止め','魔力破産宣言','ゼロ除算'],note:'魔力が多い時と0の時で技を使い分ける。支払い後の残高を確認して撃つ。'}
];
