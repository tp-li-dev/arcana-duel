/* 百花繚乱篇 cards-w-gen-6 (汎用): 100 cards, edition 'wave'.
 * Focus: デメリット変換。自傷(HP)・借金・毒・凍結・熱・手札破棄・除外を払って得をする、
 * デメリットを敵へ押し付ける、資源を攻撃力・盾・回復へ変える。
 * Themes = primary resource (18 themes, 6 or 5 cards each). Rarity: normal 28 / rare 27 / epic 22 / legend 20 / mythic 5 is
 * adjusted by the spec split (see verify output). Resource-scaled values are capped in the description.
 * Only CONTRACT.md helpers and existing state keys are used. No recursion, no new fighter fields.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- poison (6) ----
 add('poison','毒の杯を干す','🍷',0,S,'自分に毒2を付与し、盾3を得る。',(a,b)=>{gain(a,'poison',2);gain(a,'shield',3);},'normal','setup',['shield']);
 add('poison','苦汁の一滴','💧',1,A,'自分に毒1を付与し、敵に4ダメージ。',(a,b)=>{gain(a,'poison',1);hit(a,b,4);},'normal','setup',['attack']);
 add('poison','腐食の契約','🧪',2,S,'自分の毒を全て消費し、消費量×3の盾を得る（最大60）。',(a,b)=>{const k=spend(a,'poison',a.poison);gain(a,'shield',Math.min(k,20)*3);},'rare','payoff',['shield']);
 add('poison','毒沼の招待','🪱',3,S,'敵に毒3を付与し、自分に毒1を付与する。',(a,b)=>{gain(b,'poison',3);gain(a,'poison',1);},'rare','setup');
 add('poison','膿み返し','🦠',3,A,'自分の毒1につき敵に3ダメージ（最大30）。その後、自分の毒を半分（切り捨て）消費。',(a,b)=>{hit(a,b,Math.min(a.poison,10)*3);spend(a,'poison',Math.floor(a.poison/2));},'epic','payoff',['attack']);
 add('poison','猛毒の神酒','🍶',6,S,'自分の毒を全て消費し、消費量×2の固定ダメージ（最大120）。消費量の3分の1（最大10）回復。',(a,b)=>{const k=spend(a,'poison',a.poison);force(b,Math.min(k,60)*2);heal(a,Math.min(Math.floor(k/3),10));},'legend','payoff',['heal']);

 // ---- debt (6) ----
 add('debt','借り受けの札・改','📜',0,S,'自分に借金2を負い、カードを1枚引く。',(a,b)=>{gain(a,'debt',2);draw(a,1);},'normal','setup',['draw']);
 add('debt','踏み倒し','💸',2,A,'自分の借金を全て消費し、消費量×2ダメージ（最大16）。',(a,b)=>{const k=spend(a,'debt',a.debt);hit(a,b,Math.min(k,8)*2);},'normal','payoff',['attack']);
 add('debt','借金の連帯','🤝',2,S,'敵に借金3を負わせる。自分の借金1につき盾2を得る（最大20）。',(a,b)=>{gain(b,'debt',3);gain(a,'shield',Math.min(a.debt,10)*2);},'rare','setup',['shield']);
 add('debt','債権の取立て','📒',4,A,'敵の借金を全て消費し、消費量×4の固定ダメージ（最大100）。',(a,b)=>{const k=spend(b,'debt',b.debt);force(b,Math.min(k,25)*4);},'epic','payoff',['force']);
 add('debt','無限の借用書','📃',6,S,'自分の借金を全て消費し、消費量×5の盾（最大150）。敵の借金を全て消費し、消費量×5の固定ダメージ（最大100）。',(a,b)=>{const k=spend(a,'debt',a.debt);gain(a,'shield',Math.min(k,30)*5);const d=spend(b,'debt',b.debt);force(b,Math.min(d,20)*5);},'legend','payoff',['shield','force']);
 add('debt','神代の大借款','🏦',9,S,'自分に借金10を負い、獣を3体召喚。自分の借金を全て消費し、消費量×3の固定ダメージ（最大150）。',(a,b)=>{gain(a,'debt',10);summon(a,'beast',3);const k=spend(a,'debt',a.debt);force(b,Math.min(k,50)*3);},'mythic','payoff',['summon','force']);

 // ---- blood (6) ----
 add('blood','血の一滴・真','🩸',0,S,'自分のHPを最大5支払い、支払った量×2の盾を得る。',(a,b)=>{const p=payLife(a,5);gain(a,'shield',p*2);},'normal','setup',['shield']);
 add('blood','赤い代償','🥀',2,S,'自分のHPを4支払い、敵の盾を4剥ぐ。自分の盾を3得る。',(a,b)=>{payLife(a,4);spend(b,'shield',4);gain(a,'shield',3);},'rare','setup',['shield']);
 add('blood','吸血の刻印','🧛',3,S,'自分のHPを6支払い、敵に毒3を付与。自分のHPを3回復。',(a,b)=>{payLife(a,6);gain(b,'poison',3);heal(a,3);},'rare','setup',['poison','heal']);
 add('blood','魂の献上','🫀',3,A,'自分のHPを8支払い、支払った量（最大40）の固定ダメージを敵に与える。',(a,b)=>{const p=payLife(a,8);force(b,Math.min(p,40));},'epic','payoff',['force']);
 add('blood','断たれた血脈','🌊',5,S,'自分のHPを3分の1（切り捨て）支払い、支払った量×2の盾（最大120）。敵の盾を全て剥ぐ。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/3));gain(a,'shield',Math.min(p,60)*2);spend(b,'shield',b.shield);},'legend','payoff',['shield']);
 add('blood','最後の血印・改','🕯️',9,A,'自分のHPを残り1まで支払い、支払った量×4の固定ダメージ（最大148）。不死者を2体召喚。',(a,b)=>{const p=payLife(a,a.hp);force(b,Math.min(p,37)*4);summon(a,'undead',2);},'mythic','payoff',['force','summon']);

 // ---- bomb (6) ----
 add('bomb','導火線・改','🧨',1,S,'自分に爆弾1を付与し、盾2を得る。',(a,b)=>{gain(a,'bomb',1);gain(a,'shield',2);},'normal','setup',['shield']);
 add('bomb','不発の火薬','🎆',0,A,'自分の爆弾を全て消費し、消費量×3ダメージ（最大30）。',(a,b)=>{const k=spend(a,'bomb',a.bomb);hit(a,b,Math.min(k,10)*3);},'normal','payoff',['attack']);
 add('bomb','爆風の誘発','💥',2,S,'敵に爆弾2を付与。自分の爆弾を1消費し、消費量×4の盾を得る。',(a,b)=>{gain(b,'bomb',2);const k=spend(a,'bomb',1);gain(a,'shield',k*4);},'rare','setup',['shield']);
 add('bomb','時限連鎖','⏱️',4,S,'敵に爆弾3を付与。自分の爆弾を3消費するごとに敵に固定ダメージ8（最大24）。',(a,b)=>{gain(b,'bomb',3);const k=spend(a,'bomb',3);force(b,Math.min(k,3)*8);},'epic','payoff',['force']);
 add('bomb','連鎖爆破の号令','🎇',7,S,'自分と敵の爆弾を全て消費し、合計量×3の固定ダメージ（最大120）。',(a,b)=>{const k=spend(a,'bomb',a.bomb)+spend(b,'bomb',b.bomb);force(b,Math.min(k,40)*3);},'legend','payoff',['force']);
 add('bomb','終末の大爆発','☢️',10,X,'自分の爆弾を全て消費し、消費量×6の固定ダメージ（最大150）。敵の盾を全て剥ぎ、機械を2体召喚。',(a,b)=>{const k=spend(a,'bomb',a.bomb);force(b,Math.min(k,25)*6);spend(b,'shield',b.shield);summon(a,'machine',2);},'mythic','payoff',['force','summon']);

 // ---- shield (6) ----
 add('shield','硬皮の構え','🛡️',1,D,'盾4を得る。',(a,b)=>{gain(a,'shield',4);},'normal','defense');
 add('shield','盾割りの拳','👊',2,A,'敵の盾を全て剥ぎ、剥いだ量の半分（切り捨て）の固定ダメージ（最大30）。',(a,b)=>{const k=spend(b,'shield',b.shield);force(b,Math.min(Math.floor(k/2),30));},'normal','payoff',['force']);
 add('shield','身代わりの盾','🪞',0,D,'自分のHPを2支払い、盾5を得る。',(a,b)=>{payLife(a,2);gain(a,'shield',5);},'normal','defense',['blood']);
 add('shield','鉄壁の代償','🧱',3,D,'自分に凍結1を付与し、盾8を得る。',(a,b)=>{gain(a,'frost',1);gain(a,'shield',8);},'rare','defense',['frost']);
 add('shield','借り物の城壁','🏯',4,D,'自分に借金2を負い、盾12を得る。',(a,b)=>{gain(a,'debt',2);gain(a,'shield',12);},'epic','defense',['debt']);
 add('shield','不沈の帆船','⛵',6,D,'盾の1割（最大40）を回復し、盾30を得る。自分に毒3を負う。',(a,b)=>{heal(a,Math.min(Math.floor(a.shield/10),40));gain(a,'shield',30);gain(a,'poison',3);},'legend','defense',['heal','poison']);

 // ---- grave (5) ----
 add('grave','捨て札の供物','🪦',1,A,'手札を1枚捨て、敵に5ダメージ。',(a,b)=>{toss(a,1);hit(a,b,5);},'normal','setup',['discard','attack']);
 add('grave','墓所の拾い','⚰️',2,S,'捨て札を1枚手札に戻し、自分に毒1を付与。',(a,b)=>{recover(a,1);gain(a,'poison',1);},'rare','setup',['discard']);
 add('grave','忘却の儀式','📿',3,X,'手札を2枚除外（左から）。除外した枚数×5の固定ダメージ（最大30）。',(a,b)=>{const n=toss(a,2,true);force(b,Math.min(n,6)*5);},'epic','payoff',['exile','force']);
 add('grave','屍の狂騒','🧟',4,S,'捨て札1枚につき盾2を得る（最大40）。',(a,b)=>{gain(a,'shield',Math.min(a.discard.length,20)*2);},'epic','defense',['discard','shield']);
 add('grave','墓場の大帝','👑',7,A,'手札を全て捨て、捨てた枚数×10ダメージ（最大90）。捨て札を3枚手札に戻す。',(a,b)=>{const n=toss(a,a.hand.length);hit(a,b,Math.min(n,9)*10);recover(a,3);},'legend','payoff',['discard','attack']);

 // ---- chain (6) ----
 add('chain','重ねの一手','🃏',0,S,'今ターンに使ったカード1枚につき盾2を得る（最大20）。',(a,b)=>{gain(a,'shield',Math.min(a.played,10)*2);},'normal','setup',['shield']);
 add('chain','連続突き','🗡️',2,A,'自分に毒1を付与。今ターンに使ったカード1枚につき敵に2ダメージ（最大10）。',(a,b)=>{gain(a,'poison',1);hit(a,b,Math.min(a.played,10)*2);},'normal','payoff',['attack']);
 add('chain','疾走の代償','💨',2,S,'手札を1枚除外。今ターンに使ったカード1枚につき盾2を得る（最大20）。',(a,b)=>{toss(a,1,true);gain(a,'shield',Math.min(a.played,10)*2);},'rare','setup',['exile']);
 add('chain','連鎖の蓄積','🔗',3,B,'自分に毒2を付与。今ターンに使ったカード1枚につき力1を得る（最大8）。',(a,b)=>{gain(a,'poison',2);gain(a,'power',Math.min(a.played,8));},'rare','setup',['power']);
 add('chain','絡み合う鎖','🪢',4,A,'今ターンに使ったカード1枚につき敵に6ダメージ（最大60）。自分の手札を1枚除外。',(a,b)=>{hit(a,b,Math.min(a.played,10)*6);toss(a,1,true);},'epic','payoff',['attack','exile']);
 add('chain','千連の繋ぎ','🌀',8,S,'今ターン使用枚数×8の盾（最大120）。使用枚数×4の固定ダメージ（最大100）。',(a,b)=>{gain(a,'shield',Math.min(a.played,15)*8);force(b,Math.min(a.played,25)*4);},'legend','payoff',['shield','force']);

 // ---- heal (5) ----
 add('heal','赤い糸の治療','🩹',1,S,'HPを3回復し、自分に毒1を付与。',(a,b)=>{heal(a,3);gain(a,'poison',1);},'normal','setup',['poison']);
 add('heal','滲む再生','🌿',2,S,'HPが半分以下なら、HPを全回復し、自分に毒2を付与。',(a,b)=>{if(a.hp<=a.max/2){heal(a,a.max-a.hp);gain(a,'poison',2);}},'rare','payoff',['poison']);
 add('heal','過剰な恵み','🍀',3,S,'自分に借金2を負い、HPを8回復する。',(a,b)=>{gain(a,'debt',2);heal(a,8);},'rare','setup',['debt']);
 add('heal','生命の借金返し','💞',3,S,'自分の借金を全て消費し、消費量×2のHPを回復（最大40）。',(a,b)=>{const k=spend(a,'debt',a.debt);heal(a,Math.min(k,20)*2);},'epic','payoff',['debt']);
 add('heal','不死鳥の炎','🔥',6,S,'最大HPを+15し、HPを全回復。自分に毒3・熱2を付与。',(a,b)=>{growMax(a,15,true);gain(a,'poison',3);gain(a,'heat',2);},'legend','payoff',['maxhp','heat']);

 // ---- heat (6) ----
 add('heat','火照り','🌶️',0,S,'自分に熱1を付与し、盾2を得る。',(a,b)=>{gain(a,'heat',1);gain(a,'shield',2);},'normal','setup',['shield']);
 add('heat','火の粉を散らす','✴️',2,A,'自分の熱を2消費し、敵に熱2を付与。敵に5ダメージ。',(a,b)=>{spend(a,'heat',2);gain(b,'heat',2);hit(a,b,5);},'rare','setup',['attack']);
 add('heat','熱の誘い','🌡️',3,S,'敵に熱3を付与。自分の熱1を消費し、消費量×3の盾を得る。',(a,b)=>{gain(b,'heat',3);const k=spend(a,'heat',1);gain(a,'shield',k*3);},'rare','setup',['shield']);
 add('heat','焦土の契約','🌋',4,A,'自分の熱を全て消費し、消費量×3の貫通ダメージ（最大60）。消費量（最大20）と同じ熱を敵に付与。',(a,b)=>{const k=spend(a,'heat',a.heat);hit(a,b,Math.min(k,20)*3,true);gain(b,'heat',Math.min(k,20));},'epic','payoff',['attack']);
 add('heat','太陽の業火','☀️',7,A,'自分の熱を全て消費し、消費量×4の固定ダメージ（最大120）。敵に熱5を付与。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(k,30)*4);gain(b,'heat',5);},'legend','payoff',['force']);
 add('heat','灼熱の大聖堂','🔆',10,S,'自分に熱8を付与し、竜を3体召喚。自分の熱が8以上なら、敵に固定ダメージ40。',(a,b)=>{gain(a,'heat',8);summon(a,'dragon',3);if(a.heat>=8)force(b,40);},'mythic','payoff',['summon','force']);

 // ---- frost (5) ----
 add('frost','氷の戒め','❄️',0,S,'自分に凍結1を付与し、盾3を得る。',(a,b)=>{gain(a,'frost',1);gain(a,'shield',3);},'normal','setup',['shield']);
 add('frost','凍える指先','🥶',2,S,'自分の凍結を全て消費し、消費量×2の盾（最大40）。敵に凍結1を付与。',(a,b)=>{const k=spend(a,'frost',a.frost);gain(a,'shield',Math.min(k,20)*2);gain(b,'frost',1);},'rare','payoff',['shield']);
 add('frost','氷刃の代償','🗡️',3,A,'自分に凍結2を付与。敵の凍結を全て消費し、消費量×4の固定ダメージ（最大60）。',(a,b)=>{gain(a,'frost',2);const k=spend(b,'frost',b.frost);force(b,Math.min(k,15)*4);},'epic','payoff',['force']);
 add('frost','永久凍土・改','🏔️',5,S,'自分の凍結を全て消費し、消費量の1割（最大15）回復。敵の盾を全て剥ぐ。',(a,b)=>{const k=spend(a,'frost',a.frost);heal(a,Math.min(Math.floor(k/10),15));spend(b,'shield',b.shield);},'epic','payoff',['heal']);
 add('frost','絶対零度の眠り','🌨️',8,S,'敵の凍結を全て消費し、消費量×6の固定ダメージ（最大120）。自分の凍結を半分（切り捨て）消費し、消費量×5の盾（最大100）。',(a,b)=>{const d=spend(b,'frost',b.frost);force(b,Math.min(d,20)*6);const k=spend(a,'frost',Math.floor(a.frost/2));gain(a,'shield',Math.min(k,20)*5);},'legend','payoff',['force','shield']);

 // ---- charge (5) ----
 add('charge','溜めの一拍','⚡',1,S,'自分に毒1を負い、充填3を得る。',(a,b)=>{gain(a,'poison',1);gain(a,'charge',3);},'normal','setup',['poison']);
 add('charge','放電の代償','🔋',2,A,'自分の充填を全て消費し、消費量×2ダメージ（最大30）。自分に熱1を付与。',(a,b)=>{const k=spend(a,'charge',a.charge);hit(a,b,Math.min(k,15)*2);gain(a,'heat',1);},'rare','payoff',['attack']);
 add('charge','蓄電槽','🔌',4,S,'自分の充填を全て消費し、消費量を盾（最大40）に変える。消費量の半分（最大20）を敵に毒として付与。',(a,b)=>{const k=spend(a,'charge',a.charge);gain(a,'shield',Math.min(k,40));gain(b,'poison',Math.min(Math.floor(k/2),20));},'epic','payoff',['shield','poison']);
 add('charge','雷霆の充填','🌩️',6,A,'自分の充填を全て消費し、消費量×3の固定ダメージ（最大120）。消費量の3分の1（最大10）回復。',(a,b)=>{const k=spend(a,'charge',a.charge);force(b,Math.min(k,40)*3);heal(a,Math.min(Math.floor(k/3),10));},'epic','payoff',['force','heal']);
 add('charge','星の逆流','🌠',9,S,'自分の充填を全て消費し、消費量×2の盾（最大120）。敵の充填を全て消費し、消費量×2の固定ダメージ（最大100）。',(a,b)=>{const k=spend(a,'charge',a.charge);gain(a,'shield',Math.min(k,60)*2);const d=spend(b,'charge',b.charge);force(b,Math.min(d,50)*2);},'legend','payoff',['shield','force']);

 // ---- omen (6) ----
 add('omen','不吉な前兆','🔮',0,S,'自分に予兆1を得て、敵に毒1を付与。',(a,b)=>{gain(a,'omen',1);gain(b,'poison',1);},'normal','setup',['poison']);
 add('omen','占い札','🎴',1,S,'予兆を1消費し、カードを1枚引く（予兆が無ければ引かない）。',(a,b)=>{const k=spend(a,'omen',1);draw(a,k);},'normal','engine',['draw']);
 add('omen','凶事の小噛','🦇',2,A,'予兆を全て消費し、消費量×1ダメージ（最大10）。予兆が無ければ自分に毒1を付与。',(a,b)=>{const k=spend(a,'omen',a.omen);hit(a,b,Math.min(k,10));if(k===0)gain(a,'poison',1);},'normal','payoff',['attack','poison']);
 add('omen','未来の借り書','🧿',2,S,'自分に借金1を負い、予兆3を得る。',(a,b)=>{gain(a,'debt',1);gain(a,'omen',3);},'rare','setup',['debt']);
 add('omen','運命の天秤','⚖️',4,S,'自分の予兆を全て消費し、消費量×3の盾（最大120）。敵の予兆を全て消費し、消費量×3の固定ダメージ（最大60）。',(a,b)=>{const k=spend(a,'omen',a.omen);gain(a,'shield',Math.min(k,40)*3);const d=spend(b,'omen',b.omen);force(b,Math.min(d,20)*3);},'epic','payoff',['shield','force']);
 add('omen','神託の再来','📜',6,S,'予兆を全て消費し、消費量1につき手札を1枚引く（最大4）。自分に熱2を付与。',(a,b)=>{const k=spend(a,'omen',a.omen);draw(a,Math.min(k,4));gain(a,'heat',2);},'legend','payoff',['draw','heat']);

 // ---- summon (6) ----
 add('summon','小さな使い魔・極','🐾',1,S,'自分のHPを1支払い、獣を1体召喚。',(a,b)=>{payLife(a,1);summon(a,'beast',1);},'normal','setup',['blood']);
 add('summon','骨の番犬','🦴',2,S,'自分に毒1を付与し、不死者を1体召喚。',(a,b)=>{gain(a,'poison',1);summon(a,'undead',1);},'normal','setup',['poison']);
 add('summon','鋼の号令','⚙️',2,S,'手札を1枚除外し、機械を2体召喚。',(a,b)=>{toss(a,1,true);summon(a,'machine',2);},'rare','setup',['exile']);
 add('summon','竜の血脈','🐉',4,S,'自分に借金2を負い、竜を2体召喚。',(a,b)=>{gain(a,'debt',2);summon(a,'dragon',2);},'epic','setup',['debt']);
 add('summon','召喚獣の供犠','👻',3,A,'自分の召喚を1体生贄にし、生贄1体につき敵に7ダメージ。',(a,b)=>{const k=sacrifice(a,1);hit(a,b,k*7);},'epic','payoff',['attack']);
 add('summon','百の眷属の行進','🏇',7,S,'獣と不死者を各2体召喚。自分の召喚数×2の盾（最大30）。',(a,b)=>{summon(a,'beast',2);summon(a,'undead',2);gain(a,'shield',Math.min(summonCount(a),15)*2);},'legend','payoff',['shield']);

 // ---- rift (5) ----
 add('rift','裂け目の囁き','🌑',1,S,'自分に裂け目1を得て、盾2を得る。',(a,b)=>{gain(a,'rift',1);gain(a,'shield',2);},'normal','setup',['shield']);
 add('rift','虚空の吸収','🕳️',2,A,'自分の裂け目を全て消費し、消費量×2の貫通ダメージ（最大30）。',(a,b)=>{const k=spend(a,'rift',a.rift);hit(a,b,Math.min(k,15)*2,true);},'rare','payoff',['attack']);
 add('rift','空裂く爪','🦅',3,A,'敵の裂け目を全て消費し、消費量×3ダメージ（最大60）。自分に裂け目1を付与。',(a,b)=>{const k=spend(b,'rift',b.rift);hit(a,b,Math.min(k,20)*3);gain(a,'rift',1);},'rare','payoff',['attack']);
 add('rift','次元の回廊','🚪',4,S,'自分の裂け目を全て消費し、消費量の枚数（最大4）カードを引く。',(a,b)=>{const k=spend(a,'rift',a.rift);draw(a,Math.min(k,4));},'epic','engine',['draw']);
 add('rift','時空の崩落','🌌',7,X,'自分の裂け目を全て消費し、消費量×5の固定ダメージ（最大120）。手札を全て除外し、除外枚数×4の盾（最大36）。',(a,b)=>{const k=spend(a,'rift',a.rift);force(b,Math.min(k,24)*5);const n=toss(a,a.hand.length,true);gain(a,'shield',Math.min(n,9)*4);},'legend','payoff',['force','exile']);

 // ---- numeric (6) ----
 add('numeric','数字の練習','🔢',1,B,'力1と装甲1を得る。自分に毒1を負う。',(a,b)=>{gain(a,'power',1);gain(a,'armor',1);gain(a,'poison',1);},'normal','setup',['power']);
 add('numeric','倍加の代償','📈',2,S,'自分の力の半分（切り捨て）を消費し、同量の盾を得る。',(a,b)=>{const k=spend(a,'power',Math.floor(a.power/2));gain(a,'shield',k);},'rare','payoff',['shield']);
 add('numeric','数値の逆転','🔄',3,A,'自分の装甲を全て消費し、消費量×2ダメージ（最大30）。',(a,b)=>{const k=spend(a,'armor',a.armor);hit(a,b,Math.min(k,15)*2);},'rare','payoff',['attack']);
 add('numeric','累乗の刃','🧮',4,A,'自分の力を全て消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{const k=spend(a,'power',a.power);force(b,Math.min(k,30)*2);},'epic','payoff',['force']);
 add('numeric','無限の桁','🔟',8,S,'自分の力と装甲を全て消費。合計量（最大60）×2の盾を得て、合計量（最大60）の固定ダメージ。',(a,b)=>{const t=spend(a,'power',a.power)+spend(a,'armor',a.armor);gain(a,'shield',Math.min(t,60)*2);force(b,Math.min(t,60));},'legend','payoff',['shield','force']);
 add('numeric','数の王の終焉','🧠',11,A,'自分の力を全て消費し、消費量×4の固定ダメージ（最大148）。敵の力を全て消費。自分の最大HPを+10。',(a,b)=>{const k=spend(a,'power',a.power);force(b,Math.min(k,37)*4);spend(b,'power',b.power);growMax(a,10,false);},'mythic','payoff',['force','maxhp']);

 // ---- energy (5) ----
 add('energy','小さな魔力の移し替え','✨',0,S,'自分のHPを2支払い、魔力1を得る。',(a,b)=>{payLife(a,2);mana(a,1);},'normal','setup',['blood']);
 add('energy','過負荷の詠唱','🎶',2,S,'魔力を2得る。自分に熱1を付与。',(a,b)=>{mana(a,2);gain(a,'heat',1);},'rare','setup',['heat']);
 add('energy','魔力の借金','💳',3,S,'魔力を3得て、自分に借金2を負う。',(a,b)=>{mana(a,3);gain(a,'debt',2);},'epic','setup',['debt']);
 add('energy','魔力喰らいの大鍋','🍲',5,S,'自分の魔力を全て消費し、消費量×3の固定ダメージ（最大90）。',(a,b)=>{const k=spend(a,'energy',a.energy);force(b,Math.min(k,30)*3);},'legend','payoff',['force']);
 add('energy','星の魔力供給','🌟',4,S,'HPを最大3支払い、支払った量と同じ魔力を得る。自分の魔力を全て消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{const p=payLife(a,3);mana(a,p);const k=spend(a,'energy',a.energy);force(b,Math.min(k,30)*2);},'rare','payoff',['force']);

 // ---- slayer (5) ----
 add('slayer','罪状の刻み','🖋️',1,S,'敵に罪2を刻み、自分に毒1を負う。',(a,b)=>{gain(b,'sin',2);gain(a,'poison',1);},'normal','setup',['sin']);
 add('slayer','審問官の誓い','🕊️',2,A,'自分のHPを3支払い、敵に罪3を刻み神罰（基礎3）。',(a,b)=>{payLife(a,3);gain(b,'sin',3);smite(a,b,3,2);},'rare','payoff',['smite']);
 add('slayer','罪の借り入れ','📖',3,S,'自分に借金3を負い、敵に罪5を刻む。',(a,b)=>{gain(a,'debt',3);gain(b,'sin',5);},'rare','setup',['debt']);
 add('slayer','断罪の一閃','⚔️',4,A,'敵の罪を全て消費し、消費量×3の固定ダメージ（最大90）。',(a,b)=>{const k=spend(b,'sin',b.sin);force(b,Math.min(k,30)*3);},'epic','payoff',['force']);
 add('slayer','神殺しの十字架','✝️',6,A,'自分のHPを3支払い、敵に罪4を刻む。神罰（基礎12、罪1につき+3）。',(a,b)=>{payLife(a,3);gain(b,'sin',4);smite(a,b,12,3);},'legend','payoff',['smite','blood']);

 // ---- fiend (5) ----
 add('fiend','魔の囁き','👿',0,S,'自分に罪1を刻み、カードを1枚引く。',(a,b)=>{gain(a,'sin',1);draw(a,1);},'normal','setup',['sin']);
 add('fiend','邪の一撃','😈',2,A,'自分の罪を2消費し、消費量×2を加えた4ダメージ。',(a,b)=>{const k=spend(a,'sin',2);hit(a,b,4+k*2);},'normal','payoff',['attack']);
 add('fiend','堕ちた誓約・改','🖤',2,S,'自分に毒2を付与し、罪を4得る。',(a,b)=>{gain(a,'poison',2);gain(a,'sin',4);},'rare','setup',['poison','sin']);
 add('fiend','深淵の供物','🕷️',4,A,'自分の罪を全て消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{const k=spend(a,'sin',a.sin);force(b,Math.min(k,30)*2);},'epic','payoff',['force']);
 add('fiend','邪神の抱擁','🐙',8,S,'自分の罪を全て消費し、消費量×3の盾（最大120）。敵の罪を全て消費し、消費量×3の固定ダメージ（最大90）。',(a,b)=>{const k=spend(a,'sin',a.sin);gain(a,'shield',Math.min(k,40)*3);const d=spend(b,'sin',b.sin);force(b,Math.min(d,30)*3);},'legend','payoff',['shield','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
