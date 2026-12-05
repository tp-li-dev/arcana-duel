/* 百花繚乱篇 cards-w-gen-1.js (汎用): 100 cards, edition 'wave'.
 * Focus: hand, draw and hand quality (draw, swap, retain, discard as fuel).
 * Themes are spread over the 16 resource themes; each card mainly uses its own theme's resource.
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Costs follow the spec ranges.
 * Only CONTRACT.md helpers (draw, toss, mill-free, recover, peekCard, wasRetained, gain, spend, hit,
 * force, heal, payLife, growMax, summon, mana) are used. No recursion, no new fighter fields.
 * Every variable term is capped in the description. Fixed damage stays <=120.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('grave','墓場の手繰り','🪦',0,S,'捨て札を1枚手札に戻す。',a=>recover(a,1),'normal','setup',['draw','grave']);
 add('debt','借用書の下書き','📝',1,S,'敵に負債1。山札の上から1枚引く。',(a,b)=>{gain(b,'debt',1);draw(a,1);},'normal','setup',['debt','draw']);
 add('poison','薄めた毒瓶','🫙',1,S,'敵に毒2。手札が1枚以下なら1枚引く。',(a,b)=>{gain(b,'poison',2);if(a.hand.length<=1)draw(a,1);},'normal','setup',['poison','draw']);
 add('blood','一滴の代償','🩸',0,S,'HPを2支払う（1未満にはならない）。その後1枚引く。',a=>{payLife(a,2);draw(a,1);},'normal','setup',['lifecost','draw']);
 add('shield','守りの手札','🛡️',1,D,'盾4。今ターン捨てた札1枚につき盾+2（最大+10）。',a=>{gain(a,'shield',4+Math.min(10,a.discarded*2));},'normal','setup',['discard','shield']);
 add('chain','繋ぎ止め','🔗',1,A,'敵に4ダメージ。手札が残り1枚以下なら2枚引く。',(a,b)=>{hit(a,b,4);if(a.hand.length<=1)draw(a,2);},'normal','setup',['attack','draw']);
 add('heal','温かい包帯','🩹',1,S,'HP4回復。今ターン捨てた札1枚につきHP+2（最大+8）。',a=>{heal(a,4+Math.min(8,a.discarded*2));},'normal','support',['heal','discard']);
 add('heat','火種の札','🔥',0,S,'自分に熱1。山札の上から1枚引く。',a=>{gain(a,'heat',1);draw(a,1);},'normal','setup',['heat','draw']);
 add('frost','霜の手紙','🧊',1,S,'敵に凍結1。手札を1枚捨て、捨てた枚数だけ引く。',(a,b)=>{gain(b,'frost',1);draw(a,toss(a,1));},'normal','setup',['frost','discard']);
 add('charge','稲妻の心得','⚡',1,A,'自分に充電2を積む。敵に5ダメージ。',(a,b)=>{gain(a,'charge',2);hit(a,b,5);},'normal','setup',['charge','attack']);
 add('omen','予兆の下準備','🔮',0,S,'自分に予兆2。手札の一番左を1枚捨てる。',a=>{gain(a,'omen',2);toss(a,1);},'normal','setup',['omen','discard']);
 add('summon','小さな使い魔','🐾',2,S,'幻獣1体を召喚。山札の上から1枚引く。',a=>{summon(a,'beast',1);draw(a,1);},'normal','setup',['summon','draw']);
 add('rift','裂け目のメモ','📓',1,S,'自分に裂隙1。手札が2枚以上なら左端を1枚捨て、1枚引く。',a=>{gain(a,'rift',1);if(a.hand.length>=2)draw(a,toss(a,1));},'normal','setup',['rift','discard']);
 add('numeric','数字の札','🔢',1,S,'山札の一番上のコストが偶数なら盾6、奇数なら敵に4ダメージ。',(a,b)=>{const id=peekCard(a);if(id!==null&&cards[id].cost%2===0)gain(a,'shield',6);else hit(a,b,4);},'normal','setup',['numeric']);
 add('energy','魔力の補給','🔋',0,S,'魔力1を得る。手札を1枚捨て、捨てた枚数だけ引く。',a=>{mana(a,1);draw(a,toss(a,1));},'normal','support',['energy','discard']);
 add('poison','腐食の刃','🗡️',2,A,'敵に毒3と3ダメージ。手札を1枚捨てる。',(a,b)=>{gain(b,'poison',3);hit(a,b,3);toss(a,1);},'normal','setup',['poison','attack','discard']);
 add('debt','未払いの請求','🧾',2,S,'敵に負債3。山札の上から2枚引き、手札を1枚捨てる。',(a,b)=>{gain(b,'debt',3);draw(a,2);toss(a,1);},'normal','setup',['debt','draw']);
 add('blood','血の回し','🩸',1,D,'HPを3支払い（1未満にはならない）、支払った量だけ盾を得る。',a=>{gain(a,'shield',payLife(a,3));},'normal','setup',['lifecost','shield']);
 add('shield','硬い手札','🧱',2,D,'盾5。手札が4枚以上なら盾をさらに4。',a=>{gain(a,'shield',5+(a.hand.length>=4?4:0));},'normal','support',['shield']);
 add('grave','墓掘り','⛏️',2,S,'捨て札を最大2枚手札に戻し、戻した枚数×3の固定ダメージ。',(a,b)=>{force(b,recover(a,2)*3);},'normal','payoff',['grave','force']);
 add('chain','二連の手番','🎴',1,A,'今ターンに使った札が1枚以上なら8、なければ3ダメージ。',(a,b)=>{hit(a,b,a.played>=1?8:3);},'normal','payoff',['chain','attack']);
 add('heal','救いの札','✨',2,S,'HP5回復。手札の左端を1枚捨て、捨てた枚数だけ引く。',a=>{heal(a,5);draw(a,toss(a,1));},'normal','support',['heal','discard']);
 add('heat','燻る札','🪵',2,D,'自分に熱2。盾4。',a=>{gain(a,'heat',2);gain(a,'shield',4);},'normal','setup',['heat','shield']);
 add('frost','凍て手の構え','🥶',2,S,'敵に凍結2。1枚引く。手札が4枚以上ならさらに1枚引く。',(a,b)=>{gain(b,'frost',2);draw(a,1);if(a.hand.length>=4)draw(a,1);},'normal','setup',['frost','draw']);
 add('charge','充電の包み','🔌',3,S,'自分に充電3。手札を2枚まで捨て、捨てた枚数×2の盾を得る。',a=>{gain(a,'charge',3);const k=toss(a,2);gain(a,'shield',k*2);},'normal','setup',['charge','discard','shield']);
 add('omen','予言の残照','🌙',1,B,'自分の予兆を1消費。消費したなら2枚、なければ1枚引く。',a=>{draw(a,spend(a,'omen',1)?2:1);},'normal','support',['omen','draw']);
 add('summon','招きの鈴','🔔',3,S,'精霊1体を召喚。手札が3枚以下なら2枚引く。',a=>{summon(a,'spirit',1);if(a.hand.length<=3)draw(a,2);},'normal','setup',['summon','draw']);
 add('rift','裂隙の抜き取り','🕳️',3,S,'自分の裂隙を最大2消費し、消費量×3の固定ダメージ。1枚引く。',(a,b)=>{force(b,spend(a,'rift',2)*3);draw(a,1);},'normal','payoff',['rift','force','draw']);

 // ---- rare 27 (cost 0-4) ----
 add('blood','血文字の契約','🩸',2,S,'HPを4支払い（1未満にはならない）、支払った量（最大3）だけ引く。',a=>{draw(a,Math.min(3,payLife(a,4)));},'rare','payoff',['lifecost','draw']);
 add('debt','負債の入れ替え','💱',1,S,'自分の負債を最大2消費し、消費量の枚数だけ手札を捨てて同数引く。',a=>{const k=spend(a,'debt',2);draw(a,toss(a,k));},'rare','setup',['debt','discard','draw']);
 add('poison','毒の両替','💊',2,S,'敵の毒を最大3消費し、消費量×3の固定ダメージ。消費量の枚数だけ引く。',(a,b)=>{const k=spend(b,'poison',3);force(b,k*3);draw(a,k);},'rare','payoff',['poison','force','draw']);
 add('grave','捨て札の墓標','⚰️',2,A,'捨て札1枚につき敵に2ダメージ（最大12）。手札を1枚引く。',(a,b)=>{hit(a,b,Math.min(a.discard.length,6)*2);draw(a,1);},'rare','payoff',['grave','attack','draw']);
 add('chain','連なる一手','⛓️',1,A,'今ターンに使った札1枚につき敵に3ダメージ（最大15）。手札を1枚捨て、1枚引く。',(a,b)=>{hit(a,b,Math.min(a.played,5)*3);draw(a,toss(a,1));},'rare','payoff',['chain','attack','discard']);
 add('heal','癒しの交換','🌿',1,S,'手札が0枚ならHP5回復。1枚以上なら手札1枚を捨て、HP3回復して1枚引く。',a=>{if(!a.hand.length)heal(a,5);else{toss(a,1);heal(a,3);draw(a,1);}},'rare','support',['heal','discard','draw']);
 add('heat','熱の入れ替え','♨️',2,S,'自分の熱を最大4消費し、消費量の枚数だけ手札を捨てて同数引く。',a=>{const k=spend(a,'heat',4);draw(a,toss(a,k));},'rare','setup',['heat','discard','draw']);
 add('frost','凍てつく盾・改','🧊',2,D,'敵の凍結を最大3消費し、消費量×4の盾。1枚引く。',(a,b)=>{gain(a,'shield',spend(b,'frost',3)*4);draw(a,1);},'rare','payoff',['frost','shield','draw']);
 add('charge','充電の一拍','⚡',1,A,'自分の充電を最大2消費し、消費量×5ダメージ。消費量の枚数だけ引く。',(a,b)=>{const k=spend(a,'charge',2);hit(a,b,k*5);draw(a,k);},'rare','payoff',['charge','attack','draw']);
 add('omen','予兆の札選び','🔮',1,S,'山札の一番上のコストが3以上なら予兆4と1枚引く。それ以外は予兆1。',a=>{const id=peekCard(a);if(id!==null&&cards[id].cost>=3){gain(a,'omen',4);draw(a,1);}else gain(a,'omen',1);},'rare','setup',['omen','draw','numeric']);
 add('summon','不死の見切り','💀',2,S,'手札が5枚以上なら不死者2体、4枚以下なら1体を召喚。',a=>{summon(a,'undead',a.hand.length>=5?2:1);},'rare','setup',['summon','numeric']);
 add('rift','裂隙の選別','⭕',2,S,'手札を最大2枚捨て、捨てた枚数×1の裂隙を得て、同数引く。',a=>{const k=toss(a,2);gain(a,'rift',k);draw(a,k);},'rare','setup',['rift','discard','draw']);
 add('numeric','偶奇の入れ替え','🎲',1,S,'自分のHPが偶数なら1枚引く。奇数なら手札を1枚捨ててから1枚引く。',a=>{if(a.hp%2===0)draw(a,1);else{toss(a,1);draw(a,1);}},'rare','support',['numeric','draw']);
 add('energy','保持の魔力','💎',1,S,'前ターンから保持した札なら魔力+3。それ以外は1枚引く。',a=>{if(wasRetained(a))mana(a,3);else draw(a,1);},'rare','support',['energy','retain','draw']);
 add('shield','守りの入れ替え','🪞',1,D,'盾3。手札を1枚捨てると盾+2を得て、その枚数だけ引く。',a=>{gain(a,'shield',3);const k=toss(a,1);gain(a,'shield',k*2);draw(a,k);},'rare','setup',['shield','discard','draw']);
 add('poison','猛毒の捨て札','☠️',1,S,'敵に毒4。捨て札1枚につき敵の毒+1（最大+5）。',(a,b)=>{gain(b,'poison',4+Math.min(5,a.discard.length));},'rare','payoff',['poison','grave']);
 add('debt','借金の残り札','📜',0,S,'自分に負債2。1枚引く。その後、手札が2枚以上ならもう1枚引く。',(a)=>{gain(a,'debt',2);draw(a,1);if(a.hand.length>=2)draw(a,1);},'rare','setup',['debt','draw']);
 add('grave','墓所の盾','🪦',1,D,'捨て札を最大2枚手札に戻し、戻した枚数×2の盾を得る。',a=>{gain(a,'shield',recover(a,2)*2);},'rare','support',['grave','shield']);
 add('blood','代償の循環','🔁',1,S,'HPを2支払う（1未満にはならない）。手札の左から最大2枚捨て、同数引く。',a=>{payLife(a,2);draw(a,toss(a,2));},'rare','setup',['lifecost','discard','draw']);
 add('chain','抜き身の連撃','🗡️',2,A,'今ターンに使った札が2枚以上なら敵に12、それ以外は4ダメージ。1枚引く。',(a,b)=>{hit(a,b,a.played>=2?12:4);draw(a,1);},'rare','payoff',['chain','attack','draw']);
 add('summon','眷属の目利き','👁️',2,S,'精霊1体を召喚。山札の一番上のコストが偶数なら2枚、奇数なら1枚引く。',a=>{summon(a,'spirit',1);const id=peekCard(a);draw(a,id!==null&&cards[id].cost%2===0?2:1);},'rare','setup',['summon','draw','numeric']);
 add('heat','熱の吸い取り','🌡️',2,S,'敵の熱を最大3消費し、消費量×3の固定ダメージ。1枚引く。',(a,b)=>{force(b,spend(b,'heat',3)*3);draw(a,1);},'rare','payoff',['heat','force','draw']);
 add('frost','氷結の選り分け','🧊',2,S,'敵に凍結3。手札を最大3枚捨て、捨てた枚数×2の固定ダメージ。',(a,b)=>{gain(b,'frost',3);force(b,toss(a,3)*2);},'rare','payoff',['frost','discard','force']);
 add('charge','充電の蓄え','🔋',3,B,'自分に充電4。攻撃力+2。',a=>{gain(a,'charge',4);gain(a,'power',2);},'rare','setup',['charge','power']);
 add('numeric','数列の手繰り','🔢',2,S,'山札の一番上のコストが偶数なら敵に7ダメージ、奇数なら盾7。1枚引く。',(a,b)=>{const id=peekCard(a);if(id!==null&&cards[id].cost%2===0)hit(a,b,7);else gain(a,'shield',7);draw(a,1);},'rare','support',['numeric','draw']);
 add('bomb','爆弾の捨て札','💣',2,S,'敵に爆弾2。手札を1枚捨てた場合、さらに敵に爆弾1。',(a,b)=>{gain(b,'bomb',2);if(toss(a,1))gain(b,'bomb',1);},'rare','setup',['bomb','discard']);
 add('bomb','起爆の手札','💥',1,S,'敵の爆弾を最大2消費し、消費量×4の固定ダメージ。手札が4枚以下なら1枚引く。',(a,b)=>{force(b,spend(b,'bomb',2)*4);if(a.hand.length<=4)draw(a,1);},'rare','payoff',['bomb','force','draw']);

 // ---- epic 22 (cost 1-6) ----
 add('shield','盾の砲撃','🏹',3,A,'自分の盾を最大6消費し、消費量×2の固定ダメージ。1枚引く。',(a,b)=>{force(b,spend(a,'shield',6)*2);draw(a,1);},'epic','payoff',['shield','force','draw']);
 add('grave','墓所の総回収','⚱️',4,S,'捨て札を最大5枚手札に戻し、戻した枚数×2の盾を得る。手札を1枚捨てる。',a=>{gain(a,'shield',recover(a,5)*2);toss(a,1);},'epic','setup',['grave','shield','discard']);
 add('chain','連鎖の加速','🌀',2,B,'今ターンに使った札が3枚以上なら攻撃力+6。1枚引く。',a=>{if(a.played>=3)gain(a,'power',6);draw(a,1);},'epic','payoff',['chain','power','draw']);
 add('debt','負債の取り立て','💰',4,A,'敵の負債を最大6消費し、消費量×4の固定ダメージ。手札を1枚捨て、1枚引く。',(a,b)=>{force(b,spend(b,'debt',6)*4);draw(a,toss(a,1));},'epic','payoff',['debt','force','discard']);
 add('blood','血の契約書・真','🩸',3,A,'HPを最大8支払い（1未満不可）、支払った量×2の貫通ダメージ。支払った量（最大4）だけ引く。',(a,b)=>{const paid=payLife(a,8);hit(a,b,paid*2,true);draw(a,Math.min(4,paid));},'epic','payoff',['lifecost','pierce','draw']);
 add('heal','再生の循環','🌿',4,S,'手札を最大2枚捨て、HP8回復。捨てた枚数×3の盾を得て、同数引く。',a=>{const k=toss(a,2);heal(a,8);gain(a,'shield',k*3);draw(a,k);},'epic','support',['heal','shield','discard','draw']);
 add('heat','熱の循環・改','♨️',4,S,'自分の熱を最大8消費し、消費量の枚数だけ引く。消費量×2の盾。',a=>{const k=spend(a,'heat',8);draw(a,k);gain(a,'shield',k*2);},'epic','payoff',['heat','draw','shield']);
 add('frost','凍結の再編','❄️',5,A,'敵の凍結を最大8消費し、消費量×3の固定ダメージ（最大24）。手札を全て捨て、同数引く。',(a,b)=>{force(b,spend(b,'frost',8)*3);draw(a,toss(a,9));},'epic','payoff',['frost','force','discard','draw']);
 add('charge','充電の爆発','⚡',3,A,'自分の充電を全て消費し、充電1につき5ダメージ（最大40）。手札を1枚捨てる。',(a,b)=>{hit(a,b,Math.min(spend(a,'charge',a.charge),8)*5);toss(a,1);},'epic','payoff',['charge','attack','discard']);
 add('omen','予兆の刃','🔪',3,A,'自分の予兆を最大5消費し、消費量×2ダメージ。消費量の枚数だけ引く。',(a,b)=>{const k=spend(a,'omen',5);hit(a,b,k*2);draw(a,k);},'epic','payoff',['omen','attack','draw']);
 add('summon','召集の号令','📯',5,S,'精霊2体と不死者1体を召喚。手札を最大2枚捨て、捨てた枚数だけ引く。',a=>{summon(a,'spirit',2);summon(a,'undead',1);draw(a,toss(a,2));},'epic','setup',['summon','discard','draw']);
 add('rift','裂隙の崩し','🕳️',4,S,'自分の裂隙を最大5消費し、消費量×3の固定ダメージ。消費量の枚数の手札を捨て、同数引く。',(a,b)=>{const k=spend(a,'rift',5);force(b,k*3);draw(a,toss(a,k));},'epic','payoff',['rift','force','discard','draw']);
 add('numeric','数字の審判','⚖️',2,A,'山札の一番上のコストが偶数なら盾5と1枚引く。奇数なら敵に6ダメージ。',(a,b)=>{const id=peekCard(a);if(id!==null&&cards[id].cost%2===0){gain(a,'shield',5);draw(a,1);}else hit(a,b,6);},'epic','setup',['numeric','draw','attack']);
 add('energy','魔力の凝縮','💠',2,B,'支払い後の自分の魔力×2の攻撃力を得る（最大+20）。1枚引く。',a=>{gain(a,'power',Math.min(20,a.energy*2));draw(a,1);},'epic','payoff',['energy','power','draw']);
 add('poison','毒の断罪','☠️',4,S,'敵に毒6。敵の毒が10以上なら20の固定ダメージ。手札を1枚捨て1枚引く。',(a,b)=>{gain(b,'poison',6);if(b.poison>=10)force(b,20);draw(a,toss(a,1));},'epic','payoff',['poison','force','discard']);
 add('bomb','自爆の火薬','🧨',5,S,'自分の爆弾を全て消費し、消費量×4の固定ダメージ（最大60）。手札を最大2枚捨て、同数引く。',(a,b)=>{force(b,Math.min(spend(a,'bomb',a.bomb),15)*4);draw(a,toss(a,2));},'epic','payoff',['bomb','force','discard','draw']);
 add('debt','負債の再利用','📒',3,S,'自分の負債を全て消費し、消費量×2の盾（最大60）。消費量の枚数（最大4）だけ引く。',a=>{const k=spend(a,'debt',a.debt);gain(a,'shield',Math.min(k,30)*2);draw(a,Math.min(k,4));},'epic','payoff',['debt','shield','draw']);
 add('chain','連鎖の連打','🥊',4,A,'今ターンに使った札1枚につき敵に6ダメージ（最大30）。使用済みが3枚以上なら1枚引く。',(a,b)=>{hit(a,b,Math.min(a.played,5)*6);if(a.played>=3)draw(a,1);},'epic','payoff',['chain','attack','draw']);
 add('heal','最大値の若返り','💫',3,B,'最大HP+6（同量回復）。手札が2枚以下なら1枚引く。',a=>{growMax(a,6);if(a.hand.length<=2)draw(a,1);},'epic','support',['heal','maxhp','draw']);
 add('grave','墓の貯蔵','🏺',4,B,'捨て札を最大4枚手札に戻し、回収1枚につき攻撃力+3（最大+12）。',a=>{gain(a,'power',recover(a,4)*3);},'epic','payoff',['grave','power','draw']);
 add('rift','裂隙の増幅','🌀',3,B,'自分の裂隙を全て消費し、消費量×2の攻撃力（最大+30）。1枚引く。',a=>{gain(a,'power',Math.min(30,spend(a,'rift',a.rift)*2));draw(a,1);},'epic','payoff',['rift','power','draw']);
 add('numeric','半分の審判','⚖️',5,S,'HPの半分（最大40）の固定ダメージ。手札を最大2枚捨て、同数引く。',(a,b)=>{force(b,Math.min(40,Math.floor(a.hp/2)));draw(a,toss(a,2));},'epic','payoff',['numeric','force','discard','draw']);

 // ---- legend 18 (cost 3-9) ----
 add('debt','清算の一手','📒',5,S,'敵の負債を全て消費し、消費量×3の固定ダメージ（最大60）。手札を全て捨て、捨てた枚数（最大5）だけ引く。',(a,b)=>{const k=spend(b,'debt',b.debt);force(b,Math.min(k,20)*3);draw(a,Math.min(5,toss(a,9)));},'legend','payoff',['debt','force','discard','draw']);
 add('blood','血の大清算','🩸',6,A,'HPの半分（最大30）を支払い、支払った量×2の固定ダメージ。手札を全て捨て、捨てた枚数（最大5）だけ引く。',(a,b)=>{const paid=payLife(a,Math.min(30,Math.floor(a.hp/2)));force(b,paid*2);draw(a,Math.min(5,toss(a,9)));},'legend','payoff',['lifecost','force','discard','draw']);
 add('bomb','爆弾の終焉','💥',6,S,'敵の爆弾を最大15消費し、消費量×6の固定ダメージ（最大90）。捨て札を最大3枚手札に戻す。',(a,b)=>{force(b,Math.min(spend(b,'bomb',15),15)*6);recover(a,3);},'legend','payoff',['bomb','force','grave']);
 add('shield','盾の聖典','📖',5,B,'自分の盾を全て消費し、消費量の攻撃力（最大+40）を得る。手札を最大2枚捨て、同数引く。',(a)=>{gain(a,'power',Math.min(40,spend(a,'shield',a.shield)));draw(a,toss(a,2));},'legend','payoff',['shield','power','discard','draw']);
 add('grave','墓標の全回収','🪦',6,S,'捨て札を最大9枚手札に戻す。戻した枚数×2のHPを回復（最大18）。',a=>{heal(a,Math.min(18,recover(a,9)*2));},'legend','support',['grave','heal']);
 add('chain','連鎖の大終端','⛓️',7,A,'今ターンに使った札1枚につき敵に10ダメージ（最大80）。手札を全て捨て、捨てた枚数（最大5）だけ引く。',(a,b)=>{hit(a,b,Math.min(a.played,8)*10);draw(a,Math.min(5,toss(a,9)));},'legend','payoff',['chain','attack','discard','draw']);
 add('heal','生命の再編','💚',7,S,'HPを15回復。手札を全て捨て、捨てた枚数（最大4）だけ引く。',a=>{heal(a,15);draw(a,Math.min(4,toss(a,9)));},'legend','support',['heal','discard','draw']);
 add('heat','灼熱の入替','🔥',6,A,'自分の熱を最大15消費し、消費量×4の固定ダメージ（最大60）。消費量（最大3）の枚数だけ手札を捨て、同数引く。',(a,b)=>{const k=spend(a,'heat',15);force(b,Math.min(k,15)*4);draw(a,toss(a,Math.min(k,3)));},'legend','payoff',['heat','force','discard','draw']);
 add('frost','凍土の回廊','🧊',5,S,'敵の凍結を最大15消費し、消費量×3の固定ダメージ（最大45）。山札の上から3枚引く。',(a,b)=>{force(b,Math.min(spend(b,'frost',15),15)*3);draw(a,3);},'legend','payoff',['frost','force','draw']);
 add('charge','雷雲の蓄え','☁️',6,S,'自分の充電を全て消費し、充電1につき盾+4（最大40）。消費量（最大3）の枚数だけ引く。',a=>{const k=spend(a,'charge',a.charge);gain(a,'shield',Math.min(k,10)*4);draw(a,Math.min(k,3));},'legend','payoff',['charge','shield','draw']);
 add('omen','神託の大回廊','📜',6,B,'自分の予兆を全て消費し、予兆1につき攻撃力+3（最大+45）。手札を全て捨て、捨てた枚数（最大4）だけ引く。',a=>{gain(a,'power',Math.min(45,spend(a,'omen',a.omen)*3));draw(a,Math.min(4,toss(a,9)));},'legend','payoff',['omen','power','discard','draw']);
 add('summon','大軍勢の招来','🏰',8,S,'精霊1体・幻獣1体・不死者1体を召喚。手札を全て捨て、捨てた枚数（最大4）だけ引く。',a=>{summon(a,'spirit',1);summon(a,'beast',1);summon(a,'undead',1);draw(a,Math.min(4,toss(a,9)));},'legend','setup',['summon','discard','draw']);
 add('rift','裂隙の貫穿','🌀',7,A,'自分の裂隙を最大15消費し、消費量×4の貫通ダメージ（最大60）。',(a,b)=>{hit(a,b,Math.min(spend(a,'rift',15),15)*4,true);},'legend','payoff',['rift','pierce']);
 add('numeric','偶数の裁き','🔢',5,S,'山札の一番上が偶数コストなら敵に50の固定ダメージ。それ以外は手札を全て捨て、同数（最大5）引く。',(a,b)=>{const id=peekCard(a);if(id!==null&&cards[id].cost%2===0)force(b,50);else draw(a,Math.min(5,toss(a,9)));},'legend','payoff',['numeric','force','discard','draw']);
 add('energy','魔力の全放出','⚡',9,S,'支払い後の魔力を全て消費し、魔力1につき敵に5ダメージ（最大60）。消費量（最大5）の枚数だけ引く。',(a,b)=>{const k=spend(a,'energy',a.energy);force(b,Math.min(k,12)*5);draw(a,Math.min(k,5));},'legend','payoff',['energy','force','draw']);
 add('poison','猛毒の大波','🌊',5,S,'敵に毒6。敵の毒を最大8消費し、消費量×2の固定ダメージ（最大16）。',(a,b)=>{gain(b,'poison',6);force(b,Math.min(spend(b,'poison',8),8)*2);},'legend','payoff',['poison','force']);
 add('blood','血の大流出','🩸',3,S,'HPを4支払う（1未満にはならない）。手札を全て捨て、捨てた枚数（最大4）だけ引く。',a=>{payLife(a,4);draw(a,Math.min(4,toss(a,9)));},'legend','setup',['lifecost','discard','draw']);
 add('debt','負債の錬金','💱',4,B,'自分の負債を全て消費し、消費量×2の盾（最大60）。敵に負債3。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'debt',a.debt)*2,60));gain(b,'debt',3);},'legend','setup',['debt','shield']);

 // ---- mythic 5 (cost 7-12) ----
 add('summon','千軍の大降臨','🌌',10,S,'精霊4体と幻獣4体を召喚。HP16回復。手札を全て捨て、捨てた枚数（最大6）だけ引く。',a=>{summon(a,'spirit',4);summon(a,'beast',4);heal(a,16);draw(a,Math.min(6,toss(a,9)));},'mythic','payoff',['summon','heal','discard','draw']);
 add('blood','血界の大審','🩸',9,A,'HPの半分（最大50）を支払い、支払った量×2の固定ダメージ（最大100）。手札を全て捨て、同数（最大6）引く。',(a,b)=>{const paid=payLife(a,Math.min(50,Math.floor(a.hp/2)));force(b,Math.min(100,paid*2));draw(a,Math.min(6,toss(a,9)));},'mythic','payoff',['lifecost','force','discard','draw']);
 add('chain','連鎖の極点','🌠',11,A,'今ターンに使った札1枚につき敵に12ダメージ（最大120）。手札を全て捨て、同数（最大5）引く。',(a,b)=>{hit(a,b,Math.min(a.played,10)*12);draw(a,Math.min(5,toss(a,9)));},'mythic','payoff',['chain','attack','discard','draw']);
 add('energy','魔力の神域放出','💠',12,S,'支払い後の魔力を全て消費し、魔力1につき敵に8の固定ダメージ（最大96）。手札を全て捨て、同数（最大6）引く。',(a,b)=>{const k=spend(a,'energy',a.energy);force(b,Math.min(k,12)*8);draw(a,Math.min(6,toss(a,9)));},'mythic','payoff',['energy','force','discard','draw']);
 add('heal','不滅の大増殖','🌿',8,S,'最大HP+15（同量回復）。捨て札を全て手札に戻す（手札上限9）。',a=>{growMax(a,15);recover(a,a.discard.length);},'mythic','payoff',['heal','maxhp','grave']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 汎用1の登録数を確認してください: '+(cards.length-start));
}
