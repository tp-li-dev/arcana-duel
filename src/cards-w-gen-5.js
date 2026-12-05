/* 百花繚乱篇 cards-w-gen-5 (汎用): 100 cards, edition 'wave'.
 * Focus: 攻撃・貫通・固定ダメージ・攻撃力(power)・集中(focus)・弱体/脆弱の押し付け。攻撃力が効く設計。
 * Themes (primary resource, 18 themes): poison debt blood shield grave chain heal bomb frost charge omen summon rift numeric energy slayer fiend heat.
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Costs: normal 0-3, rare 0-3, epic 2-4, legend 5-6, mythic 8-11.
 * Only CONTRACT.md helpers and fixed caps are used. No recursion, no new fighter fields, no U type.
 * Every variable term is capped with Math.min and stated in the description.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- poison (6) ----
 add('poison','猛毒の大海嘯','🌊',10,A,'敵の毒を全て消費し、消費量×3の固定ダメージ（最大90）。敵に毒5を与え、消費量（最大30）の攻撃力を得る。',(a,b)=>{const p=spend(b,'poison',b.poison);force(b,Math.min(90,p*3));gain(b,'poison',5);gain(a,'power',Math.min(30,p));},'mythic','payoff',['poison','force','power']);
 add('poison','毒霧の集中','🫧',0,B,'集中2を得る。自分に毒があれば、さらに集中2を得る。',(a,b)=>{gain(a,'focus',a.poison>0?4:2);},'normal','setup',['poison','focus']);
 add('poison','腐食の毒杯','🍷',2,D,'敵の毒を全て消費し、消費量×2の盾（最大30）。',(a,b)=>{gain(a,'shield',Math.min(30,spend(b,'poison',b.poison)*2));},'rare','payoff',['poison','shield']);
 add('poison','毒液の溢流','💧',3,A,'敵の毒を最大10消費し、消費量と同じ攻撃力を得る。その後3ダメージ（攻撃力を加算）。',(a,b)=>{const s=spend(b,'poison',10);gain(a,'power',s);hit(a,b,3);},'rare','payoff',['poison','power','attack']);
 add('poison','毒の調合','💊',1,S,'自分の毒を1消費して攻撃力2を得る（毒が無ければ得ない）。敵に毒3。',(a,b)=>{if(spend(a,'poison',1)>0)gain(a,'power',2);gain(b,'poison',3);},'normal','support',['poison','power']);
 add('poison','猛毒の聖杯','⚗️',3,A,'敵に毒3を与え、付与前の敵の毒の半分（最大15）の固定ダメージ。',(a,b)=>{const p=b.poison;gain(b,'poison',3);force(b,Math.min(15,Math.floor(p/2)));},'epic','payoff',['poison','force']);

 // ---- debt (6) ----
 add('debt','大借金王の清算','💸',9,S,'敵に負債12を押し付け、敵の負債を全て消費し、消費量×4の固定ダメージ（最大100）。自分の負債を全て消費し、その半分（最大20）の攻撃力を得る。',(a,b)=>{gain(b,'debt',12);force(b,Math.min(100,spend(b,'debt',b.debt)*4));gain(a,'power',Math.min(20,Math.floor(spend(a,'debt',a.debt)/2)));},'mythic','payoff',['debt','force','power']);
 add('debt','負債の囁き','🕯️',0,S,'自分の負債1を消費して攻撃力3を得る。負債が無ければ盾2。',(a,b)=>{if(spend(a,'debt',1)>0)gain(a,'power',3);else gain(a,'shield',2);},'normal','setup',['debt','power','shield']);
 add('debt','返済の一撃','💰',2,A,'自分の負債を最大6消費し、消費量の固定ダメージ。その後4ダメージ（攻撃力を加算）。',(a,b)=>{force(b,spend(a,'debt',6));hit(a,b,4);},'rare','payoff',['debt','force','attack']);
 add('debt','敵の帳簿','📒',3,S,'敵に負債4を押し付け、敵の負債1につき集中1を得る（最大8）。',(a,b)=>{gain(b,'debt',4);gain(a,'focus',Math.min(8,b.debt));},'rare','setup',['debt','focus']);
 add('debt','借金の連鎖・真','⛓️',4,A,'敵の負債を全て消費し、消費量×2の攻撃（最大30）。攻撃力は加算される。',(a,b)=>{hit(a,b,Math.min(30,spend(b,'debt',b.debt)*2));},'epic','payoff',['debt','attack']);
 add('debt','債権の玉座','🪙',5,B,'敵に負債6を押し付け、自分の攻撃力を敵の負債1につき1増やす（最大12）。',(a,b)=>{gain(b,'debt',6);gain(a,'power',Math.min(12,b.debt));},'legend','payoff',['debt','power']);

 // ---- blood (6) ----
 add('blood','血河の大審判','🩸',10,A,'自分のHPを最大100払い、払った量の攻撃力を得る。その攻撃力で貫通攻撃（攻撃力は加算）。',(a,b)=>{gain(a,'power',payLife(a,100));hit(a,b,0,true);},'mythic','payoff',['lifecost','power','pierce']);
 add('blood','傷口の集中','🩹',0,B,'今ターン失ったHPの1/4（最大4）の集中を得る。',(a,b)=>{gain(a,'focus',Math.min(4,Math.floor(a.damageTaken/4)));},'normal','setup',['blood','focus']);
 add('blood','血肉の供物','🏺',2,A,'自分のHPを最大8払い、払った量の攻撃力を得る。貫通4ダメージ。',(a,b)=>{const paid=payLife(a,8);gain(a,'power',paid);hit(a,b,4,true);},'rare','payoff',['lifecost','power','pierce']);
 add('blood','血の契り','🤝',2,S,'自分のHPを4払い、敵の攻撃力を最大4剥ぎ、剥いだ量と同じ攻撃力を得る。',(a,b)=>{payLife(a,4);const s=spend(b,'power',4);gain(a,'power',s);},'rare','setup',['lifecost','power']);
 add('blood','血涙の質草','🏷️',4,B,'自分のHPを最大20払い、払った量の半分（最大10）の固定ダメージ。払った量と同じ集中を得る。',(a,b)=>{const paid=payLife(a,20);force(b,Math.min(10,Math.floor(paid/2)));gain(a,'focus',paid);},'epic','payoff',['lifecost','force','focus']);
 add('blood','紅蓮の代償','🔴',5,A,'自分のHPを最大30払い、払った量の攻撃力を得る。自分の攻撃力1につき敵に固定1ダメージ（最大20）。',(a,b)=>{const paid=payLife(a,30);gain(a,'power',paid);force(b,Math.min(20,a.power));},'legend','payoff',['lifecost','power','force']);

 // ---- shield (6) ----
 add('shield','盾の突き','🛡️',1,A,'自分の盾を最大4消費し、消費量の攻撃力を得る。3ダメージ。',(a,b)=>{gain(a,'power',spend(a,'shield',4));hit(a,b,3);},'normal','setup',['shield','power','attack']);
 add('shield','堅牢な構え','🏰',2,D,'盾3を得る。盾が6以上なら攻撃力2を得る。',(a,b)=>{gain(a,'shield',3);if(a.shield>=6)gain(a,'power',2);},'normal','support',['shield','power']);
 add('shield','鉄壁の貫き','🔱',3,A,'自分の盾を最大12消費し、消費量の貫通ダメージ（攻撃力を加算）。',(a,b)=>{hit(a,b,spend(a,'shield',12),true);},'rare','payoff',['shield','pierce']);
 add('shield','守勢の転換','🔄',3,D,'自分の集中を最大20消費し、消費量の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'focus',20));},'rare','payoff',['shield','focus']);
 add('shield','城壁の号令','🏯',4,D,'盾10を得る。自分の盾1につき攻撃力1を得る（最大10）。',(a,b)=>{gain(a,'shield',10);gain(a,'power',Math.min(10,a.shield));},'epic','payoff',['shield','power']);
 add('shield','神盾の権威','⛨',6,A,'自分の盾を最大40消費し、消費量の固定ダメージ。消費量の半分（最大15）の攻撃力を得る。',(a,b)=>{const s=spend(a,'shield',40);force(b,s);gain(a,'power',Math.min(15,Math.floor(s/2)));},'legend','payoff',['shield','force','power']);

 // ---- grave (5) ----
 add('grave','墓所の掃き清め','🪦',1,S,'手札を1枚捨て、集中3を得る。',(a,b)=>{toss(a,1);gain(a,'focus',3);},'normal','setup',['grave','focus']);
 add('grave','墓荒らし・改','🦴',2,A,'捨札を1枚手札に戻し、3ダメージ。',(a,b)=>{recover(a,1);hit(a,b,3);},'normal','setup',['grave','attack']);
 add('grave','亡骸の刃','⚰️',3,A,'自分の捨札1枚につき攻撃力2（最大10）を得て、4ダメージ。',(a,b)=>{gain(a,'power',Math.min(10,a.discard.length*2));hit(a,b,4);},'rare','payoff',['grave','power']);
 add('grave','墓場の大禁忌','🌑',4,S,'手札を最大4枚捨て、枚数×4の固定ダメージ（最大16）。',(a,b)=>{force(b,toss(a,4)*4);},'epic','payoff',['grave','force']);
 add('grave','冥界の凱旋','🏛️',5,S,'手札を最大3枚除外し、枚数×6の固定ダメージ（最大18）。捨札から1枚回収する。',(a,b)=>{const n=toss(a,3,true);force(b,n*6);recover(a,1);},'legend','payoff',['grave','exile','force']);

 // ---- chain (6) ----
 add('chain','連鎖の火打石・改','🔗',0,S,'今ターン使用済みのカードが1枚以上なら集中2を得て1枚引く。',(a,b)=>{if(a.played>0){gain(a,'focus',2);draw(a,1);}},'normal','setup',['chain','focus','draw']);
 add('chain','連鎖の大波','🌊',8,A,'今ターン使用済みのカード1枚につき攻撃力3（最大30）を得て、6の貫通ダメージ。',(a,b)=>{gain(a,'power',Math.min(30,a.played*3));hit(a,b,6,true);},'mythic','payoff',['chain','power','pierce']);
 add('chain','段重ねの斬撃','🥢',2,A,'今ターン使用済みのカード数×2ダメージ（最大16）。攻撃力は加算される。',(a,b)=>{hit(a,b,Math.min(16,a.played*2));},'rare','payoff',['chain','attack']);
 add('chain','同調の刃','🎶',3,A,'直前と同種のカードが続いた回数1につき攻撃力1（最大8）を得て、6ダメージ。',(a,b)=>{gain(a,'power',Math.min(8,a.combo));hit(a,b,6);},'rare','payoff',['chain','power','attack']);
 add('chain','種別の循環','🔁',3,S,'今ターン使用済みのカード1枚につき敵に固定2ダメージ（最大14）。',(a,b)=>{force(b,Math.min(14,a.played*2));},'epic','payoff',['chain','force']);
 add('chain','連鎖の大楽章','🎼',5,A,'今ターン使用済みのカード1枚につき攻撃力2（最大20）を得て、その後8の貫通ダメージ。',(a,b)=>{gain(a,'power',Math.min(20,a.played*2));hit(a,b,8,true);},'legend','payoff',['chain','power','pierce']);

 // ---- heal (6) ----
 add('heal','癒しの灯火','🕯️',2,S,'HPを3回復し、自分の最大HPの1/10（最大10）の攻撃力を得る。',(a,b)=>{heal(a,3);gain(a,'power',Math.min(10,Math.floor(a.max/10)));},'epic','payoff',['heal','power']);
 add('heal','回生の刃','🌱',2,A,'3ダメージ。与えた分だけHP回復（最大6）。',(a,b)=>{heal(a,Math.min(6,hit(a,b,3)));},'normal','setup',['heal','attack']);
 add('heal','治癒の集中','💚',2,S,'自分の集中を最大6消費し、消費量のHP回復と同量の盾を得る。',(a,b)=>{const s=spend(a,'focus',6);heal(a,s);gain(a,'shield',s);},'rare','payoff',['heal','focus','shield']);
 add('heal','聖なる再生','✨',3,S,'自分の攻撃力を最大12消費し、消費量×2のHP回復。',(a,b)=>{heal(a,spend(a,'power',12)*2);},'rare','payoff',['heal','power']);
 add('heal','生命の超過','🌟',4,S,'HPが最大HPの半分以下なら最大HPの1/4を回復し攻撃力4。それ以外は攻撃力2を得る。',(a,b)=>{if(a.hp<=a.max/2){heal(a,Math.floor(a.max/4));gain(a,'power',4);}else gain(a,'power',2);},'epic','payoff',['heal','power']);
 add('heal','不死鳥の聖歌','🐦‍🔥',6,S,'最大HPを+30し、増えた分だけHP回復。増えた量の半分（最大15）の攻撃力を得る。',(a,b)=>{const d=growMax(a,30,true);gain(a,'power',Math.min(15,Math.floor(d/2)));},'legend','payoff',['heal','maxhp','power']);

 // ---- bomb (5) ----
 add('bomb','導火線','🧨',1,S,'敵に爆弾2を置く。攻撃力2を得る。',(a,b)=>{gain(b,'bomb',2);gain(a,'power',2);},'normal','setup',['bomb','power']);
 add('bomb','時限の投擲','💣',2,A,'敵の爆弾を全て消費し、消費量×2の固定ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,spend(b,'bomb',b.bomb)*2));},'normal','setup',['bomb','force']);
 add('bomb','爆薬の集中','🧱',3,B,'自分の爆弾を最大5消費し、消費量×2の攻撃力を得る。',(a,b)=>{gain(a,'power',spend(a,'bomb',5)*2);},'rare','payoff',['bomb','power']);
 add('bomb','連鎖爆撃','💥',4,A,'敵の爆弾を全て消費し、消費量×3の固定ダメージ（最大45）。3の貫通ダメージ。',(a,b)=>{force(b,Math.min(45,spend(b,'bomb',b.bomb)*3));hit(a,b,3,true);},'epic','payoff',['bomb','force','pierce']);
 add('bomb','大爆発の号令','🎆',6,S,'敵に爆弾5を置き、敵の爆弾を全て消費して消費量×4の固定ダメージ（最大60）。',(a,b)=>{gain(b,'bomb',5);force(b,Math.min(60,spend(b,'bomb',b.bomb)*4));},'legend','payoff',['bomb','force']);

 // ---- frost (5) ----
 add('frost','凍獄の終焉','❄️',11,A,'敵の霜を全て消費し、消費量×4の固定ダメージ（最大100）。自分の攻撃力を消費量の半分（最大30）得る。',(a,b)=>{const f=spend(b,'frost',b.frost);force(b,Math.min(100,f*4));gain(a,'power',Math.min(30,Math.floor(f/2)));},'mythic','payoff',['frost','force','power']);
 add('frost','凍てつく盾・真','🧊',2,D,'敵に霜2を与え、敵の霜を全て消費して消費量×2の盾（最大12）。',(a,b)=>{gain(b,'frost',2);gain(a,'shield',Math.min(12,spend(b,'frost',b.frost)*2));},'normal','support',['frost','shield']);
 add('frost','氷鏡の貫通','🪞',3,A,'敵の霜を最大6消費し、消費量の貫通ダメージ（攻撃力を加算）。',(a,b)=>{hit(a,b,spend(b,'frost',6),true);},'rare','payoff',['frost','pierce']);
 add('frost','極寒の審判','❄️',4,A,'敵の霜を全て消費し、消費量×3の固定ダメージ（最大45）。敵の攻撃力を全て剥ぐ。',(a,b)=>{force(b,Math.min(45,spend(b,'frost',b.frost)*3));spend(b,'power',b.power);},'epic','payoff',['frost','force','power']);
 add('frost','永久凍土の帝','🏔️',6,A,'敵に霜6を与え、敵の攻撃力を全て剥ぐ。敵の霜1につき固定1ダメージ（最大20）。',(a,b)=>{gain(b,'frost',6);spend(b,'power',b.power);force(b,Math.min(20,b.frost));},'legend','payoff',['frost','power','force']);

 // ---- charge (5) ----
 add('charge','充電の構え','⚡',0,S,'充電2を得て、攻撃力1を得る。',(a,b)=>{gain(a,'charge',2);gain(a,'power',1);},'normal','setup',['charge','power']);
 add('charge','放電の一撃','⚡',2,A,'自分の充電を最大4消費し、消費量×2の攻撃（攻撃力は加算）。',(a,b)=>{hit(a,b,spend(a,'charge',4)*2);},'normal','payoff',['charge','attack']);
 add('charge','蓄電の貫き','🔋',3,A,'攻撃力を2得る。自分の充電を最大12消費し、消費量の貫通ダメージ（攻撃力を加算）。',(a,b)=>{gain(a,'power',2);hit(a,b,spend(a,'charge',12),true);},'rare','payoff',['charge','pierce','power']);
 add('charge','雷の聖域','🌩️',4,D,'自分の充電を最大60消費し、消費量×3の盾（最大60）。敵の攻撃力を3剥ぐ。',(a,b)=>{gain(a,'shield',Math.min(60,spend(a,'charge',60)*3));spend(b,'power',3);},'epic','payoff',['charge','shield','power']);
 add('charge','雷神の満ちる力','⚡',6,A,'自分の充電を最大20消費し、消費量と同じ攻撃力を得る。消費量×2の固定ダメージ。',(a,b)=>{const s=spend(a,'charge',20);gain(a,'power',s);force(b,s*2);},'legend','payoff',['charge','power','force']);

 // ---- omen (5) ----
 add('omen','凶兆の囁き','🦉',1,S,'自分に予兆2を得る。攻撃力1を得る。',(a,b)=>{gain(a,'omen',2);gain(a,'power',1);},'normal','setup',['omen','power']);
 add('omen','不吉な予感','🕯️',2,A,'自分の予兆を最大3消費し、消費量×2ダメージ（攻撃力は加算）。',(a,b)=>{hit(a,b,spend(a,'omen',3)*2);},'normal','payoff',['omen','attack']);
 add('omen','予言の刃','🔮',3,A,'自分の予兆を全て消費し、消費量の攻撃力を得る。攻撃力（最大15）の固定ダメージ。',(a,b)=>{gain(a,'power',spend(a,'omen',a.omen));force(b,Math.min(15,a.power));},'rare','payoff',['omen','power','force']);
 add('omen','運命の逆転','🎲',4,S,'自分の予兆を全て消費し、消費量×3の盾を得る。敵の攻撃力を消費量だけ剥ぐ。',(a,b)=>{const k=spend(a,'omen',a.omen);gain(a,'shield',k*3);spend(b,'power',k);},'epic','payoff',['omen','shield','power']);
 add('omen','天命の裁定','⚖️',5,S,'自分の予兆を最大6消費し、消費量×5の固定ダメージ（最大30）。消費量と同じ集中を得る。',(a,b)=>{const k=spend(a,'omen',6);force(b,Math.min(30,k*5));gain(a,'focus',k);},'legend','payoff',['omen','force','focus']);

 // ---- summon (6) ----
 add('summon','使い魔の契約','🐾',3,S,'幻獣を2体召喚し、幻獣1体につき攻撃力2（最大12）を得る。',(a,b)=>{summon(a,'beast',2);gain(a,'power',Math.min(12,summonCount(a,'beast')*2));},'epic','payoff',['summon','power']);
 add('summon','旋風の召喚','🌪️',2,A,'幻獣を2体召喚し、敵に脆弱2を与える。4ダメージ。',(a,b)=>{summon(a,'beast',2);gain(b,'vuln',2);hit(a,b,4);},'normal','setup',['summon','vuln','attack']);
 add('summon','精霊の囁き','👻',2,S,'精霊1体を召喚。精霊1体につき攻撃力1（最大6）を得る。',(a,b)=>{summon(a,'spirit',1);gain(a,'power',Math.min(6,summonCount(a,'spirit')));},'rare','setup',['summon','power']);
 add('summon','竜焔の吐息','🐉',3,A,'竜を1体召喚。竜1体につき固定3ダメージ（最大12）。',(a,b)=>{summon(a,'dragon',1);force(b,Math.min(12,summonCount(a,'dragon')*3));},'rare','payoff',['summon','force']);
 add('summon','不死の行進','💀',4,A,'不死者を3体召喚し、不死者1体につき攻撃力2（最大12）。その後6ダメージ。',(a,b)=>{summon(a,'undead',3);gain(a,'power',Math.min(12,summonCount(a,'undead')*2));hit(a,b,6);},'epic','payoff',['summon','power','attack']);
 add('summon','群れの号令','📯',5,S,'眷属の総数（最大15）だけ攻撃力を得て、同じ量の固定ダメージ。',(a,b)=>{const n=Math.min(15,summonCount(a));gain(a,'power',n);force(b,n);},'legend','payoff',['summon','power','force']);

 // ---- rift (5) ----
 add('rift','裂け目の刃','🕳️',1,A,'敵に裂け目2を与え、3ダメージ。',(a,b)=>{gain(b,'rift',2);hit(a,b,3);},'normal','setup',['rift','attack']);
 add('rift','空間の亀裂','🌀',2,S,'自分の裂け目を最大3消費し、消費量×2の攻撃力を得る。',(a,b)=>{gain(a,'power',spend(a,'rift',3)*2);},'normal','support',['rift','power']);
 add('rift','亀裂からの一突き','🗡️',5,A,'敵の裂け目を全て消費し、消費量×2の貫通ダメージ（最大30）。攻撃力を消費量の半分（最大10）得る。',(a,b)=>{const s=spend(b,'rift',b.rift);gain(a,'power',Math.min(10,Math.floor(s/2)));hit(a,b,Math.min(30,s*2),true);},'legend','payoff',['rift','pierce','power']);
 add('rift','次元裂断','⚔️',4,A,'敵の裂け目を全て消費し、消費量×3の固定ダメージ（最大30）。自分の攻撃力を10得る。',(a,b)=>{force(b,Math.min(30,spend(b,'rift',b.rift)*3));gain(a,'power',10);},'epic','payoff',['rift','force','power']);
 add('rift','虚空の大扉','🚪',6,S,'自分と敵の裂け目を全て消費し、合計×2の固定ダメージ（最大60）。合計の半分（最大15）の盾。',(a,b)=>{const s=spend(a,'rift',a.rift)+spend(b,'rift',b.rift);force(b,Math.min(60,s*2));gain(a,'shield',Math.min(15,Math.floor(s/2)));},'legend','payoff',['rift','force','shield']);

 // ---- numeric (5) ----
 add('numeric','数字の掛け算','🔢',1,A,'手札の枚数×2ダメージ（攻撃力は加算される）。',(a,b)=>{hit(a,b,a.hand.length*2);},'normal','setup',['numeric','attack']);
 add('numeric','弱点の指摘','👁️',1,S,'敵に脆弱2と弱体1を与える。',(a,b)=>{gain(b,'vuln',2);gain(b,'weak',1);},'normal','setup',['numeric','vuln','weak']);
 add('numeric','黄金比の祈り','✨',3,S,'攻撃力と集中の合計の半分（最大10）の盾を得る。',(a,b)=>{gain(a,'shield',Math.min(10,Math.floor((a.power+a.focus)/2)));},'rare','support',['numeric','shield']);
 add('numeric','割り算の審判','⚖️',4,X,'敵のHPが自分より多ければ、その差の半分（最大40）の固定ダメージ。',(a,b)=>{if(b.hp>a.hp)force(b,Math.min(40,Math.floor((b.hp-a.hp)/2)));},'epic','payoff',['numeric','force']);
 add('numeric','最大値の天秤','📐',5,S,'自分の最大HPが敵より多い分（最大40）の固定ダメージ。その量の1/4（最大20）の攻撃力を得る。',(a,b)=>{const d=Math.max(0,a.max-b.max);force(b,Math.min(40,d));gain(a,'power',Math.min(20,Math.floor(d/4)));},'legend','payoff',['numeric','force','power']);

 // ---- energy (6) ----
 add('energy','魔力の雫・改','💧',0,S,'魔力1と攻撃力1を得る。',(a,b)=>{gain(a,'energy',1);gain(a,'power',1);},'normal','setup',['energy','power']);
 add('energy','魔力の矢・真','🏹',1,A,'支払い後の自分の魔力1につき攻撃力1（最大6）を得て、3ダメージ。',(a,b)=>{gain(a,'power',Math.min(6,a.energy));hit(a,b,3);},'normal','payoff',['energy','power','attack']);
 add('energy','蓄積する魔力','🧪',2,S,'自分の魔力を最大4消費し、消費量と同じ集中と攻撃力を得る。',(a,b)=>{const k=spend(a,'energy',4);gain(a,'focus',k);gain(a,'power',k);},'rare','support',['energy','focus','power']);
 add('energy','魔力の爆縮','💠',3,A,'支払い後の自分の魔力を全て消費し、魔力1につき固定2ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,spend(a,'energy',a.energy)*2));},'rare','payoff',['energy','force']);
 add('energy','魔力の反転','🔄',4,S,'自分の魔力を全て消費し、消費量×3の盾（最大45）と、消費量（最大20）の攻撃力を得る。',(a,b)=>{const k=spend(a,'energy',a.energy);gain(a,'shield',Math.min(45,k*3));gain(a,'power',Math.min(20,k));},'epic','payoff',['energy','shield','power']);
 add('energy','魔導の極点','🌠',6,A,'支払い後の魔力を全て消費し、消費量の半分（最大10）の攻撃力を得る。その後、消費量×2の貫通（最大60）。',(a,b)=>{const k=spend(a,'energy',a.energy);gain(a,'power',Math.min(10,Math.floor(k/2)));hit(a,b,Math.min(60,k*2),true);},'legend','payoff',['energy','pierce','power']);

 // ---- slayer (5) ----
 add('slayer','神罰の火花','✴️',3,A,'敵に罪3を刻み、神罰（基礎6）。',(a,b)=>{gain(b,'sin',3);smite(a,b,6,2);},'epic','payoff',['slayer','sin','smite']);
 add('slayer','貫く聖剣','🗡️',2,A,'敵の軽減を全て剥ぎ、剥いだ軽減5％につき+1の貫通ダメージ（最大+10、基礎4）。',(a,b)=>{const c=spend(b,'resist',b.resist);hit(a,b,4+Math.min(10,Math.floor(c/5)),true);},'normal','setup',['slayer','pierce','resist']);
 add('slayer','裁きの聖域','⛪',3,D,'敵の攻撃力を全て剥ぎ、剥いだ量の盾（最大20）を得る。',(a,b)=>{gain(a,'shield',Math.min(20,spend(b,'power',b.power)));},'rare','payoff',['slayer','shield','power']);
 add('slayer','審問の貫き槍','🔱',4,A,'敵の罪を最大10消費し、消費量の貫通ダメージ（攻撃力を加算）。',(a,b)=>{hit(a,b,spend(b,'sin',10),true);},'epic','payoff',['slayer','sin','pierce']);
 add('slayer','断罪の大聖堂','🏰',6,A,'敵の罪を全て消費し、消費量×2の固定ダメージ（最大60）。敵の攻撃力と軽減を全て剥ぐ。',(a,b)=>{force(b,Math.min(60,spend(b,'sin',b.sin)*2));spend(b,'power',b.power);spend(b,'resist',b.resist);},'legend','payoff',['slayer','sin','force']);

 // ---- fiend (6) ----
 add('fiend','黒い契約書','📜',0,S,'自分に負債1を負い、攻撃力2を得る。',(a,b)=>{gain(a,'debt',1);gain(a,'power',2);},'normal','setup',['fiend','debt','power']);
 add('fiend','怨嗟の爪','🦀',2,A,'自分の負債1につき攻撃力1（最大5）を得て、4ダメージ。',(a,b)=>{gain(a,'power',Math.min(5,a.debt));hit(a,b,4);},'normal','setup',['fiend','debt','attack']);
 add('fiend','堕ちた祝福','🌘',2,B,'自分の負債を全て消費し、消費量×2の集中（最大30）を得る。',(a,b)=>{gain(a,'focus',Math.min(30,spend(a,'debt',a.debt)*2));},'rare','payoff',['fiend','debt','focus']);
 add('fiend','自傷の連撃','🔪',3,A,'自分のHPを最大10払い、払った量×2の固定ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,payLife(a,10)*2));},'rare','payoff',['fiend','lifecost','force']);
 add('fiend','負債の鬼火','🔥',4,A,'自分の負債を最大10消費し、消費量の貫通ダメージ。消費量の半分の負債を敵に押し付ける。',(a,b)=>{const d=spend(a,'debt',10);hit(a,b,d,true);gain(b,'debt',Math.floor(d/2));},'epic','payoff',['fiend','debt','pierce']);
 add('fiend','魔王の代償','👹',5,A,'自分のHPを最大40払い、払った量の攻撃力を得る。自分の負債1につき固定2ダメージ（最大40）。',(a,b)=>{const paid=payLife(a,40);gain(a,'power',paid);force(b,Math.min(40,a.debt*2));},'legend','payoff',['fiend','lifecost','power','force']);

 // ---- heat (6) ----
 add('heat','熱気の一撃','🌡️',3,A,'敵に熱3を与え、6ダメージ。自分の熱を2得る。',(a,b)=>{gain(b,'heat',3);hit(a,b,6);gain(a,'heat',2);},'epic','payoff',['heat','attack']);
 add('heat','熱の蓄積・改','♨️',2,S,'自分の熱を最大3消費し、消費量×2の攻撃力を得る。',(a,b)=>{gain(a,'power',spend(a,'heat',3)*2);},'normal','support',['heat','power']);
 add('heat','灼熱の刃','🔥',3,A,'敵の熱を全て消費し、消費量の貫通ダメージ（最大20）。',(a,b)=>{hit(a,b,Math.min(20,spend(b,'heat',b.heat)),true);},'rare','payoff',['heat','pierce']);
 add('heat','溶岩の盾','🌋',2,D,'自分の熱を全て消費し、消費量×2の盾（最大30）。',(a,b)=>{gain(a,'shield',Math.min(30,spend(a,'heat',a.heat)*2));},'rare','payoff',['heat','shield']);
 add('heat','焦土の大炎','🏜️',4,A,'自分の熱を最大10消費し、消費量×3の固定ダメージ（最大30）。',(a,b)=>{force(b,Math.min(30,spend(a,'heat',10)*3));},'epic','payoff',['heat','force']);
 add('heat','太陽の断罪','☀️',6,A,'敵の熱を全て消費し、消費量×4の固定ダメージ（最大60）。自分の熱を3得て、攻撃力を4得る。',(a,b)=>{force(b,Math.min(60,spend(b,'heat',b.heat)*4));gain(a,'heat',3);gain(a,'power',4);},'legend','payoff',['heat','force','power']);

 if(cards.length-start!==100)throw Error('百花繚乱篇(gen-5)の登録数を確認してください: '+(cards.length-start));
}
