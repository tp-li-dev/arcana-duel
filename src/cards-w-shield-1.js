/* 百花繚乱篇 cards-w-shield-1: 100 cards, theme 'shield', edition 'wave'.
 * Focus: 序盤〜中盤を回す軽量カードと一体型。盾を張ってその場で反撃・ドロー・魔力に変え、盾が多いほど強い。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Costs: normal 0-3, rare 0-4, epic 1-6, legend 3-9, mythic 7-12.
 * Only CONTRACT.md helpers are used (gain, spend, hit, force, heal, draw, mana, payLife, growMax, summon, rule, toss).
 * No new fighter fields, no recursion. Every variable term is capped in the description.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('shield','見張りの小盾','🛡️',0,S,'盾2を得て、1枚引く。',(a,b)=>{gain(a,'shield',2);draw(a,1);},'normal','setup',['shield','draw']);
 add('shield','薄紙の壁','🧻',0,D,'盾3。盾が10以上なら魔力1。',(a,b)=>{gain(a,'shield',3);if(a.shield>=10)mana(a,1);},'normal','support',['shield','energy']);
 add('shield','鉄板の打ち返し','🪨',1,A,'盾4を得て、盾の4分の1（最大5）のダメージ。',(a,b)=>{gain(a,'shield',4);hit(a,b,Math.min(5,Math.floor(a.shield/4)));},'normal','payoff',['shield','attack']);
 add('shield','籠手の受け流し','🥊',1,S,'盾2を得て、敵の盾を2剥ぐ。',(a,b)=>{gain(a,'shield',2);spend(b,'shield',2);},'normal','setup',['shield']);
 add('shield','鉄皮の舞','💃',2,A,'盾2を得て2ダメージ。盾が6以上なら4ダメージ。',(a,b)=>{gain(a,'shield',2);hit(a,b,a.shield>=6?4:2);},'normal','payoff',['shield','attack']);
 add('shield','石畳の守り','🧱',2,D,'盾5。手札が5枚以上なら盾をさらに3。',(a,b)=>{gain(a,'shield',5+(a.hand.length>=5?3:0));},'normal','setup',['shield']);
 add('shield','巡回の打撃','🔪',1,A,'盾を最大3消費し、消費量×2＋2ダメージ。',(a,b)=>{const s=spend(a,'shield',3);hit(a,b,s*2+2);},'normal','setup',['shield','attack']);
 add('shield','城門の番人','🚪',2,S,'盾4を得て、1枚引く。',(a,b)=>{gain(a,'shield',4);draw(a,1);},'normal','setup',['shield','draw']);
 add('shield','呼吸の盾','🌬️',0,S,'盾1を得て、魔力1を得る。',(a,b)=>{gain(a,'shield',1);mana(a,1);},'normal','setup',['shield','energy']);
 add('shield','丸盾の反撃','⚪',2,A,'盾6を得て、盾の5分の1（最大6）のダメージ。',(a,b)=>{gain(a,'shield',6);hit(a,b,Math.min(6,Math.floor(a.shield/5)));},'normal','payoff',['shield','attack']);
 add('shield','重ね張り','🧷',1,D,'盾の現在値の半分（切り上げ、最大10）を追加する。',(a,b)=>{gain(a,'shield',Math.min(10,Math.ceil(a.shield/2)));},'normal','setup',['shield']);
 add('shield','護衛の号令','📯',2,S,'盾3を得て、1枚引き、魔力1を得る。',(a,b)=>{gain(a,'shield',3);draw(a,1);mana(a,1);},'normal','support',['shield','draw','energy']);
 add('shield','錆びた蓋','🪣',1,D,'盾4。敵は次のターン魔力が1減る。',(a,b)=>{gain(a,'shield',4);gain(b,'tax',1);},'normal','support',['shield','tax']);
 add('shield','二段盾突き','🗡️',2,A,'盾1を得て3ダメージ。盾が10以上なら6ダメージ。',(a,b)=>{gain(a,'shield',1);hit(a,b,a.shield>=10?6:3);},'normal','payoff',['shield','attack']);
 add('shield','守りの歌','🎵',3,S,'盾2を得て、HPを1回復し、1枚引く。',(a,b)=>{gain(a,'shield',2);heal(a,1);draw(a,1);},'normal','support',['shield','heal','draw']);
 add('shield','盾磨き','🪞',0,S,'盾の10分の1（最大3）を得る。',(a,b)=>{gain(a,'shield',Math.min(3,Math.floor(a.shield/10)));},'normal','setup',['shield']);
 add('shield','打ち返しの盾','↩️',2,A,'盾の4分の1（最大8）のダメージを与え、その後盾2を得る。',(a,b)=>{hit(a,b,Math.min(8,Math.floor(a.shield/4)));gain(a,'shield',2);},'normal','payoff',['shield','attack']);
 add('shield','見極めの書','📖',1,S,'2枚引く。その後、手札1枚につき盾1（最大4）。',(a,b)=>{draw(a,2);gain(a,'shield',Math.min(4,a.hand.length));},'normal','setup',['shield','draw']);
 add('shield','灰色の防壁','🌫️',3,D,'盾9。魔力2を支払えるなら盾をさらに6。',(a,b)=>{gain(a,'shield',9);if(a.energy>=2){mana(a,-2);gain(a,'shield',6);}},'normal','payoff',['shield','energy']);
 add('shield','朝鐘の盾','🔔',1,S,'盾2。ターン開始時、魔力1。',(a,b)=>{gain(a,'shield',2);rule(a,'start','mana',1);},'normal','setup',['shield','energy','rule']);
 add('shield','石の人形','🗿',3,D,'盾6。ターン開始時、盾2。',(a,b)=>{gain(a,'shield',6);rule(a,'start','shield',2);},'normal','support',['shield','rule']);
 add('shield','盾の陣形','🔷',3,D,'盾6と装甲1。',(a,b)=>{gain(a,'shield',6);gain(a,'armor',1);},'normal','defense',['shield','armor']);
 add('shield','打ち払い','🌀',1,A,'2ダメージ。盾が4以上なら盾2を得る。',(a,b)=>{hit(a,b,2);if(a.shield>=4)gain(a,'shield',2);},'normal','payoff',['shield','attack']);
 add('shield','小さな反射','🔹',0,S,'盾1と反射1。',(a,b)=>{gain(a,'shield',1);gain(a,'reflect',1);},'normal','setup',['shield','reflect']);
 add('shield','重装の徒歩','🥾',2,D,'盾4。ターン終了時、魔力1。',(a,b)=>{gain(a,'shield',4);rule(a,'end','mana',1);},'normal','support',['shield','energy','rule']);
 add('shield','叩き返す盾','🔨',2,A,'敵の盾を2剥ぎ、自分の盾の3分の1（最大5）のダメージ。',(a,b)=>{spend(b,'shield',2);hit(a,b,Math.min(5,Math.floor(a.shield/3)));},'normal','payoff',['shield','attack']);
 add('shield','盾の贈り手','🎁',2,S,'盾3を得て、敵に盾2を与える。',(a,b)=>{gain(a,'shield',3);gain(b,'shield',2);},'normal','support',['shield']);
 add('shield','守勢の準備','📦',3,S,'盾5を得る。魔力2を支払えるなら盾2を追加して1枚引く。',(a,b)=>{gain(a,'shield',5);if(a.energy>=2){mana(a,-2);gain(a,'shield',2);draw(a,1);}},'normal','setup',['shield','draw','energy']);

 // ---- rare 27 (cost 0-4) ----
 add('shield','盾の連鎖・真','⛓️',2,S,'盾4を得て、1枚引く。盾が12以上なら魔力1。',(a,b)=>{gain(a,'shield',4);draw(a,1);if(a.shield>=12)mana(a,1);},'rare','setup',['shield','draw','energy']);
 add('shield','城壁の伝令','📣',1,S,'盾2を得る。1枚引く（盾10につき追加1枚、最大2枚）。',(a,b)=>{gain(a,'shield',2);draw(a,1+Math.min(2,Math.floor(a.shield/10)));},'rare','setup',['shield','draw']);
 add('shield','鏡盾','🪩',2,D,'盾4と反射2。',(a,b)=>{gain(a,'shield',4);gain(a,'reflect',2);},'rare','support',['shield','reflect']);
 add('shield','盾突きの連撃','⚔️',3,A,'盾を最大6消費し、消費量の半分＋3ダメージを2回。',(a,b)=>{const s=spend(a,'shield',6);const d=Math.floor(s/2)+3;hit(a,b,d);hit(a,b,d);},'rare','payoff',['shield','attack']);
 add('shield','守りの算術','🧮',2,S,'盾を現在値の5分の1（最大8）得て、1枚引く。',(a,b)=>{gain(a,'shield',Math.min(8,Math.floor(a.shield/5)));draw(a,1);},'rare','setup',['shield','draw']);
 add('shield','石畳の詠唱','🎼',2,S,'盾4。残り魔力が2以上なら魔力1。',(a,b)=>{gain(a,'shield',4);if(a.energy>=2)mana(a,1);},'rare','support',['shield','energy']);
 add('shield','朝焼けの盾','🌅',1,R,'ターン開始時、盾3と魔力1。',(a,b)=>{rule(a,'start','shield',3);rule(a,'start','mana',1);},'rare','setup',['shield','energy','rule']);
 add('shield','盾の審判・改','⚖️',2,A,'自分の盾の半分（最大12）の固定ダメージ。',(a,b)=>{force(b,Math.min(12,Math.floor(a.shield/2)));},'rare','payoff',['shield','force']);
 add('shield','迎え撃ち','🏹',3,D,'盾5。盾が10以上なら敵の盾を全て消費し、その量（最大12）で反撃。',(a,b)=>{gain(a,'shield',5);if(a.shield>=10){const s=spend(b,'shield',b.shield);hit(a,b,Math.min(12,s));}},'rare','payoff',['shield','attack']);
 add('shield','重装の号令','🎺',3,S,'盾5と装甲2。1枚引く。',(a,b)=>{gain(a,'shield',5);gain(a,'armor',2);draw(a,1);},'rare','defense',['shield','armor','draw']);
 add('shield','盾の栄光','🌟',4,S,'盾10を得て、2枚引く。',(a,b)=>{gain(a,'shield',10);draw(a,2);},'rare','payoff',['shield','draw']);
 add('shield','身代わりの鎧','🦺',2,D,'HPを最大4払い、払った量×3の盾（最大12）。',(a,b)=>{const paid=payLife(a,4);gain(a,'shield',paid*3);},'rare','setup',['shield','lifecost']);
 add('shield','盾から癒やしへ','🩹',2,S,'盾を最大6消費し、消費量の半分（切り上げ）回復。',(a,b)=>{const s=spend(a,'shield',6);heal(a,Math.ceil(s/2));},'rare','support',['shield','heal']);
 add('shield','二重の備え','🧰',3,D,'盾4。盾が8以上ならさらに盾8。',(a,b)=>{gain(a,'shield',4);if(a.shield>=8)gain(a,'shield',8);},'rare','payoff',['shield']);
 add('shield','盾の魔術師','🧙',1,S,'魔力1と盾2。魔力が5以上なら1枚引く。',(a,b)=>{mana(a,1);gain(a,'shield',2);if(a.energy>=5)draw(a,1);},'rare','setup',['shield','energy','draw']);
 add('shield','守護の鐘','⛪',2,S,'盾3。ターン終了時、盾2。',(a,b)=>{gain(a,'shield',3);rule(a,'end','shield',2);},'rare','support',['shield','rule']);
 add('shield','盾の燃焼','🔥',2,X,'盾を全て消費し、消費量÷3（最大30）の固定ダメージ。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(30,Math.floor(s/3)));},'rare','payoff',['shield','force']);
 add('shield','ひしゃげた鉄板','🛠️',0,D,'盾2。敵の盾を1剥ぐ。',(a,b)=>{gain(a,'shield',2);spend(b,'shield',1);},'rare','setup',['shield']);
 add('shield','打ち返しの号令','📢',3,A,'盾を1消費し、盾の4分の1（最大12）＋3ダメージ。',(a,b)=>{spend(a,'shield',1);hit(a,b,3+Math.min(12,Math.floor(a.shield/4)));},'rare','payoff',['shield','attack']);
 add('shield','軽装の魔導盾','🔮',1,D,'盾3と魔力2。',(a,b)=>{gain(a,'shield',3);mana(a,2);},'rare','support',['shield','energy']);
 add('shield','盾の市場','🏪',1,S,'盾を最大3消費し、1枚引く。消費した場合は魔力1。',(a,b)=>{const s=spend(a,'shield',3);draw(a,1);if(s>0)mana(a,1);},'rare','setup',['shield','draw','energy']);
 add('shield','見返りの壁','🧱',2,D,'盾3。このターン受けたダメージの半分（最大6）の盾。',(a,b)=>{gain(a,'shield',3+Math.min(6,Math.floor(a.damageTaken/2)));},'rare','payoff',['shield','damage']);
 add('shield','盾の大号','📯',4,A,'盾を全て消費し、消費量の5分の1（最大14）＋4ダメージ。',(a,b)=>{const s=spend(a,'shield',a.shield);hit(a,b,4+Math.min(14,Math.floor(s/5)));},'rare','payoff',['shield','attack']);
 add('shield','盾の循環','♻️',2,S,'盾3。このターン捨てた枚数（最大5）だけ盾を追加。',(a,b)=>{gain(a,'shield',3+Math.min(5,a.discarded));},'rare','payoff',['shield','discard']);
 add('shield','鉄の盃','🏆',3,D,'盾6を得て、HPを2回復する。',(a,b)=>{gain(a,'shield',6);heal(a,2);},'rare','support',['shield','heal']);
 add('shield','盾の狩人','🎯',2,A,'敵の盾を最大5剥ぎ、剥いだ量の2倍のダメージ。',(a,b)=>{const s=spend(b,'shield',5);hit(a,b,s*2);},'rare','payoff',['shield','attack']);
 add('shield','不屈の陣','⛺',4,D,'盾10。HPを2回復。盾が20以上なら魔力2。',(a,b)=>{gain(a,'shield',10);heal(a,2);if(a.shield>=20)mana(a,2);},'rare','defense',['shield','heal','energy']);

 // ---- epic 22 (cost 1-6) ----
 add('shield','盾の大聖堂','🕍',4,D,'盾12。1枚引く。ターン開始時、盾3。',(a,b)=>{gain(a,'shield',12);draw(a,1);rule(a,'start','shield',3);},'epic','setup',['shield','draw','rule']);
 add('shield','城塞の逆襲','🏯',4,A,'盾の半分（最大12）のダメージを与え、その後盾6を得る。',(a,b)=>{hit(a,b,Math.min(12,Math.floor(a.shield/2)));gain(a,'shield',6);},'epic','payoff',['shield','attack']);
 add('shield','堅牢な円陣','⭕',3,D,'盾8と装甲2。手札が3枚以下なら盾4を追加。',(a,b)=>{gain(a,'shield',8);gain(a,'armor',2);if(a.hand.length<=3)gain(a,'shield',4);},'epic','defense',['shield','armor']);
 add('shield','盾の詠唱','🎶',3,S,'盾の3分の1（最大10）を得て、魔力2。',(a,b)=>{gain(a,'shield',Math.min(10,Math.floor(a.shield/3)));mana(a,2);},'epic','support',['shield','energy']);
 add('shield','鏡の要塞','🏛️',5,D,'盾10と反射4。',(a,b)=>{gain(a,'shield',10);gain(a,'reflect',4);},'epic','defense',['shield','reflect']);
 add('shield','連盾の舞踏','💫',5,A,'盾4を得て、盾1につき1ダメージ（最大12）。',(a,b)=>{gain(a,'shield',4);hit(a,b,Math.min(12,a.shield));},'epic','payoff',['shield','attack']);
 add('shield','盾の息吹','🌬️',2,S,'盾4。ターン終了時、魔力1。',(a,b)=>{gain(a,'shield',4);rule(a,'end','mana',1);},'epic','setup',['shield','energy','rule']);
 add('shield','歯車の盾守','⚙️',4,S,'機械1体を召喚し、盾4を得る。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',4);},'epic','setup',['shield','summon']);
 add('shield','盾撃の伝承','🛡️',3,A,'盾を最大8消費し、消費量×2（最大16）のダメージ。',(a,b)=>{const s=spend(a,'shield',8);hit(a,b,Math.min(16,s*2));},'epic','payoff',['shield','attack']);
 add('shield','盾の書庫','📚',2,S,'盾2を得て2枚引く。盾が12以上ならさらに1枚。',(a,b)=>{gain(a,'shield',2);draw(a,2);if(a.shield>=12)draw(a,1);},'epic','setup',['shield','draw']);
 add('shield','盾の心臓','💓',3,D,'盾6。手札が1枚以上なら左端1枚を捨て、盾5を追加。',(a,b)=>{gain(a,'shield',6);if(a.hand.length){toss(a,1);gain(a,'shield',5);}},'epic','payoff',['shield','discard']);
 add('shield','石英の盾','💎',2,D,'盾7。敵に弱体1。',(a,b)=>{gain(a,'shield',7);gain(b,'weak',1);},'epic','support',['shield','weak']);
 add('shield','突撃の護り','🏃',2,R,'攻撃するたびに盾2を得る。',(a,b)=>{rule(a,'attack','shield',2);},'epic','setup',['shield','rule']);
 add('shield','重圧の盾撃','🔩',4,A,'盾の4分の1（最大12）を与え、同量の敵の盾を剥ぐ。',(a,b)=>{const d=Math.min(12,Math.floor(a.shield/4));hit(a,b,d);spend(b,'shield',d);},'epic','payoff',['shield','attack']);
 add('shield','巡回の鐘楼','🔔',3,R,'ターン開始時盾4。ターン終了時魔力1。',(a,b)=>{rule(a,'start','shield',4);rule(a,'end','mana',1);},'epic','setup',['shield','energy','rule']);
 add('shield','盾重ねの儀式','🕯️',3,X,'盾を2倍にする（増加は最大30）。',(a,b)=>{gain(a,'shield',Math.min(30,a.shield));},'epic','payoff',['shield']);
 add('shield','癒やしの盾','🧭',2,D,'盾4。このターン回復した量（最大6）を盾に変える。',(a,b)=>{gain(a,'shield',4+Math.min(6,a.healed));},'epic','payoff',['shield','heal']);
 add('shield','鎧の商人','🧾',3,S,'盾を最大10消費し、消費量の3分の2（切り捨て）を回復。',(a,b)=>{const s=spend(a,'shield',10);heal(a,Math.floor(s*2/3));},'epic','support',['shield','heal']);
 add('shield','盾の雪崩','🌊',6,A,'盾を全て消費し、消費量の4分の1（最大20）＋5ダメージ。',(a,b)=>{const s=spend(a,'shield',a.shield);hit(a,b,5+Math.min(20,Math.floor(s/4)));},'epic','payoff',['shield','attack']);
 add('shield','不動の守備','⛰️',5,D,'盾10。ターン開始時、魔力1。',(a,b)=>{gain(a,'shield',10);rule(a,'start','mana',1);},'epic','defense',['shield','energy','rule']);
 add('shield','盾守りの歌劇','🎭',4,S,'盾6、HPを2回復し、1枚引く。',(a,b)=>{gain(a,'shield',6);heal(a,2);draw(a,1);},'epic','support',['shield','heal','draw']);
 add('shield','盾の結界陣','🔯',6,D,'盾14。ターン開始時、盾4。',(a,b)=>{gain(a,'shield',14);rule(a,'start','shield',4);},'epic','defense',['shield','rule']);

 // ---- legend 18 (cost 3-9) ----
 add('shield','氷壁の大盾','🧊',5,D,'盾14。敵に凍結3。',(a,b)=>{gain(a,'shield',14);gain(b,'frost',3);},'legend','defense',['shield','frost']);
 add('shield','鉄城の連撃','🏰',6,A,'盾を全て消費し、消費量÷2（最大30）＋4ダメージ。',(a,b)=>{const s=spend(a,'shield',a.shield);hit(a,b,4+Math.min(30,Math.floor(s/2)));},'legend','payoff',['shield','attack']);
 add('shield','聖域の大円陣','✨',7,S,'盾20。2枚引く。ターン開始時、盾6。',(a,b)=>{gain(a,'shield',20);draw(a,2);rule(a,'start','shield',6);},'legend','setup',['shield','draw','rule']);
 add('shield','盾の大逆襲','⚡',7,A,'盾の半分（最大40）のダメージを与え、その後盾10を得る。',(a,b)=>{hit(a,b,Math.min(40,Math.floor(a.shield/2)));gain(a,'shield',10);},'legend','payoff',['shield','attack']);
 add('shield','盾筆頭の布告','📜',6,S,'3枚引く。引いた枚数×3の盾。',(a,b)=>{const n=draw(a,3);gain(a,'shield',n*3);},'legend','setup',['shield','draw']);
 add('shield','燃える鉄壁','🔥',5,D,'盾10。自分に熱3。',(a,b)=>{gain(a,'shield',10);gain(a,'heat',3);},'legend','defense',['shield','heat']);
 add('shield','二重要塞','🏯',8,X,'盾を最大50得る。盾が100以上なら敵に固定5ダメージ。',(a,b)=>{gain(a,'shield',50);if(a.shield>=100)force(b,5);},'legend','payoff',['shield','force']);
 add('shield','盾の魔術都市','🏙️',6,S,'魔力3と盾12。',(a,b)=>{mana(a,3);gain(a,'shield',12);},'legend','support',['shield','energy']);
 add('shield','不滅の城門','🚪',8,D,'盾25。ターン開始時、盾6。',(a,b)=>{gain(a,'shield',25);rule(a,'start','shield',6);},'legend','defense',['shield','rule']);
 add('shield','鋼鉄の巡礼','🚶',4,A,'盾4を得て、盾の3分の1（最大15）のダメージ。',(a,b)=>{gain(a,'shield',4);hit(a,b,Math.min(15,Math.floor(a.shield/3)));},'legend','payoff',['shield','attack']);
 add('shield','盾の大交換','🔄',5,S,'盾を最大20消費し、4点につき魔力1（最大5）。',(a,b)=>{const s=spend(a,'shield',20);mana(a,Math.min(5,Math.floor(s/4)));},'legend','support',['shield','energy']);
 add('shield','盾の審問官','⚖️',4,A,'盾の6分の1（最大10）の固定ダメージ。敵の盾を半分剥ぐ。',(a,b)=>{force(b,Math.min(10,Math.floor(a.shield/6)));spend(b,'shield',Math.floor(b.shield/2));},'legend','payoff',['shield','force']);
 add('shield','反射の大鏡','🪞',7,D,'盾8と反射8。',(a,b)=>{gain(a,'shield',8);gain(a,'reflect',8);},'legend','defense',['shield','reflect']);
 add('shield','盾の戦乙女','👼',6,S,'機械2体を召喚し、盾6を得る。',(a,b)=>{summon(a,'machine',2);gain(a,'shield',6);},'legend','setup',['shield','summon']);
 add('shield','盾の時の回廊','⏳',5,R,'ターン開始時盾5。ターン終了時盾3。',(a,b)=>{rule(a,'start','shield',5);rule(a,'end','shield',3);},'legend','setup',['shield','rule']);
 add('shield','墓標の盾','🪦',3,X,'HPを最大5払い、払った量×4の盾。',(a,b)=>{const paid=payLife(a,5);gain(a,'shield',paid*4);},'legend','setup',['shield','lifecost']);
 add('shield','城郭崩しの盾槌','🔨',9,A,'盾の3分の1（最大60）の固定ダメージ。',(a,b)=>{force(b,Math.min(60,Math.floor(a.shield/3)));},'legend','payoff',['shield','force']);
 add('shield','永久の防壁','💠',8,S,'盾15。最大HPを5増やす（今回の戦闘のみ）。',(a,b)=>{gain(a,'shield',15);growMax(a,5);},'legend','payoff',['shield','hp']);

 // ---- mythic 5 (cost 7-12): 降臨 ----
 add('shield','神殿の盾守','⛪',10,D,'盾を2倍にする（増加は最大100）。最大HPを10増やし、盾30。',(a,b)=>{gain(a,'shield',Math.min(100,a.shield));growMax(a,10);gain(a,'shield',30);},'mythic','payoff',['shield','hp']);
 add('shield','鋼鉄の大聖堂','🕌',12,X,'盾40。魔力を全て支払い、支払量×5の盾（最大200）。盾の半分の固定ダメージ（最大60）。',(a,b)=>{gain(a,'shield',40);const m=a.energy;mana(a,-m);gain(a,'shield',Math.min(200,m*5));force(b,Math.min(60,Math.floor(a.shield/2)));},'mythic','payoff',['shield','energy','force']);
 add('shield','鉄壁の十字軍','⚔️',9,S,'機械3体を召喚し、盾15。ターン開始時、盾10。',(a,b)=>{summon(a,'machine',3);gain(a,'shield',15);rule(a,'start','shield',10);},'mythic','setup',['shield','summon','rule']);
 add('shield','不動明王の盾','👑',11,D,'HPを最大20払い、払った量×6の盾（最大120）。最大HPを5増やす。',(a,b)=>{const paid=payLife(a,20);gain(a,'shield',paid*6);growMax(a,5);},'mythic','payoff',['shield','lifecost','hp']);
 add('shield','盾の終焉','🌑',7,A,'盾を全て消費し、消費量の3分の1（最大100）の固定ダメージ。敵の盾を半分剥ぐ。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(100,Math.floor(s/3)));spend(b,'shield',Math.floor(b.shield/2));},'mythic','payoff',['shield','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
