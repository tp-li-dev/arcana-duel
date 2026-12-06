/* 神殺し篇 ファイルA (theme slayer): 50 cards appended after the enabler pack.
 * 25 summons (5 races × 5), 10 heal, 15 defense (shield / armor / resist).
 * Design: the slayer's own defense is thin. Heal and defense are mostly bonuses that
 * appear after stripping the foe's shield or resist, after spending the foe's sin, or
 * after a smite. Damage uses hit(a,b,n,true) (pierce) and sin is set on the foe with
 * gain(b,'sin',n). No new state fields, no recursion, no hook loops.
 */
const SLAYER_A_COUNT=50;
{
 const start=cards.length;
 const add=(name,icon,cost,type,desc,fx,rarity,role,tags,race=null)=>{
  N(name,icon,cost,type,desc,fx,{theme:'slayer',rarity,role,tags:['slayer',...tags],edition:'slayer',summonRaces:race?[race]:[],summonRace:race||null});
 };

 // 召喚 25: 精霊 (聖印の使徒)
 add('聖印の見習い','🕯️',0,S,'精霊1体を召喚。HP2回復。',a=>{summon(a,'spirit',1);heal(a,2)},'normal','setup',['summon','heal','spirit'],'spirit');
 add('聖別の祈祷','🙏',1,S,'精霊1体を召喚。HP2回復。盾3。',a=>{summon(a,'spirit',1);heal(a,2);gain(a,'shield',3)},'normal','setup',['summon','heal','shield','spirit'],'spirit');
 add('罪負いの導き手','⛓️',2,A,'精霊1体を召喚。敵に罪2を刻み、神罰（基礎2）。',(a,b)=>{summon(a,'spirit',1);gain(b,'sin',2);smite(a,b,2,2)},'rare','setup',['summon','sin','smite','spirit'],'spirit');
 add('祝福の灯火','🪔',2,S,'精霊1体を召喚。HP2回復。装甲2。',a=>{summon(a,'spirit',1);heal(a,2);gain(a,'armor',2)},'epic','setup',['summon','heal','armor','spirit'],'spirit');
 add('聖句の囁き','📜',2,S,'精霊2体を召喚。HP2回復。敵に罪1を刻む。',(a,b)=>{summon(a,'spirit',2);heal(a,2);gain(b,'sin',1)},'epic','setup',['summon','heal','sin','spirit'],'spirit');

 // 召喚: 幻獣 (狩人の猟犬)
 add('狩猟犬の仔','🐕',1,A,'幻獣1体を召喚。貫通3ダメージ。',(a,b)=>{summon(a,'beast',1);hit(a,b,3,true)},'normal','setup',['summon','pierce','beast'],'beast');
 add('追跡の猟犬','🦮',1,A,'幻獣1体を召喚。貫通3ダメージ。敵に罪1を刻む。',(a,b)=>{summon(a,'beast',1);hit(a,b,3,true);gain(b,'sin',1)},'rare','setup',['summon','pierce','sin','beast'],'beast');
 add('神罰の猟犬','🐾',3,A,'幻獣2体を召喚。貫通3ダメージ。神罰（基礎2）。',(a,b)=>{summon(a,'beast',2);hit(a,b,3,true);smite(a,b,2,2)},'rare','setup',['summon','pierce','smite','beast'],'beast');
 add('盾持つ猟犬','🐗',2,A,'幻獣1体を召喚。盾3。貫通4ダメージ。',(a,b)=>{summon(a,'beast',1);gain(a,'shield',3);hit(a,b,4,true)},'epic','setup',['summon','shield','pierce','beast'],'beast');
 add('鎧の狼','🐺',2,A,'幻獣1体を召喚。装甲2。貫通3ダメージ。',(a,b)=>{summon(a,'beast',1);gain(a,'armor',2);hit(a,b,3,true)},'epic','setup',['summon','armor','pierce','beast'],'beast');

 // 召喚: 不死者 (討たれた神の亡霊)
 add('亡霊の囁き','👻',1,S,'不死者1体を召喚。敵に罪2を刻む。',(a,b)=>{summon(a,'undead',1);gain(b,'sin',2)},'normal','setup',['summon','sin','undead'],'undead');
 add('灰色の守護霊','🌫️',1,D,'不死者1体を召喚。盾4。敵に罪1を刻む。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',4);gain(b,'sin',1)},'rare','setup',['summon','shield','sin','undead'],'undead');
 add('神殺しの亡霊','💀',2,S,'不死者2体を召喚。装甲2。敵に罪2を刻む。',(a,b)=>{summon(a,'undead',2);gain(a,'armor',2);gain(b,'sin',2)},'rare','setup',['summon','armor','sin','undead'],'undead');
 add('討たれた神の霊','⚰️',3,A,'不死者1体を召喚。貫通4ダメージ。神罰（基礎3）。',(a,b)=>{summon(a,'undead',1);hit(a,b,4,true);smite(a,b,3,2)},'rare','setup',['summon','pierce','smite','undead'],'undead');
 add('命喰らいの亡霊','🥀',3,A,'不死者1体を召喚。HP2回復。神罰（基礎3）。',(a,b)=>{summon(a,'undead',1);heal(a,2);smite(a,b,3,2)},'epic','setup',['summon','heal','smite','undead'],'undead');

 // 召喚: 機械兵 (対神兵器)
 add('対神の歯車','⚙️',1,D,'機械兵1体を召喚。盾5。',a=>{summon(a,'machine',1);gain(a,'shield',5)},'normal','setup',['summon','shield','machine'],'machine');
 add('装甲の歯車','🔩',2,D,'機械兵1体を召喚。装甲3。',a=>{summon(a,'machine',1);gain(a,'armor',3)},'epic','setup',['summon','armor','machine'],'machine');
 add('聖鋼の装甲兵','🤖',3,D,'機械兵1体を召喚。装甲2。盾4。',a=>{summon(a,'machine',1);gain(a,'armor',2);gain(a,'shield',4)},'epic','setup',['summon','armor','shield','machine'],'machine');
 add('神殺しの砲台','🗼',4,A,'機械兵2体を召喚。装甲2。神罰（基礎4）。',(a,b)=>{summon(a,'machine',2);gain(a,'armor',2);smite(a,b,4,2)},'legend','setup',['summon','armor','smite','machine'],'machine');
 add('聖印の鋼壁','🏯',3,A,'機械兵1体を召喚。盾3。神罰（基礎2）。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',3);smite(a,b,2,2)},'epic','setup',['summon','shield','smite','machine'],'machine');

 // 召喚: 竜 (討伐竜)
 add('討伐竜の卵','🥚',3,A,'竜1体を召喚。神罰（基礎5）。',(a,b)=>{summon(a,'dragon',1);smite(a,b,5,2)},'rare','setup',['summon','smite','dragon'],'dragon');
 add('竜の吐息','🐲',3,A,'竜1体を召喚。貫通6ダメージ。HP3回復。',(a,b)=>{summon(a,'dragon',1);hit(a,b,6,true);heal(a,3)},'rare','setup',['summon','pierce','heal','dragon'],'dragon');
 add('鱗の大竜','🐉',4,A,'竜1体を召喚。貫通5ダメージ。装甲3。',(a,b)=>{summon(a,'dragon',1);hit(a,b,5,true);gain(a,'armor',3)},'legend','setup',['summon','pierce','armor','dragon'],'dragon');
 add('竜の聖火','🌋',5,A,'竜2体を召喚。貫通8ダメージ。盾5。',(a,b)=>{summon(a,'dragon',2);hit(a,b,8,true);gain(a,'shield',5)},'legend','payoff',['summon','pierce','shield','dragon'],'dragon');
 add('屠竜の大翼','🪽',6,A,'竜1体を召喚。貫通6ダメージ。敵に罪3を刻む。',(a,b)=>{summon(a,'dragon',1);hit(a,b,6,true);gain(b,'sin',3)},'legend','payoff',['summon','pierce','sin','dragon'],'dragon');

 // 回復 10: 敵の守りを剥ぐ・罪を喰う・神罰を撃つ後に強くなる
 add('祈りの灯','🕯️',0,S,'HP2回復。',a=>heal(a,2),'normal','setup',['heal']);
 add('聖水の一滴','💧',1,S,'HP4回復。',a=>heal(a,4),'normal','setup',['heal']);
 add('罪喰らいの包帯','🩹',1,S,'敵の罪1につきHP1回復（最大6）。',(a,b)=>heal(a,Math.min(6,b.sin)),'normal','payoff',['heal','sin']);
 add('返り血の護符','📿',1,A,'敵に貫通3ダメージ。与えた分だけHP回復。',(a,b)=>{heal(a,hit(a,b,3,true))},'normal','setup',['heal','pierce']);
 add('罪喰らいの杯','🍷',2,S,'敵の罪を全て消費。消費量×2のHP回復（最大12）。',(a,b)=>{const n=spend(b,'sin',b.sin);heal(a,Math.min(12,n*2))},'rare','payoff',['heal','sin']);
 add('神殺しの血','🧪',2,S,'敵の盾を全て消費。消費量1につきHP1回復（最大8）。',(a,b)=>{const n=spend(b,'shield',b.shield);heal(a,Math.min(8,n))},'rare','payoff',['heal','shield']);
 add('剥がれた加護','🪄',2,S,'敵の軽減を0にする。剥いだ軽減10％につきHP1回復（最大9）。',(a,b)=>{const cut=spend(b,'resist',b.resist);heal(a,Math.min(9,Math.floor(cut/10)))},'rare','payoff',['heal','resist']);
 add('神罰の聖餐','🕊️',3,A,'神罰（基礎2）を撃つ。与えた分だけHP回復（最大10）。',(a,b)=>{heal(a,Math.min(10,smite(a,b,2,2)))},'rare','payoff',['heal','smite']);
 add('聖堂の鐘','🔔',4,S,'HP6回復。敵の罪1につき追加HP2回復（最大10）。',(a,b)=>{heal(a,6);heal(a,Math.min(10,b.sin*2))},'epic','payoff',['heal','sin']);
 add('祈りの殉教','🌹',4,S,'自傷4（HPは1未満にならない）。支払った分の2倍HP回復（最大16）。',a=>{const paid=payLife(a,4);heal(a,Math.min(16,paid*2))},'epic','payoff',['heal','self']);

 // 防御 15: 盾・装甲・軽減。素の数値は控えめ、剥奪・罪・神罰の後に伸びる
 add('鉄の護符','🛡️',0,D,'盾4。',a=>gain(a,'shield',4),'normal','setup',['shield']);
 add('罪の結界','🔗',0,D,'敵の罪1につき盾1（最大4）。敵の罪は消費しない。',(a,b)=>gain(a,'shield',Math.min(4,b.sin)),'normal','payoff',['shield','sin']);
 add('砕けた聖印','🪬',0,D,'敵の盾を最大3消費。消費量と同じ盾を得る。',(a,b)=>gain(a,'shield',spend(b,'shield',3)),'normal','payoff',['shield']);
 add('小さな装甲','🧩',0,D,'装甲1。',a=>gain(a,'armor',1),'normal','setup',['armor']);
 add('薄い外套','🧥',0,D,'軽減10%。',a=>gain(a,'resist',10),'normal','setup',['resist']);
 add('薄い装甲','🦺',1,D,'装甲2。',a=>gain(a,'armor',2),'normal','setup',['armor']);
 add('神罰の後の壁','🧱',1,D,'神罰（基礎1）を撃つ。その後、盾6。',(a,b)=>{smite(a,b,1,2);gain(a,'shield',6)},'rare','payoff',['shield','smite']);
 add('剥がれた神の鱗','🐚',3,D,'敵の軽減を0にする。剥いだ軽減の半分を自分の軽減に得る（最大40）。',(a,b)=>{const cut=spend(b,'resist',b.resist);gain(a,'resist',Math.min(40,Math.floor(cut/2)))},'rare','payoff',['resist']);
 add('聖鉄の大楯','🛡️',4,D,'神罰（基礎3）を撃つ。その後、盾16。',(a,b)=>{smite(a,b,3,2);gain(a,'shield',16)},'legend','payoff',['shield','smite']);
 add('三重の結界','🏯',4,D,'装甲2。盾6。敵の罪1につき盾2（最大12）。',(a,b)=>{gain(a,'armor',2);gain(a,'shield',6);gain(a,'shield',Math.min(12,b.sin*2))},'rare','setup',['armor','shield','sin']);
 add('神殺しの鉄鎖','⛓️',2,D,'敵の軽減を全て剥ぐ。盾4と剥いだ軽減10％につき盾2（追加最大18）。敵に罪2。',(a,b)=>{const cut=spend(b,'resist',b.resist);gain(a,'shield',4+Math.min(18,Math.floor(cut/10)*2));gain(b,'sin',2);},'epic','payoff',['shield','resist','sin']);
 add('討神の陣営','⚔️',5,D,'敵の盾と罪を全て消費。消費量の合計の盾を得る（最大40）。',(a,b)=>{const n=spend(b,'shield',b.shield)+spend(b,'sin',b.sin);gain(a,'shield',Math.min(40,n))},'epic','payoff',['shield','sin']);
 add('天蓋の結界','🌌',6,D,'敵の盾を全て剥ぐ。剥いだ量の装甲を得る（最大30）。',(a,b)=>{const n=spend(b,'shield',b.shield);gain(a,'armor',Math.min(30,n))},'legend','payoff',['armor','shield']);
 add('神殺しの装甲','🏛️',7,D,'神罰（基礎4）を撃つ。その後、盾12と装甲4。',(a,b)=>{smite(a,b,4,2);gain(a,'shield',12);gain(a,'armor',4)},'legend','payoff',['shield','armor','smite']);
 add('討神の城塞','🏰',8,D,'敵の盾と罪を全て消費。消費量×2の盾（最大60）。装甲6。',(a,b)=>{const n=spend(b,'shield',b.shield)+spend(b,'sin',b.sin);gain(a,'shield',Math.min(60,n*2));gain(a,'armor',6)},'legend','payoff',['shield','armor','sin']);

 if(cards.length-start!==SLAYER_A_COUNT)throw Error('神殺し篇Aの登録数を確認してください');
}
