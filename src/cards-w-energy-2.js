/* 百花繚乱篇 energy-2: 100 cards (theme energy / 魔力), edition 'wave'.
 * Focus: mid-game combos, resource conversion, and bridges to other themes' resources.
 * Mana is converted into shield / heal / debt / poison / heat, and enemy or self debuffs
 * (heat, poison, debt, frost, shield, omen) are spent back into mana or damage.
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Only CONTRACT.md helpers are used.
 * Every variable term is capped in its description. Fixed damage stays <=120 (mythic) and <=90 otherwise.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('energy','熱の換金','🔥',0,S,'自分の熱を最大3消費し、消費量と同じ魔力を得る。',(a,b)=>{mana(a,spend(a,'heat',3));},'normal','setup',['heat']);
 add('energy','敵の毒を魔力へ','🧪',1,S,'敵の毒を最大4消費し、消費量と同じ魔力を得る。',(a,b)=>{mana(a,spend(b,'poison',4));},'normal','support',['poison']);
 add('energy','借金の両替','💱',1,S,'自分の借金を最大5消費し、消費量の半分（切捨）の魔力を得る。',(a,b)=>{mana(a,Math.floor(spend(a,'debt',5)/2));},'normal','support',['debt']);
 add('energy','血の両替・改','🩸',1,S,'自分のHPを最大6払い（1残す）、払った量と同じ魔力を得る。',(a,b)=>{mana(a,payLife(a,6));},'normal','setup',['hp']);
 add('energy','魔力の献金','🎁',1,S,'魔力を最大3支払い、同量の熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'energy',3));},'normal','setup',['heat']);
 add('energy','煤けた盾','🛡️',0,D,'自分の熱を最大5消費し、消費量×2の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'heat',5)*2);},'normal','defense',['heat','shield']);
 add('energy','借り物の盾','🧱',1,D,'自分の借金を最大4消費し、消費量×3の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'debt',4)*3);},'normal','defense',['debt','shield']);
 add('energy','毒の付け替え','🧴',2,S,'自分の毒を最大4消費し、同量の毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'poison',4));},'normal','support',['poison']);
 add('energy','凍てつく契約','❄️',2,S,'自分に凍結1。魔力3を得る。',(a,b)=>{gain(a,'frost',1);mana(a,3);},'normal','setup',['frost']);
 add('energy','予兆の前借り','🔮',1,S,'自分に予兆2を得る。魔力2を得る。',(a,b)=>{gain(a,'omen',2);mana(a,2);},'normal','setup',['omen']);
 add('energy','魔力の残渣','✨',0,D,'残り魔力1につき盾1（最大8）。魔力は消費しない。',(a,b)=>{gain(a,'shield',Math.min(a.energy,8));},'normal','defense',['shield']);
 add('energy','帳簿の付け替え・改','📒',1,S,'自分の借金1につき敵に毒1（最大5）。借金は消費しない。',(a,b)=>{gain(b,'poison',Math.min(a.debt,5));},'normal','support',['debt','poison']);
 add('energy','熱の筆記','🖋️',1,S,'自分に熱2。支払い後の魔力が3以上なら1枚引く。',(a,b)=>{gain(a,'heat',2);if(a.energy>=3)draw(a,1);},'normal','support',['heat','draw']);
 add('energy','手札の両替・改','🔁',0,S,'手札を1枚捨てる（あれば）。捨てたら魔力2を得る。',(a,b)=>{if(toss(a,1))mana(a,2);},'normal','support',['discard']);
 add('energy','魔力の封印','🔒',2,D,'魔力を最大4支払い、支払量×3の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'energy',4)*3);},'normal','defense',['shield']);
 add('energy','灼熱の代償','🌋',1,A,'自分の熱を最大3消費し、2＋消費量×2ダメージ。',(a,b)=>{hit(a,b,2+spend(a,'heat',3)*2);},'normal','payoff',['heat','attack']);
 add('energy','借金の刃','🗡️',1,A,'自分の借金を最大4消費し、消費量の貫通ダメージ。',(a,b)=>{hit(a,b,spend(a,'debt',4),true);},'normal','payoff',['debt','pierce']);
 add('energy','毒の一滴','💧',2,A,'敵の毒を最大3消費し、2＋消費量×2ダメージ。',(a,b)=>{hit(a,b,2+spend(b,'poison',3)*2);},'normal','payoff',['poison','attack']);
 add('energy','魔力の矢','🏹',1,A,'魔力を最大3支払い、支払量×2ダメージ。',(a,b)=>{hit(a,b,spend(a,'energy',3)*2);},'normal','payoff',['energy','attack']);
 add('energy','血のしずく','🩸',0,A,'自分のHPを2払い（1残す）、3ダメージ。',(a,b)=>{payLife(a,2);hit(a,b,3);},'normal','payoff',['hp','attack']);
 add('energy','凍気の盾','🧊',2,D,'自分の凍結を最大4消費し、消費量×3の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'frost',4)*3);},'normal','defense',['frost','shield']);
 add('energy','凍気の供物','🫧',1,S,'自分の凍結を最大3消費し、同量の凍結を敵に与える。',(a,b)=>{gain(b,'frost',spend(a,'frost',3));},'normal','support',['frost']);
 add('energy','負債の贈り物','🎀',2,S,'敵に借金4を押し付ける。自分の借金を2消費する。',(a,b)=>{gain(b,'debt',4);spend(a,'debt',2);},'normal','setup',['debt']);
 add('energy','残響の札','🪞',1,S,'捨て札から1枚回収する。回収したら魔力1を得る。',(a,b)=>{if(recover(a,1))mana(a,1);},'normal','setup',['discard']);
 add('energy','排出の魔導','♻️',1,S,'山札の上1枚を除外し、魔力2を得る。',(a,b)=>{mill(a,1,true);mana(a,2);},'normal','support',['exile']);
 add('energy','魔力の種まき','🌱',0,S,'魔力1を得て、1枚引く。',(a,b)=>{mana(a,1);draw(a,1);},'normal','setup',['draw']);
 add('energy','星屑の鎧','⭐',3,D,'残り魔力1につき盾2（最大40）。自分に借金1。',(a,b)=>{gain(a,'shield',Math.min(a.energy,20)*2);gain(a,'debt',1);},'normal','defense',['shield','debt']);
 add('energy','煙る魔導書','📖',3,S,'山札の上3枚を除外し、除外1枚につき魔力2を得る。',(a,b)=>{mana(a,mill(a,3,true)*2);},'normal','engine',['exile']);

 // ---- rare 27 (cost 0-4) ----
 add('energy','魔力の借用証','📜',1,S,'魔力を最大4支払い、支払量と同じ盾と借金を得る。',(a,b)=>{const k=spend(a,'energy',4);gain(a,'shield',k);gain(a,'debt',k);},'rare','setup',['shield','debt']);
 add('energy','血の錬成','⚗️',2,S,'自分のHPを最大10払い（1残す）。払った量の盾と、その半分の魔力を得る。',(a,b)=>{const p=payLife(a,10);mana(a,Math.floor(p/2));gain(a,'shield',p);},'rare','setup',['hp','shield']);
 add('energy','毒を燃やす','🔥',2,A,'自分の毒を最大5消費し、消費量×3の貫通ダメージ。',(a,b)=>{hit(a,b,spend(a,'poison',5)*3,true);},'rare','payoff',['poison','pierce']);
 add('energy','熱を毒へ','🌡️',1,S,'自分の熱を最大4消費し、同量の毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'heat',4));},'rare','support',['heat','poison']);
 add('energy','借金を熱へ','🫕',1,S,'自分の借金を最大4消費し、同量の熱を得る。',(a,b)=>{gain(a,'heat',spend(a,'debt',4));},'rare','support',['debt','heat']);
 add('energy','魔導の徴収','💼',2,S,'敵の魔力を最大3奪い、同量を自分の魔力にする。',(a,b)=>{mana(a,spend(b,'energy',3));},'rare','support',['energy']);
 add('energy','予兆の燃料','🕯️',2,A,'自分の予兆を最大3消費し、消費量×3ダメージ。',(a,b)=>{hit(a,b,spend(a,'omen',3)*3);},'rare','payoff',['omen','attack']);
 add('energy','貯金の一撃','💰',3,A,'魔力を最大10支払い、支払量×3ダメージ。',(a,b)=>{const k=spend(a,'energy',Math.min(a.energy,10));hit(a,b,k*3);},'rare','payoff',['energy','attack']);
 add('energy','寄生の刃','🦠',2,A,'敵の毒を最大4消費し、消費量だけHP回復。3ダメージ。',(a,b)=>{heal(a,spend(b,'poison',4));hit(a,b,3);},'rare','payoff',['poison','heal','attack']);
 add('energy','盾の両替','🏦',1,S,'自分の盾を最大6消費し、消費量の半分（切捨）の魔力を得る。',(a,b)=>{mana(a,Math.floor(spend(a,'shield',6)/2));},'rare','support',['shield']);
 add('energy','自傷の経理','🧾',0,R,'自分に借金2。以後、自分が札を使うたび魔力1。',(a,b)=>{gain(a,'debt',2);rule(a,'card','mana',1);},'rare','setup',['debt','rule']);
 add('energy','熱の循環','🔁',1,S,'自分の熱が4以上なら4消費して魔力4。未満なら熱2を得る。',(a,b)=>{if(a.heat>=4)mana(a,spend(a,'heat',4));else gain(a,'heat',2);},'rare','payoff',['heat']);
 add('energy','凍える金庫','🏦',2,D,'自分の凍結1につき盾4（凍結6まで）。魔力2を得る。',(a,b)=>{gain(a,'shield',Math.min(a.frost,6)*4);mana(a,2);},'rare','defense',['frost','shield']);
 add('energy','守護の代価','🛡️',2,D,'魔力を最大5支払い、支払量×2の盾を得る。自分に毒1。',(a,b)=>{gain(a,'shield',spend(a,'energy',5)*2);gain(a,'poison',1);},'rare','defense',['energy','shield']);
 add('energy','霊薬の作り方','⚗️',1,S,'敵の毒1につき魔力1（最大3）。毒は消費しない。',(a,b)=>{mana(a,Math.min(b.poison,3));},'rare','setup',['poison']);
 add('energy','怨念の貸付','📉',1,S,'敵に借金3を押し付け、魔力2を得る。',(a,b)=>{gain(b,'debt',3);mana(a,2);},'rare','setup',['debt']);
 add('energy','黄金の傷跡','🏅',3,S,'自分のHPを最大8払い（1残す）。払った量×2の魔力を得る。',(a,b)=>{mana(a,payLife(a,8)*2);},'rare','engine',['hp']);
 add('energy','再燃の札','🔥',2,S,'捨て札から1枚回収する。回収したら熱2を得る。',(a,b)=>{if(recover(a,1))gain(a,'heat',2);},'rare','setup',['discard','heat']);
 add('energy','負債の共鳴','🔔',3,A,'自分の借金を最大6消費し、消費量×3の貫通ダメージ。',(a,b)=>{hit(a,b,spend(a,'debt',6)*3,true);},'rare','payoff',['debt','pierce']);
 add('energy','魔石の守り','💠',0,D,'魔力1を支払い、盾6を得る。魔力がなければ不発。',(a,b)=>{if(spend(a,'energy',1))gain(a,'shield',6);},'rare','defense',['energy','shield']);
 add('energy','時限の魔力','⏳',2,R,'以後、自分のターン終了時に魔力1。自分に借金1。',(a,b)=>{rule(a,'end','mana',1);gain(a,'debt',1);},'rare','engine',['rule','debt']);
 add('energy','炎の代弁者','🌋',3,S,'自分の熱を最大10消費し、消費量×2の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'heat',10)*2);},'rare','defense',['heat','shield']);
 add('energy','凍結の交換','🧊',1,S,'自分の凍結を最大2消費し、同量の敵の盾を剥ぐ。',(a,b)=>{spend(b,'shield',spend(a,'frost',2));},'rare','support',['frost','shield']);
 add('energy','盗賊の天秤','⚖️',3,S,'敵の借金を最大4消費し、同量の魔力を得る。',(a,b)=>{mana(a,spend(b,'debt',4));},'rare','support',['debt']);
 add('energy','熱と魔力の振替','🔀',2,S,'魔力を最大3支払い、同量の熱を得る。熱が5以上なら1枚引く。',(a,b)=>{const k=spend(a,'energy',3);gain(a,'heat',k);if(a.heat>=5)draw(a,1);},'rare','engine',['heat','draw']);
 add('energy','血の献杯','🍷',3,D,'自分のHPを最大10払い（1残す）。払った量×2の盾と、同量の敵の毒。',(a,b)=>{const p=payLife(a,10);gain(a,'shield',p*2);gain(b,'poison',p);},'rare','defense',['hp','poison','shield']);
 add('energy','盾の熱化','♨️',0,S,'自分の盾を最大6消費し、同量の熱を得る。',(a,b)=>{gain(a,'heat',spend(a,'shield',6));},'rare','support',['shield','heat']);

 // ---- epic 22 (cost 1-6) ----
 add('energy','魔力の大釜','🍲',3,S,'魔力を最大15支払い、支払量×2の盾と同量のHP回復。',(a,b)=>{const k=spend(a,'energy',Math.min(a.energy,15));gain(a,'shield',k*2);heal(a,k);},'epic','payoff',['energy','shield','heal']);
 add('energy','借金の錬金術','⚗️',3,S,'自分の借金を最大20消費し、同量の魔力と同量の敵の毒を得る。',(a,b)=>{const k=spend(a,'debt',Math.min(a.debt,20));mana(a,k);gain(b,'poison',k);},'epic','payoff',['debt','poison']);
 add('energy','毒の変質','☣️',2,S,'敵の毒を最大20消費し、消費量×2の盾を得る。',(a,b)=>{gain(a,'shield',spend(b,'poison',20)*2);},'epic','defense',['poison','shield']);
 add('energy','血の大供養','🩸',4,S,'自分のHPを最大40払い（1残す）。払った量（最大20）の魔力と同量の敵の熱。',(a,b)=>{const p=payLife(a,40);mana(a,Math.min(p,20));gain(b,'heat',Math.min(p,20));},'epic','payoff',['hp','heat']);
 add('energy','熱の大鍛造','⚒️',4,A,'自分の熱を最大15消費し、消費量×3の貫通ダメージ（最大45）。',(a,b)=>{hit(a,b,spend(a,'heat',15)*3,true);},'epic','payoff',['heat','pierce']);
 add('energy','循環の魔導書','📚',3,S,'捨て札を最大3枚回収し、1枚につき魔力2を得る。',(a,b)=>{mana(a,recover(a,3)*2);},'epic','engine',['discard']);
 add('energy','借金の反転','🔄',2,S,'自分の借金を最大8消費し、消費量×2の盾と同量の敵の借金。',(a,b)=>{const k=spend(a,'debt',8);gain(a,'shield',k*2);gain(b,'debt',k);},'epic','support',['debt','shield']);
 add('energy','予兆の開花','🌸',2,S,'自分の予兆を最大6消費し、消費量×3の盾。3以上消費したら1枚引く。',(a,b)=>{const k=spend(a,'omen',6);gain(a,'shield',k*3);if(k>=3)draw(a,1);},'epic','defense',['omen','shield','draw']);
 add('energy','炉心の換装','🔧',3,S,'自分の熱を最大6消費し、同量の魔力と同量の盾を得る。',(a,b)=>{const k=spend(a,'heat',6);mana(a,k);gain(a,'shield',k);},'epic','engine',['heat','shield']);
 add('energy','盗まれた魔力','🦹',2,S,'敵の魔力を最大6奪い、奪った量×2の盾を得る。',(a,b)=>{gain(a,'shield',spend(b,'energy',6)*2);},'epic','defense',['energy','shield']);
 add('energy','毒壺の蓋','🫙',4,D,'自分の毒を最大20消費し、同量の盾を得る。敵の盾も同量剥ぐ。',(a,b)=>{const k=spend(a,'poison',20);spend(b,'shield',k);gain(a,'shield',k);},'epic','defense',['poison','shield']);
 add('energy','魔力の脱税','🧮',2,S,'自分の借金を最大5消費し、消費量×2の魔力を得る。',(a,b)=>{mana(a,spend(a,'debt',5)*2);},'epic','support',['debt','energy']);
 add('energy','凍傷の交換','🧊',2,A,'自分の凍結を最大6消費し、消費量×3の貫通ダメージ。',(a,b)=>{hit(a,b,spend(a,'frost',6)*3,true);},'epic','payoff',['frost','pierce']);
 add('energy','魂の両替','👻',4,S,'自分のHPを最大30払い（1残す）。払った量の半分の最大HP増加（回復なし）と三分の一の魔力。',(a,b)=>{const p=payLife(a,30);growMax(a,Math.floor(p/2),false);mana(a,Math.floor(p/3));},'epic','engine',['hp','maxhp']);
 add('energy','毒の遺産','🏺',3,S,'自分の毒を最大10消費し、同量の毒を敵に与え、同量の魔力を得る。',(a,b)=>{const k=spend(a,'poison',10);gain(b,'poison',k);mana(a,k);},'epic','engine',['poison','energy']);
 add('energy','逆流の借金','🌊',3,S,'敵の借金を最大10消費し、同量を自分の借金にして同量の魔力を得る。',(a,b)=>{const k=spend(b,'debt',10);gain(a,'debt',k);mana(a,k);},'epic','support',['debt','energy']);
 add('energy','熱と毒の釜','🧪',4,S,'自分の熱と毒を各最大5消費し、合計と同量の魔力と敵の毒を得る。',(a,b)=>{const k=spend(a,'heat',5)+spend(a,'poison',5);mana(a,k);gain(b,'poison',k);},'epic','engine',['heat','poison']);
 add('energy','時間の貸付','⏳',3,R,'以後、自分のターン開始時に魔力2。自分に借金2。',(a,b)=>{rule(a,'start','mana',2);gain(a,'debt',2);},'epic','engine',['rule','debt']);
 add('energy','天秤の寄進','⚖️',5,S,'魔力を最大20支払い、同量の敵の盾と軽減を剥ぐ。',(a,b)=>{const k=spend(a,'energy',Math.min(a.energy,20));spend(b,'shield',k);spend(b,'resist',k);},'epic','support',['energy','shield']);
 add('energy','借金の焚火','🔥',4,A,'自分の借金を最大8消費し、消費量×2ダメージ。同量の熱を得る。',(a,b)=>{const k=spend(a,'debt',8);hit(a,b,k*2);gain(a,'heat',k);},'epic','payoff',['debt','heat','attack']);
 add('energy','排出の盾','🧱',3,D,'山札の上3枚を除外し、除外1枚につき盾3を得る。',(a,b)=>{gain(a,'shield',mill(a,3,true)*3);},'epic','defense',['exile','shield']);
 add('energy','命運の魔力','🎲',4,S,'魔力を最大12支払い、支払量×2のHP回復。',(a,b)=>{heal(a,spend(a,'energy',12)*2);},'epic','payoff',['energy','heal']);

 // ---- legend 18 (cost 3-9, UR) ----
 add('energy','魔力の炉心','⚛️',5,S,'魔力を最大20支払い、支払量×2の盾と同量の敵の毒。',(a,b)=>{const k=spend(a,'energy',Math.min(a.energy,20));gain(a,'shield',k*2);gain(b,'poison',k);},'legend','payoff',['energy','shield','poison']);
 add('energy','借金の大帳簿','📕',6,S,'自分の借金を最大30消費し、消費量×2の魔力と同量の盾。',(a,b)=>{const k=spend(a,'debt',Math.min(a.debt,30));mana(a,k*2);gain(a,'shield',k);},'legend','payoff',['debt','shield']);
 add('energy','毒と熱の錬成','⚗️',6,A,'自分の毒と熱を各最大10消費し、合計×3の貫通ダメージ（最大60）。',(a,b)=>{const k=spend(a,'poison',10)+spend(a,'heat',10);hit(a,b,k*3,true);},'legend','payoff',['poison','heat','pierce']);
 add('energy','血の大錬金','🩸',7,S,'自分のHPを最大50払い（1残す）。払った量（最大25）の魔力と同量の盾。',(a,b)=>{const k=Math.min(payLife(a,50),25);mana(a,k);gain(a,'shield',k);},'legend','payoff',['hp','shield']);
 add('energy','熱の大爆発','💥',7,A,'自分の熱を最大20消費し、消費量×3の固定ダメージ（最大60）。',(a,b)=>{force(b,spend(a,'heat',20)*3);},'legend','payoff',['heat','force']);
 add('energy','盗魔の宴','🎭',5,S,'敵の魔力・借金・毒を各最大8消費し、合計と同量の魔力を得る。',(a,b)=>{const k=spend(b,'energy',8)+spend(b,'debt',8)+spend(b,'poison',8);mana(a,k);},'legend','support',['energy','debt','poison']);
 add('energy','予兆の大号令','📯',6,S,'自分の予兆を最大10消費し、同数の精霊を召喚。消費量×2の盾を得る。',(a,b)=>{const k=spend(a,'omen',10);if(k)summon(a,'spirit',k);gain(a,'shield',k*2);},'legend','payoff',['omen','summon','shield']);
 add('energy','神経の換金','🧠',4,S,'手札を最大10枚捨て、1枚につき魔力2を得る。',(a,b)=>{mana(a,toss(a,Math.min(a.hand.length,10))*2);},'legend','engine',['discard','energy']);
 add('energy','永劫の循環','♾️',7,R,'以後、自分のターン開始時に魔力3。1枚引く。',(a,b)=>{rule(a,'start','mana',3);draw(a,1);},'legend','engine',['rule','draw']);
 add('energy','血濡れの供物','🕯️',6,S,'自分のHPを最大40払い（1残す）。払った量の固定ダメージと同量の盾。',(a,b)=>{const p=payLife(a,40);force(b,p);gain(a,'shield',p);},'legend','payoff',['hp','force','shield']);
 add('energy','凍土の貯蔵庫','🧊',4,D,'自分の凍結を最大10消費し、消費量×4の盾と同量の魔力を得る。',(a,b)=>{const k=spend(a,'frost',10);gain(a,'shield',k*4);mana(a,k);},'legend','defense',['frost','shield']);
 add('energy','毒の大海','🌊',5,S,'自分の毒を最大25消費し、同量の毒を敵に与え、消費量×2の盾を得る。',(a,b)=>{const k=spend(a,'poison',25);gain(b,'poison',k);gain(a,'shield',k*2);},'legend','payoff',['poison','shield']);
 add('energy','借金の逆転劇','♟️',4,S,'自分の借金を最大20消費し、同量の借金を敵に与え、同量の魔力を得る。',(a,b)=>{const k=spend(a,'debt',20);gain(b,'debt',k);mana(a,k);},'legend','engine',['debt','energy']);
 add('energy','四元の燃料','🔥',7,A,'自分の熱・毒・借金・魔力を各最大10消費し、合計×2の貫通ダメージ（最大80）。',(a,b)=>{const k=spend(a,'heat',10)+spend(a,'poison',10)+spend(a,'debt',10)+spend(a,'energy',10);hit(a,b,k*2,true);},'legend','payoff',['heat','poison','debt','energy','pierce']);
 add('energy','無限の蓄電','⚡',3,S,'残り魔力と同量の魔力を得る（最大10）。',(a,b)=>{mana(a,Math.min(a.energy,10));},'legend','engine',['energy']);
 add('energy','盾の大火','🛡️',6,A,'自分の盾を最大30消費し、消費量×2の貫通ダメージ（最大60）。',(a,b)=>{hit(a,b,spend(a,'shield',30)*2,true);},'legend','payoff',['shield','pierce']);
 add('energy','墓標の嘆き','🪦',5,D,'捨て札を最大12枚回収し、1枚につき盾3を得る。',(a,b)=>{gain(a,'shield',recover(a,12)*3);},'legend','defense',['discard','shield']);
 add('energy','熱狂の魔導','🎇',8,A,'魔力を最大30支払い、支払量×3の固定ダメージ（最大90）。',(a,b)=>{const k=spend(a,'energy',Math.min(a.energy,30));force(b,k*3);},'legend','payoff',['energy','force']);

 // ---- mythic 5 (cost 9-12, LR): この魔導の切り札 ----
 add('energy','無尽の大魔導','🌌',10,S,'魔力を最大40支払い、支払量×3の固定ダメージ（最大120）と同量の盾。',(a,b)=>{const k=spend(a,'energy',40);force(b,k*3);gain(a,'shield',k);},'mythic','payoff',['energy','force','shield']);
 add('energy','灰燼の王冠','👑',9,S,'借金・毒・熱・予兆を各最大20消費し、合計×2の盾と、合計と同量の魔力。',(a,b)=>{const k=spend(a,'debt',20)+spend(a,'poison',20)+spend(a,'heat',20)+spend(a,'omen',20);gain(a,'shield',k*2);mana(a,k);},'mythic','payoff',['debt','poison','heat','omen']);
 add('energy','大錬成の日','☀️',11,S,'自分のHPを最大60払い（1残す）。払った量と同じ魔力と、その半分の最大HP増加（回復なし）。',(a,b)=>{const p=payLife(a,60);mana(a,p);growMax(a,Math.floor(p/2),false);},'mythic','payoff',['hp','maxhp','energy']);
 add('energy','天命の大渦','🌀',12,A,'魔力・熱・毒・借金を各最大25消費し、合計（最大100）の貫通ダメージと同量の盾。',(a,b)=>{const k=spend(a,'energy',25)+spend(a,'heat',25)+spend(a,'poison',25)+spend(a,'debt',25);hit(a,b,Math.min(k,100),true);gain(a,'shield',Math.min(k,100));},'mythic','payoff',['energy','heat','poison','debt','pierce']);
 add('energy','神話の鋳造','🏛️',9,S,'手札を最大10枚捨て、1枚につき魔力5。捨てた枚数だけ引く。',(a,b)=>{const k=toss(a,Math.min(a.hand.length,10));mana(a,k*5);draw(a,k);},'mythic','engine',['discard','draw','energy']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
