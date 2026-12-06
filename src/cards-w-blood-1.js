/* 百花繚乱篇 blood-1 (血・自傷): 100 cards, edition 'wave'.
 * Focus: 序盤〜中盤を回す軽量カードと一体型。HPを払ってその場で盾・ダメージ・ドローに変える。HPが低いほど強い。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Costs follow the spec ranges.
 * Only CONTRACT.md helpers are used (payLife, gain, spend, hit, force, heal, draw, toss, recover, peekCard,
 * mana, rule, summon, growMax, rand, damageTaken, played, discarded). No recursion, no new fighter fields.
 * Every variable term is capped in the description. Fixed damage stays <=120.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('blood','薄皮の止血','🩹',0,D,'HPを2支払う。支払った量×3の盾を得る（最大6）。',a=>{const p=payLife(a,2);gain(a,'shield',Math.min(6,p*3));},'normal','setup',['lifecost','shield']);
 add('blood','一滴の対価','🩸',0,S,'HPを1支払い1枚引く。支払い後のHPが最大の半分以下なら、さらに1枚引く。',a=>{payLife(a,1);draw(a,1);if(a.hp<=a.max/2)draw(a,1);},'normal','setup',['lifecost','draw']);
 add('blood','血の小銭','🪙',0,S,'HPを1支払う。魔力+1。支払い後のHPが最大の3分の1以下なら魔力+3。',a=>{payLife(a,1);mana(a,a.hp<=a.max/3?3:1);},'normal','setup',['lifecost','energy']);
 add('blood','引き金の一滴','🔫',0,A,'HPを1支払う。敵に4ダメージ。',(a,b)=>{payLife(a,1);hit(a,b,4);},'normal','setup',['lifecost','attack']);
 add('blood','火傷の札','🔥',0,S,'自分に熱2を与え、HPを1支払う。自分の熱が3以上なら1枚引く。',a=>{gain(a,'heat',2);payLife(a,1);if(a.heat>=3)draw(a,1);},'normal','setup',['lifecost','heat','draw']);
 add('blood','赤い封蝋','🔴',1,S,'HPを2支払い、敵に負債2を与える。',(a,b)=>{payLife(a,2);gain(b,'debt',2);},'normal','setup',['lifecost','debt']);
 add('blood','血色の乾杯','🍷',0,B,'HPを1支払い、攻撃力+3。',a=>{payLife(a,1);gain(a,'power',3);},'normal','setup',['lifecost','power']);
 add('blood','傷の拍子','🥁',1,B,'HPを2支払い、攻撃力+5。支払い後のHPが最大の3分の1以下ならさらに攻撃力+5。',a=>{payLife(a,2);gain(a,'power',a.hp<=a.max/3?10:5);},'normal','setup',['lifecost','power']);
 add('blood','鉄錆の盾','🛡️',1,D,'HPを3支払う。支払った量×2の盾と、今ターン捨てた札1枚につき盾+2（最大+6）。',a=>{const p=payLife(a,3);gain(a,'shield',p*2+Math.min(6,a.discarded*2));},'normal','setup',['lifecost','shield','discard']);
 add('blood','骨の刃','🦴',1,A,'最大HPの10分の1（切り捨て、最大5）を支払い、支払った量×4の貫通ダメージ。',(a,b)=>{const p=payLife(a,Math.min(5,Math.floor(a.max/10)));hit(a,b,p*4,true);},'normal','setup',['lifecost','pierce']);
 add('blood','痛みの交換','🔄',2,S,'HPを3支払う。手札を1枚捨て、捨てた枚数×3の盾を得て2枚引く。',a=>{payLife(a,3);const k=toss(a,1);gain(a,'shield',k*3);draw(a,2);},'normal','setup',['lifecost','discard','draw']);
 add('blood','瀕死の一振','⚔️',2,A,'自分のHPが最大の4分の1以下なら敵に12ダメージ。それ以外はHPを4支払い敵に6ダメージ。',(a,b)=>{if(a.hp<=a.max/4)hit(a,b,12);else{payLife(a,4);hit(a,b,6);}},'normal','payoff',['lifecost','attack']);
 add('blood','血判の盾','🩸',2,D,'HPを最大4支払い、支払った量と同じ盾を得る。支払い後のHPが最大の半分以下なら1枚引く。',a=>{const p=payLife(a,4);gain(a,'shield',p);if(a.hp<=a.max/2)draw(a,1);},'normal','support',['lifecost','shield','draw']);
 add('blood','引き裂きの連鎖','⛓️',2,S,'HPを2支払う。今ターン使った札1枚につき盾+2（最大+8）。1枚引く。',a=>{payLife(a,2);gain(a,'shield',Math.min(8,a.played*2));draw(a,1);},'normal','setup',['lifecost','shield','draw']);
 add('blood','失血の毒瓶','🧪',1,S,'HPを2支払い、敵に毒4を与える。',(a,b)=>{payLife(a,2);gain(b,'poison',4);},'normal','setup',['lifecost','poison']);
 add('blood','血の回収','♻️',1,S,'HPを2支払い、捨て札を1枚手札に戻す。',a=>{payLife(a,2);recover(a,1);},'normal','setup',['lifecost','grave']);
 add('blood','乾いた包帯','🩹',1,D,'失っているHP（最大HP−現在HP）÷3（切り捨て、最大8）の盾を得る。',a=>{gain(a,'shield',Math.min(8,Math.floor(Math.max(0,a.max-a.hp)/3)));},'normal','support',['shield','lowhp']);
 add('blood','命の割り符','🎫',2,S,'HPを3支払う。支払い後のHPが最大の4分の1以下なら魔力4、それ以外は魔力2。',a=>{payLife(a,3);mana(a,a.hp<=a.max/4?4:2);},'normal','setup',['lifecost','energy']);
 add('blood','今日の出血','🩸',3,B,'HPを3支払う。このターンのHP損失÷2（切り捨て、最大+8）の攻撃力を得る。',a=>{payLife(a,3);gain(a,'power',Math.min(8,Math.floor(a.damageTaken/2)));},'normal','payoff',['lifecost','power']);
 add('blood','凝血の一手','🩸',3,A,'HPの半分（切り捨て、最大10）を支払い、支払った量×2ダメージ。',(a,b)=>{const p=payLife(a,Math.min(10,Math.floor(a.hp/2)));hit(a,b,p*2);},'normal','payoff',['lifecost','attack']);
 add('blood','薄氷の血','🧊',2,S,'HPを2支払い、敵に凍結2を与える。',(a,b)=>{payLife(a,2);gain(b,'frost',2);},'normal','setup',['lifecost','frost']);
 add('blood','赤字の計上','📒',1,S,'HPを2支払い、自分の負債を最大3消費する。消費量×2の盾を得る。',(a)=>{payLife(a,2);gain(a,'shield',spend(a,'debt',3)*2);},'normal','setup',['lifecost','debt','shield']);
 add('blood','早すぎる一撃','⚡',1,A,'HPを2支払い、支払った量×2＋今ターン使った札の枚数のダメージ（最大16）。',(a,b)=>{const p=payLife(a,2);hit(a,b,Math.min(16,p*2+a.played));},'normal','setup',['lifecost','attack']);
 add('blood','生傷の炉','🔥',2,S,'自分に熱3を与え、HPを2支払う。自分の熱が3以上なら敵に熱2を与える。',(a,b)=>{gain(a,'heat',3);payLife(a,2);if(a.heat>=3)gain(b,'heat',2);},'normal','setup',['lifecost','heat']);
 add('blood','一杯の血','🥛',1,S,'HPを2支払い魔力+2。手札が4枚以下なら1枚引く。',a=>{payLife(a,2);mana(a,2);if(a.hand.length<=4)draw(a,1);},'normal','setup',['lifecost','energy','draw']);
 add('blood','鈍い痛み','😣',0,D,'支払い後のHPが最大の半分以下なら盾8。それ以外はHPを2支払い盾6。',a=>{if(a.hp<=a.max/2)gain(a,'shield',8);else{payLife(a,2);gain(a,'shield',6);}},'normal','setup',['lifecost','shield']);
 add('blood','滴下の札','💉',3,S,'HPを4支払い2枚引く。支払い後のHPが最大の4分の1以下なら、さらに1枚引く。',a=>{payLife(a,4);draw(a,2);if(a.hp<=a.max/4)draw(a,1);},'normal','setup',['lifecost','draw']);
 add('blood','献血の計','🧾',2,S,'敵の盾を最大4剥ぐ。HPを2支払い、剥いだ量と同じ盾を得る。',(a,b)=>{const s=spend(b,'shield',4);payLife(a,2);gain(a,'shield',s);},'normal','setup',['lifecost','shield']);

 // ---- rare 27 (cost 0-4) ----
 add('blood','深傷の交換','🩻',3,S,'HPの3分の1（切り捨て、最大12）を支払い、支払った量と同じ盾。支払い量÷4（切り捨て）枚引く。',a=>{const p=payLife(a,Math.min(12,Math.floor(a.hp/3)));gain(a,'shield',p);draw(a,Math.floor(p/4));},'rare','support',['lifecost','shield','draw']);
 add('blood','血の矢羽','🪶',2,A,'HPを3支払い、敵に支払い量×4の貫通ダメージ。',(a,b)=>{const p=payLife(a,3);hit(a,b,p*4,true);},'rare','payoff',['lifecost','pierce']);
 add('blood','赤線の反撃','🚩',1,R,'以後、自分がHPを失うたび盾2を得る。',a=>{rule(a,'hurt','shield',2);},'rare','setup',['rule','shield']);
 add('blood','瀉血の坩堝','⚗️',1,X,'HPを5支払い、魔力3と攻撃力+3を得る。（使用後は消滅）',a=>{payLife(a,5);mana(a,3);gain(a,'power',3);},'rare','payoff',['lifecost','energy','power']);
 add('blood','骨の盾','🦴',3,D,'HPの4分の1（切り捨て、最大8）を支払い、支払った量×3の盾。支払い後HPが最大の半分以下なら盾+10。',a=>{const p=payLife(a,Math.min(8,Math.floor(a.hp/4)));gain(a,'shield',p*3+(a.hp<=a.max/2?10:0));},'rare','support',['lifecost','shield']);
 add('blood','血の杯','🏆',0,S,'HPを2支払い、次の自ターンの魔力+3。',a=>{payLife(a,2);gain(a,'boost',3);},'rare','setup',['lifecost','energy']);
 add('blood','傷と贈り物','🎁',1,S,'HPを2支払い、敵に支払った量×2の毒を与える。',(a,b)=>{const p=payLife(a,2);gain(b,'poison',p*2);},'rare','setup',['lifecost','poison']);
 add('blood','血の算盤','🧮',2,S,'今ターンのHP損失÷2（切り捨て、最大8）を回復。1枚引く。',a=>{heal(a,Math.min(8,Math.floor(a.damageTaken/2)));draw(a,1);},'rare','support',['heal','draw']);
 add('blood','脈打つ反撃','🫀',2,R,'以後、自分がHPを失うたび敵に毒1を与える。',a=>{rule(a,'hurt','poison',1,'enemy');},'rare','setup',['rule','poison']);
 add('blood','熱い血潮','🌋',1,S,'HPを2支払い、自分に熱3。山札の上から1枚引く。',a=>{payLife(a,2);gain(a,'heat',3);draw(a,1);},'rare','setup',['lifecost','heat','draw']);
 add('blood','失血の奮起','💢',0,B,'失っているHPの半分（切り捨て、最大10）の攻撃力を得る。HPを1支払う。',a=>{gain(a,'power',Math.min(10,Math.floor(Math.max(0,a.max-a.hp)/2)));payLife(a,1);},'rare','payoff',['lowhp','power']);
 add('blood','血の共鳴','🔔',2,A,'HPを2支払い、今ターン使った札1枚につき敵に2ダメージ（最大8）。',(a,b)=>{payLife(a,2);hit(a,b,Math.min(8,a.played)*2);},'rare','payoff',['lifecost','attack']);
 add('blood','自傷の目','👁️',2,S,'HPを2支払う。山札の一番上のコストが偶数なら盾6、奇数なら1枚引く。',a=>{payLife(a,2);const id=peekCard(a);if(id!==null&&cards[id].cost%2===0)gain(a,'shield',6);else draw(a,1);},'rare','setup',['lifecost','draw','shield']);
 add('blood','命の鉄床','🔨',3,A,'HPを3支払う。敵の盾を最大5剥ぎ、剥いだ量＋支払った量×2のダメージ。',(a,b)=>{const p=payLife(a,3);const s=spend(b,'shield',5);hit(a,b,s+p*2);},'rare','payoff',['lifecost','shield','attack']);
 add('blood','尽きない裏道','🛤️',1,S,'HPを1支払う。手札が3枚以下なら2枚引く。それ以外は1枚引く。',a=>{payLife(a,1);draw(a,a.hand.length<=3?2:1);},'rare','setup',['lifecost','draw']);
 add('blood','血だまりの手','🫳',2,S,'HPを2支払い、捨て札を最大2枚手札に戻す。戻した枚数×2の盾を得る。',a=>{payLife(a,2);const k=recover(a,2);gain(a,'shield',k*2);},'rare','support',['lifecost','grave','shield']);
 add('blood','寸止めの一撃','🎯',1,A,'HPを1支払う。支払い後のHPが最大の4分の1以下なら敵に12、それ以外は5ダメージ。',(a,b)=>{payLife(a,1);hit(a,b,a.hp<=a.max/4?12:5);},'rare','payoff',['lifecost','attack']);
 add('blood','不屈の反動','🛡️',3,D,'今ターンに失ったHP（最大12）と同じ盾を得る。その後HPを2支払う。',a=>{gain(a,'shield',Math.min(12,a.damageTaken));payLife(a,2);},'rare','support',['shield','lifecost']);
 add('blood','赤い賭け札','🎲',0,S,'HPを1支払う。乱数が0.5未満なら2枚引き、以上なら魔力2。',a=>{payLife(a,1);if(rand()<0.5)draw(a,2);else mana(a,2);},'rare','setup',['lifecost','random']);
 add('blood','痛覚の奔流','🌊',3,A,'HPを最大3支払い、支払った量＋今ターンのHP損失÷2（最大20）の貫通ダメージ。',(a,b)=>{const p=payLife(a,3);hit(a,b,Math.min(20,p+Math.floor(a.damageTaken/2)),true);},'rare','payoff',['lifecost','pierce']);
 add('blood','減血の帳簿','📕',2,S,'HPを2支払い、自分の負債を最大4消費。消費量と同じ魔力を得る。',a=>{payLife(a,2);mana(a,spend(a,'debt',4));},'rare','setup',['lifecost','debt','energy']);
 add('blood','脆い鎧','🥚',1,B,'HPを2支払い、自分の盾を最大10消費する。消費量の攻撃力を得る。',a=>{payLife(a,2);gain(a,'power',spend(a,'shield',10));},'rare','payoff',['lifecost','shield','power']);
 add('blood','灰色の交渉','⚖️',2,S,'敵の盾を全て剥ぐ。剥いだ量÷2（切り捨て、最大10）回復する。',(a,b)=>{const s=spend(b,'shield',b.shield);heal(a,Math.min(10,Math.floor(s/2)));},'rare','support',['heal','shield']);
 add('blood','出血サービス','🛎️',0,S,'HPを1支払い1枚引く。今ターン使った札が2枚以上なら敵に3ダメージ。',(a,b)=>{payLife(a,1);draw(a,1);if(a.played>=2)hit(a,b,3);},'rare','setup',['lifecost','draw','attack']);
 add('blood','深紅の鐘','🔔',4,X,'HPの半分（切り捨て、最大20）を支払い、支払った量×2の盾と支払った量÷2の魔力。（使用後は消滅）',a=>{const p=payLife(a,Math.min(20,Math.floor(a.hp/2)));gain(a,'shield',p*2);mana(a,Math.floor(p/2));},'rare','payoff',['lifecost','shield','energy']);

 add('blood','血を煮詰める','🍳',2,S,'HPを2支払い、手札を1枚捨てる。捨てた枚数×3回復し、1枚引く。',a=>{payLife(a,2);const k=toss(a,1);heal(a,k*3);draw(a,1);},'rare','support',['lifecost','discard','heal']);
 add('blood','赤い鎖の刻印','⛓️',3,B,'HPを4支払い、支払った量の攻撃力を得る。支払い後のHPが最大の半分以下なら盾6。',a=>{const p=payLife(a,4);gain(a,'power',p);if(a.hp<=a.max/2)gain(a,'shield',6);},'rare','payoff',['lifecost','power','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('blood','血判の賭場','🎰',3,A,'HPを最大5支払い、支払った量×3の貫通ダメージ。同量の盾を得る。',(a,b)=>{const p=payLife(a,5);hit(a,b,p*3,true);gain(a,'shield',p*3);},'epic','payoff',['lifecost','pierce','shield']);
 add('blood','失血の結晶','💎',2,B,'失っているHPの半分（切り捨て、最大20）の攻撃力を得る。HPを2支払う。',a=>{gain(a,'power',Math.min(20,Math.floor(Math.max(0,a.max-a.hp)/2)));payLife(a,2);},'epic','payoff',['lowhp','power']);
 add('blood','血の縁取り','🩸',4,S,'HPの半分（切り捨て、最大16）を支払い、支払った量の盾を得る。支払い量÷4（最大4）枚引く。',a=>{const p=payLife(a,Math.min(16,Math.floor(a.hp/2)));gain(a,'shield',p);draw(a,Math.min(4,Math.floor(p/4)));},'epic','support',['lifecost','shield','draw']);
 add('blood','瀕死の炎','🔥',2,A,'自分のHPが最大の4分の1以下なら敵に20ダメージ。それ以外はHPを3支払い敵に8ダメージ。',(a,b)=>{if(a.hp<=a.max/4)hit(a,b,20);else{payLife(a,3);hit(a,b,8);}},'epic','payoff',['lifecost','attack']);
 add('blood','暗い契約書','📜',4,S,'HPを3支払う。敵に負債5と毒3を与える。手札を1枚捨て、1枚引く。',(a,b)=>{payLife(a,3);gain(b,'debt',5);gain(b,'poison',3);draw(a,toss(a,1));},'epic','setup',['lifecost','debt','poison']);
 add('blood','傷の反照','🪞',3,D,'今ターンのHP損失（最大20）と同じ盾を得る。HPを1支払う。',a=>{gain(a,'shield',Math.min(20,a.damageTaken));payLife(a,1);},'epic','support',['shield','lifecost']);
 add('blood','殉教の一撃','✝️',5,A,'HPの半分（切り捨て、最大20）を支払い、支払った量×3の貫通ダメージ（最大60）。',(a,b)=>{const p=payLife(a,Math.min(20,Math.floor(a.hp/2)));hit(a,b,p*3,true);},'epic','payoff',['lifecost','pierce']);
 add('blood','逆流する血','🌀',2,R,'以後、自分がHPを失うたび魔力1を得る。',a=>{rule(a,'hurt','mana',1);},'epic','setup',['rule','energy']);
 add('blood','血潮の凝縮','🫀',3,B,'HPを4支払い、攻撃力+（支払い量×4、最大+20）。',a=>{const p=payLife(a,4);gain(a,'power',Math.min(20,p*4));},'epic','payoff',['lifecost','power']);
 add('blood','痛みの断片','🔹',1,S,'HPを1支払う。手札を最大3枚捨て、捨てた枚数×2の盾を得る。捨てた枚数だけ引く。',a=>{payLife(a,1);const k=toss(a,3);gain(a,'shield',k*2);draw(a,k);},'epic','setup',['lifecost','discard','shield']);
 add('blood','裂けた肉','🥩',4,D,'HPを5支払い、支払った量×3の盾。支払い後HPが最大の4分の1以下なら30回復。',a=>{const p=payLife(a,5);gain(a,'shield',p*3);if(a.hp<=a.max/4)heal(a,30);},'epic','support',['lifecost','shield','heal']);
 add('blood','生命の刃欠け','🗡️',4,A,'HPを4支払い、敵の盾を全て剥ぐ。剥いだ量の半分（最大20）の貫通ダメージ。',(a,b)=>{payLife(a,4);const s=spend(b,'shield',b.shield);hit(a,b,Math.min(20,Math.floor(s/2)),true);},'epic','payoff',['lifecost','shield','pierce']);
 add('blood','血の大浪','🌊',5,S,'敵に毒8を与える。HPを3支払い、敵の毒を最大6消費して消費量×2の固定ダメージ。',(a,b)=>{gain(b,'poison',8);payLife(a,3);force(b,spend(b,'poison',6)*2);},'epic','payoff',['lifecost','poison','force']);
 add('blood','紅蓮の心音','💓',3,R,'以後、自分がHPを失うたび自分に熱2。HPを2支払う。',a=>{rule(a,'hurt','heat',2);payLife(a,2);},'epic','setup',['rule','heat','lifecost']);
 add('blood','赤字の凱旋','🏳️',3,X,'HPを最大30（1未満にはならない）支払い、支払った量の攻撃力と同量の盾。（使用後は消滅）',a=>{const p=payLife(a,Math.min(30,Math.max(0,a.hp-1)));gain(a,'power',p);gain(a,'shield',p);},'epic','payoff',['lifecost','power','shield']);
 add('blood','失われた手札','🖐️',2,S,'HPを2支払う。手札を全て捨て（最大5枚まで）、捨てた枚数だけ引く。',a=>{payLife(a,2);draw(a,Math.min(5,toss(a,9)));},'epic','setup',['lifecost','discard','draw']);
 add('blood','切り株の指令','🪵',2,B,'HPを3支払い、攻撃力+3と次の自ターン魔力+3。',a=>{payLife(a,3);gain(a,'power',3);gain(a,'boost',3);},'epic','setup',['lifecost','power','energy']);
 add('blood','血涙の矢','🏹',1,A,'HPを1支払う。今ターン使った札の枚数+3の貫通ダメージ（最大10）。',(a,b)=>{payLife(a,1);hit(a,b,Math.min(10,a.played+3),true);},'epic','setup',['lifecost','pierce']);
 add('blood','赤き返礼','🎁',2,D,'HPを2支払う。敵の攻撃力を最大5減らし、盾5を得る。',(a,b)=>{payLife(a,2);spend(b,'power',5);gain(a,'shield',5);},'epic','support',['lifecost','power','shield']);
 add('blood','生き血の収穫','🌾',4,S,'HPを3支払い、捨て札を最大4枚手札に戻す。戻した枚数×2回復する。',a=>{payLife(a,3);heal(a,recover(a,4)*2);},'epic','support',['lifecost','grave','heal']);
 add('blood','借り物の命','🕯️',3,S,'自分の負債を最大6消費し、消費量だけHPを回復する。',a=>{heal(a,spend(a,'debt',6));},'epic','support',['debt','heal']);
 add('blood','裂け目の宣告','📣',5,A,'HPの3分の1（切り捨て、最大15）を支払い、敵に支払った量×4の固定ダメージ。その後、支払った量の盾を得る。',(a,b)=>{const p=payLife(a,Math.min(15,Math.floor(a.hp/3)));force(b,p*4);gain(a,'shield',p);},'epic','payoff',['lifecost','force','shield']);

 // ---- legend 18 (cost 3-9) ----
 add('blood','赤い天秤','⚖️',5,A,'HPの半分（最大30）を支払い、支払った量×3の固定ダメージ（最大90）。',(a,b)=>{const p=payLife(a,Math.min(30,Math.floor(a.hp/2)));force(b,p*3);},'legend','payoff',['lifecost','force']);
 add('blood','血の凱旋門','🏛️',6,B,'HPを最大20支払い、支払った量の攻撃力と盾を得る。手札を全て捨て、捨てた枚数（最大4）だけ引く。',a=>{const p=payLife(a,20);gain(a,'power',p);gain(a,'shield',p);draw(a,Math.min(4,toss(a,9)));},'legend','payoff',['lifecost','power','shield','draw']);
 add('blood','不死の脈','💗',3,S,'HPを1支払う。今ターン失ったHP（最大30）と同量を回復する。',a=>{payLife(a,1);heal(a,Math.min(30,a.damageTaken));},'legend','support',['lifecost','heal']);
 add('blood','凍える心臓','🧊',5,X,'HPの半分（最大20）を支払い、敵に凍結を支払った量と同じ量与え、同量の固定ダメージ。（使用後は消滅）',(a,b)=>{const p=payLife(a,Math.min(20,Math.floor(a.hp/2)));gain(b,'frost',p);force(b,p);},'legend','payoff',['lifecost','frost','force']);
 add('blood','失血の大神饗','🍷',7,S,'HPを最大25支払い、敵に毒を支払った量だけ与える。敵の毒を最大10消費し、消費量×3の固定ダメージ。',(a,b)=>{const p=payLife(a,25);gain(b,'poison',p);force(b,spend(b,'poison',10)*3);},'legend','payoff',['lifecost','poison','force']);
 add('blood','血の手品師','🎩',4,S,'HPを最大10支払い、支払った量の枚数（最大6）だけ引く。支払い後のHPが最大の4分の1以下なら魔力3。',a=>{const p=payLife(a,10);draw(a,Math.min(6,p));if(a.hp<=a.max/4)mana(a,3);},'legend','setup',['lifecost','draw','energy']);
 add('blood','逆行する骨','🦴',6,A,'HPを最大の3分の1（最大25）支払い、支払った量×2の貫通ダメージ＋今ターンのHP損失÷2（最大15）。',(a,b)=>{const p=payLife(a,Math.min(25,Math.floor(a.hp/3)));hit(a,b,p*2+Math.min(15,Math.floor(a.damageTaken/2)),true);},'legend','payoff',['lifecost','pierce']);
 add('blood','深淵の献血','🩸',8,S,'HPを最大30支払い、支払った量の盾を得る。敵の盾を全て剥ぐ。',(a,b)=>{const p=payLife(a,30);gain(a,'shield',p);spend(b,'shield',b.shield);},'legend','support',['lifecost','shield']);
 add('blood','鮮血の舞踏','💃',5,B,'自分の攻撃力+（失っているHP÷3、最大+25）。HPを3支払う。',a=>{gain(a,'power',Math.min(25,Math.floor(Math.max(0,a.max-a.hp)/3)));payLife(a,3);},'legend','payoff',['lowhp','power']);
 add('blood','血染めの戦旗','🚩',4,B,'攻撃力+8。以後、自分がHPを失うたび攻撃力+1。',a=>{gain(a,'power',8);rule(a,'hurt','power',1);},'legend','setup',['rule','power']);
 add('blood','生贄の狼煙','🔥',6,S,'HPの半分（最大30）を支払い、支払った量÷10（最大3）体の精霊を召喚する。',a=>{const p=payLife(a,Math.min(30,Math.floor(a.hp/2)));const k=Math.min(3,Math.floor(p/10));if(k>0)summon(a,'spirit',k);},'legend','setup',['lifecost','summon']);
 add('blood','回復の断崖','🪨',6,D,'HPを最大20支払い、支払った量×3の盾。支払い量÷5（切り捨て）の熱を自分に与える。',a=>{const p=payLife(a,20);gain(a,'shield',p*3);gain(a,'heat',Math.floor(p/5));},'legend','support',['lifecost','shield','heat']);
 add('blood','赤字の天使','👼',7,S,'HPを1残して全て支払う。支払った量×2の回復（最大40）。回復しきれない分は盾になる。',a=>{const p=payLife(a,Math.max(0,a.hp-1));heal(a,Math.min(40,p*2));},'legend','support',['lifecost','heal','shield']);
 add('blood','命の水門','🌊',6,R,'以後、自分がHPを失うたびHPを2回復する。',a=>{rule(a,'hurt','heal',2);},'legend','support',['rule','heal']);
 add('blood','最後の拍動','💔',9,X,'HPを1残して最大20支払い、支払った量×5の固定ダメージ（最大100）。（使用後は消滅）',(a,b)=>{const p=payLife(a,Math.min(20,Math.max(0,a.hp-1)));force(b,p*5);},'legend','payoff',['lifecost','force']);
 add('blood','血の祭壇','⛩️',4,S,'HPを最大15支払い、支払った量の2倍の盾を得る。支払い量÷3（切り捨て）枚引く。',a=>{const p=payLife(a,15);gain(a,'shield',p*2);draw(a,Math.floor(p/3));},'legend','support',['lifecost','shield','draw']);
 add('blood','失われし都の血','🏯',8,B,'失っているHP×2の攻撃力（最大+60）。HPを5支払う。',a=>{gain(a,'power',Math.min(60,Math.max(0,a.max-a.hp)*2));payLife(a,5);},'legend','payoff',['lowhp','power','lifecost']);
 add('blood','最期の一杯','🍶',4,S,'HPを1残して全て支払う。支払った量と同じ魔力（最大20）と盾（最大20）。',a=>{const p=payLife(a,Math.max(0,a.hp-1));mana(a,Math.min(20,p));gain(a,'shield',Math.min(20,p));},'legend','setup',['lifecost','energy','shield']);

 // ---- mythic 5 (cost 7-12) ----
 add('blood','血神の降臨','🩸',10,S,'HPの半分（最大40）を支払い、支払った量×2の盾。精霊2体と不死者2体を召喚する。',a=>{const p=payLife(a,Math.min(40,Math.floor(a.hp/2)));gain(a,'shield',p*2);summon(a,'spirit',2);summon(a,'undead',2);},'mythic','payoff',['lifecost','summon','shield']);
 add('blood','不滅の生贄','⚰️',9,B,'HPを1残して最大60支払い、支払った量×2の攻撃力。最大HP+15（同量回復）。',a=>{const p=payLife(a,Math.min(60,Math.max(0,a.hp-1)));gain(a,'power',p*2);growMax(a,15);},'mythic','payoff',['lifecost','power','maxhp']);
 add('blood','深紅の大災厄','🌋',12,A,'HPを最大60支払い、支払った量×2の貫通ダメージ（最大120）。手札を全て捨て、同数（最大5）引く。',(a,b)=>{const p=payLife(a,60);hit(a,b,Math.min(120,p*2),true);draw(a,Math.min(5,toss(a,9)));},'mythic','payoff',['lifecost','pierce','draw']);
 add('blood','無尽の献身','🕯️',8,S,'HPを最大30支払い、支払った量の魔力（最大20）と支払った量×2の盾（最大60）。山札の上から3枚引く。',a=>{const p=payLife(a,30);mana(a,Math.min(20,p));gain(a,'shield',Math.min(60,p*2));draw(a,3);},'mythic','support',['lifecost','energy','shield','draw']);
 add('blood','血涙の終焉','🌑',11,X,'HPを1残して支払い、支払った量×4の固定ダメージ（最大120）。手札を全て捨て、同数（最大6）引く。（使用後は消滅）',(a,b)=>{const p=payLife(a,Math.max(0,a.hp-1));force(b,Math.min(120,p*4));draw(a,Math.min(6,toss(a,9)));},'mythic','payoff',['lifecost','force','draw']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 blood-1の登録数を確認してください: '+(cards.length-start));
}
