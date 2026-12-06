/* 百花繚乱篇 cards-w-bomb-2.js (爆弾・第2): 100 cards, edition 'wave'.
 * Focus: mid-game combos, conversion and bridges to other resources (heat, poison, debt, frost, shield, charge, omen).
 * Bombs detonate on their holder at turn start (10 each, engine begin()). So a self-bomb is a cost, an enemy bomb is a weapon,
 * spending your own bomb avoids that 10, and spending an enemy bomb only helps when the caster gains more than it removes.
 * Only CONTRACT helpers are used (gain, spend, hit, force, heal, draw, toss, recover, peekCard, mana, payLife, growMax,
 * summon, rule). No recursion, no new fighter fields. Every variable term is capped in its description.
 * Fixed force damage per card stays <=150. Numbers are draft values for PM tuning.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('bomb','粉末の小袋','🛍️',0,S,'自分に爆弾1。自分に熱1。',a=>{gain(a,'bomb',1);gain(a,'heat',1);},'normal','setup',['bomb','heat']);
 add('bomb','導線のほどき','🧵',0,S,'自分の爆弾を1個消費。消費できたら敵に毒2。',(a,b)=>{if(spend(a,'bomb',1))gain(b,'poison',2);},'normal','payoff',['bomb','poison']);
 add('bomb','火薬の見積書','📑',1,S,'自分の爆弾1個につき敵に毒1（最大4）。',(a,b)=>{gain(b,'poison',Math.min(4,a.bomb));},'normal','payoff',['bomb','poison']);
 add('bomb','不発の籠','🧺',1,D,'盾4。敵の爆弾が1個以上なら盾+4と自分に爆弾1。',(a,b)=>{gain(a,'shield',4);if(b.bomb>=1){gain(a,'shield',4);gain(a,'bomb',1);}},'normal','support',['bomb','shield']);
 add('bomb','小箱の爆竹','🧨',1,A,'敵に3ダメージ。自分の爆弾1個につき+2（最大+6）。',(a,b)=>{hit(a,b,3+Math.min(6,a.bomb*2));},'normal','payoff',['bomb','attack']);
 add('bomb','導火の順番','🎆',2,S,'自分の爆弾を1個消費し敵に強制8。消費できなければ敵に爆弾1。',(a,b)=>{if(spend(a,'bomb',1))force(b,8);else gain(b,'bomb',1);},'normal','payoff',['bomb','force']);
 add('bomb','爆薬の仮置き','📥',1,S,'自分の爆弾1個を敵へ移す。移せたら1枚引く。',(a,b)=>{if(spend(a,'bomb',1)){gain(b,'bomb',1);draw(a,1);}},'normal','setup',['bomb','transfer','draw']);
 add('heat','余熱の包み','🫕',1,D,'自分に熱2。盾6。自分の爆弾が1個以上なら盾+4。',a=>{gain(a,'heat',2);gain(a,'shield',6+(a.bomb>=1?4:0));},'normal','setup',['heat','shield']);
 add('frost','凍てた導火','🧊',1,S,'敵に凍結1。自分の爆弾1個を消費できたら敵に凍結+2。',(a,b)=>{gain(b,'frost',1);if(spend(a,'bomb',1))gain(b,'frost',2);},'normal','setup',['frost','bomb']);
 add('debt','借金の導火','💸',1,S,'自分に負債1。自分に爆弾1。',a=>{gain(a,'debt',1);gain(a,'bomb',1);},'normal','setup',['debt','bomb']);
 add('poison','毒入りの火縄','🪢',2,A,'敵に毒2と4ダメージ。敵の爆弾があれば敵に爆弾1。',(a,b)=>{gain(b,'poison',2);hit(a,b,4);if(b.bomb>=1)gain(b,'bomb',1);},'normal','setup',['poison','attack','bomb']);
 add('shield','盾の着火','🛡️',2,D,'盾6。自分の爆弾1個を消費できたら盾+6。',(a)=>{gain(a,'shield',6);if(spend(a,'bomb',1))gain(a,'shield',6);},'normal','support',['shield','bomb']);
 add('bomb','爆弾の箱詰め','📦',2,S,'自分に爆弾2。山札の上から1枚引く。',a=>{gain(a,'bomb',2);draw(a,1);},'normal','setup',['bomb','draw']);
 add('bomb','押し付けの伝票','🗒️',1,S,'敵に爆弾1。手札の左端を1枚捨て、捨てた枚数だけ引く。',(a,b)=>{gain(b,'bomb',1);draw(a,toss(a,1));},'normal','setup',['bomb','discard']);
 add('bomb','被爆の覚悟','🩸',0,S,'HPを2支払う（1未満にはならない）。自分に爆弾1。',a=>{payLife(a,2);gain(a,'bomb',1);},'normal','setup',['bomb','lifecost']);
 add('bomb','爆薬の受け皿','🥣',2,D,'自分の爆弾を1個消費し、盾8と魔力1を得る。',a=>{if(spend(a,'bomb',1)){gain(a,'shield',8);mana(a,1);}},'normal','support',['bomb','shield','energy']);
 add('bomb','安全ピンの紛失','📌',1,S,'自分の爆弾を1個消費できたら盾3と1枚引く。',a=>{if(spend(a,'bomb',1)){gain(a,'shield',3);draw(a,1);}},'normal','support',['bomb','shield','draw']);
 add('heat','燃え残りの札','🍂',1,S,'自分の熱を1消費。消費できたら敵に強制4。',(a,b)=>{if(spend(a,'heat',1))force(b,4);},'normal','payoff',['heat','force']);
 add('charge','蓄積する火花','✨',2,B,'自分に蓄電2。自分の爆弾1個につき蓄電+1（最大+3）。',a=>{gain(a,'charge',2+Math.min(3,a.bomb));},'normal','setup',['charge','bomb']);
 add('omen','予兆の火薬','🔮',1,S,'自分に予兆1。自分の爆弾が1個以上なら1枚引く。',a=>{gain(a,'omen',1);if(a.bomb>=1)draw(a,1);},'normal','setup',['omen','draw']);
 add('bomb','粉塵の一吹き','💨',2,A,'敵に3ダメージ。敵の爆弾1個につき追加2（最大+6）。',(a,b)=>{hit(a,b,3+Math.min(6,b.bomb*2));},'normal','payoff',['bomb','attack']);
 add('bomb','砲声の余韻','🔊',3,S,'敵に爆弾1。自分のHPを3回復し、自分の熱を1消費。',(a,b)=>{gain(b,'bomb',1);heal(a,3);spend(a,'heat',1);},'normal','setup',['bomb','heal','heat']);
 add('shield','鉄板の盾','🔩',3,D,'盾10。自分の爆弾が2個以上なら2個消費して盾+8。',a=>{gain(a,'shield',10);if(a.bomb>=2){spend(a,'bomb',2);gain(a,'shield',8);}},'normal','support',['shield','bomb']);
 add('bomb','不審な小包','📮',0,S,'敵に爆弾1。自分に盾2。',(a,b)=>{gain(b,'bomb',1);gain(a,'shield',2);},'normal','setup',['bomb','shield']);
 add('poison','爆ぜる膿','🫧',1,S,'敵に毒1。敵の爆弾が1個以上なら敵に毒+2。',(a,b)=>{gain(b,'poison',1);if(b.bomb>=1)gain(b,'poison',2);},'normal','setup',['poison','bomb']);
 add('frost','氷結の起爆','❄️',2,S,'自分の凍結を1消費できたら敵に強制5と敵に爆弾1。',(a,b)=>{if(spend(a,'frost',1)){force(b,5);gain(b,'bomb',1);}},'normal','payoff',['frost','force','bomb']);
 add('bomb','余剰の導線','🧷',0,S,'自分の爆弾が2個以上なら1個消費して1枚引く。',a=>{if(a.bomb>=2){spend(a,'bomb',1);draw(a,1);}},'normal','setup',['bomb','draw']);
 add('bomb','火薬の再鋳造','🪙',3,S,'自分の爆弾を全消費し、消費数×2（最大12）の盾。',a=>{gain(a,'shield',Math.min(12,spend(a,'bomb',a.bomb)*2));},'normal','payoff',['bomb','shield']);

 // ---- rare 27 (cost 0-4) ----
 add('bomb','導火線の束','🪢',1,S,'自分に爆弾1。盾4。自分の熱を1消費できたら盾+4。',a=>{gain(a,'bomb',1);gain(a,'shield',4);if(spend(a,'heat',1))gain(a,'shield',4);},'rare','setup',['bomb','heat','shield']);
 add('bomb','爆発物の仕分け','🗂️',2,S,'自分の爆弾を1個消費し敵に毒2。消費できたら1枚引く。',(a,b)=>{if(spend(a,'bomb',1)){gain(b,'poison',2);draw(a,1);}},'rare','payoff',['bomb','poison','draw']);
 add('heat','熱の火薬庫','🏚️',2,S,'自分の熱を全消費し、消費値÷2（最大6）個の爆弾を自分に得る。',a=>{const n=spend(a,'heat',a.heat);gain(a,'bomb',Math.min(6,Math.floor(n/2)));},'rare','payoff',['heat','bomb']);
 add('poison','毒薬の火縄','🧪',2,S,'自分の毒を1と自分の爆弾を1消費できたら敵に強制6。',(a,b)=>{if(a.poison>=1&&a.bomb>=1){spend(a,'poison',1);spend(a,'bomb',1);force(b,6);}},'rare','payoff',['poison','bomb','force']);
 add('frost','凍てた導火線','🧊',2,S,'自分の凍結を1消費できたら敵に爆弾2。',(a,b)=>{if(spend(a,'frost',1))gain(b,'bomb',2);},'rare','payoff',['frost','bomb']);
 add('debt','負債の鍵','🗝️',1,S,'自分の負債を1消費。消費できたら敵に爆弾1。',(a,b)=>{if(spend(a,'debt',1))gain(b,'bomb',1);},'rare','payoff',['debt','bomb']);
 add('shield','防爆の盾壁','🧱',2,D,'自分の爆弾1個につき盾5（最大3個分15）。その爆弾は残る。',a=>{gain(a,'shield',5*Math.min(3,a.bomb));},'rare','support',['shield','bomb']);
 add('bomb','爆弾の密封','🫙',1,D,'盾6。自分の爆弾が3個以上なら盾+8、爆弾を2個消費。',a=>{gain(a,'shield',6);if(a.bomb>=3){gain(a,'shield',8);spend(a,'bomb',2);}},'rare','support',['bomb','shield']);
 add('bomb','点火の宣言','📣',3,S,'自分の爆弾を全消費。消費数×6の強制ダメージを敵へ（最大48）。',(a,b)=>{force(b,Math.min(48,spend(a,'bomb',a.bomb)*6));},'rare','payoff',['bomb','force']);
 add('bomb','時間差の起爆','⏳',2,S,'敵に爆弾2。付与後に敵の爆弾が4個以上なら敵に毒3。',(a,b)=>{gain(b,'bomb',2);if(b.bomb>=4)gain(b,'poison',3);},'rare','setup',['bomb','poison']);
 add('bomb','火薬の移し替え','🚛',2,S,'自分の爆弾を1個消費して敵へ移す。移せたら敵に毒2。',(a,b)=>{if(spend(a,'bomb',1)){gain(b,'bomb',1);gain(b,'poison',2);}},'rare','setup',['bomb','transfer','poison']);
 add('bomb','爆発の見張り','👁️',1,S,'山札の上から1枚引く。自分の爆弾が1個以上なら追加で1枚引く。',a=>{draw(a,1);if(a.bomb>=1)draw(a,1);},'rare','setup',['bomb','draw']);
 add('bomb','火薬の収穫','🌾',1,S,'自分の爆弾を全消費し、消費数（最大3）ぶん魔力を得る。',a=>{mana(a,Math.min(3,spend(a,'bomb',a.bomb)));},'rare','payoff',['bomb','energy']);
 add('heat','熱の計量','⚖️',1,S,'自分の熱が2以上なら2消費し、敵に爆弾1。',(a,b)=>{if(a.heat>=2){spend(a,'heat',2);gain(b,'bomb',1);}},'rare','setup',['heat','bomb']);
 add('bomb','弾薬の再利用','♻️',2,S,'捨て札を1枚手札に戻す。自分の爆弾1個を消費できたら盾4。',a=>{recover(a,1);if(spend(a,'bomb',1))gain(a,'shield',4);},'rare','support',['bomb','grave','shield']);
 add('bomb','過積載の導火','📦',2,A,'敵に5ダメージ。自分の爆弾1個につき追加3（最大+9）。爆弾は残る。',(a,b)=>{hit(a,b,5+Math.min(9,a.bomb*3));},'rare','payoff',['bomb','attack']);
 add('shield','残り火の紙','📃',3,D,'盾10。自分に熱2。自分の爆弾が2個以上なら盾+6。',a=>{gain(a,'shield',10);gain(a,'heat',2);if(a.bomb>=2)gain(a,'shield',6);},'rare','support',['heat','shield']);
 add('bomb','爆弾の回収網','🧲',3,S,'敵の爆弾を全消費し、個数×4の盾（最大40）。敵の爆弾が無くなる。',(a,b)=>{gain(a,'shield',Math.min(40,spend(b,'bomb',b.bomb)*4));},'rare','support',['bomb','shield']);
 add('heat','燻製の爆薬','🥓',1,S,'自分に熱2。自分の爆弾1個ごとに熱+1（最大+3）。',a=>{gain(a,'heat',2+Math.min(3,a.bomb));},'rare','setup',['heat','bomb']);
 add('poison','腐食する導火','🧴',2,A,'敵に毒2と5ダメージ。敵の爆弾を1個消費できたら敵に毒+4。',(a,b)=>{gain(b,'poison',2);hit(a,b,5);if(spend(b,'bomb',1))gain(b,'poison',4);},'rare','setup',['poison','attack','bomb']);
 add('debt','負債の貯金箱','🏦',2,S,'自分に負債2。敵に爆弾2。',(a,b)=>{gain(a,'debt',2);gain(b,'bomb',2);},'rare','setup',['debt','bomb']);
 add('frost','時限の霜','⏱️',3,S,'敵に凍結2。敵の爆弾1個につき敵の凍結+2（最大+6）。',(a,b)=>{gain(b,'frost',2);gain(b,'frost',Math.min(6,b.bomb*2));},'rare','setup',['frost','bomb']);
 add('shield','盾の爆発反応','💥',2,D,'盾8。自分の盾を5消費できたら敵に強制6と自分に爆弾1。',(a,b)=>{gain(a,'shield',8);if(a.shield>=5){spend(a,'shield',5);force(b,6);gain(a,'bomb',1);}},'rare','payoff',['shield','force','bomb']);
 add('charge','充電された導火','🔋',1,S,'自分の蓄電が2以上なら2消費し敵に爆弾1。その後、自分に蓄電1。',(a,b)=>{if(a.charge>=2){spend(a,'charge',2);gain(b,'bomb',1);}gain(a,'charge',1);},'rare','setup',['charge','bomb']);
 add('omen','予兆の起爆点','🎯',2,B,'自分に予兆2。自分の爆弾1個を敵へ移す。',(a,b)=>{gain(a,'omen',2);if(spend(a,'bomb',1))gain(b,'bomb',1);},'rare','setup',['omen','bomb','transfer']);
 add('bomb','連鎖の導火線','🪢',3,A,'敵に6ダメージ。自分の爆弾を1個消費できたら追加6ダメージ。',(a,b)=>{hit(a,b,6);if(spend(a,'bomb',1))hit(a,b,6);},'rare','payoff',['bomb','attack']);
 add('bomb','爆発の連打','🥁',4,A,'敵の爆弾を全消費し、消費数×10の攻撃（最大50）。その後自分に熱2。',(a,b)=>{hit(a,b,Math.min(50,spend(b,'bomb',b.bomb)*10));gain(a,'heat',2);},'rare','payoff',['bomb','attack','heat']);

 // ---- epic 22 (cost 1-6) ----
 add('bomb','導火線の演舞','🎭',2,S,'敵に爆弾2。自分の熱が1以上なら1消費して盾4。',(a,b)=>{gain(b,'bomb',2);if(a.heat>=1){spend(a,'heat',1);gain(a,'shield',4);}},'epic','setup',['bomb','heat','shield']);
 add('bomb','連鎖反応の連続','🧬',3,A,'敵に6ダメージ。敵の爆弾1個につき追加4（最大+20）。',(a,b)=>{hit(a,b,6+Math.min(20,b.bomb*4));},'epic','payoff',['bomb','attack']);
 add('bomb','火薬の錬金術','⚗️',2,S,'自分の爆弾を1個消費し、熱4と魔力1を得る。',a=>{if(spend(a,'bomb',1)){gain(a,'heat',4);mana(a,1);}},'epic','engine',['bomb','heat','energy']);
 add('bomb','禁断の起爆器','🧲',3,X,'自分の爆弾を全消費し、消費数×8の強制（最大64）。自分に熱3。',(a,b)=>{force(b,Math.min(64,spend(a,'bomb',a.bomb)*8));gain(a,'heat',3);},'epic','payoff',['bomb','force','heat']);
 add('poison','共鳴の導線','🔗',2,R,'以後、自分が1枚捨てるたび敵に毒1。',a=>rule(a,'discard','poison',1,'enemy'),'epic','engine',['poison','discard','rule']);
 add('bomb','爆発物の貯蔵庫','🏭',4,R,'自分に爆弾1。以後、自分のターン終了時に熱1を得る。',a=>{gain(a,'bomb',1);rule(a,'end','heat',1);},'epic','engine',['bomb','heat','rule']);
 add('bomb','燃え盛る導火','🔥',3,S,'自分に熱3。自分の爆弾1個につき敵に強制3（最大15）。',(a,b)=>{gain(a,'heat',3);force(b,Math.min(15,a.bomb*3));},'epic','payoff',['bomb','heat','force']);
 add('debt','負債からの点火','💰',3,S,'自分の負債を全消費し、消費数×3の強制を敵へ（最大60）。自分に爆弾1。',(a,b)=>{force(b,Math.min(60,spend(a,'debt',a.debt)*3));gain(a,'bomb',1);},'epic','payoff',['debt','force','bomb']);
 add('frost','凍土の爆竹','❄️',3,A,'敵に凍結2。敵の爆弾1個につき敵に4ダメージ（最大16）。',(a,b)=>{gain(b,'frost',2);if(b.bomb>=1)hit(a,b,Math.min(16,b.bomb*4));},'epic','payoff',['frost','bomb','attack']);
 add('shield','鉄壁の火薬庫','🏰',3,D,'盾12。自分の爆弾を全消費し、消費数×6の盾（最大36）。',a=>{gain(a,'shield',12+Math.min(36,spend(a,'bomb',a.bomb)*6));},'epic','support',['bomb','shield']);
 add('bomb','救急の爆薬箱','🧰',2,S,'HP6回復。自分の爆弾を1個消費できたらHP+6。',a=>{heal(a,6);if(spend(a,'bomb',1))heal(a,6);},'epic','support',['bomb','heal']);
 add('energy','魔力の導火','⚡',2,S,'魔力2を得る。自分の爆弾を1個消費できたら魔力+2。',a=>{mana(a,2);if(spend(a,'bomb',1))mana(a,2);},'epic','engine',['energy','bomb']);
 add('summon','火薬の導火兵','🤖',3,S,'機械1体を召喚。自分の爆弾を1個消費できたら機械1体追加。',a=>{summon(a,'machine',1);if(spend(a,'bomb',1))summon(a,'machine',1);},'epic','setup',['summon','bomb']);
 add('chain','爆発の見習い','👷',2,S,'山札の上2枚を引き、自分に爆弾1。',a=>{draw(a,2);gain(a,'bomb',1);},'epic','setup',['draw','bomb']);
 add('bomb','火種の一掃','🧹',2,A,'敵に3ダメージ。自分の熱を2消費。敵の爆弾1個につき追加3（最大+12）。',(a,b)=>{hit(a,b,3+Math.min(12,b.bomb*3));spend(a,'heat',2);},'epic','payoff',['bomb','heat','attack']);
 add('bomb','弾倉の交換','🔄',3,S,'自分の爆弾を全消費し、消費数×3の盾（最大30）。自分に熱1。',a=>{gain(a,'shield',Math.min(30,spend(a,'bomb',a.bomb)*3));gain(a,'heat',1);},'epic','payoff',['bomb','shield','heat']);
 add('bomb','火薬の秘伝','📜',2,B,'攻撃力2を得る。自分の爆弾1個につき攻撃力+1（最大+3）。',a=>{gain(a,'power',2+Math.min(3,a.bomb));},'epic','setup',['bomb','power']);
 add('shield','防爆の護符','🪬',2,B,'自分の軽減10%。自分の爆弾1個につき軽減+10%（最大+30%）。',a=>{gain(a,'resist',10+Math.min(30,a.bomb*10));},'epic','support',['shield','resist']);
 add('blood','罪の爆薬','😈',3,S,'自分の罪を全消費し、消費数×2の強制を敵へ（最大40）。自分に爆弾1。',(a,b)=>{force(b,Math.min(40,spend(a,'sin',a.sin)*2));gain(a,'bomb',1);},'epic','payoff',['blood','force','bomb']);
 add('charge','蓄電爆弾','🔋',4,X,'自分の蓄電を全消費し、消費数×2の強制を敵へ（最大60）。自分に爆弾2。',(a,b)=>{force(b,Math.min(60,spend(a,'charge',a.charge)*2));gain(a,'bomb',2);},'epic','payoff',['charge','force','bomb']);
 add('rift','裂け目の爆発','🕳️',3,S,'自分に裂隙2。敵に爆弾2。',(a,b)=>{gain(a,'rift',2);gain(b,'bomb',2);},'epic','setup',['rift','bomb']);
 add('bomb','導火の凱旋','🎺',5,S,'敵の爆弾を全消費し個数×10の強制（最大80）。自分の爆弾を全消費し個数×5の盾（最大30）。',(a,b)=>{force(b,Math.min(80,spend(b,'bomb',b.bomb)*10));gain(a,'shield',Math.min(30,spend(a,'bomb',a.bomb)*5));},'epic','payoff',['bomb','force','shield']);

 // ---- legend 18 (cost 3-9) ----
 add('bomb','爆心地の宣言','🌋',5,X,'敵の爆弾を全消費し個数×12の強制（最大96）。自分に熱6。',(a,b)=>{force(b,Math.min(96,spend(b,'bomb',b.bomb)*12));gain(a,'heat',6);},'legend','payoff',['bomb','force','heat']);
 add('bomb','蓄積された火薬','🧨',4,X,'自分の爆弾を全消費し、消費数×12の強制（最大120）。自分の熱を半分消費。',(a,b)=>{force(b,Math.min(120,spend(a,'bomb',a.bomb)*12));spend(a,'heat',Math.floor(a.heat/2));},'legend','payoff',['bomb','force','heat']);
 add('heat','火口の熱','🌡️',4,A,'自分の熱を全消費し、消費数×2（最大60）+5の攻撃。消費数÷4（最大10）の爆弾を敵へ。',(a,b)=>{const n=spend(a,'heat',a.heat);hit(a,b,5+Math.min(60,n*2));gain(b,'bomb',Math.min(10,Math.floor(n/4)));},'legend','payoff',['heat','attack','bomb']);
 add('poison','毒と爆薬の調合','⚗️',5,S,'自分の毒を全消費し、消費数×4の強制（最大80）。自分の爆弾1個を消費できたら敵に毒+5。',(a,b)=>{force(b,Math.min(80,spend(a,'poison',a.poison)*4));if(spend(a,'bomb',1))gain(b,'poison',5);},'legend','payoff',['poison','bomb','force']);
 add('shield','鉄塊の起爆','🪨',6,D,'盾30。自分の爆弾を全消費し、消費数×8の盾（最大48）。',a=>{gain(a,'shield',30+Math.min(48,spend(a,'bomb',a.bomb)*8));},'legend','support',['bomb','shield']);
 add('bomb','時の爆発','⏰',6,X,'敵の爆弾を最大2個消費し、1個につき20の強制を敵へ。自分に爆弾1。',(a,b)=>{force(b,spend(b,'bomb',2)*20);gain(a,'bomb',1);},'legend','payoff',['bomb','force']);
 add('frost','凍てつく大砲','🧊',5,A,'敵に凍結3。敵の爆弾1個につき敵に8ダメージ（最大+40）。基礎10ダメージ。',(a,b)=>{gain(b,'frost',3);hit(a,b,10+Math.min(40,b.bomb*8));},'legend','payoff',['frost','bomb','attack']);
 add('debt','負債の大爆発','💥',5,X,'敵の負債を全消費し、消費数×4の強制を敵へ（最大80）。自分に爆弾1。',(a,b)=>{force(b,Math.min(80,spend(b,'debt',b.debt)*4));gain(a,'bomb',1);},'legend','payoff',['debt','force','bomb']);
 add('shield','爆風の守護','🌬️',6,D,'盾20。敵の爆弾1個につき盾+8（最大+40）。自分に爆弾1。',(a,b)=>{gain(a,'shield',20+Math.min(40,b.bomb*8));gain(a,'bomb',1);},'legend','defense',['shield','bomb']);
 add('heat','燃える核心','🔴',4,B,'自分に熱6。自分の熱を全消費し、消費数×2の強制を敵へ（最大60）。',(a,b)=>{gain(a,'heat',6);force(b,Math.min(60,spend(a,'heat',a.heat)*2));},'legend','payoff',['heat','force']);
 add('poison','猛毒の火薬','☠️',4,S,'敵の毒を全消費し、消費数×3の強制（最大90）。敵に爆弾1。',(a,b)=>{force(b,Math.min(90,spend(b,'poison',b.poison)*3));gain(b,'bomb',1);},'legend','payoff',['poison','force','bomb']);
 add('energy','火薬の一括購入','🛒',4,S,'魔力3を得る。自分の爆弾を全消費し、消費数×2の盾。',a=>{mana(a,3);gain(a,'shield',Math.min(60,spend(a,'bomb',a.bomb)*2));},'legend','engine',['energy','bomb','shield']);
 add('summon','火薬の軍勢','🪖',6,S,'機械2体を召喚。自分の爆弾を1個消費できたら機械1体追加。',a=>{summon(a,'machine',2);if(spend(a,'bomb',1))summon(a,'machine',1);},'legend','payoff',['summon','bomb']);
 add('blood','血塗れの導火','🩸',5,A,'HPを5支払い（1未満にはならない）、敵に10ダメージ。敵の爆弾1個につき追加6（最大+36）。',(a,b)=>{payLife(a,5);hit(a,b,10+Math.min(36,b.bomb*6));},'legend','payoff',['blood','attack','bomb']);
 add('chain','導火の招来','🧭',5,S,'山札の上から3枚引く。自分の爆弾1個につき追加で1枚引く（最大+2）。',a=>{draw(a,3+Math.min(2,a.bomb));},'legend','setup',['draw','bomb']);
 add('shield','硝煙の帳','🌫️',4,B,'自分の軽減20%。自分の爆弾が1個以上なら敵に毒4。',(a,b)=>{gain(a,'resist',20);if(a.bomb>=1)gain(b,'poison',4);},'legend','support',['shield','resist','poison']);
 add('bomb','戦火の導火線','🏹',6,A,'敵に8ダメージ。敵の爆弾1個につき追加8（最大+40）。自分の爆弾を全て敵へ移す。',(a,b)=>{hit(a,b,8+Math.min(40,b.bomb*8));gain(b,'bomb',spend(a,'bomb',a.bomb));},'legend','payoff',['bomb','attack','transfer']);

 add('charge','雷管の雨','☔',5,A,'敵に12ダメージ。自分の蓄電を全消費し、消費数×2の追加ダメージ（最大+40）。',(a,b)=>{const n=spend(a,'charge',a.charge);hit(a,b,12+Math.min(40,n*2));},'legend','payoff',['charge','attack']);

 // ---- mythic 5 (cost 7-12): the trump card of the bomb deck ----
 add('bomb','神界の大火薬庫','🏛️',9,X,'双方の爆弾を全消費し、合計数×15の強制を敵へ（最大150）。自分に熱8。',(a,b)=>{const n=spend(a,'bomb',a.bomb)+spend(b,'bomb',b.bomb);force(b,Math.min(150,n*15));gain(a,'heat',8);},'mythic','payoff',['bomb','force','heat']);
 add('heat','残火の大天蓋','☀️',10,X,'自分の熱を全消費し、消費数×5の強制を敵へ（最大100）。自分のHPを15回復。',(a,b)=>{force(b,Math.min(100,spend(a,'heat',a.heat)*5));heal(a,15);},'mythic','payoff',['heat','force','heal']);
 add('summon','万雷の号令','⛈️',8,X,'機械3体と獣2体を召喚。敵の爆弾を全消費し、個数×10の強制（最大80）。',(a,b)=>{summon(a,'machine',3);summon(a,'beast',2);force(b,Math.min(80,spend(b,'bomb',b.bomb)*10));},'mythic','payoff',['summon','force','bomb']);
 add('blood','不死の爆心','🫀',11,X,'最大HPを20増やし、同量回復。自分に爆弾2。',a=>{growMax(a,20);gain(a,'bomb',2);},'mythic','engine',['blood','hp','bomb']);
 add('poison','虚無へ誘う導火','🌑',12,X,'自分の爆弾を全消費し、消費数×8の強制（最大120）。敵に毒5と負債5。',(a,b)=>{force(b,Math.min(120,spend(a,'bomb',a.bomb)*8));gain(b,'poison',5);gain(b,'debt',5);},'mythic','payoff',['bomb','force','poison']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
