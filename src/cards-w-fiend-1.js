/* 百花繚乱篇 cards-w-fiend-1.js: 100 cards (theme fiend, edition 'wave').
 * 焦点: 序盤〜中盤を回す一体型。HP・負債・毒を払って罪を得て、その場で罪を
 * 強制ダメージ・盾・回復に変える。神級(LR)は派手な降臨として既存より強めに置く。
 * 構成: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * 使用は CONTRACT.md の helper のみ。可変値はすべて Math.min で上限を設け説明文に明記。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('fiend','囁く傷口','🩸',0,S,'HPを1支払う（1未満にはならない）。自分に罪1。',(a,b)=>{payLife(a,1);gain(a,'sin',1);},'normal','setup',['lifecost','sin']);
 add('fiend','罪の泥濘','🫧',1,A,'自分に罪2。敵に3ダメージ。',(a,b)=>{gain(a,'sin',2);hit(a,b,3);},'normal','setup',['sin','attack']);
 add('fiend','痛みの対価','🩹',1,A,'HPを2支払う（1未満にはならない）。支払い量×2の強制ダメージ（最大4）。',(a,b)=>{force(b,Math.min(4,payLife(a,2)*2));},'normal','payoff',['lifecost','force']);
 add('fiend','汚れた祝福','🍶',1,B,'自分に罪2。自分の罪と同じ盾（最大6）。',(a,b)=>{gain(a,'sin',2);gain(a,'shield',Math.min(6,a.sin));},'normal','setup',['sin','shield']);
 add('fiend','黒い焚き火','🔥',2,S,'自分に罪3。HP3回復。',(a,b)=>{gain(a,'sin',3);heal(a,3);},'normal','setup',['sin','heal']);
 add('fiend','疼く影の一撃','🌒',2,A,'自分に罪1。自分の罪×2の敵へのダメージ（最大8）。',(a,b)=>{gain(a,'sin',1);hit(a,b,Math.min(8,a.sin*2));},'normal','payoff',['sin','attack']);
 add('fiend','負債の杯','🏺',2,S,'敵に負債2。HPを2支払う（1未満にはならない）。',(a,b)=>{gain(b,'debt',2);payLife(a,2);},'normal','setup',['debt','lifecost']);
 add('fiend','罪なき者の盾','🪞',1,D,'HPを2支払う（1未満にはならない）。盾5。自分に罪1。',(a,b)=>{payLife(a,2);gain(a,'shield',5);gain(a,'sin',1);},'normal','defense',['lifecost','shield','sin']);
 add('fiend','煤けた呪符','📄',0,S,'自分に罪1。敵に毒1。',(a,b)=>{gain(a,'sin',1);gain(b,'poison',1);},'normal','setup',['sin','poison']);
 add('fiend','血吸いの小鬼','👺',2,A,'敵に4ダメージ。与えた分の半分（切り捨て）を回復。自分に罪1。',(a,b)=>{const d=hit(a,b,4);heal(a,Math.floor(d/2));gain(a,'sin',1);},'normal','setup',['heal','sin','attack']);
 add('fiend','墓穴の悔い','🕳️',1,S,'自分の罪1を消費できればHP4回復。できなければ盾2。',(a,b)=>{if(spend(a,'sin',1))heal(a,4);else gain(a,'shield',2);},'normal','payoff',['sin','heal','shield']);
 add('fiend','冷えた懺悔','🧊',2,S,'敵に凍結2。自分に罪2。',(a,b)=>{gain(b,'frost',2);gain(a,'sin',2);},'normal','setup',['frost','sin']);
 add('fiend','咎の火花','✨',1,A,'敵に3ダメージ。自分に罪1。',(a,b)=>{hit(a,b,3);gain(a,'sin',1);},'normal','setup',['sin','attack']);
 add('fiend','薄闇の供物','🕯️',0,B,'HPを1支払う（1未満にはならない）。攻撃力+2。',(a,b)=>{payLife(a,1);gain(a,'power',2);},'normal','setup',['lifecost','power']);
 add('fiend','罪の鈍器','🔨',2,A,'自分の罪1につき1ダメージ（最大6）。自分に罪1。',(a,b)=>{hit(a,b,Math.min(6,a.sin));gain(a,'sin',1);},'normal','payoff',['sin','attack']);
 add('fiend','秘儀の誓約','📜',2,D,'装甲3。自分に罪2。',(a,b)=>{gain(a,'armor',3);gain(a,'sin',2);},'normal','defense',['armor','sin']);
 add('fiend','腐れた聖水','💧',1,S,'敵に毒3。HP2回復。',(a,b)=>{gain(b,'poison',3);heal(a,2);},'normal','setup',['poison','heal']);
 add('fiend','煤煙の帳','🌫️',2,D,'軽減5%。自分に罪1。',(a,b)=>{gain(a,'resist',5);gain(a,'sin',1);},'normal','defense',['resist','sin']);
 add('fiend','鎖を断つ刃・改','🗡️',2,A,'敵の盾を3剥ぎ、4ダメージ。',(a,b)=>{spend(b,'shield',3);hit(a,b,4);},'normal','setup',['shield','attack']);
 add('fiend','代価の口づけ','💋',1,S,'HPを3支払う（1未満にはならない）。自分に罪3。',(a,b)=>{payLife(a,3);gain(a,'sin',3);},'normal','setup',['lifecost','sin']);
 add('fiend','飢えの盟約','🥀',3,B,'自分の罪を2消費し、消費量×2の攻撃力+。',(a,b)=>{const s=spend(a,'sin',2);gain(a,'power',s*2);},'normal','payoff',['sin','power']);
 add('fiend','夜霧の断罪','🌙',3,A,'自分に罪2。敵に6ダメージ。自分の罪が5以上なら10ダメージ。',(a,b)=>{gain(a,'sin',2);hit(a,b,a.sin>=5?10:6);},'normal','setup',['sin','attack']);
 add('fiend','腐肉の糧','🍖',1,S,'敵に負債1。HP2回復。',(a,b)=>{gain(b,'debt',1);heal(a,2);},'normal','setup',['debt','heal']);
 add('fiend','地獄の釘','📌',2,S,'敵に脆弱2。自分に罪1。',(a,b)=>{gain(b,'vuln',2);gain(a,'sin',1);},'normal','setup',['vuln','sin']);
 add('fiend','贖罪の雨','🌧️',3,D,'自分の罪を全て消費し、消費量と同じ盾（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,spend(a,'sin',a.sin)));},'normal','defense',['sin','shield']);
 add('fiend','凍る囁き','🥶',1,S,'敵に凍結2。HPを1支払う（1未満にはならない）。',(a,b)=>{gain(b,'frost',2);payLife(a,1);},'normal','setup',['frost','lifecost']);
 add('fiend','呪われた麦酒','🍺',0,B,'自分に罪1。攻撃力+1。',(a,b)=>{gain(a,'sin',1);gain(a,'power',1);},'normal','setup',['sin','power']);
 add('fiend','苦悶の爪痕','🩸',3,A,'敵に毒2。敵に4ダメージ。HPを2支払う（1未満にはならない）。',(a,b)=>{gain(b,'poison',2);hit(a,b,4);payLife(a,2);},'normal','payoff',['poison','attack','lifecost']);

 // ---- rare 27 (cost 0-4) ----
 add('fiend','罪喰いの盃','🏆',2,S,'自分の罪2を消費し、消費量×2の強制ダメージ。',(a,b)=>{force(b,spend(a,'sin',2)*2);},'rare','payoff',['sin','force']);
 add('fiend','代償の鎧','🛡️',2,D,'HPを2支払う（1未満にはならない）。自分の罪1につき盾2（最大10）。',(a,b)=>{payLife(a,2);gain(a,'shield',Math.min(10,a.sin*2));},'rare','defense',['lifecost','shield','sin']);
 add('fiend','咎人の罰則','⛓️',3,A,'自分に罪3。自分の罪の半分（切り捨て）を敵に強制ダメージ（最大20）。',(a,b)=>{gain(a,'sin',3);force(b,Math.min(20,Math.floor(a.sin/2)));},'rare','payoff',['sin','force']);
 add('fiend','黒曜の心臓','🖤',3,D,'HPを4支払う（1未満にはならない）。支払い量と同じ盾（最大20）。自分に罪2。',(a,b)=>{const paid=payLife(a,4);gain(a,'shield',Math.min(20,paid));gain(a,'sin',2);},'rare','defense',['lifecost','shield','sin']);
 add('fiend','冥婚の誓い','💍',1,S,'自分に罪2。自分の罪と同じHP回復（最大8）。',(a,b)=>{gain(a,'sin',2);heal(a,Math.min(8,a.sin));},'rare','setup',['sin','heal']);
 add('fiend','腐敗の触手','🐙',2,A,'敵の毒を全て消費し、消費量×3ダメージ（最大15）。',(a,b)=>{hit(a,b,Math.min(15,spend(b,'poison',b.poison)*3));},'rare','payoff',['poison','attack']);
 add('fiend','墓所の業火','🔥',3,A,'HPを2支払う（1未満にはならない）。支払い量×3の強制ダメージ（最大18）。',(a,b)=>{force(b,Math.min(18,payLife(a,2)*3));},'rare','payoff',['lifecost','force']);
 add('fiend','憑き物の贈り物','🎁',1,R,'自分に罪3。以後、自分のターン開始時に罪1。',(a,b)=>{gain(a,'sin',3);rule(a,'start','sin',1);},'rare','support',['sin','rule']);
 add('fiend','黒い泉','🌊',2,S,'自分の罪を2消費し、消費量×2のHP回復。',(a,b)=>{heal(a,spend(a,'sin',2)*2);},'rare','payoff',['sin','heal']);
 add('fiend','呪詛の傷跡','🩹',1,S,'敵に負債2。敵に毒2。自分に罪1。',(a,b)=>{gain(b,'debt',2);gain(b,'poison',2);gain(a,'sin',1);},'rare','setup',['debt','poison','sin']);
 add('fiend','盾食いの爪','🦂',2,A,'敵の盾を全て消費し、消費量の半分（切り捨て）を強制ダメージ。自分に罪1。',(a,b)=>{force(b,Math.floor(spend(b,'shield',b.shield)/2));gain(a,'sin',1);},'rare','payoff',['shield','force','sin']);
 add('fiend','罪の鏡','🪞',2,D,'軽減10%。自分の罪2以上なら盾6。',(a,b)=>{gain(a,'resist',10);if(a.sin>=2)gain(a,'shield',6);},'rare','defense',['resist','shield','sin']);
 add('fiend','虚ろな献身','🕳️',1,S,'HPを2支払う（1未満にはならない）。自分に罪2。敵に脆弱2。',(a,b)=>{payLife(a,2);gain(a,'sin',2);gain(b,'vuln',2);},'rare','setup',['lifecost','sin','vuln']);
 add('fiend','夜の鴉の祝福','🐦‍⬛',2,R,'盾2。自分に罪1。以後、自分のターン開始時に盾1。',(a,b)=>{gain(a,'shield',2);gain(a,'sin',1);rule(a,'start','shield',1);},'rare','support',['shield','rule','sin']);
 add('fiend','荒ぶる呪縛','🧶',3,A,'敵に毒2・衰弱1。自分に罪2。敵に4ダメージ。',(a,b)=>{gain(b,'poison',2);gain(b,'weak',1);gain(a,'sin',2);hit(a,b,4);},'rare','setup',['poison','weak','attack']);
 add('fiend','血の抽出','🩸',0,A,'HPを1支払う（1未満にはならない）。敵に3ダメージ。',(a,b)=>{payLife(a,1);hit(a,b,3);},'rare','setup',['lifecost','attack']);
 add('fiend','蝕む灰燼','🌑',2,A,'自分の罪を3消費し、消費量×2ダメージ（最大20）。与えた分の半分を回復。',(a,b)=>{const d=hit(a,b,Math.min(20,spend(a,'sin',3)*2));heal(a,Math.floor(d/2));},'rare','payoff',['sin','attack','heal']);
 add('fiend','闇の書記','📖',2,S,'自分に罪2。自分の罪が4以上なら敵に負債3。',(a,b)=>{gain(a,'sin',2);if(a.sin>=4)gain(b,'debt',3);},'rare','setup',['sin','debt']);
 add('fiend','断末魔の杯','🍷',1,S,'自分のHPが半分以下なら罪4。そうでなければ罪1。',(a,b)=>{gain(a,'sin',a.hp<=a.max/2?4:1);},'rare','setup',['sin','lowhp']);
 add('fiend','背負う十字','✝️',3,D,'自分に罪4。装甲4。',(a,b)=>{gain(a,'sin',4);gain(a,'armor',4);},'rare','defense',['sin','armor']);
 add('fiend','罪人の傷痕','🩸',2,S,'自分に罪1。自分の罪と同じ毒（最大8）を敵に。',(a,b)=>{gain(a,'sin',1);gain(b,'poison',Math.min(8,a.sin));},'rare','payoff',['sin','poison']);
 add('fiend','転ばぬ先の呪','🧩',2,D,'自分の罪と同じ盾（最大8）。その後、罪を2消費。',(a,b)=>{gain(a,'shield',Math.min(8,a.sin));spend(a,'sin',2);},'rare','defense',['sin','shield']);
 add('fiend','血濡れの遺品','🎗️',0,D,'HPを1支払う（1未満にはならない）。盾2。',(a,b)=>{payLife(a,1);gain(a,'shield',2);},'rare','defense',['lifecost','shield']);
 add('fiend','脈打つ呪印','🔮',3,B,'自分に罪2。自分の罪と同じ攻撃力（最大6）。',(a,b)=>{gain(a,'sin',2);gain(a,'power',Math.min(6,a.sin));},'rare','payoff',['sin','power']);
 add('fiend','魔眼の凝視','👁️',2,S,'敵に罪2を積み、敵の盾を2剥ぐ。自分に罪1。',(a,b)=>{gain(b,'sin',2);spend(b,'shield',2);gain(a,'sin',1);},'rare','setup',['sin','shield']);
 add('fiend','奈落への招待','🎟️',4,S,'HPを4支払う（1未満にはならない）。支払い量の強制ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,payLife(a,4)));},'rare','payoff',['lifecost','force']);
 add('fiend','夜盗の囁き','🦝',1,S,'敵の罪を最大2奪い、自分の罪にする。自分に罪1。',(a,b)=>{gain(a,'sin',spend(b,'sin',2));gain(a,'sin',1);},'rare','setup',['sin']);

 // ---- epic 22 (cost 1-6) ----
 add('fiend','罪の大鐘','🔔',3,D,'自分に罪3。自分の罪1につき盾2（最大20）。',(a,b)=>{gain(a,'sin',3);gain(a,'shield',Math.min(20,a.sin*2));},'epic','defense',['sin','shield']);
 add('fiend','奈落の吐息','🌬️',4,A,'HPを5支払う（1未満にはならない）。支払い量×2＋自分の罪の強制ダメージ（最大30）。',(a,b)=>{const paid=payLife(a,5);force(b,Math.min(30,paid*2+a.sin));},'epic','payoff',['lifecost','force','sin']);
 add('fiend','堕ちた星の血','⭐',4,A,'自分に罪4。自分の罪×2の貫通ダメージ（最大30）。',(a,b)=>{gain(a,'sin',4);hit(a,b,Math.min(30,a.sin*2),true);},'epic','payoff',['sin','pierce']);
 add('fiend','贖罪の大釜','🍲',2,S,'自分の罪の半分（切り捨て）を消費し、消費量×3のHP回復（最大24）。',(a,b)=>{const s=spend(a,'sin',Math.floor(a.sin/2));heal(a,Math.min(24,s*3));},'epic','payoff',['sin','heal']);
 add('fiend','呪毒の循環','🌀',3,S,'敵の毒を全て消費し、消費量×2の盾（最大16）。自分に罪1。',(a,b)=>{const p=spend(b,'poison',b.poison);gain(a,'shield',Math.min(16,p*2));gain(a,'sin',1);},'epic','defense',['poison','shield','sin']);
 add('fiend','暗黒の献杯','🥂',2,B,'HPを5支払う（1未満にはならない）。支払い量の攻撃力+。自分に罪2。',(a,b)=>{const paid=payLife(a,5);gain(a,'power',paid);gain(a,'sin',2);},'epic','payoff',['lifecost','power','sin']);
 add('fiend','魂の質入れ','📿',3,S,'HPを6支払う（1未満にはならない）。支払い量×2の盾。自分に罪4。',(a,b)=>{const paid=payLife(a,6);gain(a,'shield',paid*2);gain(a,'sin',4);},'epic','defense',['lifecost','shield','sin']);
 add('fiend','血の審判','⚖️',5,A,'自分に罪3。HPを4支払う（1未満にはならない）。自分の罪×2の強制ダメージ（最大40）。',(a,b)=>{gain(a,'sin',3);payLife(a,4);force(b,Math.min(40,a.sin*2));},'epic','payoff',['sin','lifecost','force']);
 add('fiend','黒血の結晶','💎',2,D,'装甲3。自分の罪と同じHP回復（最大8）。',(a,b)=>{gain(a,'armor',3);heal(a,Math.min(8,a.sin));},'epic','defense',['armor','heal']);
 add('fiend','燃える墓碑','🪦',4,X,'自分に罪5。敵に毒5。',(a,b)=>{gain(a,'sin',5);gain(b,'poison',5);},'epic','setup',['sin','poison']);
 add('fiend','縛り首の悪魔','😈',3,A,'敵に5ダメージ。自分の罪を3消費し、消費量と同じ毒を敵に。',(a,b)=>{hit(a,b,5);gain(b,'poison',spend(a,'sin',3));},'epic','payoff',['sin','poison','attack']);
 add('fiend','鎖の断罪者','⛓️',3,A,'自分に罪2。敵の盾を全て消費し、消費量の強制ダメージ（最大25）。',(a,b)=>{gain(a,'sin',2);force(b,Math.min(25,spend(b,'shield',b.shield)));},'epic','payoff',['sin','shield','force']);
 add('fiend','夜を食む獣','🐺',4,S,'幻獣2体を召喚。自分に罪3。敵に凍結2。',(a,b)=>{summon(a,'beast',2);gain(a,'sin',3);gain(b,'frost',2);},'epic','setup',['summon','sin','frost']);
 add('fiend','断絶の誓約','🪢',2,S,'自分の罪を2消費し、消費量×2の負債を敵に与える。',(a,b)=>{gain(b,'debt',spend(a,'sin',2)*2);},'epic','payoff',['sin','debt']);
 add('fiend','傷口の宴','🍽️',2,S,'HPを3支払う（1未満にはならない）。自分の罪×4の強制ダメージ（最大16）。',(a,b)=>{payLife(a,3);force(b,Math.min(16,a.sin*4));},'epic','payoff',['lifecost','sin','force']);
 add('fiend','腐りゆく誓約','📜',1,R,'自分に罪1。以後、自分のターン終了時に罪1。',(a,b)=>{gain(a,'sin',1);rule(a,'end','sin',1);},'epic','support',['sin','rule']);
 add('fiend','悪心の伝染','🦠',3,R,'以後、自分が攻撃するたび敵に毒1と自分に罪1。',(a,b)=>{rule(a,'attack','poison',1,'enemy');rule(a,'attack','sin',1);},'epic','support',['poison','sin','rule']);
 add('fiend','罪の血脈','🩸',4,R,'以後、自分がダメージを受けるたび罪2。',(a,b)=>{rule(a,'hurt','sin',2);},'epic','support',['sin','rule']);
 add('fiend','冥府の帳簿','📒',3,S,'敵の負債を最大20消費し、消費量の強制ダメージ。自分に罪2。',(a,b)=>{force(b,Math.min(20,spend(b,'debt',b.debt)));gain(a,'sin',2);},'epic','payoff',['debt','force','sin']);
 add('fiend','罪喰らいの胎','🥚',3,B,'盾3。自分の罪と同じ攻撃力（最大12）。',(a,b)=>{gain(a,'shield',3);gain(a,'power',Math.min(12,a.sin));},'epic','payoff',['shield','power','sin']);
 add('fiend','血の大河','🌊',5,S,'HPを8支払う（1未満にはならない）。支払い量の半分の強制ダメージ。自分に罪4。',(a,b)=>{const paid=payLife(a,8);force(b,Math.floor(paid/2));gain(a,'sin',4);},'epic','payoff',['lifecost','force','sin']);
 add('fiend','献身の聖域','🏯',5,D,'自分に罪4。自分の罪×2の盾（最大30）。HP5回復。',(a,b)=>{gain(a,'sin',4);gain(a,'shield',Math.min(30,a.sin*2));heal(a,5);},'epic','defense',['sin','shield','heal']);

 // ---- legend(UR) 18 (cost 3-9) ----
 add('fiend','罪の大壊','💥',5,X,'自分の罪を全て消費し、消費量×2の強制ダメージ（最大60）。',(a,b)=>{const s=spend(a,'sin',a.sin);force(b,Math.min(60,s*2));},'legend','payoff',['sin','force']);
 add('fiend','地獄の天秤','⚖️',4,S,'自分に罪3。自分と敵の罪の差（自分が多い分）の強制ダメージ（最大30）。',(a,b)=>{gain(a,'sin',3);force(b,Math.min(30,Math.max(0,a.sin-b.sin)));},'legend','payoff',['sin','force']);
 add('fiend','深淵の再起','🌑',5,B,'自分の罪の半分（切り捨て）を消費し、消費量×3の盾（最大60）と同量の攻撃力（最大20）。',(a,b)=>{const s=spend(a,'sin',Math.floor(a.sin/2));gain(a,'shield',Math.min(60,s*3));gain(a,'power',Math.min(20,s));},'legend','defense',['sin','shield','power']);
 add('fiend','最後の血判','🩸',3,A,'HPを最大HPの半分まで支払う。支払い量×2の貫通ダメージ（最大40）。',(a,b)=>{const paid=payLife(a,Math.max(0,a.hp-Math.floor(a.max/2)));hit(a,b,Math.min(40,paid*2),true);},'legend','payoff',['lifecost','pierce']);
 add('fiend','冥王の寵愛','👑',6,B,'自分に罪6。以後、自分のターン開始時に罪2。',(a,b)=>{gain(a,'sin',6);rule(a,'start','sin',2);},'legend','engine',['sin','rule']);
 add('fiend','絶望の神器','🗡️',6,A,'自分に罪4。自分の罪×3の貫通ダメージ（最大60）。',(a,b)=>{gain(a,'sin',4);hit(a,b,Math.min(60,a.sin*3),true);},'legend','payoff',['sin','pierce']);
 add('fiend','群れ呼ぶ大鐘','🔔',5,S,'精霊2体と不死者2体を召喚。自分に罪4。盾6。',(a,b)=>{summon(a,'spirit',2);summon(a,'undead',2);gain(a,'sin',4);gain(a,'shield',6);},'legend','setup',['summon','sin','shield']);
 add('fiend','腐蝕する真理','🧪',4,S,'敵の毒を全て消費し、消費量×2の強制ダメージ（最大40）。自分に罪2。',(a,b)=>{force(b,Math.min(40,spend(b,'poison',b.poison)*2));gain(a,'sin',2);},'legend','payoff',['poison','force','sin']);
 add('fiend','原罪の杯','🍷',4,X,'自分に罪8。HPを3支払う（1未満にはならない）。',(a,b)=>{gain(a,'sin',8);payLife(a,3);},'legend','setup',['sin','lifecost']);
 add('fiend','断罪の天蓋','⛩️',7,D,'自分に罪2。自分の罪×3の盾（最大60）。装甲5。',(a,b)=>{gain(a,'sin',2);gain(a,'shield',Math.min(60,a.sin*3));gain(a,'armor',5);},'legend','defense',['sin','shield','armor']);
 add('fiend','魂砕きの鎌','☠️',6,A,'HPを5支払う（1未満にはならない）。敵の盾を全て消費し、消費量＋支払い量×3の強制ダメージ（最大60）。',(a,b)=>{const paid=payLife(a,5);const sh=spend(b,'shield',b.shield);force(b,Math.min(60,sh+paid*3));},'legend','payoff',['lifecost','shield','force']);
 add('fiend','黒き獄卒','👿',5,S,'不死者3体を召喚。自分に罪5。敵に負債4。',(a,b)=>{summon(a,'undead',3);gain(a,'sin',5);gain(b,'debt',4);},'legend','setup',['summon','sin','debt']);
 add('fiend','背徳の抱擁','🤍',4,D,'自分に罪2。自分の罪1につきHP1回復（最大30）。',(a,b)=>{gain(a,'sin',2);heal(a,Math.min(30,a.sin));},'legend','defense',['sin','heal']);
 add('fiend','千の罪の聖櫃','🏺',5,B,'自分の罪の半分（切り捨て）を消費し、消費量の攻撃力+（最大50）。',(a,b)=>{const s=spend(a,'sin',Math.floor(a.sin/2));gain(a,'power',Math.min(50,s));},'legend','payoff',['sin','power']);
 add('fiend','凍獄の呪詛','❄️',4,S,'敵に凍結5。HPを3支払う（1未満にはならない）。自分に罪4。',(a,b)=>{gain(b,'frost',5);payLife(a,3);gain(a,'sin',4);},'legend','setup',['frost','lifecost','sin']);
 add('fiend','不死鳥の再誕の血','🔥',6,D,'自分の罪1につきHP2回復（最大30）。盾10。',(a,b)=>{heal(a,Math.min(30,a.sin*2));gain(a,'shield',10);},'legend','defense',['heal','shield','sin']);
 add('fiend','神殺しの陰','🌘',7,A,'自分に罪6。（自分の罪＋敵の罪）×2の強制ダメージ（最大60）。',(a,b)=>{gain(a,'sin',6);force(b,Math.min(60,a.sin*2+b.sin*2));},'legend','payoff',['sin','force']);
 add('fiend','暗黒流星','☄️',9,A,'HPを10支払う（1未満にはならない）。支払い量×2の貫通ダメージ（最大80）。自分に罪8。',(a,b)=>{const paid=payLife(a,10);hit(a,b,Math.min(80,paid*2),true);gain(a,'sin',8);},'legend','payoff',['lifecost','pierce','sin']);

 // ---- mythic(LR) 5 (cost 7-12): 切り札の降臨 ----
 add('fiend','邪神の降臨','👁️',10,X,'HPを最大HPの半分まで支払う。支払い量×3の強制ダメージ（最大120）。自分に罪10。',(a,b)=>{const paid=payLife(a,Math.max(0,a.hp-Math.floor(a.max/2)));force(b,Math.min(120,paid*3));gain(a,'sin',10);},'mythic','payoff',['lifecost','force','sin']);
 add('fiend','神喰いの大罪','🌑',9,A,'自分に罪10。敵の盾を全て消費。自分の罪×2の貫通ダメージ（最大100）。',(a,b)=>{gain(a,'sin',10);spend(b,'shield',b.shield);hit(a,b,Math.min(100,a.sin*2),true);},'mythic','payoff',['sin','shield','pierce']);
 add('fiend','千魔の饗宴','🍽️',8,S,'自分の罪を全て消費。消費量×2のHP回復（最大60）と同量の盾（最大60）。',(a,b)=>{const s=spend(a,'sin',a.sin);heal(a,Math.min(60,s*2));gain(a,'shield',Math.min(60,s));},'mythic','payoff',['sin','heal','shield']);
 add('fiend','冥府の王冠','👑',12,X,'自分に罪15。以後、自分のターン開始時に罪3を得て、敵に毒2。',(a,b)=>{gain(a,'sin',15);rule(a,'start','sin',3);rule(a,'start','poison',2,'enemy');},'mythic','engine',['sin','rule','poison']);
 add('fiend','万魔の大行進','🪐',11,B,'不死者2体・幻獣2体・竜1体を召喚。自分に罪5。自分の罪の半分（最大30）を攻撃力に。',(a,b)=>{summon(a,'undead',2);summon(a,'beast',2);summon(a,'dragon',1);gain(a,'sin',5);gain(a,'power',Math.min(30,Math.floor(a.sin/2)));},'mythic','payoff',['summon','sin','power']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
