/* 百花繚乱篇 cards-w-fiend-2: 100 cards (theme fiend, edition 'wave').
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し。
 *  罪 → 毒 / 熱 / 借金 / HP（血） / 最大HP、盾 → 毒・HP、軽減 ↔ 罪、呪い札（捨て札の U 型）の活用。
 * 数値は「神級」寄り（同コスト・同レアリティの既存の1.3〜2倍が目安）。固定ダメージは各カード150以下。
 * 可変値は必ず Math.min / clamp で上限を設け、説明文にも書く。再帰・新フィールド・直接書き換えなし（CONTRACT の関数のみ）。
 * 一体型（1枚で変換まで完結）を半数以上にし、残りは他カードの資源とコンボする形。
 * 数値は draft。最終調整は PM。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave','fiend2',...tags],edition:'wave'});
 };
 // 自分の罪（0..cap の整数）。罪の上限は gain() が 0..999 に丸める。
 const sinAt=(a,cap)=>clamp(a.sin,0,cap);
 // 捨て札の呪い札（U 型）の枚数。手札・山札には触れない。
 const curses=(a)=>a.discard.filter(id=>cards[id]&&cards[id].type===U).length;

 // ---- normal 28 (cost 0–3) ----
 add('fiend','罪の火種','🔥',0,S,'自分に罪2。敵に熱1。',(a,b)=>{gain(a,'sin',2);gain(b,'heat',1);},'normal','setup',['sin','heat']);
 add('blood','血の刻印','🩸',0,S,'自分のHPを1支払う（1未満にはならない）。自分に罪2。',(a,b)=>{payLife(a,1);gain(a,'sin',2);},'normal','setup',['lifecost','sin','solo']);
 add('poison','毒の罪印','☠️',1,S,'敵に毒2。自分の罪1につき敵の毒+1（最大+3）。',(a,b)=>{gain(b,'poison',2+sinAt(a,3));},'normal','setup',['poison','sin']);
 add('debt','借金の囁き','📜',1,S,'敵に負債2。自分に罪1。',(a,b)=>{gain(b,'debt',2);gain(a,'sin',1);},'normal','setup',['debt','sin']);
 add('fiend','盾裂きの爪','🐾',1,A,'敵に4ダメージ。自分の盾1につき+1ダメージ（最大+4）。',(a,b)=>{hit(a,b,4+Math.min(4,a.shield));},'normal','payoff',['shield','attack']);
 add('fiend','罪の供物','🕯️',1,S,'自分の罪を最大2消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'sin',2));},'normal','defense',['sin','shield']);
 add('heat','熱の呼吸','🌬️',1,B,'自分の熱を最大3消費し、消費量と同じ攻撃力を得る。',(a,b)=>{gain(a,'power',spend(a,'heat',3));},'normal','payoff',['heat','power']);
 add('frost','凍てつく罪','❄️',1,S,'敵に凍結2。自分に罪1。',(a,b)=>{gain(b,'frost',2);gain(a,'sin',1);},'normal','setup',['frost','sin']);
 add('fiend','呪いの落とし子','🪦',2,S,'捨て札の呪い札1枚につき自分に罪1（最大3）。HP2回復。',(a,b)=>{gain(a,'sin',Math.min(3,curses(a)));heal(a,2);},'normal','setup',['curse','sin','heal','solo']);
 add('fiend','呪い喰い','🦷',2,A,'2ダメージ＋捨て札の呪い札1枚につき+2（最大+6）。',(a,b)=>{hit(a,b,2+Math.min(6,curses(a)*2));},'normal','payoff',['curse','attack','solo']);
 add('fiend','黒霧の衣','🧥',1,D,'軽減4%。自分の罪1につき軽減1%（最大+10%）。',(a,b)=>{gain(a,'resist',4+sinAt(a,10));},'normal','defense',['resist','sin']);
 add('blood','血肉の護壁','🛡️',1,D,'自分のHPを2支払う（1未満にはならない）。支払った量×3の盾。',(a,b)=>{gain(a,'shield',payLife(a,2)*3);},'normal','defense',['lifecost','shield','solo']);
 add('heat','熱封じの護符','🧧',2,D,'自分の熱を最大2消費し、消費量×3の盾。',(a,b)=>{gain(a,'shield',spend(a,'heat',2)*3);},'normal','defense',['heat','shield']);
 add('debt','負債の盾','🏦',2,D,'敵の負債1につき自分に盾2（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,b.debt*2));},'normal','defense',['debt','shield']);
 add('fiend','罪の一閃','⚔️',2,A,'自分の罪が2以上なら罪2を消費して5ダメージ。足りなければ2ダメージ。',(a,b)=>{if(sinAt(a,999)>=2){spend(a,'sin',2);hit(a,b,5);}else hit(a,b,2);},'normal','payoff',['sin','attack']);
 add('blood','毒血の杯','🍷',2,S,'自分のHPを3支払う（1未満にはならない）。支払った量と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',payLife(a,3));},'normal','setup',['lifecost','poison','solo']);
 add('heat','熱の刃','🗡️',2,A,'敵に4ダメージ。自分の熱1につき+1ダメージ（最大+6）。',(a,b)=>{hit(a,b,4+Math.min(6,a.heat));},'normal','payoff',['heat','attack']);
 add('fiend','盾崩しの呪い','🔨',2,S,'敵の盾を全て消費し、消費量の半分（切り捨て）の強制ダメージ。',(a,b)=>{force(b,Math.floor(spend(b,'shield',b.shield)/2));},'normal','payoff',['shield','force']);
 add('fiend','償いの祈り','🙏',1,S,'自分の罪を最大2消費し、消費量×2のHP回復。',(a,b)=>{heal(a,spend(a,'sin',2)*2);},'normal','payoff',['sin','heal']);
 add('heat','熱の残滓','♨️',1,S,'自分に熱3。HP1回復。',(a,b)=>{gain(a,'heat',3);heal(a,1);},'normal','setup',['heat','heal','solo']);
 add('poison','毒の心臓','💜',2,B,'敵の毒を2増やし、自分の罪を最大2消費して、消費量と同じ攻撃力を得る。',(a,b)=>{gain(b,'poison',2);gain(a,'power',spend(a,'sin',2));},'normal','payoff',['poison','sin','power']);
 add('fiend','黒き誓約','✒️',3,D,'装甲3。盾3。自分に罪1。',(a,b)=>{gain(a,'armor',3);gain(a,'shield',3);gain(a,'sin',1);},'normal','defense',['armor','shield','sin','solo']);
 add('blood','血肉の鋳造','🩸',2,S,'自分のHPを5支払う（1未満にはならない）。支払った量の半分（切り捨て）だけ最大HPを増やす。',(a,b)=>{growMax(a,Math.floor(payLife(a,5)/2));},'normal','setup',['lifecost','maxhp','solo']);
 add('fiend','軽減の横領','🪝',2,S,'敵の軽減を最大10奪い、自分の軽減に加える。',(a,b)=>{gain(a,'resist',spend(b,'resist',10));},'normal','setup',['resist']);
 add('fiend','黒血の拳','👊',3,A,'敵に7ダメージ。自分に罪2。',(a,b)=>{hit(a,b,7);gain(a,'sin',2);},'normal','setup',['attack','sin','solo']);
 add('debt','負債の鎖・改','⛓️',3,S,'敵に負債3。敵の盾を3剥ぐ。',(a,b)=>{gain(b,'debt',3);spend(b,'shield',3);},'normal','setup',['debt','shield']);
 add('poison','毒盾の転換','🧪',2,S,'自分の盾を最大4消費し、消費量と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'shield',4));},'normal','payoff',['shield','poison']);
 add('fiend','腐臭の祝福','🍄',0,B,'自分の攻撃力+1。自分に罪1。',(a,b)=>{gain(a,'power',1);gain(a,'sin',1);},'normal','setup',['power','sin']);

 // ---- rare 27 (cost 0–4) ----
 add('heat','熱血の誓い','🩸',1,S,'自分に熱2。自分のHPを2支払う（1未満にはならない）。',(a,b)=>{gain(a,'heat',2);payLife(a,2);},'rare','setup',['heat','lifecost']);
 add('fiend','呪詛の交換','🔁',2,S,'捨て札の呪い札1枚につき敵に毒2（最大3枚まで）。自分に罪1。',(a,b)=>{gain(b,'poison',2*Math.min(3,curses(a)));gain(a,'sin',1);},'rare','payoff',['curse','poison']);
 add('fiend','盾剥ぎの刃','🗡️',2,A,'敵の盾を最大6剥ぎ、剥いだ量だけ貫通ダメージを与える。',(a,b)=>{force(b,spend(b,'shield',6));},'rare','payoff',['shield','force']);
 add('poison','毒喰らう盾','🛡️',2,D,'敵の毒を全て消費し、消費量と同じ盾を得る。装甲1。',(a,b)=>{gain(a,'shield',spend(b,'poison',b.poison));gain(a,'armor',1);},'rare','defense',['poison','shield']);
 add('blood','血の供犠','🩸',3,A,'自分のHPを4支払う（1未満にはならない）。支払った量×2の貫通ダメージ（最大16）。',(a,b)=>{hit(a,b,Math.min(16,payLife(a,4)*2),true);},'rare','payoff',['lifecost','pierce']);
 add('heat','熱の爆縮','💥',3,S,'自分の熱を全て消費し、消費量の半分（切り捨て）の強制ダメージ（最大20）。',(a,b)=>{const h=spend(a,'heat',a.heat);force(b,Math.min(20,Math.floor(h/2)));},'rare','payoff',['heat','force']);
 add('debt','借金の利息','💰',2,R,'以後、自分のターン終了時に敵に負債1。',(a,b)=>{rule(a,'end','debt',1,'enemy');},'rare','engine',['debt','rule']);
 add('fiend','痛みの鎧','🛡️',2,R,'以後、自分がダメージを受けるたび盾2。',(a,b)=>{rule(a,'hurt','shield',2);},'rare','defense',['shield','rule']);
 add('poison','毒の共鳴','🫧',2,S,'敵の毒1につき自分に盾1（最大10）。敵に毒1。',(a,b)=>{gain(a,'shield',Math.min(10,b.poison));gain(b,'poison',1);},'rare','defense',['poison','shield']);
 add('heat','熱の盟約','🔥',2,B,'自分に熱3。自分の熱の半分（最大4）を攻撃力に加える。',(a,b)=>{gain(a,'heat',3);gain(a,'power',Math.min(4,Math.floor(a.heat/2)));},'rare','payoff',['heat','power']);
 add('fiend','罪と熱の融解','🌋',2,A,'自分の罪2と熱2を消費し、4ダメージ＋消費量×2（最大+8）。',(a,b)=>{const s=spend(a,'sin',2),h=spend(a,'heat',2);hit(a,b,4+Math.min(8,(s+h)*2));},'rare','payoff',['sin','heat','attack']);
 add('blood','鉄血の護り','🩸',2,D,'自分のHPを4支払う（1未満にはならない）。支払った量と同じ盾（最大16）。',(a,b)=>{gain(a,'shield',Math.min(16,payLife(a,4)));},'rare','defense',['lifecost','shield','solo']);
 add('fiend','罪を纏う外套','🧣',2,D,'自分の罪を全て消費し、消費量×3%の軽減（最大45%）。',(a,b)=>{gain(a,'resist',Math.min(45,spend(a,'sin',sinAt(a,999))*3));},'rare','defense',['sin','resist']);
 add('fiend','罪の押し付け','🪤',1,S,'敵に罪3を与える。自分の罪を1消費する。',(a,b)=>{gain(b,'sin',3);spend(a,'sin',1);},'rare','setup',['sin']);
 add('shield','盾の裏切り','🗝️',2,S,'自分の盾を最大5消費し、消費量と同じ脆弱を敵に与える。',(a,b)=>{gain(b,'vuln',spend(a,'shield',5));},'rare','payoff',['shield','vuln']);
 add('debt','冥界の貸付','📜',1,S,'敵に負債4。自分のHPを1支払う（1未満にはならない）。',(a,b)=>{gain(b,'debt',4);payLife(a,1);},'rare','setup',['debt','lifecost']);
 add('fiend','呪いの贄','🕯️',1,S,'捨て札の呪い札1枚につきHP1回復（最大5）。自分に罪1。',(a,b)=>{heal(a,Math.min(5,curses(a)));gain(a,'sin',1);},'rare','setup',['curse','heal']);
 add('frost','凍てつく盾','🧊',2,D,'敵の凍結1につき自分に盾2（最大10）。自分に罪1。',(a,b)=>{gain(a,'shield',Math.min(10,b.frost*2));gain(a,'sin',1);},'rare','defense',['frost','shield','sin']);
 add('frost','凍結の呪鎌','🌙',2,A,'3ダメージ。敵に凍結2。',(a,b)=>{hit(a,b,3);gain(b,'frost',2);},'rare','setup',['frost','attack']);
 add('fiend','罪の循環','🔄',2,S,'自分の罪を最大3消費し、消費量と同じ毒と負債を敵に与える。',(a,b)=>{const s=spend(a,'sin',3);gain(b,'poison',s);gain(b,'debt',s);},'rare','payoff',['sin','poison','debt']);
 add('poison','毒抱きの盾','🫙',2,D,'自分の毒を全て消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'poison',a.poison));},'rare','defense',['poison','shield']);
 add('blood','血と炎','🔥',2,S,'自分のHPを2支払う（1未満にはならない）。自分に熱4。',(a,b)=>{payLife(a,2);gain(a,'heat',4);},'rare','setup',['lifecost','heat']);
 add('fiend','罪の凱歌','🎺',3,B,'自分の罪1につき攻撃力+1（最大+8）。自分に罪1。',(a,b)=>{gain(a,'power',Math.min(8,sinAt(a,8)));gain(a,'sin',1);},'rare','payoff',['sin','power','solo']);
 add('poison','毒の刃','🗡️',3,A,'敵の毒1につき+1ダメージ（最大+10）。3ダメージ。',(a,b)=>{hit(a,b,3+Math.min(10,b.poison));},'rare','payoff',['poison','attack']);
 add('poison','病魔の契約','🦠',3,S,'敵に毒4。自分のHPを2支払う（1未満にはならない）。',(a,b)=>{gain(b,'poison',4);payLife(a,2);},'rare','setup',['poison','lifecost']);
 add('fiend','呪いの重圧','🪨',3,S,'捨て札の呪い札1枚につき敵に負債2（最大6）。',(a,b)=>{gain(b,'debt',Math.min(6,curses(a)*2));},'rare','setup',['curse','debt']);
 add('blood','血の聖杯','🍶',3,D,'自分のHPが半分以下なら盾10。HP2回復。',(a,b)=>{if(a.hp<=a.max/2)gain(a,'shield',10);heal(a,2);},'rare','defense',['heal','shield','lowhp','solo']);

 // ---- epic 22 (cost 1–6) ----
 add('fiend','罪喰いの大蛇','🐍',4,A,'自分の罪を全て消費し、消費量×2ダメージ（最大30）。自分に熱2。',(a,b)=>{hit(a,b,Math.min(30,spend(a,'sin',sinAt(a,999))*2));gain(a,'heat',2);},'epic','payoff',['sin','attack','heat','solo']);
 add('poison','毒の大釜','🫕',4,S,'自分の毒を全て消費し、消費量×2の強制ダメージ（最大40）。',(a,b)=>{force(b,Math.min(40,spend(a,'poison',a.poison)*2));},'epic','payoff',['poison','force']);
 add('debt','借取りの鐘','🔔',4,S,'敵の負債を全て消費し、消費量の強制ダメージ（最大40）。自分に負債2。',(a,b)=>{force(b,Math.min(40,spend(b,'debt',b.debt)));gain(a,'debt',2);},'epic','payoff',['debt','force']);
 add('blood','血涙の祭壇','🩸',3,S,'自分のHPの半分（切り捨て）を支払う。支払った量×2の盾（最大40）と、同量の攻撃力（最大20）。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));gain(a,'shield',Math.min(40,paid*2));gain(a,'power',Math.min(20,paid));},'epic','payoff',['lifecost','shield','power','solo']);
 add('heat','鉄の心臓','🫀',3,D,'装甲4。自分の熱1につき装甲+1（最大+6）。',(a,b)=>{gain(a,'armor',4+Math.min(6,a.heat));},'epic','defense',['heat','armor','solo']);
 add('fiend','罪人の鎖帷子','⛓️',3,D,'自分の罪を全て消費し、消費量×2の盾（最大40）。軽減5%。',(a,b)=>{gain(a,'shield',Math.min(40,spend(a,'sin',sinAt(a,999))*2));gain(a,'resist',5);},'epic','defense',['sin','shield','resist','solo']);
 add('heat','毒と熱の錬金','⚗️',3,B,'自分の熱を最大3消費し、消費量×2と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'heat',3)*2);},'epic','payoff',['heat','poison']);
 add('debt','借金の返済','💳',2,D,'自分の負債を全て消費し、消費量×2の盾（最大40）。',(a,b)=>{gain(a,'shield',Math.min(40,spend(a,'debt',a.debt)*2));},'epic','defense',['debt','shield','solo']);
 add('frost','凍獄の反射','🧊',4,D,'敵の凍結を全て消費し、消費量×3の装甲（最大30）。',(a,b)=>{gain(a,'armor',Math.min(30,spend(b,'frost',b.frost)*3));},'epic','defense',['frost','armor']);
 add('blood','盾の血肉化','🩸',3,S,'自分の盾を全て消費し、消費量と同じHPを回復（最大30）。',(a,b)=>{heal(a,Math.min(30,spend(a,'shield',a.shield)));},'epic','payoff',['shield','heal']);
 add('fiend','熱と罪の炉','♨️',2,S,'自分の罪を最大3消費し、消費量×2の熱を得る。',(a,b)=>{gain(a,'heat',spend(a,'sin',3)*2);},'epic','payoff',['sin','heat']);
 add('fiend','呪いの大釜','🍲',5,S,'捨て札の呪い札1枚につき（最大5枚）、敵に毒3と自分に盾3。',(a,b)=>{const n=Math.min(5,curses(a));gain(b,'poison',n*3);gain(a,'shield',n*3);},'epic','payoff',['curse','poison','shield']);
 add('fiend','死者の灯火','🕯️',2,S,'捨て札の呪い札1枚につきHP3回復（最大5枚）。',(a,b)=>{heal(a,Math.min(5,curses(a))*3);},'epic','payoff',['curse','heal']);
 add('blood','血の契約書・改','📑',2,S,'自分のHPを5支払う（1未満にはならない）。支払った量×2の負債を敵に与える（最大20）。',(a,b)=>{gain(b,'debt',Math.min(20,payLife(a,5)*2));},'epic','setup',['lifecost','debt']);
 add('fiend','軽減の堕落','🌒',4,B,'自分の軽減を最大30消費し、消費量の1/5（切り捨て）の罪と、消費量の1/3（切り捨て）の攻撃力を得る。',(a,b)=>{const r=spend(a,'resist',30);gain(a,'sin',Math.floor(r/5));gain(a,'power',Math.floor(r/3));},'epic','payoff',['resist','sin','power']);
 add('fiend','罪の大波','🌊',5,A,'自分の罪（最大30）ダメージ＋4。その後、自分の罪を半分（切り捨て）消費する。',(a,b)=>{const s=sinAt(a,999);hit(a,b,4+Math.min(30,s));spend(a,'sin',Math.floor(s/2));},'epic','payoff',['sin','attack','solo']);
 add('poison','毒の神罰','☣️',3,A,'敵の毒を全て消費し、消費量×2の貫通ダメージ（最大30）。',(a,b)=>{hit(a,b,Math.min(30,spend(b,'poison',b.poison)*2),true);},'epic','payoff',['poison','pierce']);
 add('heat','熱の聖杯','🏺',4,D,'自分の熱を全て消費し、消費量×2のHP回復（最大30）。',(a,b)=>{heal(a,Math.min(30,spend(a,'heat',a.heat)*2));},'epic','defense',['heat','heal','solo']);
 add('fiend','最大HPの防壁','🏯',3,D,'自分の最大HPの5分の1（最大40）の盾を得る。',(a,b)=>{gain(a,'shield',Math.min(40,Math.floor(a.max/5)));},'epic','defense',['shield','maxhp']);
 add('blood','血肉の錬金','⚗️',4,B,'自分のHPを4支払う（1未満にはならない）。支払った量の3/4（切り捨て）だけ最大HPを増やす。',(a,b)=>{growMax(a,Math.floor(payLife(a,4)*3/4));},'epic','payoff',['lifecost','maxhp','solo']);
 add('fiend','凍える罪','❄️',3,S,'敵に凍結4。自分に罪3。',(a,b)=>{gain(b,'frost',4);gain(a,'sin',3);},'epic','setup',['frost','sin']);
 add('heat','盗まれた熱','🥀',2,S,'敵の熱を全て奪い、自分の熱にする。',(a,b)=>{gain(a,'heat',spend(b,'heat',b.heat));},'epic','setup',['heat']);

 // ---- legend 18 (cost 3–9) ----
 add('fiend','罪喰らいの冥王','👹',6,A,'自分の罪×2ダメージ（最大60）。盾を貫く。自分の罪を半分（切り捨て）消費する。',(a,b)=>{const s=sinAt(a,999);hit(a,b,Math.min(60,s*2),true);spend(a,'sin',Math.floor(s/2));},'legend','payoff',['sin','pierce','solo']);
 add('poison','腐蝕の大神','🐸',5,S,'敵の毒を全て消費し、消費量×3の強制ダメージ（最大60）。敵の盾を全て剥ぐ。',(a,b)=>{force(b,Math.min(60,spend(b,'poison',b.poison)*3));spend(b,'shield',b.shield);},'legend','payoff',['poison','force','shield']);
 add('debt','借金王の死刑','💀',5,S,'敵の負債を全て消費し、消費量×2の強制ダメージ（最大60）。自分の負債を全て消費し、消費量×2の盾（最大40）。',(a,b)=>{force(b,Math.min(60,spend(b,'debt',b.debt)*2));gain(a,'shield',Math.min(40,spend(a,'debt',a.debt)*2));},'legend','payoff',['debt','force','shield','solo']);
 add('blood','血の大聖堂','🏛️',6,D,'自分のHPの半分（切り捨て）を支払い、支払った量×2の盾（最大60）と装甲5。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));gain(a,'shield',Math.min(60,paid*2));gain(a,'armor',5);},'legend','defense',['lifecost','shield','armor','solo']);
 add('heat','熱の大炉','🌋',6,X,'自分の熱を全て消費し、消費量×2のHP回復（最大60）と、消費量と同じ攻撃力（最大20）。',(a,b)=>{const h=spend(a,'heat',a.heat);heal(a,Math.min(60,h*2));gain(a,'power',Math.min(20,h));},'legend','payoff',['heat','heal','power','solo']);
 add('fiend','罪の大市','🏮',4,S,'自分の罪を最大10消費し、消費量×3の盾（最大30）と、消費量と同じ毒を敵に与える。',(a,b)=>{const k=spend(a,'sin',10);gain(a,'shield',Math.min(30,k*3));gain(b,'poison',k);},'legend','payoff',['sin','shield','poison','solo']);
 add('poison','毒と負債の饗宴','🍽️',6,S,'敵の毒を全て消費し、消費量のHP回復（最大40）。敵の負債を全て消費し、消費量の強制ダメージ（最大40）。',(a,b)=>{heal(a,Math.min(40,spend(b,'poison',b.poison)));force(b,Math.min(40,spend(b,'debt',b.debt)));},'legend','payoff',['poison','debt','heal']);
 add('fiend','不滅の王冠','👑',5,R,'以後、自分のターン開始時に盾4。自分に罪1。',(a,b)=>{rule(a,'start','shield',4);gain(a,'sin',1);},'legend','engine',['shield','sin','rule']);
 add('heat','煉獄の剣','⚔️',5,A,'敵に熱4。4ダメージ＋自分の熱×2（最大+30）。',(a,b)=>{gain(b,'heat',4);hit(a,b,4+Math.min(30,a.heat*2));},'legend','payoff',['heat','attack']);
 add('blood','鮮血の大祭','🩸',7,S,'自分のHPを6支払う（1未満にはならない）。支払った量×3の強制ダメージ（最大60）。',(a,b)=>{force(b,Math.min(60,payLife(a,6)*3));},'legend','payoff',['lifecost','force']);
 add('poison','毒の大海・改','🌊',6,B,'自分の毒を全て消費し、消費量と同じ攻撃力（最大30）。敵の毒を全て消費し、消費量の盾を自分に得る（最大30）。',(a,b)=>{gain(a,'power',Math.min(30,spend(a,'poison',a.poison)));gain(a,'shield',Math.min(30,spend(b,'poison',b.poison)));},'legend','payoff',['poison','power','shield']);
 add('frost','冷血の執行','🥶',5,S,'敵の凍結を全て消費し、消費量×2の貫通ダメージ（最大60）。自分に罪2。',(a,b)=>{force(b,Math.min(60,spend(b,'frost',b.frost)*2));gain(a,'sin',2);},'legend','payoff',['frost','force','sin']);
 add('fiend','罪の大守護','🏰',4,D,'自分の罪1につき軽減1%（最大30%）。自分の罪を2消費し、消費量×4の盾。',(a,b)=>{gain(a,'resist',Math.min(30,sinAt(a,999)));gain(a,'shield',spend(a,'sin',2)*4);},'legend','defense',['sin','resist','shield']);
 add('fiend','呪わしき王座','🪑',7,X,'捨て札の呪い札1枚につき（最大6枚）、敵に脆弱2と自分にHP2回復。',(a,b)=>{const n=Math.min(6,curses(a));gain(b,'vuln',n*2);heal(a,n*2);},'legend','payoff',['curse','vuln','heal']);
 add('fiend','罪と熱の大暴発','💥',7,A,'自分の罪と熱をすべて消費し、消費量の合計の強制ダメージ（最大60）。',(a,b)=>{const total=spend(a,'sin',sinAt(a,999))+spend(a,'heat',a.heat);force(b,Math.min(60,total));},'legend','payoff',['sin','heat','force']);
 add('fiend','鋼鉄の大罪','🛡️',4,D,'自分の盾を2倍にする（最大+60）。装甲3。',(a,b)=>{gain(a,'shield',Math.min(60,a.shield));gain(a,'armor',3);},'legend','defense',['shield','armor']);
 add('poison','毒血の大王','🩸',8,A,'敵の毒1につき+2ダメージ（最大+60）。自分のHPを4支払う（1未満にはならない）。',(a,b)=>{hit(a,b,Math.min(60,b.poison*2));payLife(a,4);},'legend','payoff',['poison','lifecost','attack']);
 add('debt','返済不能の刃','🗡️',9,A,'敵の負債1につき3ダメージ（最大60）。自分に罪3。',(a,b)=>{hit(a,b,Math.min(60,b.debt*3));gain(a,'sin',3);},'legend','payoff',['debt','sin','attack']);

 // ---- mythic 5 (cost 7–12): 降臨 ----
 add('fiend','邪神降臨・深淵の王','🌑',10,A,'自分の罪を全て消費し、消費量×3の貫通ダメージ（最大100）。自分のHPを半分（切り捨て）支払い、支払った量×2の盾（最大80）。',(a,b)=>{const s=spend(a,'sin',sinAt(a,999));hit(a,b,Math.min(100,s*3),true);const paid=payLife(a,Math.floor(a.hp/2));gain(a,'shield',Math.min(80,paid*2));},'mythic','payoff',['sin','pierce','lifecost','shield']);
 add('poison','腐神の大釜','🫧',9,S,'敵と自分の毒を全て消費し、合計×2の強制ダメージ（最大100）。',(a,b)=>{const total=spend(b,'poison',b.poison)+spend(a,'poison',a.poison);force(b,Math.min(100,total*2));},'mythic','payoff',['poison','force']);
 add('debt','負債の神域','🏯',10,X,'自分の負債を全て消費し、消費量×2の最大HP増加（最大40）と盾（最大40）。',(a,b)=>{const k=spend(a,'debt',a.debt);growMax(a,Math.min(40,k*2));gain(a,'shield',Math.min(40,k*2));},'mythic','payoff',['debt','maxhp','shield']);
 add('heat','熱と血の神殿','🔥',12,B,'自分の熱を全て消費し、消費量×3のHP回復（最大90）と、消費量の半分（切り捨て）の攻撃力（最大40）。',(a,b)=>{const h=spend(a,'heat',a.heat);heal(a,Math.min(90,h*3));gain(a,'power',Math.min(40,Math.floor(h/2)));},'mythic','payoff',['heat','heal','power']);
 add('fiend','冥府の大王降臨','👿',11,X,'不死者4体と竜2体を召喚。自分の罪を全て消費し、消費量×2の強制ダメージ（最大100）。',(a,b)=>{summon(a,'undead',4);summon(a,'dragon',2);force(b,Math.min(100,spend(a,'sin',sinAt(a,999))*2));},'mythic','payoff',['summon','sin','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
