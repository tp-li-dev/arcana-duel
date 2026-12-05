/* 百花繚乱篇 slayer-1 (神殺し・一体型・序盤〜中盤を回す): 100 cards, edition 'wave'.
 * 28 normal / 27 rare / 22 epic / 18 legend (UR) / 5 mythic (LR).
 * Focus: one-card plans. Each card marks sin (罪) on the foe and cashes it in the same effect
 * (神罰 / 固定ダメージ / 盾・回復), strips the foe's 軽減% and shield to add damage, or summons
 * while smiting. Legend and mythic cards scale harder with the foe's sin, resist and shield.
 * Only CONTRACT.md helpers are used (gain, spend, smite, hit, force, heal, payLife, summon, growMax).
 * No recursion, no new fighter fields. Every variable term is capped with Math.min and in the text.
 * Fixed damage per card stays <=130 (mythic); numbers are draft values for PM tuning.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('slayer','罪火の一打','🔥',1,A,'敵に罪1を刻み、神罰（基礎2）。',(a,b)=>{gain(b,'sin',1);smite(a,b,2,2);},'normal','setup',['sin','smite']);
 add('slayer','解軽の刃','🗡️',1,A,'敵の軽減を全て剥ぎ、剥いだ軽減10％につき+1ダメージ（最大+6）。3ダメージ。',(a,b)=>{const c=spend(b,'resist',b.resist);hit(a,b,3+Math.min(6,Math.floor(c/10)));},'normal','payoff',['resist','attack']);
 add('slayer','聖罪の札','🃏',0,S,'敵に罪1を刻み、盾2。',(a,b)=>{gain(b,'sin',1);gain(a,'shield',2);},'normal','setup',['sin','shield']);
 add('slayer','神印の鈴','🔔',2,S,'精霊1体を召喚。敵に罪2を刻み、神罰（基礎1）。',(a,b)=>{summon(a,'spirit',1);gain(b,'sin',2);smite(a,b,1,2);},'normal','setup',['summon','sin','smite']);
 add('slayer','罪縄の矢','🏹',2,A,'敵に罪2を刻む。貫通3ダメージ。',(a,b)=>{gain(b,'sin',2);hit(a,b,3,true);},'normal','setup',['sin','pierce']);
 add('slayer','盾割りの鉄槌','🔨',2,A,'敵の盾を4剥ぎ、剥いだ量の固定ダメージ（最大8）。',(a,b)=>{force(b,Math.min(8,spend(b,'shield',4)));},'normal','payoff',['shield','force']);
 add('slayer','聖水の洗礼','💧',1,S,'敵の罪を全て消費し、消費量1につきHP1回復（最大6）。',(a,b)=>{heal(a,Math.min(6,spend(b,'sin',b.sin)));},'normal','payoff',['sin','heal']);
 add('slayer','軽減の鎖','⛓️',1,S,'敵の軽減を10％剥ぐ。自分に盾3。',(a,b)=>{spend(b,'resist',10);gain(a,'shield',3);},'normal','support',['resist','shield']);
 add('slayer','神殺しの火花','✨',0,A,'敵に罪1を刻み、2ダメージ。',(a,b)=>{gain(b,'sin',1);hit(a,b,2);},'normal','setup',['sin','attack']);
 add('slayer','幻影の祓い','👁️',2,S,'不死者1体を召喚。敵の罪1につきHP1回復（最大4）。敵に罪1を刻む。',(a,b)=>{summon(a,'undead',1);heal(a,Math.min(4,b.sin));gain(b,'sin',1);},'normal','setup',['summon','sin','heal']);
 add('slayer','砕けぬ誓い','🧱',2,D,'敵の罪1につき装甲1（最大5）。盾3。',(a,b)=>{gain(a,'armor',Math.min(5,b.sin));gain(a,'shield',3);},'normal','payoff',['sin','armor','shield']);
 add('slayer','祈る鋼の兵','🧎',2,D,'機械兵1体を召喚。盾3。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',3);},'normal','setup',['summon','shield']);
 add('slayer','神裁の矢尻','🏹',3,A,'敵の盾を2剥ぐ。敵に罪2を刻み、神罰（基礎3）。',(a,b)=>{spend(b,'shield',2);gain(b,'sin',2);smite(a,b,3,2);},'normal','payoff',['shield','sin','smite']);
 add('slayer','罪祓いの歌','🎵',2,S,'敵の罪を2消費し、消費量×2のHP回復。',(a,b)=>{heal(a,spend(b,'sin',2)*2);},'normal','payoff',['sin','heal']);
 add('slayer','竜の子守歌','🐣',3,S,'竜1体を召喚。HP3回復。',(a,b)=>{summon(a,'dragon',1);heal(a,3);},'normal','setup',['summon','heal','dragon']);
 add('slayer','聖血の誓紙','🩸',0,S,'自分のHPを1支払う（1未満にはならない）。敵に罪2を刻む。',(a,b)=>{payLife(a,1);gain(b,'sin',2);},'normal','setup',['lifecost','sin']);
 add('slayer','小さな神罰','⚡',1,A,'敵に罪1を刻み、神罰（基礎1）。装甲1。',(a,b)=>{gain(b,'sin',1);smite(a,b,1,2);gain(a,'armor',1);},'normal','setup',['sin','smite','armor']);
 add('slayer','鎖の盾','🪢',2,D,'敵の罪1につき盾2（最大8）。盾1。',(a,b)=>{gain(a,'shield',1+Math.min(8,b.sin*2));},'normal','payoff',['sin','shield']);
 add('slayer','剥軽の一閃','🌀',2,A,'敵の軽減を全て剥ぎ、剥いだ軽減5％につき+1ダメージ（最大+8）。2ダメージ貫通。',(a,b)=>{const c=spend(b,'resist',b.resist);hit(a,b,2+Math.min(8,Math.floor(c/5)),true);},'normal','payoff',['resist','pierce']);
 add('slayer','罪吸いの指先','👆',1,S,'敵の罪を全て消費し、消費量と同じ盾を得る（最大8）。',(a,b)=>{gain(a,'shield',Math.min(8,spend(b,'sin',b.sin)));},'normal','payoff',['sin','shield']);
 add('slayer','聖域の見張り','🗿',3,D,'不死者2体を召喚。盾2。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',2);},'normal','setup',['summon','shield','undead']);
 add('slayer','狩猟の合図','🎺',2,A,'幻獣2体を召喚。敵に罪1を刻み、2ダメージ。',(a,b)=>{summon(a,'beast',2);gain(b,'sin',1);hit(a,b,2);},'normal','setup',['summon','sin','attack']);
 add('slayer','刻印の罠','🕸️',1,S,'敵に罪2を刻む。敵の盾を2剥ぐ。',(a,b)=>{gain(b,'sin',2);spend(b,'shield',2);},'normal','setup',['sin','shield']);
 add('slayer','白い閃光','⚪',2,A,'敵の軽減を5％剥ぐ。6ダメージ。',(a,b)=>{spend(b,'resist',5);hit(a,b,6);},'normal','setup',['resist','attack']);
 add('slayer','生贄の鐘・真','🛎️',0,S,'自分のHPを2支払う（1未満にはならない）。敵に罪3を刻む。',(a,b)=>{payLife(a,2);gain(b,'sin',3);},'normal','setup',['lifecost','sin']);
 add('slayer','神殺しの呼び声','📣',3,S,'精霊1体と幻獣1体を召喚。敵に罪2を刻む。',(a,b)=>{summon(a,'spirit',1);summon(a,'beast',1);gain(b,'sin',2);},'normal','setup',['summon','sin']);
 add('slayer','罪の見習い','📖',1,S,'敵に罪2を刻み、HP2回復。',(a,b)=>{gain(b,'sin',2);heal(a,2);},'normal','setup',['sin','heal']);
 add('slayer','聖鉄の見張り','🪖',3,D,'機械兵1体を召喚。装甲2。敵の罪1につき盾1（最大4）。',(a,b)=>{summon(a,'machine',1);gain(a,'armor',2);gain(a,'shield',Math.min(4,b.sin));},'normal','payoff',['summon','armor','sin']);

 // ---- rare 27 (cost 0-4) ----
 add('slayer','神罰の号令','📯',2,A,'敵に罪2を刻み、神罰（基礎3）。貫通2ダメージ。',(a,b)=>{gain(b,'sin',2);smite(a,b,3,2);hit(a,b,2,true);},'rare','setup',['sin','smite','pierce']);
 add('slayer','剥奪の刃','🗡️',3,A,'敵の盾と軽減を全て剥ぐ。剥いだ軽減10％につき+1ダメージ（最大+10）。3ダメージ。',(a,b)=>{spend(b,'shield',b.shield);const c=spend(b,'resist',b.resist);hit(a,b,3+Math.min(10,Math.floor(c/10)));},'rare','payoff',['shield','resist','attack']);
 add('slayer','罪喰いの獣','🐺',2,A,'幻獣1体を召喚。敵の罪を全て消費し、消費量×2の固定ダメージ（最大12）。',(a,b)=>{summon(a,'beast',1);force(b,Math.min(12,spend(b,'sin',b.sin)*2));},'rare','payoff',['summon','sin','force']);
 add('slayer','聖罪の大鐘','🔔',3,S,'敵に罪3を刻み、HP4回復。盾3。',(a,b)=>{gain(b,'sin',3);heal(a,4);gain(a,'shield',3);},'rare','setup',['sin','heal','shield']);
 add('slayer','不死の審問','⚖️',2,S,'不死者2体を召喚。敵に罪2を刻む。',(a,b)=>{summon(a,'undead',2);gain(b,'sin',2);},'rare','setup',['summon','sin','undead']);
 add('slayer','神殺しの盾突き','🛡️',2,A,'敵の盾を全て消費し、消費量の貫通ダメージ（最大10＋攻撃力）。盾2。',(a,b)=>{hit(a,b,Math.min(10,spend(b,'shield',b.shield)),true);gain(a,'shield',2);},'rare','payoff',['shield','pierce']);
 add('slayer','竜の審判鎖','⛓️',4,A,'竜1体を召喚。敵に罪4を刻み、神罰（基礎3）。',(a,b)=>{summon(a,'dragon',1);gain(b,'sin',4);smite(a,b,3,2);},'rare','setup',['summon','sin','smite','dragon']);
 add('slayer','軽減の墓標','🪦',3,D,'敵の軽減を全て剥ぐ。剥いだ軽減10％につき装甲1（最大6）。盾4。',(a,b)=>{const c=spend(b,'resist',b.resist);gain(a,'armor',Math.min(6,Math.floor(c/10)));gain(a,'shield',4);},'rare','payoff',['resist','armor']);
 add('slayer','神殺しの弾丸','🎯',1,A,'敵に罪1を刻み、貫通4ダメージ。',(a,b)=>{gain(b,'sin',1);hit(a,b,4,true);},'rare','setup',['sin','pierce']);
 add('slayer','天使の罪祓い','👼',3,S,'精霊1体を召喚。敵の罪を全て消費し、消費量1につきHP1回復（最大8）。',(a,b)=>{summon(a,'spirit',1);heal(a,Math.min(8,spend(b,'sin',b.sin)));},'rare','payoff',['summon','sin','heal']);
 add('slayer','血印の祭壇','🩸',2,D,'自分のHPを3支払う（1未満にはならない）。支払った量×3の盾を得る。',(a,b)=>{const paid=payLife(a,3);gain(a,'shield',paid*3);},'rare','payoff',['lifecost','shield']);
 add('slayer','罪の吸引','🧲',1,S,'敵の罪を最大3消費し、消費量の固定ダメージ。',(a,b)=>{force(b,spend(b,'sin',3));},'rare','payoff',['sin','force']);
 add('slayer','鉄鎖の番人','🤖',4,D,'機械兵1体を召喚。装甲3。敵の軽減を全て剥ぐ。',(a,b)=>{summon(a,'machine',1);gain(a,'armor',3);spend(b,'resist',b.resist);},'rare','setup',['summon','armor','resist']);
 add('slayer','聖灰の守り','🌫️',1,D,'敵の罪1につき盾2（最大6）。装甲1。',(a,b)=>{gain(a,'shield',Math.min(6,b.sin*2));gain(a,'armor',1);},'rare','payoff',['sin','shield','armor']);
 add('slayer','怨嗟の一撃','😈',2,A,'敵に罪2を刻み、敵の罪×2の貫通ダメージ（最大12）。',(a,b)=>{gain(b,'sin',2);hit(a,b,Math.min(12,b.sin*2),true);},'rare','payoff',['sin','pierce']);
 add('slayer','祝詞の盾','🪄',3,D,'神罰（基礎2）を撃つ。その後、盾8。',(a,b)=>{smite(a,b,2,2);gain(a,'shield',8);},'rare','payoff',['smite','shield']);
 add('slayer','幻獣の咆哮','🦁',3,A,'幻獣2体を召喚。敵の盾を全て消費し、消費量の固定ダメージ（最大15）。',(a,b)=>{summon(a,'beast',2);force(b,Math.min(15,spend(b,'shield',b.shield)));},'rare','payoff',['summon','shield','force']);
 add('slayer','祓いの供物','🍯',4,S,'自分のHPを4支払う（1未満にはならない）。支払った量と同じ罪を敵に刻む。',(a,b)=>{const paid=payLife(a,4);gain(b,'sin',paid);},'rare','setup',['lifecost','sin']);
 add('slayer','白い羽ばたき','🕊️',2,S,'敵の軽減を20％剥ぐ。自分に軽減10％。',(a,b)=>{spend(b,'resist',20);gain(a,'resist',10);},'rare','support',['resist']);
 add('slayer','墓守の聖句','📖',3,S,'不死者1体を召喚。敵の罪を全て消費し、消費量×2の盾（最大16）。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',Math.min(16,spend(b,'sin',b.sin)*2));},'rare','payoff',['summon','sin','shield']);
 add('slayer','竜鱗の盾','🐲',4,D,'竜1体を召喚。盾6。装甲2。',(a,b)=>{summon(a,'dragon',1);gain(a,'shield',6);gain(a,'armor',2);},'rare','setup',['summon','shield','armor','dragon']);
 add('slayer','神罰の矢雨','🌧️',4,A,'敵に罪3を刻み、神罰（基礎2）。敵の盾を全て消費。',(a,b)=>{gain(b,'sin',3);smite(a,b,2,2);spend(b,'shield',b.shield);},'rare','payoff',['sin','smite','shield']);
 add('slayer','罪濁りの酒','🍶',1,S,'敵に罪2を刻む。自分のHPを1支払う（1未満にはならない）。',(a,b)=>{gain(b,'sin',2);payLife(a,1);},'rare','setup',['sin','lifecost']);
 add('slayer','殉教の壁','🧱',3,D,'自分のHPを2支払う（1未満にはならない）。支払った量×4の盾（最大16）。',(a,b)=>{const paid=payLife(a,2);gain(a,'shield',Math.min(16,paid*4));},'rare','payoff',['lifecost','shield']);
 add('slayer','刻印の幻獣','🐗',2,A,'幻獣1体を召喚。敵に罪2を刻み、貫通3ダメージ。',(a,b)=>{summon(a,'beast',1);gain(b,'sin',2);hit(a,b,3,true);},'rare','setup',['summon','sin','pierce']);
 add('slayer','軽減奪いの矢','🏹',0,A,'敵の軽減を15％剥ぐ。剥いだ量と同じ貫通ダメージ（最大15）。',(a,b)=>{const c=spend(b,'resist',15);hit(a,b,Math.min(15,c),true);},'rare','payoff',['resist','pierce']);
 add('slayer','聖鉄の墓','⚰️',4,A,'機械兵1体を召喚。敵の盾を全て剥ぐ。神罰（基礎3）。',(a,b)=>{summon(a,'machine',1);spend(b,'shield',b.shield);smite(a,b,3,2);},'rare','payoff',['summon','shield','smite']);

 // ---- epic 22 (cost 1-6) ----
 add('slayer','神殺しの審判台','⚖️',4,A,'敵に罪4を刻み、神罰（基礎4）。盾3。',(a,b)=>{gain(b,'sin',4);smite(a,b,4,2);gain(a,'shield',3);},'epic','payoff',['sin','smite','shield']);
 add('slayer','罪縛りの大剣','🗡️',5,A,'敵の罪を全て消費し、消費量×2の貫通ダメージ（最大30）。敵の軽減を全て剥ぐ。',(a,b)=>{hit(a,b,Math.min(30,spend(b,'sin',b.sin)*2),true);spend(b,'resist',b.resist);},'epic','payoff',['sin','pierce','resist']);
 add('slayer','三霊召喚','👥',5,S,'精霊・幻獣・不死者を1体ずつ召喚。敵に罪3を刻み、HP3回復。',(a,b)=>{summon(a,'spirit',1);summon(a,'beast',1);summon(a,'undead',1);gain(b,'sin',3);heal(a,3);},'epic','setup',['summon','sin','heal']);
 add('slayer','聖域の鉄槌','🔨',3,A,'敵の盾を全て消費し、消費量の固定ダメージ（最大20）。敵に罪2を刻み、神罰（基礎2）。',(a,b)=>{force(b,Math.min(20,spend(b,'shield',b.shield)));gain(b,'sin',2);smite(a,b,2,2);},'epic','payoff',['shield','sin','smite']);
 add('slayer','軽減崩し','🌪️',3,A,'敵の軽減を全て剥ぎ、剥いだ軽減10％につき+2ダメージ（最大+20）。4ダメージ。',(a,b)=>{const c=spend(b,'resist',b.resist);hit(a,b,4+Math.min(20,Math.floor(c/10)*2));},'epic','payoff',['resist','attack']);
 add('slayer','罪血の盃','🍷',2,S,'自分のHPを4支払う（1未満にはならない）。支払った量×2の罪を敵に刻む（最大8）。',(a,b)=>{const paid=payLife(a,4);gain(b,'sin',Math.min(8,paid*2));},'epic','setup',['lifecost','sin']);
 add('slayer','竜王の一息','🐉',6,A,'竜1体を召喚。敵に罪5を刻み、神罰（基礎6）。',(a,b)=>{summon(a,'dragon',1);gain(b,'sin',5);smite(a,b,6,2);},'epic','payoff',['summon','sin','smite','dragon']);
 add('slayer','聖罪の大盾','🛡️',4,D,'敵の罪1につき盾2（最大20）。盾6。装甲2。',(a,b)=>{gain(a,'shield',6+Math.min(20,b.sin*2));gain(a,'armor',2);},'epic','payoff',['sin','shield','armor']);
 add('slayer','神殺しの誓約','📜',2,S,'精霊1体を召喚。敵の軽減を5％剥ぐ。HP3回復。',(a,b)=>{summon(a,'spirit',1);spend(b,'resist',5);heal(a,3);},'epic','setup',['summon','resist','heal']);
 add('slayer','魂縛りの神具','🔗',3,D,'敵の罪を全て消費し、消費量の装甲を得る（最大12）。盾4。',(a,b)=>{gain(a,'armor',Math.min(12,spend(b,'sin',b.sin)));gain(a,'shield',4);},'epic','payoff',['sin','armor','shield']);
 add('slayer','聖堂の断罪','⛪',4,A,'敵に罪3を刻み、神罰（基礎4）。自分に盾4。',(a,b)=>{gain(b,'sin',3);smite(a,b,4,2);gain(a,'shield',4);},'epic','payoff',['sin','smite','shield']);
 add('slayer','冥界の供物','💀',4,S,'自分のHPを5支払う（1未満にはならない）。支払った量×2の固定ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,payLife(a,5)*2));},'epic','payoff',['lifecost','force']);
 add('slayer','不死の大軍・改','🧟',5,S,'不死者3体を召喚。敵に罪3を刻む。盾4。',(a,b)=>{summon(a,'undead',3);gain(b,'sin',3);gain(a,'shield',4);},'epic','setup',['summon','sin','shield','undead']);
 add('slayer','鱗の聖壁','🛡️',3,D,'竜1体を召喚。装甲3。神罰（基礎2）。',(a,b)=>{summon(a,'dragon',1);gain(a,'armor',3);smite(a,b,2,2);},'epic','setup',['summon','armor','smite','dragon']);
 add('slayer','剥がれ鎧の刃','⚔️',4,A,'敵の盾を全て剥ぎ、剥いだ量1につき1ダメージ（最大12）。敵の軽減を全て剥ぐ。',(a,b)=>{const s=spend(b,'shield',b.shield);force(b,Math.min(12,s));spend(b,'resist',b.resist);},'epic','payoff',['shield','resist','force']);
 add('slayer','神罰の連鎖陣','🕸️',6,A,'敵に罪4を刻み、神罰（基礎3）。敵の盾を全て剥ぐ。',(a,b)=>{gain(b,'sin',4);smite(a,b,3,2);spend(b,'shield',b.shield);},'epic','payoff',['sin','smite','shield']);
 add('slayer','幻獣の大号令・改','📯',4,S,'幻獣3体を召喚。敵の罪を全て消費し、消費量のHP回復（最大15）。',(a,b)=>{summon(a,'beast',3);heal(a,Math.min(15,spend(b,'sin',b.sin)));},'epic','payoff',['summon','sin','heal']);
 add('slayer','血の審判鎖','⛓️',5,A,'自分のHPを3支払う（1未満にはならない）。敵に罪3を刻み、神罰（基礎4＋支払った量）。',(a,b)=>{const paid=payLife(a,3);gain(b,'sin',3);smite(a,b,4+paid,2);},'epic','payoff',['lifecost','sin','smite']);
 add('slayer','軽減の大鎖','🔗',2,S,'敵の軽減を全て剥ぐ。剥いだ軽減10％につきHP2回復（最大16）。',(a,b)=>{const c=spend(b,'resist',b.resist);heal(a,Math.min(16,Math.floor(c/10)*2));},'epic','payoff',['resist','heal']);
 add('slayer','罪の大地','🌍',6,D,'装甲4＋敵の罪1につき装甲1（最大+10）。盾4。',(a,b)=>{gain(a,'armor',4+Math.min(10,b.sin));gain(a,'shield',4);},'epic','payoff',['sin','armor','shield']);
 add('slayer','神器の炉','🔥',5,A,'機械兵2体を召喚。敵に罪2を刻み、貫通5ダメージ。',(a,b)=>{summon(a,'machine',2);gain(b,'sin',2);hit(a,b,5,true);},'epic','setup',['summon','sin','pierce']);
 add('slayer','神殺しの果て','🌅',6,A,'敵の罪を全て消費し、消費量×2＋4の固定ダメージ（最大40）。敵の盾を全て剥ぐ。',(a,b)=>{force(b,Math.min(40,spend(b,'sin',b.sin)*2+4));spend(b,'shield',b.shield);},'epic','payoff',['sin','force','shield']);

 // ---- legend 18 (UR, cost 3-9): 神級。固定値を強め、敵の罪・軽減・盾に比例して伸びる ----
 add('slayer','神罰の大回廊','🏛️',6,A,'敵に罪5を刻み、神罰（基礎5）。盾6。',(a,b)=>{gain(b,'sin',5);smite(a,b,5,2);gain(a,'shield',6);},'legend','payoff',['sin','smite','shield']);
 add('slayer','神殺しの双竜','🐲',7,A,'竜2体を召喚。敵に罪4を刻み、貫通6ダメージ。神罰（基礎4）。',(a,b)=>{summon(a,'dragon',2);gain(b,'sin',4);hit(a,b,6,true);smite(a,b,4,2);},'legend','payoff',['summon','sin','smite','dragon']);
 add('slayer','罪の大審問','⚖️',7,S,'敵の罪を全て消費し、消費量×3の固定ダメージ（最大60）。敵に罪3を刻む。',(a,b)=>{force(b,Math.min(60,spend(b,'sin',b.sin)*3));gain(b,'sin',3);},'legend','payoff',['sin','force']);
 add('slayer','軽減の墓所','🪦',5,D,'敵の軽減を全て剥ぐ。剥いだ軽減10％につき盾3（最大30）。装甲3。',(a,b)=>{const c=spend(b,'resist',b.resist);gain(a,'shield',Math.min(30,Math.floor(c/10)*3));gain(a,'armor',3);},'legend','payoff',['resist','shield','armor']);
 add('slayer','不死の聖堂','⛪',8,S,'不死者3体を召喚。敵の罪を全て消費し、消費量×2のHP回復（最大20）。',(a,b)=>{summon(a,'undead',3);heal(a,Math.min(20,spend(b,'sin',b.sin)*2));},'legend','payoff',['summon','sin','heal','undead']);
 add('slayer','天罰の鎧','🛡️',5,D,'神罰（基礎4）を撃つ。盾10。装甲4。',(a,b)=>{smite(a,b,4,2);gain(a,'shield',10);gain(a,'armor',4);},'legend','payoff',['smite','shield','armor']);
 add('slayer','聖竜の喉笛','🐉',8,A,'竜1体を召喚。敵の盾を全て消費し、消費量の貫通ダメージ（最大30）。敵に罪6を刻む。',(a,b)=>{summon(a,'dragon',1);hit(a,b,Math.min(30,spend(b,'shield',b.shield)),true);gain(b,'sin',6);},'legend','payoff',['summon','shield','pierce','sin']);
 add('slayer','幻獣の大狩り','🐗',7,A,'幻獣4体を召喚。敵の軽減を全て剥ぎ、剥いだ軽減10％につき+3ダメージ（最大+30）。6ダメージ。',(a,b)=>{summon(a,'beast',4);const c=spend(b,'resist',b.resist);hit(a,b,6+Math.min(30,Math.floor(c/10)*3));},'legend','payoff',['summon','resist','attack']);
 add('slayer','罪を喰う神','👹',6,S,'敵の罪を全て消費し、消費量×2の盾（最大30）。消費量の半分をHP回復（最大15）。',(a,b)=>{const n=spend(b,'sin',b.sin);gain(a,'shield',Math.min(30,n*2));heal(a,Math.min(15,Math.floor(n/2)));},'legend','payoff',['sin','shield','heal']);
 add('slayer','神殺しの輝石','💎',4,A,'敵に罪4を刻み、神罰（基礎4）。敵の軽減を全て剥ぐ。',(a,b)=>{gain(b,'sin',4);smite(a,b,4,2);spend(b,'resist',b.resist);},'legend','payoff',['sin','smite','resist']);
 add('slayer','不滅の精霊王','👑',9,S,'精霊4体を召喚。HP8回復。敵に罪4を刻む。',(a,b)=>{summon(a,'spirit',4);heal(a,8);gain(b,'sin',4);},'legend','payoff',['summon','heal','sin','spirit']);
 add('slayer','冥府の裁き','🌑',9,A,'敵の盾と軽減を全て剥ぎ、25ダメージ＋剥いだ軽減10％につき+2（最大+40）。貫通。',(a,b)=>{spend(b,'shield',b.shield);const c=spend(b,'resist',b.resist);hit(a,b,25+Math.min(40,Math.floor(c/10)*2),true);},'legend','payoff',['shield','resist','pierce']);
 add('slayer','竜の大審判','🐉',8,A,'竜2体を召喚。敵に罪6を刻み、神罰（基礎6）。',(a,b)=>{summon(a,'dragon',2);gain(b,'sin',6);smite(a,b,6,2);},'legend','payoff',['summon','sin','smite','dragon']);
 add('slayer','鉄鎖の大審判所','🏯',6,D,'機械兵2体を召喚。敵の盾と罪を全て消費し、消費量の合計と同じ盾を得る（最大40）。',(a,b)=>{summon(a,'machine',2);const n=spend(b,'shield',b.shield)+spend(b,'sin',b.sin);gain(a,'shield',Math.min(40,n));},'legend','payoff',['summon','shield','sin']);
 add('slayer','聖域の大砲','💥',5,A,'機械兵2体を召喚。敵に罪3を刻み、神罰（基礎3）。貫通4ダメージ。',(a,b)=>{summon(a,'machine',2);gain(b,'sin',3);smite(a,b,3,2);hit(a,b,4,true);},'legend','payoff',['summon','sin','smite','pierce']);
 add('slayer','神殺しの大盾','🏰',7,D,'敵の罪1につき盾3（最大30）。盾10。装甲5。',(a,b)=>{gain(a,'shield',10+Math.min(30,b.sin*3));gain(a,'armor',5);},'legend','payoff',['sin','shield','armor']);
 add('slayer','贖罪の剣','⚔️',4,A,'自分のHPを5支払う（1未満にはならない）。支払った量と同じ罪を敵に刻み、神罰（基礎2）。',(a,b)=>{const paid=payLife(a,5);gain(b,'sin',paid);smite(a,b,2,2);},'legend','payoff',['lifecost','sin','smite']);
 add('slayer','罪祓いの大爆発','💣',8,A,'敵の盾と軽減を全て剥ぎ、剥いだ量の合計の固定ダメージ（最大60）。敵に罪4を刻む。',(a,b)=>{const s=spend(b,'shield',b.shield);const c=spend(b,'resist',b.resist);force(b,Math.min(60,s+c));gain(b,'sin',4);},'legend','payoff',['shield','resist','force','sin']);

 // ---- mythic 5 (LR, cost 7-12): 神級の切り札 ----
 add('slayer','神殺しの終焉','☄️',12,A,'敵の罪を25まで消費し、消費量×4＋30の固定ダメージ（最大130）。',(a,b)=>{force(b,Math.min(130,spend(b,'sin',25)*4+30));},'mythic','payoff',['sin','force','finisher']);
 add('slayer','天神の大降臨','🌟',10,S,'精霊3体と竜2体を召喚。HP10回復。敵に罪8を刻む。',(a,b)=>{summon(a,'spirit',3);summon(a,'dragon',2);heal(a,10);gain(b,'sin',8);},'mythic','payoff',['summon','heal','sin']);
 add('slayer','軽減崩壊の聖剣','⚔️',11,A,'敵の盾・反射・軽減を全て剥ぎ、30ダメージ＋剥いだ軽減10％につき+4（最大+36）。貫通。',(a,b)=>{spend(b,'shield',b.shield);spend(b,'reflect',b.reflect);const c=spend(b,'resist',b.resist);hit(a,b,30+Math.min(36,Math.floor(c/10)*4),true);},'mythic','payoff',['shield','resist','pierce']);
 add('slayer','不滅の大聖堂・改','🏛️',9,D,'不死者3体と機械兵2体を召喚。盾15。装甲6。敵の罪1につき盾2（最大30）。',(a,b)=>{summon(a,'undead',3);summon(a,'machine',2);gain(a,'shield',15+Math.min(30,b.sin*2));gain(a,'armor',6);},'mythic','payoff',['summon','shield','armor']);
 add('slayer','神殺しの大審判鐘','🔔',12,S,'敵の罪を30まで消費し、消費量×3の固定ダメージ（最大90）。最大HPを10伸ばし満たす。',(a,b)=>{force(b,Math.min(90,spend(b,'sin',30)*3));growMax(a,10);},'mythic','payoff',['sin','force','growth']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 slayer-1 の登録数を確認してください: '+(cards.length-start));
}
