/* 百花繚乱篇 cards-w-poison-1 (poison 毒): 100 cards, edition 'wave'.
 * 序盤〜中盤を回す軽量カードと一体型（毒を付与してその場で使う）を中心に、
 * 毒の押し付け・毒を力に変える・毒を回復／盾へ変換する組み合わせを並べる。
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Only CONTRACT.md helpers are used. No new fighter fields, no recursion.
 * Every variable term is capped with Math.min in the description. Fixed damage <=150.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3): 軽い毒・毒の回転 ----
 add('poison','薄紫の霧吹き','🌫️',0,S,'敵に毒1。自分の毒を最大1消費し、消費量×2の盾。',(a,b)=>{gain(b,'poison',1);gain(a,'shield',2*spend(a,'poison',1));},'normal','setup',['poison','shield']);
 add('poison','毒針の刺突','🪡',1,A,'基礎2＋自分の毒を最大2消費した量×2の通常ダメージ（最大+4）。',(a,b)=>{hit(a,b,2+spend(a,'poison',2)*2);},'normal','payoff',['poison','attack']);
 add('poison','毒の押し売り','🧾',1,S,'敵に毒3。自分に毒1。',(a,b)=>{gain(b,'poison',3);gain(a,'poison',1);},'normal','setup',['poison']);
 add('poison','腐蝕の外套','🧥',1,D,'自分に毒2。自分の毒×2の盾（最大12）。',(a,b)=>{gain(a,'poison',2);gain(a,'shield',Math.min(12,a.poison*2));},'normal','setup',['poison','shield']);
 add('poison','瘴気の吸い込み','🌬️',0,S,'敵の毒を最大2消費し、消費量と同じ毒を自分に付ける。',(a,b)=>{gain(a,'poison',spend(b,'poison',2));},'normal','setup',['poison','steal']);
 add('poison','猛毒の矢','🏹',2,A,'敵に毒2。通常ダメージ3。',(a,b)=>{gain(b,'poison',2);hit(a,b,3);},'normal','setup',['poison','attack']);
 add('poison','解毒の一服','💊',1,S,'自分の毒を最大3消費し、消費量と同じHPを回復（最大10）。',(a,b)=>{heal(a,Math.min(10,spend(a,'poison',3)));},'normal','payoff',['poison','heal']);
 add('poison','病の種','🌱',0,S,'敵に毒2。1枚引く。',(a,b)=>{gain(b,'poison',2);draw(a,1);},'normal','setup',['poison','draw']);
 add('poison','腐った手札','🗑️',1,D,'手札を1枚捨て、捨てた枚数×5の盾。敵に毒1。',(a,b)=>{gain(b,'poison',1);gain(a,'shield',5*toss(a,1));},'normal','setup',['poison','discard','shield']);
 add('poison','蛇毒の舌','🐍',2,A,'敵の毒を全て消費し、消費量×1の通常ダメージ（最大12）。',(a,b)=>{hit(a,b,Math.min(12,spend(b,'poison',b.poison)));},'normal','payoff',['poison','attack']);
 add('poison','毒霧の散布','🌪️',2,S,'敵に毒3。自分の毒を最大2消費し、消費量×3の盾。',(a,b)=>{gain(b,'poison',3);gain(a,'shield',3*spend(a,'poison',2));},'normal','setup',['poison','shield']);
 add('poison','病身の旅人','🧳',0,S,'自分に毒1。1枚引く。',(a,b)=>{gain(a,'poison',1);draw(a,1);},'normal','setup',['poison','draw']);
 add('poison','毒液の結晶','💎',2,S,'自分の毒を最大2消費し、消費量と同じマナを得る。',(a,b)=>{mana(a,spend(a,'poison',2));},'normal','payoff',['poison','energy']);
 add('poison','病毒の鏃','➤',1,A,'敵に毒1。基礎2＋敵の毒1につき+1の通常ダメージ（最大+6）。',(a,b)=>{gain(b,'poison',1);hit(a,b,2+Math.min(6,b.poison));},'normal','setup',['poison','attack']);
 add('poison','瘴気の囁き','🗯️',1,S,'自分に毒1。敵に毒2。マナ1を得る。',(a,b)=>{gain(a,'poison',1);gain(b,'poison',2);mana(a,1);},'normal','setup',['poison','energy']);
 add('poison','膿の護符','📿',2,D,'自分の毒を最大3消費し、消費量×4の盾と同量のHP回復。',(a,b)=>{const k=spend(a,'poison',3);gain(a,'shield',4*k);heal(a,k);},'normal','payoff',['poison','shield','heal']);
 add('poison','毒の寄進','🙏',1,S,'自分の毒を最大20消費し、同量の毒を敵に付与。',(a,b)=>{gain(b,'poison',spend(a,'poison',20));},'normal','setup',['poison','push']);
 add('poison','ひと刺し','📍',0,A,'敵に毒1。通常ダメージ1。',(a,b)=>{gain(b,'poison',1);hit(a,b,1);},'normal','setup',['poison','attack']);
 add('poison','封印の毒瓶','🍶',1,X,'敵に毒4。自分に毒2。（使用後に消滅）',(a,b)=>{gain(b,'poison',4);gain(a,'poison',2);},'normal','setup',['poison','exhaust']);
 add('poison','不浄の苗木','🌳',3,S,'不死者1体を召喚。自分に毒2。',(a,b)=>{summon(a,'undead',1);gain(a,'poison',2);},'normal','setup',['poison','summon']);
 add('poison','毒牙の狩人','🦷',1,S,'敵に毒2。幻獣1体を召喚。',(a,b)=>{gain(b,'poison',2);summon(a,'beast',1);},'normal','setup',['poison','summon']);
 add('poison','膿の撒き餌','🎣',1,S,'手札を1枚捨てた場合のみ、敵に毒3。',(a,b)=>{if(toss(a,1))gain(b,'poison',3);},'normal','setup',['poison','discard']);
 add('poison','腐敗の読み','📖',2,S,'敵の毒を最大2消費し、消費量だけ引く。',(a,b)=>{draw(a,spend(b,'poison',2));},'normal','payoff',['poison','draw']);
 add('poison','浸潤の刃','🗡️',2,A,'敵に毒2。敵の盾を3剥ぎ、通常ダメージ4。',(a,b)=>{gain(b,'poison',2);spend(b,'shield',3);hit(a,b,4);},'normal','setup',['poison','shield','attack']);
 add('poison','毒の鎧','🛡️',2,D,'自分に毒2。盾4と装甲2。',(a,b)=>{gain(a,'poison',2);gain(a,'shield',4);gain(a,'armor',2);},'normal','setup',['poison','shield','armor']);
 add('poison','悪臭の香','🕯️',1,S,'敵の盾を全て消費し、消費量と同じ毒を敵に付与（最大12）。',(a,b)=>{gain(b,'poison',Math.min(12,spend(b,'shield',b.shield)));},'normal','setup',['poison','shield']);
 add('poison','毒脈の奮起','💪',2,B,'自分の毒を最大4消費し、消費量と同じ力を得る。',(a,b)=>{gain(a,'power',spend(a,'poison',4));},'normal','payoff',['poison','power']);
 add('poison','病み鴉の一撃','🐦‍⬛',3,A,'敵の毒の半分（切り捨て）を消費し、消費量×2の通常ダメージ（最大16）。',(a,b)=>{const k=spend(b,'poison',Math.floor(b.poison/2));hit(a,b,Math.min(16,k*2));},'normal','payoff',['poison','attack']);

 // ---- rare 27 (cost 0-4): 毒の回転と小さな変換 ----
 add('poison','毒泡の錬成','🫧',2,S,'自分に毒2。敵の毒を最大3消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'poison',2);gain(a,'shield',spend(b,'poison',3));},'rare','setup',['poison','shield','steal']);
 add('poison','腐食の天秤','⚖️',2,D,'自分の毒が敵より多い場合、その差と同じ盾を得る（最大30）。',(a,b)=>{gain(a,'shield',Math.min(30,Math.max(0,a.poison-b.poison)));},'rare','payoff',['poison','shield']);
 add('poison','毒蜘蛛の巣','🕸️',2,S,'敵に毒4と弱体2。',(a,b)=>{gain(b,'poison',4);gain(b,'weak',2);},'rare','setup',['poison','weak']);
 add('poison','猛毒の錬金陣','⚗️',3,S,'自分の毒を最大3消費し、消費量だけ引く。',(a,b)=>{draw(a,spend(a,'poison',3));},'rare','engine',['poison','draw']);
 add('poison','毒の杯','🍷',1,S,'自分の毒を最大2消費し、消費量×2の毒を敵に付与。',(a,b)=>{gain(b,'poison',2*spend(a,'poison',2));},'rare','setup',['poison','push']);
 add('poison','蝕む礫','🪨',2,A,'敵に毒2。敵の毒1につき+2の通常ダメージ（最大+12）。',(a,b)=>{gain(b,'poison',2);hit(a,b,Math.min(12,b.poison*2));},'rare','payoff',['poison','attack']);
 add('poison','毒漬けの戦馬','🐴',3,S,'機械兵1体を召喚。敵に毒3。',(a,b)=>{summon(a,'machine',1);gain(b,'poison',3);},'rare','setup',['poison','summon']);
 add('poison','瘴気の巣','🪺',2,S,'自分に毒3。精霊1体を召喚。',(a,b)=>{gain(a,'poison',3);summon(a,'spirit',1);},'rare','setup',['poison','summon']);
 add('poison','自然毒の宝箱','🧰',1,S,'自分の毒を最大6消費し、消費量の半分（切り捨て）の盾と力を得る。',(a,b)=>{const k=Math.floor(spend(a,'poison',6)/2);gain(a,'shield',k);gain(a,'power',k);},'rare','payoff',['poison','shield','power']);
 add('poison','毒の回帰','🔁',3,A,'自分の毒を最大5消費し、消費量×2の通常ダメージ（最大20）。',(a,b)=>{hit(a,b,Math.min(20,spend(a,'poison',5)*2));},'rare','payoff',['poison','attack']);
 add('poison','膨れ上がる膿瘍','🫧',2,S,'自分に毒5。自分の毒が10以上なら、敵に毒5。',(a,b)=>{gain(a,'poison',5);if(a.poison>=10)gain(b,'poison',5);},'rare','setup',['poison','push']);
 add('poison','毒使いの呪縛','⛓️',3,S,'敵の毒を全て消費し、消費量の半分（切り捨て・最大10）の脆弱を敵に付与。',(a,b)=>{gain(b,'vuln',Math.min(10,Math.floor(spend(b,'poison',b.poison)/2)));},'rare','setup',['poison','vuln']);
 add('poison','腐毒の加護','🛡️',1,B,'自分の毒を最大4消費し、消費量×2の力を得る。',(a,b)=>{gain(a,'power',2*spend(a,'poison',4));},'rare','payoff',['poison','power']);
 add('poison','猛毒の鞭','🪢',2,A,'敵の毒を最大8消費し、消費量×2の通常ダメージ（最大16）。',(a,b)=>{hit(a,b,Math.min(16,spend(b,'poison',8)*2));},'rare','payoff',['poison','attack']);
 add('poison','解毒の聖水','💧',2,S,'自分の毒を最大30消費し、消費量と同じHPを回復。',(a,b)=>{heal(a,Math.min(30,spend(a,'poison',30)));},'rare','payoff',['poison','heal']);
 add('poison','腐蝕の盟約','🤝',3,S,'自分に毒3。敵に毒3。敵の盾を5剥ぐ。',(a,b)=>{gain(a,'poison',3);gain(b,'poison',3);spend(b,'shield',5);},'rare','setup',['poison','shield']);
 add('poison','毒の棘鎧','🦔',3,D,'自分の毒×2の盾（最大30）。装甲1。',(a,b)=>{gain(a,'shield',Math.min(30,a.poison*2));gain(a,'armor',1);},'rare','payoff',['poison','shield','armor']);
 add('poison','寄生の泡','🫧',2,X,'敵の毒を全て消費し、消費量を自分の毒に付与（最大20）。（使用後に消滅）',(a,b)=>{gain(a,'poison',Math.min(20,spend(b,'poison',b.poison)));},'rare','setup',['poison','steal','exhaust']);
 add('poison','腐臭の大鍋','🍲',4,S,'自分に毒4。1枚引く。マナ2を得る。',(a,b)=>{gain(a,'poison',4);draw(a,1);mana(a,2);},'rare','setup',['poison','draw','energy']);
 add('poison','腐敗の弱毒','🌿',2,S,'自分の毒を最大4消費し、同量の弱体を敵に付与。',(a,b)=>{gain(b,'weak',spend(a,'poison',4));},'rare','setup',['poison','weak']);
 add('poison','病弱の遺言','📜',3,S,'敵の毒を最大30消費し、消費量と同じHPを回復し、半分（切り捨て）の盾。',(a,b)=>{const k=spend(b,'poison',Math.min(30,b.poison));heal(a,k);gain(a,'shield',Math.floor(k/2));},'rare','payoff',['poison','heal','shield']);
 add('poison','蟲毒の祝福','🐛',1,S,'手札を最大2枚捨て、捨てた枚数×3の毒を敵に付与。',(a,b)=>{gain(b,'poison',3*toss(a,2));},'rare','setup',['poison','discard']);
 add('poison','毒牛の角笛','📯',3,S,'幻獣1体・不死者1体を召喚。自分に毒2。',(a,b)=>{summon(a,'beast',1);summon(a,'undead',1);gain(a,'poison',2);},'rare','setup',['poison','summon']);
 add('poison','毒の種子囲い','🌰',4,S,'自分に毒3。以後、自分のターン開始時に敵に毒1（重ねがけしない）。',(a,b)=>{gain(a,'poison',3);rule(a,'start','poison',1,'enemy');},'rare','engine',['poison','rule']);
 add('poison','灰色の霧','🌫️',2,S,'敵の軽減を全て剥ぎ、剥いだ軽減5％につき敵に毒1（最大10）。',(a,b)=>{gain(b,'poison',Math.min(10,Math.floor(spend(b,'resist',b.resist)/5)));},'rare','setup',['poison','resist']);
 add('poison','劣化の腐刃','🗡️',3,A,'敵の毒を全て消費し、消費量×1の貫通ダメージ（最大18）。',(a,b)=>{hit(a,b,Math.min(18,spend(b,'poison',b.poison)),true);},'rare','payoff',['poison','pierce']);
 add('poison','脈動する腐毒','💠',3,S,'自分の毒を最大6消費し、消費量と同じ毒を敵に付与し、同量の盾を得る。',(a,b)=>{const k=spend(a,'poison',6);gain(b,'poison',k);gain(a,'shield',k);},'rare','setup',['poison','shield','push']);

 // ---- epic 22 (cost 1-6): 一体型の大きな変換 ----
 add('poison','毒神の晩餐','🍽️',4,A,'敵の毒を全て消費し、消費量×2の貫通ダメージ（最大40）。自分に毒2。',(a,b)=>{hit(a,b,Math.min(40,spend(b,'poison',b.poison)*2),true);gain(a,'poison',2);},'epic','payoff',['poison','pierce']);
 add('poison','毒泉の大波','🌊',3,S,'敵に毒6。自分の毒と同じ盾（最大20）。',(a,b)=>{gain(b,'poison',6);gain(a,'shield',Math.min(20,a.poison));},'epic','setup',['poison','shield']);
 add('poison','病毒の大聖堂','⛪',5,D,'自分の毒を全て消費し、消費量×3の盾（最大60）。装甲2。',(a,b)=>{gain(a,'shield',Math.min(60,spend(a,'poison',a.poison)*3));gain(a,'armor',2);},'epic','payoff',['poison','shield','armor']);
 add('poison','毒の回生術','💚',3,S,'自分の毒を最大8消費し、消費量×2のHP回復（最大24）。',(a,b)=>{heal(a,Math.min(24,spend(a,'poison',8)*2));},'epic','payoff',['poison','heal']);
 add('poison','感染の連鎖','🔗',2,S,'敵に毒3。敵の毒が8以上なら、自分に毒4と1枚引く。',(a,b)=>{gain(b,'poison',3);if(b.poison>=8){gain(a,'poison',4);draw(a,1);}},'epic','engine',['poison','draw']);
 add('poison','悪性腫瘍','🦠',4,S,'敵に毒8。自分に毒2。敵の盾を4剥ぐ。',(a,b)=>{gain(b,'poison',8);gain(a,'poison',2);spend(b,'shield',4);},'epic','setup',['poison','shield']);
 add('poison','毒の大釜・改','🫕',5,S,'自分に毒5。敵の毒を全て消費し、消費量と同じ力を得る（最大30）。',(a,b)=>{gain(a,'poison',5);gain(a,'power',Math.min(30,spend(b,'poison',b.poison)));},'epic','payoff',['poison','power','steal']);
 add('poison','膿の大砲','💣',4,A,'基礎4＋自分の毒を最大10消費した量×2の通常ダメージ（最大+30）。',(a,b)=>{hit(a,b,4+Math.min(30,spend(a,'poison',10)*2));},'epic','payoff',['poison','attack']);
 add('poison','腐食の王冠','👑',5,B,'敵の毒の半分（切り捨て・最大25）と同じ力を自分が得る。',(a,b)=>{gain(a,'power',Math.min(25,Math.floor(b.poison/2)));},'epic','payoff',['poison','power']);
 add('poison','強制感染','💉',3,S,'敵の毒を全て消費し、消費量×2の毒を敵に付与（最大40）。',(a,b)=>{gain(b,'poison',Math.min(40,spend(b,'poison',b.poison)*2));},'epic','setup',['poison','push']);
 add('poison','毒水の吸血鬼','🧛',2,A,'敵の毒を全て消費し、消費量のHPを回復（最大20）。基礎3の通常ダメージ。',(a,b)=>{const k=spend(b,'poison',b.poison);heal(a,Math.min(20,k));hit(a,b,3);},'epic','payoff',['poison','heal','attack']);
 add('poison','死蝕の守護','🏯',4,D,'自分に毒2。手札を最大3枚捨て、捨てた枚数×10の盾。',(a,b)=>{gain(a,'poison',2);gain(a,'shield',10*toss(a,3));},'epic','payoff',['poison','discard','shield']);
 add('poison','毒の抽出器','🧪',2,B,'敵の毒を最大3消費し、消費量×2の力を得る（最大6）。',(a,b)=>{gain(a,'power',Math.min(6,spend(b,'poison',3)*2));},'epic','payoff',['poison','power','steal']);
 add('poison','毒噴の迷宮','🌀',4,S,'敵に毒4。敵の毒が10以上なら、敵に弱体2・脆弱2、自分に盾10。',(a,b)=>{gain(b,'poison',4);if(b.poison>=10){gain(b,'weak',2);gain(b,'vuln',2);gain(a,'shield',10);}},'epic','setup',['poison','weak','vuln']);
 add('poison','永続する病巣','🫀',5,S,'自分に毒6。敵に毒6。1枚引く。',(a,b)=>{gain(a,'poison',6);gain(b,'poison',6);draw(a,1);},'epic','setup',['poison','draw']);
 add('poison','不死の毒薬','⚱️',4,S,'自分の毒を最大10消費し、消費量×2のHP回復（最大20）。不死者1体を召喚。',(a,b)=>{heal(a,Math.min(20,spend(a,'poison',10)*2));summon(a,'undead',1);},'epic','payoff',['poison','heal','summon']);
 add('poison','毒の機械仕掛け','⚙️',4,S,'機械兵1体を召喚。自分の毒を最大5消費し、消費量×2の盾。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',2*spend(a,'poison',5));},'epic','payoff',['poison','summon','shield']);
 add('poison','蝕まれた大地','🌍',4,S,'敵の盾を全て消費し、消費量（最大30）＋3の毒を敵に付与。',(a,b)=>{gain(b,'poison',3+Math.min(30,spend(b,'shield',b.shield)));},'epic','setup',['poison','shield','push']);
 add('poison','毒の審判官','⚖️',5,A,'敵の毒×2の通常ダメージ（最大50）。',(a,b)=>{hit(a,b,Math.min(50,b.poison*2));},'epic','payoff',['poison','attack']);
 add('poison','病魔の襲来','👹',6,A,'敵の毒を全て消費し、消費量×3の固定ダメージ（最大60）。',(a,b)=>{force(b,Math.min(60,spend(b,'poison',b.poison)*3));},'epic','payoff',['poison','force']);
 add('poison','毒蝕の祭壇','🕍',3,D,'自分の毒を最大6消費し、消費量×3の盾（最大18）。装甲1。',(a,b)=>{gain(a,'shield',Math.min(18,spend(a,'poison',6)*3));gain(a,'armor',1);},'epic','payoff',['poison','shield','armor']);
 add('poison','腐蝕する秩序','🕸️',5,S,'自分の毒を最大6消費。消費量×2の弱体を敵に、同量の盾を自分に。',(a,b)=>{const k=spend(a,'poison',6);gain(b,'weak',k*2);gain(a,'shield',k);},'epic','payoff',['poison','weak','shield']);

 // ---- legend 18 (UR, cost 3-9): 毒を極限まで回す切り札 ----
 add('poison','毒蛇の大罰','🐍',6,A,'敵の毒を全て消費し、消費量×3の貫通ダメージ（最大90）。自分に毒4。',(a,b)=>{hit(a,b,Math.min(90,spend(b,'poison',b.poison)*3),true);gain(a,'poison',4);},'legend','payoff',['poison','pierce']);
 add('poison','大毒婆の釜','🫕',5,S,'自分と敵に毒8ずつ。自分の毒を最大10消費し、同量の盾。',(a,b)=>{gain(a,'poison',8);gain(b,'poison',8);gain(a,'shield',spend(a,'poison',10));},'legend','setup',['poison','shield']);
 add('poison','神経毒の饗宴','🍷',4,S,'敵の毒を全て消費し、消費量のHPを回復（最大40）と力（最大20）。',(a,b)=>{const k=spend(b,'poison',b.poison);heal(a,Math.min(40,k));gain(a,'power',Math.min(20,k));},'legend','payoff',['poison','heal','power']);
 add('poison','腐食の大聖堂','⛪',6,D,'自分の毒×2の盾（最大100）。装甲3。',(a,b)=>{gain(a,'shield',Math.min(100,a.poison*2));gain(a,'armor',3);},'legend','payoff',['poison','shield','armor']);
 add('poison','毒血の王','👑',7,A,'基礎10＋自分の毒を最大15消費した量×3の通常ダメージ（最大+45）。',(a,b)=>{hit(a,b,10+Math.min(45,spend(a,'poison',15)*3));},'legend','payoff',['poison','attack']);
 add('poison','病毒の極光','🌌',8,S,'敵に毒10。自分の毒が20以上なら、敵の毒を全て消費し固定ダメージ（最大100）。',(a,b)=>{gain(b,'poison',10);if(a.poison>=20)force(b,Math.min(100,spend(b,'poison',b.poison)));},'legend','payoff',['poison','force']);
 add('poison','腐毒の天使','👼',5,S,'自分の毒の半分（切り捨て・最大30）を敵へ移し、同量のHPを回復。',(a,b)=>{const k=Math.min(30,Math.floor(a.poison/2));spend(a,'poison',k);gain(b,'poison',k);heal(a,k);},'legend','payoff',['poison','heal','push']);
 add('poison','百毒の大蛇','🐍',7,S,'幻獣2体を召喚。敵に毒6。',(a,b)=>{summon(a,'beast',2);gain(b,'poison',6);},'legend','setup',['poison','summon']);
 add('poison','毒霧の大嵐','🌪️',6,S,'敵の盾を全て消費し、消費量と同じ毒を敵に、同量の盾を自分に（各最大60）。',(a,b)=>{const k=spend(b,'shield',b.shield);gain(b,'poison',Math.min(60,k));gain(a,'shield',Math.min(60,k));},'legend','payoff',['poison','shield']);
 add('poison','瘴気の聖域','🏰',5,S,'自分に毒4。以後、自分のターン終了時に敵に毒2（重ねがけしない）。',(a,b)=>{gain(a,'poison',4);rule(a,'end','poison',2,'enemy');},'legend','engine',['poison','rule']);
 add('poison','腐毒の奔流','⚡',9,B,'自分の毒を最大30消費し、消費量と同じ力（最大60）と同じ盾を得る。',(a,b)=>{const k=spend(a,'poison',30);gain(a,'power',Math.min(60,k));gain(a,'shield',Math.min(60,k));},'legend','payoff',['poison','power','shield']);
 add('poison','悪疫の終焉','🌑',8,A,'敵の毒を全て消費し、消費量×2の貫通ダメージ（最大100）。',(a,b)=>{hit(a,b,Math.min(100,spend(b,'poison',b.poison)*2),true);},'legend','payoff',['poison','pierce']);
 add('poison','毒泉の女神','⛲',4,D,'自分の毒を全て消費し、消費量×4の盾（最大80）と、半分のHP回復（最大40）。',(a,b)=>{const k=spend(a,'poison',a.poison);gain(a,'shield',Math.min(80,k*4));heal(a,Math.min(40,Math.floor(k/2)));},'legend','payoff',['poison','shield','heal']);
 add('poison','凶毒の契約','📜',3,S,'自分に毒5。敵に毒5。敵の盾を全て消費。',(a,b)=>{gain(a,'poison',5);gain(b,'poison',5);spend(b,'shield',b.shield);},'legend','setup',['poison','shield']);
 add('poison','毒鬼の大酒','🍺',6,S,'自分の毒を全て消費し、消費量×2の力（最大100）。1枚引く。',(a,b)=>{gain(a,'power',Math.min(100,spend(a,'poison',a.poison)*2));draw(a,1);},'legend','payoff',['poison','power','draw']);
 add('poison','猛毒の大砲','🔫',8,A,'敵に毒10。敵の毒の半分（切り捨て・最大80）の固定ダメージ。',(a,b)=>{gain(b,'poison',10);force(b,Math.min(80,Math.floor(b.poison/2)));},'legend','payoff',['poison','force']);
 add('poison','増殖する感染','🦠',7,S,'敵に毒10。敵の毒が20以上なら、自分に毒10と1枚引く。',(a,b)=>{gain(b,'poison',10);if(b.poison>=20){gain(a,'poison',10);draw(a,1);}},'legend','engine',['poison','draw']);
 add('poison','腐毒の大聖杯','🏺',9,S,'敵の毒を全て消費し、消費量のHPを回復（最大40）。消費量×2の固定ダメージ（最大100）。',(a,b)=>{const k=spend(b,'poison',b.poison);heal(a,Math.min(40,k));force(b,Math.min(100,k*2));},'legend','payoff',['poison','heal','force']);

 // ---- mythic 5 (LR, cost 7-12): 毒の降臨（一撃の物語） ----
 add('poison','毒王ヴェノムの降臨','🐲',12,S,'敵の毒を全て消費し、消費量×3の固定ダメージ（最大150）。自分に毒10。幻獣2体を召喚。',(a,b)=>{force(b,Math.min(150,spend(b,'poison',b.poison)*3));gain(a,'poison',10);summon(a,'beast',2);},'mythic','payoff',['poison','force','summon']);
 add('poison','瘴気の大樹海','🌳',9,S,'自分の毒を最大30消費し、消費量だけ最大HPを増やす（HPも同量増加）。',(a,b)=>{growMax(a,spend(a,'poison',30));},'mythic','payoff',['poison','growth']);
 add('poison','疫病の大洪水','🌊',11,A,'敵に毒20。敵の毒が40以上なら、敵の毒を全て消費し、消費量×2の貫通ダメージ（最大100）。',(a,b)=>{gain(b,'poison',20);if(b.poison>=40)hit(a,b,Math.min(100,spend(b,'poison',b.poison)*2),true);},'mythic','payoff',['poison','pierce']);
 add('poison','腐蝕神の奉納','🕯️',8,S,'自分の毒を全て消費し、消費量×2の盾（最大120）。敵の盾を全て消費し、消費量の毒（最大60）を敵に。',(a,b)=>{gain(a,'shield',Math.min(120,spend(a,'poison',a.poison)*2));gain(b,'poison',Math.min(60,spend(b,'shield',b.shield)));},'mythic','payoff',['poison','shield','push']);
 add('poison','毒獄の晩鐘','🔔',12,A,'敵の毒を全て消費し、消費量×2の強制ダメージ（最大100）。自分の毒を全て消費し、消費量の力（最大60）。',(a,b)=>{force(b,Math.min(100,spend(b,'poison',b.poison)*2));gain(a,'power',Math.min(60,spend(a,'poison',a.poison)));},'mythic','payoff',['poison','force','power']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 poison-1 の登録数を確認してください: '+(cards.length-start));
}
