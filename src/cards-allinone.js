/* 一体型篇 (AIO): 40 cards (神殺し 20 + 邪神 20), edition 'aio'.
 * Each card completes its plan alone: it applies sin (罪) and cashes it in the same effect
 * (神罰 / 罪の数値ダメージ / 盾・回復への変換), or it pays HP / poison / debt to gain sin as fuel.
 * Rarity per faction: normal 6 / rare 7 / epic 5 / legend 2. Costs 0-5 (legend 4-5).
 * Only CONTRACT.md helpers are used (gain, spend, smite, hit, force, heal, payLife, summon).
 * No new fighter fields, no recursion. Every variable term is capped in the description.
 * Numbers are draft values; final tuning belongs to the PM.
 */
const AIO_CARD_COUNT=40;
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'aio',...tags],edition:'aio'});
 };

 // ---- 神殺し 20 (theme slayer): 罪を刻んで、その場で神罰・貫通・盾へ変える ----
 // normal 6
 add('slayer','烙印の審問','🔥',1,A,'敵に罪2を刻み、神罰（基礎1）。',(a,b)=>{gain(b,'sin',2);smite(a,b,1,2);},'normal','setup',['sin','smite']);
 add('slayer','聖光の突き','🗡️',1,A,'敵の盾を2剥ぎ、貫通4ダメージ。',(a,b)=>{spend(b,'shield',2);hit(a,b,4,true);},'normal','setup',['shield','pierce']);
 add('slayer','罪の鎖縛り','⛓️',0,S,'敵に罪1を刻み、盾3。',(a,b)=>{gain(b,'sin',1);gain(a,'shield',3);},'normal','setup',['sin','shield']);
 add('slayer','祓いの鐘','🔔',2,S,'敵に罪2を刻んだ後、敵の罪1につきHP1回復（最大6）。',(a,b)=>{gain(b,'sin',2);heal(a,Math.min(6,b.sin));},'normal','setup',['sin','heal']);
 add('slayer','神殺しの突撃','🏇',2,A,'敵の軽減を全て剥ぎ、剥いだ軽減10％につき+1ダメージ（最大+9）。6ダメージ。',(a,b)=>{const cut=spend(b,'resist',b.resist);hit(a,b,6+Math.min(9,Math.floor(cut/10)));},'normal','payoff',['resist','attack']);
 add('slayer','聖盾の構え','🛡️',2,D,'敵に罪2を刻み、神罰（基礎1）。盾3。',(a,b)=>{gain(b,'sin',2);smite(a,b,1,2);gain(a,'shield',3);},'normal','payoff',['sin','smite','shield']);

 // rare 7
 add('slayer','罪人の審判','⚖️',2,A,'敵に罪3を刻み、神罰（基礎2）。',(a,b)=>{gain(b,'sin',3);smite(a,b,2,2);},'rare','setup',['sin','smite']);
 add('slayer','聖域の守護霊','👼',2,S,'不死者1体を召喚。敵に罪2を刻む。盾4。',(a,b)=>{summon(a,'undead',1);gain(b,'sin',2);gain(a,'shield',4);},'rare','setup',['summon','sin','shield']);
 add('slayer','狩りの号令','📯',2,S,'幻獣2体を召喚。敵に罪1を刻む。',(a,b)=>{summon(a,'beast',2);gain(b,'sin',1);},'rare','setup',['summon','sin']);
 add('slayer','吸命の聖罰','🩸',3,A,'敵に罪2を刻み、神罰（基礎2）。与えた分だけHP回復（最大12）。',(a,b)=>{gain(b,'sin',2);heal(a,Math.min(12,smite(a,b,2,2)));},'rare','payoff',['sin','smite','heal']);
 add('slayer','聖鋼の大槌','🔨',3,A,'敵の盾を全て消費し、消費量の固定ダメージ（最大10）。敵に罪2を刻む。',(a,b)=>{force(b,Math.min(10,spend(b,'shield',b.shield)));gain(b,'sin',2);},'rare','setup',['shield','sin']);
 add('slayer','剥ぎ取りの陣','🏯',3,D,'敵の盾を3剥ぎ、剥いだ量と同じ盾を得る。装甲2。',(a,b)=>{gain(a,'shield',spend(b,'shield',3));gain(a,'armor',2);},'rare','payoff',['shield','armor']);
 add('slayer','竜の目覚め','🐲',3,A,'竜1体を召喚。敵に罪2を刻み、貫通3ダメージ。',(a,b)=>{summon(a,'dragon',1);gain(b,'sin',2);hit(a,b,3,true);},'rare','setup',['summon','sin','pierce']);

 // epic 5
 add('slayer','神殺しの軍勢','🪖',4,S,'精霊1体と幻獣1体を召喚。敵に罪4を刻み、HP2回復。',(a,b)=>{summon(a,'spirit',1);summon(a,'beast',1);gain(b,'sin',4);heal(a,2);},'epic','setup',['summon','sin','heal']);
 add('slayer','討神の号砲','🎺',4,A,'敵に罪4を刻み、神罰（基礎4）。',(a,b)=>{gain(b,'sin',4);smite(a,b,4,2);},'epic','payoff',['sin','smite']);
 add('slayer','剥がれの大剣','🗡️',4,A,'敵の軽減を全て剥ぎ、3ダメージ＋剥いだ軽減10％につき+3（最大+27）。貫通。',(a,b)=>{const cut=spend(b,'resist',b.resist);hit(a,b,3+Math.min(27,Math.floor(cut/10)*3),true);},'epic','payoff',['resist','pierce']);
 add('slayer','聖域の鎧','🏛️',3,D,'敵に罪2を刻み、神罰（基礎2）。盾8と装甲2。',(a,b)=>{gain(b,'sin',2);smite(a,b,2,2);gain(a,'shield',8);gain(a,'armor',2);},'epic','payoff',['sin','smite','shield','armor']);
 add('slayer','不滅の誓約','📜',3,S,'精霊1体と不死者1体を召喚。HP3回復。敵に罪2を刻む。',(a,b)=>{summon(a,'spirit',1);summon(a,'undead',1);heal(a,3);gain(b,'sin',2);},'epic','setup',['summon','heal','sin']);

 // legend 2
 add('slayer','神殺しの大審判','⚖️',5,A,'敵に罪5を刻み、神罰（基礎5）。敵の盾を全て消費し、消費量だけ盾を得る（最大20）。',(a,b)=>{gain(b,'sin',5);smite(a,b,5,2);gain(a,'shield',Math.min(20,spend(b,'shield',b.shield)));},'legend','payoff',['sin','smite','shield']);
 add('slayer','聖竜の裁き','🐉',4,A,'竜1体を召喚。敵に罪4を刻み、貫通4ダメージ。神罰（基礎3）。',(a,b)=>{summon(a,'dragon',1);gain(b,'sin',4);hit(a,b,4,true);smite(a,b,3,2);},'legend','payoff',['summon','sin','pierce','smite']);

 // ---- 邪神 20 (theme fiend): 自傷・負債・毒で自分に罪を積み、そのまま罪で殴る・守る・癒す ----
 // normal 6
 add('fiend','自傷の一滴','🩸',0,S,'自分のHPを2支払う（1未満にはならない）。自分に罪2。',(a,b)=>{payLife(a,2);gain(a,'sin',2);},'normal','setup',['lifecost','sin']);
 add('fiend','血の誓い','🗡️',1,A,'自分に罪2を積み、敵に5ダメージ。',(a,b)=>{gain(a,'sin',2);hit(a,b,5);},'normal','setup',['sin','attack']);
 add('fiend','負の盾','🧿',1,D,'自分に罪2を積み、自分の罪×2の盾を得る（最大10）。',(a,b)=>{gain(a,'sin',2);gain(a,'shield',Math.min(10,a.sin*2));},'normal','setup',['sin','shield']);
 add('fiend','飢えた呪い','🦇',2,A,'敵に毒2。自分に罪2。敵に4ダメージ。',(a,b)=>{gain(b,'poison',2);gain(a,'sin',2);hit(a,b,4);},'normal','setup',['poison','sin','attack']);
 add('fiend','吸血の爪','🦷',2,A,'敵に6ダメージ。与えた分だけHP回復。自分に罪2。',(a,b)=>{heal(a,hit(a,b,6));gain(a,'sin',2);},'normal','setup',['heal','sin','attack']);
 add('fiend','負債の契約','📜',2,S,'敵に負債3。自分に罪3。自分のHPを2支払う（1未満にはならない）。',(a,b)=>{gain(b,'debt',3);gain(a,'sin',3);payLife(a,2);},'normal','setup',['debt','sin','lifecost']);

 // rare 7
 add('fiend','罪の刻印の拳','🥊',2,A,'自分に罪3を積む。敵に自分の罪×2ダメージ（最大30）。',(a,b)=>{gain(a,'sin',3);hit(a,b,Math.min(30,a.sin*2));},'rare','payoff',['sin','attack']);
 add('fiend','血染めの護り','🩸',2,D,'自分のHPを3支払う（1未満にはならない）。支払った量×3の盾を得る。自分に罪2。',(a,b)=>{const paid=payLife(a,3);gain(a,'shield',paid*3);gain(a,'sin',2);},'rare','payoff',['lifecost','shield','sin']);
 add('fiend','自己犠牲の炎','🔥',3,A,'自分のHPを6支払う（1未満にはならない）。支払った量×2の強制ダメージ（最大12）。',(a,b)=>{force(b,Math.min(12,payLife(a,6)*2));},'rare','payoff',['lifecost','force']);
 add('fiend','毒喰いの呪縛','🐍',2,S,'敵の毒を全て消費し、消費量×2の固定ダメージ（最大16）。自分に罪2。',(a,b)=>{force(b,Math.min(16,spend(b,'poison',b.poison)*2));gain(a,'sin',2);},'rare','payoff',['poison','force','sin']);
 add('fiend','魂喰らいの鎖','⛓️',3,A,'敵に凍結2と脆弱2。自分に罪3。敵に5ダメージ。',(a,b)=>{gain(b,'frost',2);gain(b,'vuln',2);gain(a,'sin',3);hit(a,b,5);},'rare','setup',['frost','vuln','sin','attack']);
 add('fiend','罪の還流','🔄',1,S,'自分の罪を最大4消費し、消費量×2のHP回復（最大8）。',(a,b)=>{heal(a,Math.min(8,spend(a,'sin',4)*2));},'rare','payoff',['sin','heal']);
 add('fiend','墓場の囁き','🪦',2,S,'自分に罪3を積む。敵に負債2。HP2回復。',(a,b)=>{gain(a,'sin',3);gain(b,'debt',2);heal(a,2);},'rare','setup',['sin','debt','heal']);

 // epic 5
 add('fiend','罪人の大盾','🛡️',4,D,'自分に罪4を積む。自分の罪×3の盾（最大30）。装甲2。',(a,b)=>{gain(a,'sin',4);gain(a,'shield',Math.min(30,a.sin*3));gain(a,'armor',2);},'epic','payoff',['sin','shield','armor']);
 add('fiend','闇の供犠','🕯️',3,A,'自分のHPを5支払う（1未満にはならない）。支払った量×2の固定ダメージ（最大10）。自分に罪4。',(a,b)=>{const paid=payLife(a,5);force(b,paid*2);gain(a,'sin',4);},'epic','payoff',['lifecost','force','sin']);
 add('fiend','堕天の審判','⚖️',4,A,'自分に罪2を積む。敵に自分の罪×3の貫通ダメージ（最大45）。',(a,b)=>{gain(a,'sin',2);hit(a,b,Math.min(45,a.sin*3),true);},'epic','payoff',['sin','pierce']);
 add('fiend','冥府の再生','🌹',3,S,'自分に罪4を積む。敵に毒4。自分の罪×1のHP回復（最大12）。',(a,b)=>{gain(a,'sin',4);gain(b,'poison',4);heal(a,Math.min(12,a.sin));},'epic','payoff',['sin','poison','heal']);
 add('fiend','呪縛の嵐','🌪️',5,S,'敵に毒3・脆弱2・衰弱2。自分に罪4。',(a,b)=>{gain(b,'poison',3);gain(b,'vuln',2);gain(b,'weak',2);gain(a,'sin',4);},'epic','setup',['poison','vuln','weak','sin']);

 // legend 2
 add('fiend','邪神の大喰らい','👹',5,A,'自分のHPを6支払う（1未満にはならない）。自分に罪6。敵に支払った量×2＋自分の罪（最大20）の固定ダメージ。',(a,b)=>{const paid=payLife(a,6);gain(a,'sin',6);force(b,paid*2+Math.min(a.sin,20));},'legend','payoff',['lifecost','sin','force']);
 add('fiend','深淵の神殺し','🌑',4,A,'自分に罪4を積む。敵に自分の罪×4の貫通ダメージ（最大60）。',(a,b)=>{gain(a,'sin',4);hit(a,b,Math.min(60,a.sin*4),true);},'legend','payoff',['sin','pierce']);

 if(cards.length-start!==AIO_CARD_COUNT)throw Error('一体型篇の登録数を確認してください: '+(cards.length-start));
}
