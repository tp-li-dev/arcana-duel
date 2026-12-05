/* 百花繚乱篇 cards-w-heal-1 (theme heal): 100 cards, edition 'wave'.
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。回復してその場で攻撃・盾・最大HPへ変える。回復量を力に変える。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 23 (うち LR 5 は legend + tag 'mythic'; RARITIES に mythic は無い).
 * Only CONTRACT.md helpers and existing state fields. No new fields, no recursion. Variable terms are capped in the description.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('heal','薬草の包み・改','🌿',0,S,'HP2回復。',(a)=>{heal(a,2);},'normal','setup',['heal']);
 add('heal','小さな祈り・真','🕯️',0,S,'HP1回復し、1枚引く。',(a)=>{heal(a,1);draw(a,1);},'normal','setup',['heal','draw']);
 add('heal','清めの鈴','🔔',0,S,'HP1回復。敵の毒を1消す。',(a,b)=>{heal(a,1);spend(b,'poison',1);},'normal','setup',['heal','poison']);
 add('heal','苗床の土','🪴',0,S,'最大HP+1（同量回復）。',(a)=>{growMax(a,1);},'normal','setup',['heal','maxhp']);
 add('heal','白湯の一杯','🍵',1,S,'HP3回復。回復量の半分（切り捨て）を盾にする。',(a)=>{const h=heal(a,3);gain(a,'shield',Math.floor(h/2));},'normal','setup',['heal','shield']);
 add('heal','露のしずく','💧',1,A,'HP1回復し、敵に3ダメージ。攻撃として盾に防がれる。',(a,b)=>{heal(a,1);hit(a,b,3);},'normal','setup',['heal','attack']);
 add('heal','若葉の盾','🍃',1,D,'盾4を得る。HP1回復。',(a)=>{gain(a,'shield',4);heal(a,1);},'normal','defense',['heal','shield']);
 add('heal','芽吹きの杖','🌱',2,B,'攻撃力+1。HP2回復。',(a)=>{gain(a,'power',1);heal(a,2);},'normal','setup',['heal','power']);
 add('heal','薬研の一打','⚗️',2,A,'自分のHPを2支払い、敵に4ダメージ。その後HP2回復。',(a,b)=>{payLife(a,2);hit(a,b,4);heal(a,2);},'normal','setup',['heal','lifecost','attack']);
 add('heal','採取の手','🧺',2,S,'手札を最大2枚捨てる。捨てた枚数×2回復（最大4）。',(a)=>{const n=toss(a,Math.min(2,a.hand.length));heal(a,Math.min(4,n*2));},'normal','engine',['heal','discard']);
 add('heal','乾いた花束','💐',2,S,'捨て札1枚につきHP1回復（最大4）。',(a)=>{heal(a,Math.min(4,a.discard.length));},'normal','setup',['heal','discard']);
 add('heal','夜露の水差し','🫗',2,S,'HP2回復。今ターン回復した量と同じ盾を得る（最大6）。',(a)=>{heal(a,2);gain(a,'shield',Math.min(6,a.healed));},'normal','support',['heal','shield']);
 add('heal','癒しの包帯','🩹',1,D,'今ターン受けたダメージの半分（最大5）だけHP回復。盾2。',(a)=>{heal(a,Math.min(5,Math.floor(a.damageTaken/2)));gain(a,'shield',2);},'normal','defense',['heal','shield']);
 add('heal','薬草の湯','♨️',2,S,'HP4回復。熱1を得る。',(a)=>{heal(a,4);gain(a,'heat',1);},'normal','setup',['heal','heat']);
 add('heal','応急処置','🩺',2,S,'HP3回復。自分の毒を半分（切り捨て）消す。',(a)=>{heal(a,3);spend(a,'poison',Math.floor(a.poison/2));},'normal','setup',['heal','poison']);
 add('heal','薬膳スープ','🥣',2,S,'HP3回復し、1枚引く。',(a)=>{heal(a,3);draw(a,1);},'normal','setup',['heal','draw']);
 add('heal','花冠の戦士','👑',3,A,'HP3回復し、敵に4ダメージ。攻撃として盾に防がれる。',(a,b)=>{heal(a,3);hit(a,b,4);},'normal','payoff',['heal','attack']);
 add('heal','春風の護符','🎐',3,D,'盾5を得る。HP2回復。',(a)=>{gain(a,'shield',5);heal(a,2);},'normal','defense',['heal','shield']);
 add('heal','花祭りの鐘','🛎️',3,S,'最大HP+2（同量回復）。手札を1枚引く。',(a)=>{growMax(a,2);draw(a,1);},'normal','payoff',['heal','maxhp','draw']);
 add('heal','蜜蝋の灯火','🕯',1,S,'マナ1を得る。HP2回復。',(a)=>{mana(a,1);heal(a,2);},'normal','setup',['heal','mana']);
 add('heal','砂時計の薬','⏳',1,S,'HP2回復。敵の盾を1剥ぐ。',(a,b)=>{heal(a,2);spend(b,'shield',1);},'normal','setup',['heal','shield']);
 add('heal','血止めの糸','🧵',2,S,'自分の負債を2消し、HP3回復。',(a)=>{spend(a,'debt',2);heal(a,3);},'normal','setup',['heal','debt']);
 add('heal','にじむ傷薬','🧴',1,S,'自分に毒2を受ける。HP5回復。',(a)=>{gain(a,'poison',2);heal(a,5);},'normal','setup',['heal','poison']);
 add('heal','柔らかな葉','🍂',0,D,'盾2を得る。捨て札1枚につき盾+1（最大+3）。',(a)=>{gain(a,'shield',2+Math.min(3,a.discard.length));},'normal','defense',['shield','discard']);
 add('heal','夏草の香','🌾',2,B,'攻撃力+2。自分の負債1につきHP1回復（最大3）。',(a)=>{gain(a,'power',2);heal(a,Math.min(3,a.debt));},'normal','setup',['heal','power','debt']);
 add('heal','露草の一杯','🫖',1,S,'自分の熱を1消費し、消費量×3回復。',(a)=>{heal(a,3*spend(a,'heat',1));},'normal','setup',['heal','heat']);
 add('heal','樹液の矢','🏹',3,A,'HP2回復。敵に自分の盾の量（1〜6）ダメージ。攻撃として盾に防がれる。',(a,b)=>{heal(a,2);hit(a,b,Math.max(1,Math.min(6,a.shield)));},'normal','payoff',['heal','shield','attack']);
 add('heal','小さな芽','🌰',0,R,'以後、ターン開始時にHP1回復。',(a)=>{rule(a,'start','heal',1);},'normal','engine',['heal','rule']);

 // ---- rare 27 (cost 0-4) ----
 add('heal','癒やしの連鎖','🔗',2,B,'HP2回復。今ターン回復した量と同じ攻撃力（最大+4）。',(a)=>{heal(a,2);gain(a,'power',Math.min(4,a.healed));},'rare','payoff',['heal','power']);
 add('heal','再生の鱗','🐟',1,D,'盾3を得る。以後、ターン開始時にHP2回復。',(a)=>{gain(a,'shield',3);rule(a,'start','heal',2);},'rare','engine',['heal','shield','rule']);
 add('heal','花束の大盾','🌷',3,D,'HP4回復。回復量と同じ盾を得る（最大8）。',(a)=>{const h=heal(a,4);gain(a,'shield',Math.min(8,h));},'rare','defense',['heal','shield']);
 add('heal','命の質入れ','💱',2,S,'自分のHPを3支払い、支払った量×2回復。',(a)=>{const p=payLife(a,3);heal(a,p*2);},'rare','setup',['heal','lifecost']);
 add('heal','薬師の一振','🔪',2,A,'盾の半分（最大5）を消費し、消費量×2ダメージ（最低1）。HP3回復。',(a,b)=>{const k=Math.min(5,Math.floor(a.shield/2));spend(a,'shield',k);hit(a,b,Math.max(1,k*2));heal(a,3);},'rare','payoff',['heal','shield','attack']);
 add('heal','包帯の殴打','🥊',2,A,'今ターン受けたダメージ1につき敵に1ダメージ（1〜8）。HP2回復。',(a,b)=>{hit(a,b,Math.max(1,Math.min(8,a.damageTaken)));heal(a,2);},'rare','payoff',['heal','attack']);
 add('heal','花弁の舞','🌺',3,S,'手札を最大3枚捨てる。捨てた枚数×4回復（最大12）。1枚引く。',(a)=>{const n=toss(a,Math.min(3,a.hand.length));heal(a,Math.min(12,n*4));draw(a,1);},'rare','engine',['heal','discard','draw']);
 add('heal','生命の矢羽','🪶',1,B,'HP4回復。回復量と同じ攻撃力（最大+4）。',(a)=>{const h=heal(a,4);gain(a,'power',Math.min(4,h));},'rare','setup',['heal','power']);
 add('heal','回生の香','🪔',2,B,'HP3回復。回復量の半分（切り捨て）を攻撃力に加える（最大+6）。',(a)=>{const h=heal(a,3);gain(a,'power',Math.min(6,Math.floor(h/2)));},'rare','payoff',['heal','power']);
 add('heal','聖水の瓶','🍶',1,S,'敵の毒を全て消費し、消費量の半分（最大10）だけHP回復。',(a,b)=>{const k=spend(b,'poison',b.poison);heal(a,Math.min(10,Math.floor(k/2)));},'rare','payoff',['heal','poison']);
 add('heal','木漏れ日','🌤️',2,S,'HP4回復し、マナ1と盾2を得る。',(a)=>{heal(a,4);mana(a,1);gain(a,'shield',2);},'rare','setup',['heal','mana','shield']);
 add('heal','春の調べ','🎵',2,S,'HP2回復。手札が5枚以下なら2枚引く。',(a)=>{heal(a,2);if(a.hand.length<=5)draw(a,2);},'rare','setup',['heal','draw']);
 add('heal','墨染めの香','🖌️',1,B,'HP3回復。自分の熱を全て消費し、消費量を攻撃力に変える（最大+8）。',(a)=>{heal(a,3);gain(a,'power',Math.min(8,spend(a,'heat',a.heat)));},'rare','payoff',['heal','heat','power']);
 add('heal','命のしずく','💉',1,S,'自分の凍結を最大6消費し、消費量の半分（切り捨て）だけHP回復。',(a)=>{const k=spend(a,'frost',Math.min(6,a.frost));heal(a,Math.floor(k/2));},'rare','setup',['heal','frost']);
 add('heal','泉の祝福','⛲',2,S,'最大HP+2（回復はしない）。HP2回復。',(a)=>{growMax(a,2,false);heal(a,2);},'rare','setup',['heal','maxhp']);
 add('heal','根を張る','🌳',3,D,'盾6を得る。最大HP+1（回復はしない）。',(a)=>{gain(a,'shield',6);growMax(a,1,false);},'rare','defense',['shield','maxhp']);
 add('heal','春の終わり','🌸',3,X,'HP6回復。このバトル中、回復するたび盾1を得る。',(a)=>{heal(a,6);rule(a,'heal','shield',1);},'rare','engine',['heal','shield','rule']);
 add('heal','薬草の宴','🍲',3,S,'HP4回復。捨て札1枚につき盾1（最大4）。',(a)=>{heal(a,4);gain(a,'shield',Math.min(4,a.discard.length));},'rare','defense',['heal','shield','discard']);
 add('heal','生存本能','🦎',1,D,'HP2回復。盾が5未満なら盾を5まで上げる。',(a)=>{heal(a,2);if(a.shield<5)gain(a,'shield',5-a.shield);},'rare','defense',['heal','shield']);
 add('heal','腐葉の栄養','🍂',1,S,'敵の毒を最大3消費し、1つにつきHP2回復（最大6）。',(a,b)=>{const k=spend(b,'poison',Math.min(3,b.poison));heal(a,Math.min(6,k*2));},'rare','setup',['heal','poison']);
 add('heal','逆風の薬','🌬️',2,A,'自分の毒を全て消費。消費量×2回復（最大12）。消費量だけ敵にダメージ（最大8）。',(a,b)=>{const k=spend(a,'poison',a.poison);heal(a,Math.min(12,k*2));hit(a,b,Math.max(1,Math.min(8,k)));},'rare','payoff',['heal','poison','attack']);
 add('heal','白花の矢じり','⚪',3,A,'HP3回復。敵に3＋自分の盾の半分（最大9）ダメージ。攻撃として盾に防がれる。',(a,b)=>{heal(a,3);hit(a,b,3+Math.min(9,Math.floor(a.shield/2)));},'rare','payoff',['heal','shield','attack']);
 add('heal','呼吸の法','🌬',2,R,'以後、ターン開始時にマナ1を得る。',(a)=>{rule(a,'start','mana',1);},'rare','engine',['mana','rule']);
 add('heal','苔むした誓い','🪨',2,R,'以後、ターン終了時にHP1回復し、盾1を得る。',(a)=>{rule(a,'end','heal',1);rule(a,'end','shield',1);},'rare','engine',['heal','shield','rule']);
 add('heal','薬箱の加護','🧰',2,D,'盾3を得る。自分の負債を1消し、HP3回復。',(a)=>{gain(a,'shield',3);spend(a,'debt',1);heal(a,3);},'rare','defense',['heal','shield','debt']);
 add('heal','癒しの風車','💨',2,S,'HP2回復。自分の熱を2消費し、消費量だけ盾を得る。',(a)=>{heal(a,2);gain(a,'shield',spend(a,'heat',2));},'rare','setup',['heal','heat','shield']);
 add('heal','星屑の祈祷','✨',4,S,'手札を全て捨てる。捨てた枚数×2回復（最大10）。1枚引く。',(a)=>{const n=toss(a,a.hand.length);heal(a,Math.min(10,n*2));draw(a,1);},'rare','engine',['heal','discard','draw']);

 // ---- epic 22 (cost 1-6) ----
 add('heal','大輪の治癒','🌸',4,S,'HP8回復。今ターン回復した量を攻撃力に変える（最大+8）。',(a)=>{heal(a,8);gain(a,'power',Math.min(8,a.healed));},'epic','payoff',['heal','power']);
 add('heal','不死鳥の羽','🪶',4,D,'HP10回復。回復量の半分（最大10）を盾にする。',(a)=>{const h=heal(a,10);gain(a,'shield',Math.min(10,Math.floor(h/2)));},'epic','defense',['heal','shield']);
 add('heal','生命の両替所','💰',2,S,'自分のHPを半分（切り捨て）支払い、支払った量×2回復（最大20）。',(a)=>{const p=payLife(a,Math.floor(a.hp/2));heal(a,Math.min(20,p*2));},'epic','setup',['heal','lifecost']);
 add('heal','再誕の泉','⛲',5,S,'最大HP+4（回復はしない）。HPを全回復し、回復量を攻撃力に変える（最大+10）。',(a)=>{growMax(a,4,false);const h=heal(a,a.max-a.hp);gain(a,'power',Math.min(10,h));},'epic','payoff',['heal','maxhp','power']);
 add('heal','慈悲の刃','🗡️',2,A,'HP3回復。回復量×2の固定ダメージ（最大12）。',(a,b)=>{const h=heal(a,3);force(b,Math.min(12,h*2));},'epic','payoff',['heal','force']);
 add('heal','癒着の鎧','🛡️',3,D,'HP3回復。今ターンの回復量と同じ盾を得る（最大12）。',(a)=>{heal(a,3);gain(a,'shield',Math.min(12,a.healed));},'epic','defense',['heal','shield']);
 add('heal','残光の祈り','🌅',2,S,'HP3回復。手札を全て捨て、捨てた枚数×2回復（最大12）。',(a)=>{heal(a,3);const n=toss(a,a.hand.length);heal(a,Math.min(12,n*2));},'epic','engine',['heal','discard']);
 add('heal','祝福の残響','🔔',3,R,'以後、回復するたび攻撃力+1。',(a)=>{rule(a,'heal','power',1);},'epic','engine',['heal','power','rule']);
 add('heal','灰色の聖域','🏯',4,S,'盾を全て消費し、消費量だけHP回復（最大15）。',(a)=>{const k=spend(a,'shield',a.shield);heal(a,Math.min(15,k));},'epic','payoff',['heal','shield']);
 add('heal','血の聖杯・改','🏆',3,S,'HPを4支払い、支払った量×2回復（最大16）。盾2を得る。',(a)=>{const p=payLife(a,4);heal(a,Math.min(16,p*2));gain(a,'shield',2);},'epic','payoff',['heal','lifecost','shield']);
 add('heal','死花の饗宴','🥀',4,A,'捨て札1枚につき敵に2ダメージ（最大16）。HP5回復。',(a,b)=>{hit(a,b,Math.max(1,Math.min(16,a.discard.length*2)));heal(a,5);},'epic','payoff',['heal','discard','attack']);
 add('heal','春雷の芽','⚡',2,X,'充電を全て消費し、消費量だけHP回復（最大12）。',(a)=>{const k=spend(a,'charge',a.charge);heal(a,Math.min(12,k));},'epic','payoff',['heal','charge']);
 add('heal','神木の抱擁','🌲',5,B,'最大HP+5（同量回復）。今ターン回復量と同じ攻撃力（最大+10）。',(a)=>{growMax(a,5);gain(a,'power',Math.min(10,a.healed));},'epic','payoff',['heal','maxhp','power']);
 add('heal','救済の鐘','🔔',4,S,'敵の毒を全て消費。消費量の半分（最大12）だけHP回復し、同量の盾を得る。',(a,b)=>{const x=Math.floor(spend(b,'poison',b.poison)/2);heal(a,Math.min(12,x));gain(a,'shield',Math.min(12,x));},'epic','payoff',['heal','poison','shield']);
 add('heal','命の循環','♻️',3,S,'手札を1枚捨てて1枚引く。HP3回復。',(a)=>{toss(a,1);draw(a,1);heal(a,3);},'epic','engine',['heal','discard','draw']);
 add('heal','芽吹きの約定','📜',2,R,'以後、ターン開始時に盾2を得て、HP1回復する。',(a)=>{rule(a,'start','shield',2);rule(a,'start','heal',1);},'epic','engine',['heal','shield','rule']);
 add('heal','聖なる包帯','🧻',3,D,'HP5回復。自分の負債を全て消費し、消費量の半分（最大10）だけ回復。',(a)=>{heal(a,5);const k=spend(a,'debt',a.debt);heal(a,Math.min(10,Math.floor(k/2)));},'epic','defense',['heal','debt']);
 add('heal','花粉の帳','🌼',3,D,'盾6を得る。盾が10以上なら攻撃力+2。HP2回復。',(a)=>{gain(a,'shield',6);if(a.shield>=10)gain(a,'power',2);heal(a,2);},'epic','defense',['heal','shield','power']);
 add('heal','霊薬の調合','⚗️',3,S,'自分の熱を全て消費し、消費量×2回復（最大20）。',(a)=>{const k=spend(a,'heat',a.heat);heal(a,Math.min(20,k*2));},'epic','payoff',['heal','heat']);
 add('heal','凍土の結界','🧊',3,S,'自分の凍結を全て消費。消費量1につき盾1（最大12）。HP2回復。',(a)=>{const k=spend(a,'frost',a.frost);gain(a,'shield',Math.min(12,k));heal(a,2);},'epic','defense',['heal','frost','shield']);
 add('heal','慈雨の結界','🌧️',4,R,'HP4回復。このバトル中、被弾するたび盾2を得る。',(a)=>{heal(a,4);rule(a,'hurt','shield',2);},'epic','engine',['heal','shield','rule']);
 add('heal','聖光の集い','🌟',5,S,'HP6回復。今ターン受けたダメージと同量の盾を得る（最大12）。',(a)=>{heal(a,6);gain(a,'shield',Math.min(12,a.damageTaken));},'epic','defense',['heal','shield']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('heal','花嵐の大回復','🌸',6,S,'HP10回復。今ターン回復した量だけ攻撃力+（最大+20）。',(a)=>{heal(a,10);gain(a,'power',Math.min(20,a.healed));},'legend','payoff',['heal','power']);
 add('heal','不滅の再生者','🌳',7,D,'盾12を得る。HP8回復。以後、ターン開始時にHP2回復。',(a)=>{gain(a,'shield',12);heal(a,8);rule(a,'start','heal',2);},'legend','defense',['heal','shield','rule']);
 add('heal','生死の天秤','⚖️',5,S,'HPの半分（切り捨て）を支払い、支払った量×3回復（最大30）。',(a)=>{const p=payLife(a,Math.floor(a.hp/2));heal(a,Math.min(30,p*3));},'legend','payoff',['heal','lifecost']);
 add('heal','白夜の大癒し','☀️',6,S,'最大HP+6（回復はしない）。HPを全回復し、回復量と同じ盾を得る（最大20）。',(a)=>{growMax(a,6,false);const h=heal(a,a.max-a.hp);gain(a,'shield',Math.min(20,h));},'legend','payoff',['heal','maxhp','shield']);
 add('heal','神花の裁き','🌺',7,A,'HP8回復。今ターン回復した量と同じダメージ（最大30）。',(a,b)=>{heal(a,8);hit(a,b,Math.max(1,Math.min(30,a.healed)));},'legend','payoff',['heal','attack']);
 add('heal','生命の大聖堂','⛪',8,X,'最大HP+10（同量回復）。このバトル中、回復するたび盾1を得る。',(a)=>{growMax(a,10);rule(a,'heal','shield',1);},'mythic','engine',['heal','maxhp','rule']);
 add('heal','命脈の交換','🔁',4,S,'盾を全て消費し、消費量×2回復（最大40）。',(a)=>{const k=spend(a,'shield',a.shield);heal(a,Math.min(40,k*2));},'legend','payoff',['heal','shield']);
 add('heal','再誕の大鐘','🔔',8,S,'捨て札から最大3枚を手札に戻す。戻した枚数×3回復。',(a)=>{const n=recover(a,Math.min(3,a.discard.length));heal(a,n*3);},'legend','engine',['heal','discard']);
 add('heal','深緑の抱擁','🍀',5,B,'今ターン回復量と同じ盾（最大20）。捨て札1枚につき攻撃力+1（最大+8）。',(a)=>{gain(a,'shield',Math.min(20,a.healed));gain(a,'power',Math.min(8,a.discard.length));},'legend','payoff',['heal','shield','power']);
 add('heal','無限の薬壺','🏺',6,S,'自分の熱・凍結を各最大3、敵の毒を最大3消費。消費量×2回復（最大30）。',(a,b)=>{const k=spend(a,'heat',3)+spend(a,'frost',3)+spend(b,'poison',3);heal(a,Math.min(30,k*2));},'legend','payoff',['heal','heat','frost','poison']);
 add('heal','天翔の若木','🌲',4,D,'盾8を得る。今ターン回復量と同じ盾を追加（最大10）。',(a)=>{gain(a,'shield',8);gain(a,'shield',Math.min(10,a.healed));},'legend','defense',['heal','shield']);
 add('heal','聖光の祈祷師','🙏',5,S,'HP6回復。敵の盾・凍結・毒を全て消費し、消費量の合計（最大30）だけ回復。',(a,b)=>{heal(a,6);const k=spend(b,'shield',b.shield)+spend(b,'frost',b.frost)+spend(b,'poison',b.poison);heal(a,Math.min(30,k));},'legend','payoff',['heal','shield','frost','poison']);
 add('heal','命の源流','🏞️',7,S,'マナ3を得る。HP8回復。今ターン回復量と同じ攻撃力（最大+15）。',(a)=>{mana(a,3);heal(a,8);gain(a,'power',Math.min(15,a.healed));},'legend','payoff',['heal','mana','power']);
 add('heal','祝福の大渦','🌀',6,A,'手札を全て捨てる。捨てた枚数×3ダメージ（最低1、最大30）。HP6回復。',(a,b)=>{const n=toss(a,a.hand.length);hit(a,b,Math.max(1,Math.min(30,n*3)));heal(a,6);},'legend','payoff',['heal','discard','attack']);
 add('heal','不死花の再生','🌺',9,X,'HPを全回復し、回復量の半分（最大+15）だけ最大HPを増やす。',(a)=>{const h=heal(a,a.max-a.hp);growMax(a,Math.min(15,Math.floor(h/2)),false);},'mythic','payoff',['heal','maxhp']);
 add('heal','不滅の花嫁','💍',7,D,'盾10を得る。HP6回復。自分の熱を全て消費し、消費量を盾にする（最大15）。',(a)=>{gain(a,'shield',10);heal(a,6);const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(15,k));},'legend','defense',['heal','shield','heat']);
 add('heal','太陽樹の恩寵','🌞',8,R,'以後、ターン開始時にHP4回復し、マナ1を得る。',(a)=>{rule(a,'start','heal',4);rule(a,'start','mana',1);},'legend','engine',['heal','mana','rule']);
 add('heal','生者の凱旋','🏇',6,A,'HP10回復。回復量と同じ固定ダメージ（最大30）。',(a,b)=>{const h=heal(a,10);force(b,Math.min(30,h));},'legend','payoff',['heal','force']);

 // ---- LR 5 (legend rarity, tag 'mythic', cost 8-9) ----
 add('heal','百花繚乱の大聖','🌸',9,S,'最大HP+15（回復はしない）。HPを全回復し、回復量と同じ攻撃力（最大+25）。',(a)=>{growMax(a,15,false);const h=heal(a,a.max-a.hp);gain(a,'power',Math.min(25,h));},'mythic','payoff',['heal','maxhp','power','mythic']);
 add('heal','不死の大楽園','🏝️',9,X,'HPを全回復。以後、ターン開始時にHP5回復し盾3を得る。',(a)=>{heal(a,a.max-a.hp);rule(a,'start','heal',5);rule(a,'start','shield',3);},'mythic','payoff',['heal','shield','rule','mythic']);
 add('heal','生命の大花火','🎆',8,A,'HP15回復。回復量の半分（最大20）の盾と、同量の攻撃力（最大+20）を得る。',(a)=>{const h=heal(a,15);const x=Math.min(20,Math.floor(h/2));gain(a,'shield',x);gain(a,'power',x);},'legend','payoff',['heal','shield','power','mythic']);
 add('heal','天上の再誕','👼',9,S,'手札を全て捨てる。捨てた枚数×5回復（最大30）。最大HP+8（回復はしない）。',(a)=>{const n=toss(a,a.hand.length);heal(a,Math.min(30,n*5));growMax(a,8,false);},'mythic','payoff',['heal','discard','maxhp','mythic']);
 add('heal','大地の恵み','🌍',8,D,'盾を全て消費し、消費量だけHP回復（最大40）。盾20を得る。',(a)=>{const k=spend(a,'shield',a.shield);heal(a,Math.min(40,k));gain(a,'shield',20);},'legend','defense',['heal','shield','mythic']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
