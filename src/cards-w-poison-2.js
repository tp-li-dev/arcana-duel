/* 百花繚乱篇 cards-w-poison-2 (poison 毒・橋渡し): 100 cards, edition 'wave'.
 * 中盤のコンボと資源変換を中心に、毒を借金・血(HP)・凍結・熱・盾・罪・装甲・反射・チャージ等へ変える
 * 組み合わせを並べる。約半数は1枚で完結する一体型。
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Only CONTRACT.md helpers and rule effects (shield,poison,heat,frost,charge,heal,force,...) are used.
 * No new fighter fields, no recursion. Every variable term is capped with Math.min or a spend limit
 * and stated in the description. Fixed damage <=150. Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3): 毒を別資源へ回す軽い変換 ----
 add('poison','毒溜めの小瓶','🫙',0,S,'自分に毒1。敵の毒を最大1消費し、消費量×3の盾。',(a,b)=>{gain(a,'poison',1);gain(a,'shield',3*spend(b,'poison',1));},'normal','setup',['poison','shield']);
 add('poison','借り物の針','📌',1,A,'自分の借金を最大2消費し、同量の毒を敵に与える。通常ダメージ3。',(a,b)=>{gain(b,'poison',spend(a,'debt',2));hit(a,b,3);},'normal','setup',['debt','poison','attack']);
 add('poison','血抜きの瓶','🩸',0,S,'自分のHPを最大2支払い（HP1は残る）、支払った量の毒を敵に与える。',(a,b)=>{gain(b,'poison',payLife(a,2));},'normal','setup',['blood','poison']);
 add('poison','凍える膿','❄️',1,S,'敵の毒を最大3消費し、消費量の半分（切り捨て）の凍結を敵に与える。',(a,b)=>{gain(b,'frost',Math.floor(spend(b,'poison',3)/2));},'normal','setup',['poison','frost']);
 add('poison','熱を帯びた膿','🔥',1,S,'自分の毒を最大2消費し、消費量×2の熱を得る。熱は自分のターン開始時に半分が自分へ飛ぶ。',(a,b)=>{gain(a,'heat',2*spend(a,'poison',2));},'normal','setup',['poison','heat']);
 add('poison','罪の種','🌑',1,B,'敵に毒2。自分に罪1。',(a,b)=>{gain(b,'poison',2);gain(a,'sin',1);},'normal','setup',['poison','sin']);
 add('poison','膿の刻印','🏷️',2,S,'敵に毒3。自分の手札を1枚捨てる。',(a,b)=>{gain(b,'poison',3);toss(a,1);},'normal','setup',['poison','discard']);
 add('poison','盾を溶かす膜','🫧',2,D,'自分の盾を最大4消費し、同量の毒を敵に与える。自分に毒1。',(a,b)=>{gain(b,'poison',spend(a,'shield',4));gain(a,'poison',1);},'normal','payoff',['shield','poison']);
 add('poison','借金の返済証書','📜',2,S,'自分の借金を最大4消費し、同量の毒を敵に与え、同量の盾を得る。',(a,b)=>{const n=spend(a,'debt',4);gain(b,'poison',n);gain(a,'shield',n);},'normal','payoff',['debt','poison','shield']);
 add('poison','盾砕きの毒槍','🔱',2,A,'自分の盾を最大4消費し、消費量の通常ダメージ。敵に毒2。',(a,b)=>{hit(a,b,spend(a,'shield',4));gain(b,'poison',2);},'normal','payoff',['shield','poison','attack']);
 add('poison','押し付けの帳簿','📒',2,S,'自分の毒を最大3消費し、消費量の2倍の借金を敵に与える。',(a,b)=>{gain(b,'debt',2*spend(a,'poison',3));},'normal','payoff',['poison','debt']);
 add('poison','熱の毒抽出','♨️',1,S,'自分の熱を最大3消費し、消費量の毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'heat',3));},'normal','payoff',['heat','poison']);
 add('poison','凍土の毒霧','🌨️',2,S,'自分の凍結を最大3消費し、消費量と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'frost',3));},'normal','payoff',['frost','poison']);
 add('poison','罪を溶かす瓶','⚱️',2,A,'自分の罪を最大2消費し、消費量と同じ毒を敵に与える。通常ダメージ2。',(a,b)=>{gain(b,'poison',spend(a,'sin',2));hit(a,b,2);},'normal','payoff',['sin','poison','attack']);
 add('poison','宿り木の苗','🌿',0,S,'自分に毒1。自分に盾2を得る。',(a,b)=>{gain(a,'poison',1);gain(a,'shield',2);},'normal','setup',['poison','shield']);
 add('poison','膿んだ手札整理','🧹',1,S,'手札を最大2枚捨て、捨てた枚数×3の毒を敵に与える。',(a,b)=>{gain(b,'poison',3*toss(a,2));},'normal','setup',['discard','poison']);
 add('poison','熱焼きの毒','🌡️',2,A,'自分の熱を最大4消費し、消費量の通常ダメージ。敵に毒1。',(a,b)=>{hit(a,b,spend(a,'heat',4));gain(b,'poison',1);},'normal','payoff',['heat','attack','poison']);
 add('poison','薬効の交換','🧪',0,S,'自分に毒2。マナ1を得る。',(a,b)=>{gain(a,'poison',2);mana(a,1);},'normal','setup',['poison','energy']);
 add('poison','血で固める壁','🧱',2,D,'自分のHPを最大3支払い（HP1は残る）、支払った量×2の盾を得る。',(a,b)=>{gain(a,'shield',2*payLife(a,3));},'normal','defense',['blood','shield']);
 add('poison','献血の一刺し','💉',2,A,'自分のHPを最大4支払い（HP1は残る）、支払った量の通常ダメージ。敵に毒1。',(a,b)=>{hit(a,b,payLife(a,4));gain(b,'poison',1);},'normal','payoff',['blood','attack','poison']);
 add('poison','代償の毒液','🫗',1,X,'自分に借金3。敵に毒6。使用後に消滅。',(a,b)=>{gain(a,'debt',3);gain(b,'poison',6);},'normal','setup',['debt','poison','exhaust']);
 add('poison','反射苔','🟢',2,D,'自分の毒を最大3消費し、消費量の反射を得る。',(a,b)=>{gain(a,'reflect',spend(a,'poison',3));},'normal','defense',['poison','reflect']);
 add('poison','悪臭の伝令','📯',1,S,'敵に毒1。敵の盾を2剥がす。',(a,b)=>{gain(b,'poison',1);spend(b,'shield',2);},'normal','setup',['poison','shield']);
 add('poison','比べる病床','🛏️',1,S,'自分の毒が敵より多ければ1枚引く。敵に毒1。',(a,b)=>{if(a.poison>b.poison)draw(a,1);gain(b,'poison',1);},'normal','setup',['poison','draw']);
 add('poison','瘴気の鈴','🔔',3,S,'敵に毒4。自分の毒を最大4消費し、消費量の熱を敵に与える。',(a,b)=>{gain(b,'poison',4);gain(b,'heat',spend(a,'poison',4));},'normal','payoff',['poison','heat']);
 add('poison','凝結の兜','🪖',3,D,'自分の凍結を最大3消費し、消費量×3の盾を得る。',(a,b)=>{gain(a,'shield',3*spend(a,'frost',3));},'normal','defense',['frost','shield']);
 add('poison','毒血の供物','🥣',2,S,'自分の毒を最大5消費し、消費量の強制ダメージを敵に与える。',(a,b)=>{force(b,spend(a,'poison',5));},'normal','payoff',['poison','force']);
 add('poison','瘴気の抜き打ち','🔪',0,A,'自分の毒を最大1消費し、通常ダメージ3＋消費量×3。',(a,b)=>{hit(a,b,3+3*spend(a,'poison',1));},'normal','payoff',['poison','attack']);

 // ---- rare 27 (cost 0-4): 条件・ルールで毒を回す中盤のエンジン ----
 add('poison','毒と借金の帳尻','⚖️',1,S,'自分の毒を最大4消費し、同量の借金を敵に与える。自分の借金を最大4消費し、同量の盾。',(a,b)=>{const n=spend(a,'poison',4);gain(b,'debt',n);gain(a,'shield',spend(a,'debt',4));},'rare','payoff',['poison','debt','shield']);
 add('poison','蝕みの回廊','🏛️',2,R,'以後、自分が手札を捨てるたび敵に毒1。戦闘中持続。',(a,b)=>{rule(a,'discard','poison',1,'enemy');},'rare','engine',['discard','poison','rule']);
 add('poison','血の契約書・轟','📄',2,X,'自分のHPを最大6支払い（HP1は残る）、支払った量と同じ毒を敵に与える。使用後に消滅。',(a,b)=>{gain(b,'poison',payLife(a,6));},'rare','payoff',['blood','poison','exhaust']);
 add('poison','熱いスープの代償','🍲',1,S,'自分に熱3。自分の毒を最大10消費し、消費量と同じHPを回復。',(a,b)=>{gain(a,'heat',3);heal(a,spend(a,'poison',10));},'rare','payoff',['heat','poison','heal']);
 add('poison','凍てつく膿撃','🧊',3,A,'敵の毒と自分の凍結を最大4ずつ消費し、合計量の強制ダメージ（最大8）。',(a,b)=>{force(b,Math.min(8,spend(b,'poison',4)+spend(a,'frost',4)));},'rare','payoff',['poison','frost','force']);
 add('poison','罪の毒見役','🧑',2,B,'自分に毒2。自分の罪を、自分の毒の数（最大8）だけ得る。',(a,b)=>{gain(a,'poison',2);gain(a,'sin',Math.min(8,a.poison));},'rare','support',['poison','sin']);
 add('poison','祟る瘴気','🌀',3,S,'敵に毒3。自分の罪を最大5消費し、消費量×3の強制ダメージ（最大15）。',(a,b)=>{gain(b,'poison',3);force(b,3*spend(a,'sin',5));},'rare','payoff',['poison','sin','force']);
 add('poison','膿の大鍋','🫕',3,S,'自分に毒3。以後、ターン終了時に自分に毒1。戦闘中持続。',(a,b)=>{gain(a,'poison',3);rule(a,'end','poison',1);},'rare','engine',['poison','rule']);
 add('poison','盾を腐らせる','🦠',1,S,'敵の盾を最大4剥がし、剥がした量と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(b,'shield',4));},'rare','payoff',['shield','poison']);
 add('poison','腐肉の供給','🥩',2,S,'自分の捨て札の枚数（最大5）と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',Math.min(5,a.discard.length));},'rare','payoff',['discard','poison']);
 add('poison','腐った加速器','⚙️',1,R,'以後、自分がカードを使うたび敵に毒1。戦闘中持続。',(a,b)=>{rule(a,'card','poison',1,'enemy');},'rare','engine',['poison','rule']);
 add('poison','毒を蓄電する瓶','🔋',2,S,'自分の毒を最大4消費し、消費量と同じチャージを得る。',(a,b)=>{gain(a,'charge',spend(a,'poison',4));},'rare','payoff',['poison','charge']);
 add('poison','膿を濾す手続き','🧴',2,S,'手札を最大2枚捨て、捨てた枚数と同じ枚数引く。敵に毒2。',(a,b)=>{const n=toss(a,2);draw(a,n);gain(b,'poison',2);},'rare','engine',['discard','draw','poison']);
 add('poison','毒の天秤','🎚️',2,S,'自分の毒と敵の毒の差（最大6）を自分の盾にする。自分の毒が少なければ盾なし。',(a,b)=>{gain(a,'shield',Math.min(6,Math.max(0,a.poison-b.poison)));},'rare','defense',['poison','shield']);
 add('poison','負債の噴射','💥',3,A,'自分の借金を最大6消費し、消費量の通常ダメージ。消費量の半分（切り捨て）の毒を敵に。',(a,b)=>{const n=spend(a,'debt',6);hit(a,b,n);gain(b,'poison',Math.floor(n/2));},'rare','payoff',['debt','attack','poison']);
 add('poison','装甲腐蝕槍','🔩',3,A,'敵の装甲を最大3剥がし、剥がした量の毒を敵に与える。通常ダメージ4。',(a,b)=>{gain(b,'poison',spend(b,'armor',3));hit(a,b,4);},'rare','payoff',['armor','poison','attack']);
 add('poison','薄めた抗毒薬','🍾',1,D,'自分の毒を最大3消費し、消費量×4の盾（最大12）。',(a,b)=>{gain(a,'shield',Math.min(12,4*spend(a,'poison',3)));},'rare','defense',['poison','shield']);
 add('poison','病巣の転写','🧬',4,S,'自分の毒を最大6消費し、同量の毒を敵に与える。消費量の半分（切り捨て）回復。',(a,b)=>{const n=spend(a,'poison',6);gain(b,'poison',n);heal(a,Math.floor(n/2));},'rare','payoff',['poison','heal']);
 add('poison','熱の牢獄','🔒',2,S,'敵に熱2。敵の毒を最大2消費し、消費量の熱を敵に追加する。',(a,b)=>{gain(b,'heat',2+spend(b,'poison',2));},'rare','payoff',['heat','poison']);
 add('poison','虚実の鏡','🪞',2,D,'自分に反射2。自分の毒を最大4消費し、消費量×2の盾（最大8）。',(a,b)=>{gain(a,'reflect',2);gain(a,'shield',Math.min(8,2*spend(a,'poison',4)));},'rare','defense',['reflect','poison','shield']);
 add('poison','熱の鎮まり','🕊️',1,D,'自分の熱を最大6消費し、同量の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'heat',6));},'rare','defense',['heat','shield']);
 add('poison','罪の腐敗証書','📃',3,S,'自分の罪を最大4消費し、同量の毒を敵に与え、同量の借金を自分に負う。',(a,b)=>{const n=spend(a,'sin',4);gain(b,'poison',n);gain(a,'debt',n);},'rare','payoff',['sin','poison','debt']);
 add('poison','薄氷の毒瓶','🥃',1,R,'以後、自分のターン開始時に敵に凍結2。戦闘中持続。',(a,b)=>{rule(a,'start','frost',2,'enemy');},'rare','engine',['frost','rule']);
 add('poison','反撃の瘴気','🌵',1,R,'以後、自分が受けたダメージ1回ごとに敵に毒1。戦闘中持続。',(a,b)=>{rule(a,'hurt','poison',1,'enemy');},'rare','engine',['poison','rule']);
 add('poison','血判の毒契約','✒️',0,X,'自分のHPを最大2支払い（HP1は残る）、支払った量×2の毒を敵に与える。使用後に消滅。',(a,b)=>{gain(b,'poison',2*payLife(a,2));},'rare','payoff',['blood','poison','exhaust']);
 add('poison','水銀の鎧','🥈',3,D,'自分の毒を最大5消費し、消費量×2の盾と同量の装甲を得る。',(a,b)=>{const n=spend(a,'poison',5);gain(a,'shield',2*n);gain(a,'armor',n);},'rare','defense',['poison','shield','armor']);
 add('poison','腐蝕の大鎌','🪓',4,A,'敵の毒を最大5消費し、消費量×3の通常ダメージ（最大15）。',(a,b)=>{hit(a,b,Math.min(15,3*spend(b,'poison',5)));},'rare','payoff',['poison','attack']);

 // ---- epic 22 (cost 1-6): 複数資源をまたぐ中盤の大きな変換 ----
 add('poison','悪疫の連鎖','🐛',3,S,'敵の毒を最大8消費し、同量の凍結を敵に与え、同量の熱を自分に得る。',(a,b)=>{const n=spend(b,'poison',8);gain(b,'frost',n);gain(a,'heat',n);},'epic','payoff',['poison','frost','heat']);
 add('poison','毒と借金の鏡','🔮',4,S,'自分の毒と借金を最大8ずつ消費し、合計の半分（切り捨て）の強制ダメージ。',(a,b)=>{const n=spend(a,'poison',8)+spend(a,'debt',8);force(b,Math.floor(n/2));},'epic','payoff',['poison','debt','force']);
 add('poison','膿血の聖餐','🥂',3,S,'自分のHPを最大8支払い（HP1は残る）、支払った量の毒を敵に与え、その半分の盾。',(a,b)=>{const p=payLife(a,8);gain(b,'poison',p);gain(a,'shield',Math.floor(p/2));},'epic','payoff',['blood','poison','shield']);
 add('poison','神経毒の大聖堂','⛪',5,R,'以後、ターン終了時に敵に毒2。戦闘中持続。',(a,b)=>{rule(a,'end','poison',2,'enemy');},'epic','engine',['poison','rule']);
 add('poison','燃える瘴気','🌋',3,A,'自分の熱を最大6消費し、消費量の通常ダメージ。消費量の半分の毒を敵に与える。',(a,b)=>{const n=spend(a,'heat',6);hit(a,b,n);gain(b,'poison',Math.floor(n/2));},'epic','payoff',['heat','attack','poison']);
 add('poison','蓄毒の守護者','🗿',2,D,'自分の毒を最大6消費し、消費量×3の盾（最大18）。',(a,b)=>{gain(a,'shield',Math.min(18,3*spend(a,'poison',6)));},'epic','defense',['poison','shield']);
 add('poison','解けぬ罪科','⛓️',3,A,'自分の罪を最大6消費し、消費量×3の通常ダメージ（最大18）。',(a,b)=>{hit(a,b,3*spend(a,'sin',6));},'epic','payoff',['sin','attack']);
 add('poison','冷血な管理人','🗄️',2,S,'自分の凍結を最大5消費し、同量の毒を敵に与える。消費量の半分（最大3）のマナを得る。',(a,b)=>{const n=spend(a,'frost',5);gain(b,'poison',n);mana(a,Math.min(3,Math.floor(n/2)));},'epic','payoff',['frost','poison','energy']);
 add('poison','悪臭の霊廟','⚰️',4,S,'自分の捨て札の枚数（最大3）の不死者を召喚し、同数の毒を自分に付ける。',(a,b)=>{const k=Math.min(3,a.discard.length);summon(a,'undead',k);gain(a,'poison',k);},'epic','payoff',['discard','summon','poison']);
 add('poison','盾崩しの鉄球','🎳',4,A,'敵の盾を全て消費し、消費量の通常ダメージ（最大15）。敵に毒3。',(a,b)=>{hit(a,b,Math.min(15,spend(b,'shield',999)));gain(b,'poison',3);},'epic','payoff',['shield','attack','poison']);
 add('poison','病んだ天啓','🌟',2,S,'自分の毒が敵より多ければ2枚引く。そうでなければ敵に毒2。',(a,b)=>{if(a.poison>b.poison)draw(a,2);else gain(b,'poison',2);},'epic','engine',['poison','draw']);
 add('poison','毒の一斉払い','🎆',5,S,'敵の毒を最大12消費し、消費量の強制ダメージ。自分に熱2。',(a,b)=>{force(b,spend(b,'poison',12));gain(a,'heat',2);},'epic','payoff',['poison','force','heat']);
 add('poison','毒を魔力へ','💠',3,S,'自分の毒を最大6消費し、消費量の半分（切り捨て）のマナを得る。',(a,b)=>{mana(a,Math.floor(spend(a,'poison',6)/2));},'epic','payoff',['poison','energy']);
 add('poison','反転する守り','🔄',2,D,'自分の反射を最大4消費し、同量の毒を敵に与え、同量の盾を得る。',(a,b)=>{const n=spend(a,'reflect',4);gain(b,'poison',n);gain(a,'shield',n);},'epic','defense',['reflect','poison','shield']);
 add('poison','膿の再生','♻️',3,B,'自分に再生2と毒1を与える。',(a,b)=>{gain(a,'regen',2);gain(a,'poison',1);},'epic','support',['poison','regen']);
 add('poison','凍結の債権・改','📉',4,S,'敵に凍結3。敵の借金を最大4消費し、消費量×2の盾を得る。',(a,b)=>{gain(b,'frost',3);gain(a,'shield',2*spend(b,'debt',4));},'epic','payoff',['frost','debt','shield']);
 add('poison','罪滅ぼしの灰','🪶',1,S,'自分の罪を最大4消費し、消費量×2回復。自分に毒1。',(a,b)=>{heal(a,2*spend(a,'sin',4));gain(a,'poison',1);},'epic','payoff',['sin','heal','poison']);
 add('poison','腐毒の雷','⚡',5,A,'敵の毒を全て消費し、消費量×2の通常ダメージ（最大30）。',(a,b)=>{hit(a,b,Math.min(30,2*spend(b,'poison',999)));},'epic','payoff',['poison','attack']);
 add('poison','薬毒の王座','👑',6,R,'以後、ターン終了時に自分に毒2・盾2を得る。戦闘中持続。',(a,b)=>{rule(a,'end','poison',2);rule(a,'end','shield',2);},'epic','engine',['poison','shield','rule']);
 add('poison','泥濘の借用書','📑',3,S,'自分に借金5。自分の毒を最大4消費し、消費量×4の盾（最大16）。',(a,b)=>{gain(a,'debt',5);gain(a,'shield',Math.min(16,4*spend(a,'poison',4)));},'epic','defense',['debt','poison','shield']);
 add('poison','膨張する膿嚢','🎈',2,X,'自分の毒を最大10消費し、同量の毒を敵に与える。使用後に消滅。',(a,b)=>{gain(b,'poison',spend(a,'poison',10));},'epic','payoff',['poison','exhaust']);
 add('poison','熱毒混成','🌶️',4,S,'自分の熱を最大8消費し、消費量の半分（切り捨て）の強制ダメージ。敵に毒4。',(a,b)=>{force(b,Math.floor(spend(a,'heat',8)/2));gain(b,'poison',4);},'epic','payoff',['heat','force','poison']);

 // ---- legend 18 (cost 3-9): 大きな資源変換と持続ルール ----
 add('poison','蝕毒の洪水','🌊',6,S,'敵の毒を全て消費し、消費量×3の強制ダメージ（最大90）。消費量（最大30）と同じ毒を自分に与える。',(a,b)=>{const n=spend(b,'poison',999);force(b,Math.min(90,3*n));gain(a,'poison',Math.min(30,n));},'legend','payoff',['poison','force']);
 add('poison','借金取りの毒判','📮',5,S,'敵の借金を最大10消費し、同量の毒を敵に与える。自分の借金を最大10消費し、同量の盾。',(a,b)=>{gain(b,'poison',spend(b,'debt',10));gain(a,'shield',spend(a,'debt',10));},'legend','payoff',['debt','poison','shield']);
 add('poison','血の饗宴','🍖',4,A,'自分のHPを最大10支払い（HP1は残る）、支払い量×2の通常ダメージ（最大20）。',(a,b)=>{hit(a,b,Math.min(20,2*payLife(a,10)));},'legend','payoff',['blood','attack']);
 add('poison','熱毒の共振','🔆',5,S,'自分の熱と毒を最大8ずつ消費し、合計×2の強制ダメージ（最大32）。',(a,b)=>{force(b,Math.min(32,2*(spend(a,'heat',8)+spend(a,'poison',8))));},'legend','payoff',['heat','poison','force']);
 add('poison','罪の瘴気','🕯️',6,R,'以後、自分が攻撃するたび敵に毒2。ターン開始時に自分にチャージ1。戦闘中持続。',(a,b)=>{rule(a,'attack','poison',2,'enemy');rule(a,'start','charge',1);},'legend','engine',['poison','sin','rule']);
 add('poison','凍える大毒','🧊',7,S,'敵の毒を最大15消費し、消費量の凍結を敵に、同量の借金を自分に与える。',(a,b)=>{const n=spend(b,'poison',15);gain(b,'frost',n);gain(a,'debt',n);},'legend','payoff',['poison','frost','debt']);
 add('poison','墓所の瘴気','🪦',5,S,'自分の捨て札の枚数（最大8）の2倍の毒を敵に、同数の盾を自分に得る。',(a,b)=>{const k=Math.min(8,a.discard.length);gain(b,'poison',2*k);gain(a,'shield',k);},'legend','payoff',['discard','poison','shield']);
 add('poison','呪毒の天幕','⛺',8,D,'自分の毒を最大15消費し、消費量×3の盾と同量の毒を敵に与える。',(a,b)=>{const n=spend(a,'poison',15);gain(a,'shield',3*n);gain(b,'poison',n);},'legend','defense',['poison','shield']);
 add('poison','腐敗する神殿','🏯',7,R,'以後、ターン開始時に敵に毒3。ターン終了時に自分に毒1。戦闘中持続。',(a,b)=>{rule(a,'start','poison',3,'enemy');rule(a,'end','poison',1);},'legend','engine',['poison','rule']);
 add('poison','毒と借金の王冠','🎖️',6,S,'自分の毒と借金を最大10ずつ消費し、合計の半分を敵の毒、残りを敵の借金にする。',(a,b)=>{const n=spend(a,'poison',10)+spend(a,'debt',10);const p=Math.floor(n/2);gain(b,'poison',p);gain(b,'debt',n-p);},'legend','payoff',['poison','debt']);
 add('poison','凍土の大聖杯','🏆',5,D,'自分の凍結を最大10消費し、消費量×3の盾（最大30）。消費量と同じHPを回復。',(a,b)=>{const n=spend(a,'frost',10);gain(a,'shield',Math.min(30,3*n));heal(a,n);},'legend','defense',['frost','shield','heal']);
 add('poison','膿の大蛇','🐉',6,S,'自分に毒3。不死者2体を召喚。以後、ターン終了時に自分に毒1。戦闘中持続。',(a,b)=>{gain(a,'poison',3);summon(a,'undead',2);rule(a,'end','poison',1);},'legend','engine',['poison','summon','rule']);
 add('poison','神殺しの毒','⚔️',7,A,'敵の罪を全て消費し、消費量×4の通常ダメージ（最大60）。敵に毒5。',(a,b)=>{hit(a,b,Math.min(60,4*spend(b,'sin',999)));gain(b,'poison',5);},'legend','payoff',['sin','attack','poison']);
 add('poison','病巣の審判','🔏',8,X,'敵の毒・借金・熱をそれぞれ最大10消費し、合計の強制ダメージ（最大30）。使用後に消滅。',(a,b)=>{force(b,Math.min(30,spend(b,'poison',10)+spend(b,'debt',10)+spend(b,'heat',10)));},'legend','payoff',['poison','debt','heat','force']);
 add('poison','盾の交換所','🏦',4,S,'自分の盾を最大12消費し、同量の毒を敵に与え、同量のHPを回復。',(a,b)=>{const n=spend(a,'shield',12);gain(b,'poison',n);heal(a,n);},'legend','payoff',['shield','poison','heal']);
 add('poison','血と瘴気の盟約','🤝',9,X,'自分のHPを最大20支払い（HP1は残る）、支払った量と同じ毒を敵に、同量の借金を自分に与える。使用後に消滅。',(a,b)=>{const p=payLife(a,20);gain(b,'poison',p);gain(a,'debt',p);},'legend','payoff',['blood','poison','debt','exhaust']);
 add('poison','熱血の交換','🧨',3,A,'自分の熱を最大5消費し、消費量×2の通常ダメージ。消費量と同じ毒を自分に与える。',(a,b)=>{const n=spend(a,'heat',5);hit(a,b,2*n);gain(a,'poison',n);},'legend','payoff',['heat','attack','poison']);
 add('poison','腐毒の皇帝','🦂',9,R,'以後、ターン開始時に自分と敵に毒2ずつ。ターン終了時に盾3。戦闘中持続。',(a,b)=>{rule(a,'start','poison',2);rule(a,'start','poison',2,'enemy');rule(a,'end','shield',3);},'legend','engine',['poison','shield','rule']);

 // ---- mythic 5 (cost 7-12): LR 切り札。派手な一撃の物語 ----
 add('poison','百毒の大聖戦','☠️',10,S,'敵の毒を全て消費し、消費量×4の強制ダメージ（最大120）。自分の毒を全て消費し、消費量のHP回復（最大60）。',(a,b)=>{const n=spend(b,'poison',999);force(b,Math.min(120,4*n));heal(a,Math.min(60,spend(a,'poison',999)));},'mythic','payoff',['poison','force','heal']);
 add('poison','毒泉の大錬金','🌀',9,R,'以後、ターン開始時に自分の盾3を得て、敵に毒1。戦闘中持続。',(a,b)=>{rule(a,'start','shield',3);rule(a,'start','poison',1,'enemy');},'mythic','engine',['poison','shield','rule']);
 add('poison','膿の天蓋','⛩️',8,D,'自分の毒を全て消費し、消費量×2の盾（最大60）。自分の最大HPを+12（戦闘中のみ）。',(a,b)=>{gain(a,'shield',Math.min(60,2*spend(a,'poison',999)));growMax(a,12);},'mythic','defense',['poison','shield']);
 add('poison','千の病喰らい','🪄',12,S,'敵の毒・借金・凍結・熱・罪を全て消費し、合計×2の強制ダメージ（最大150）。',(a,b)=>{const n=spend(b,'poison',999)+spend(b,'debt',999)+spend(b,'frost',999)+spend(b,'heat',999)+spend(b,'sin',999);force(b,Math.min(150,2*n));},'mythic','payoff',['poison','debt','frost','heat','sin','force']);
 add('poison','神毒の懺悔','🙇',11,X,'自分のHPを最大30支払い（HP1は残る）、支払い量×2の強制ダメージ（最大60）。自分に毒5。使用後に消滅。',(a,b)=>{const p=payLife(a,30);force(b,Math.min(60,2*p));gain(a,'poison',5);},'mythic','payoff',['blood','force','poison','exhaust']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
