/* 百花繚乱篇 cards-w-summon-3: 100 cards (theme summon 中心). 焦点: 終盤の切り札・降臨・召喚と大技。
 * 大量召喚の総攻撃、生贄による巨大な一撃、5種族の王の降臨。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5 (LR)。role は setup / payoff / support / defense / engine。
 * 変動値はすべて Math.min で上限を設け、説明文に上限を書く。再帰・新規フィールド・新規ヘルパーは使わない。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('summon','野生の呼び声','🐾',1,S,'幻獣を1体召喚。敵に罪1を刻む。',(a,b)=>{summon(a,'beast',1);gain(b,'sin',1);},'normal','setup',['sin']);
 add('summon','霊花の種','🌱',0,S,'精霊を1体召喚し、HPを1回復する。',(a,b)=>{summon(a,'spirit',1);heal(a,1);},'normal','setup',['heal']);
 add('summon','骨の小鈴','🔔',1,S,'不死者を1体召喚。自分のHPを1払う（残HP1未満にはならない）。',(a,b)=>{summon(a,'undead',1);payLife(a,1);},'normal','setup',['lifecost']);
 add('summon','歯車の部品','⚙️',1,D,'機械兵を1体召喚し、盾2を得る。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',2);},'normal','setup',['shield']);
 add('summon','竜の卵殻・真','🥚',2,S,'竜を1体召喚し、熱1を得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'heat',1);},'normal','setup',['heat']);
 add('summon','生け贄の杯','🏺',0,X,'眷属を1体生贄にし、盾3を得る。',(a,b)=>{if(spend(a,'minions',1))gain(a,'shield',3);},'normal','setup',['sacrifice','shield']);
 add('summon','群れの鼓動','🥁',2,S,'幻獣を2体召喚し、攻撃力+1。',(a,b)=>{summon(a,'beast',2);gain(a,'power',1);},'normal','setup',['power']);
 add('summon','獣爪の一撃','🐺',2,A,'眷属1体につき通常攻撃2（最大24）。',(a,b)=>{hit(a,b,Math.min(summonCount(a),12)*2);},'normal','payoff',['attack']);
 add('summon','霊脈の祈り','🙏',1,S,'精霊1体につきHP1回復（最大12）。',(a,b)=>{heal(a,summonCount(a,'spirit'));},'normal','payoff',['heal']);
 add('summon','墓守の灯','🕯️',1,D,'不死者を1体召喚し、盾4を得る。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',4);},'normal','defense',['shield']);
 add('summon','鉄鎖の輪舞','⛓️',2,D,'機械兵を1体召喚。眷属総数1体につき盾1（最大12）。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',Math.min(summonCount(a),12));},'normal','defense',['shield']);
 add('summon','小竜の吐息','💨',3,A,'竜を1体召喚し、通常攻撃3。',(a,b)=>{summon(a,'dragon',1);hit(a,b,3);},'normal','setup',['attack']);
 add('summon','眷属の供物','🍷',1,S,'眷属を1体生贄にし、敵に罪2を刻む。',(a,b)=>{if(spend(a,'minions',1))gain(b,'sin',2);},'normal','setup',['sacrifice','sin']);
 add('summon','灰の小箱','📦',1,S,'不死者を2体召喚し、盾2を得る。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',2);},'normal','setup',['shield']);
 add('summon','幻影の盾','👻',2,D,'精霊を1体召喚し、予兆2を得る。',(a,b)=>{summon(a,'spirit',1);gain(a,'omen',2);},'normal','defense',['omen']);
 add('summon','雨乞いの鈴','🌧️',1,S,'精霊を2体召喚し、敵に毒2を与える。',(a,b)=>{summon(a,'spirit',2);gain(b,'poison',2);},'normal','setup',['poison']);
 add('summon','石像の番人・改','🗿',3,D,'機械兵を2体召喚し、盾6を得る。',(a,b)=>{summon(a,'machine',2);gain(a,'shield',6);},'normal','defense',['shield']);
 add('summon','怨霊の囁き','👻',1,S,'不死者を1体召喚。敵の罪を最大10消費し、消費量×3の固定ダメージ（最大30）。',(a,b)=>{summon(a,'undead',1);force(b,spend(b,'sin',10)*3);},'normal','payoff',['sin','force']);
 add('summon','幻獣の蹄','🐎',2,A,'幻獣を1体召喚し、通常攻撃4。',(a,b)=>{summon(a,'beast',1);hit(a,b,4);},'normal','setup',['attack']);
 add('summon','精霊の宿り木','🌳',0,B,'精霊を1体召喚し、最大HPを+3（回復はしない）。',(a,b)=>{summon(a,'spirit',1);growMax(a,3,false);},'normal','setup',['maxhp']);
 add('summon','不死の祈祷','📿',2,S,'不死者を2体召喚。自分のHPを2払う（残HP1未満にはならない）。',(a,b)=>{summon(a,'undead',2);payLife(a,2);},'normal','setup',['lifecost']);
 add('summon','生贄の刃','🗡️',2,A,'眷属1体を生贄にし、通常攻撃8。',(a,b)=>{spend(a,'minions',1);hit(a,b,8);},'normal','payoff',['sacrifice','attack']);
 add('summon','機械の号笛','📯',1,B,'機械兵を1体召喚し、攻撃力+1。',(a,b)=>{summon(a,'machine',1);gain(a,'power',1);},'normal','setup',['power']);
 add('summon','竜眼の偵察','👁️',1,S,'竜を1体召喚し、1枚引く。',(a,b)=>{summon(a,'dragon',1);draw(a,1);},'normal','setup',['draw']);
 add('summon','小さな使い魔・轟','🐦',0,S,'幻獣を1体召喚する。',(a,b)=>{summon(a,'beast',1);},'normal','setup',[]);
 add('summon','骸骨の行進','💀',3,A,'不死者を2体召喚し、眷属1体につき通常攻撃1（最大12）。',(a,b)=>{summon(a,'undead',2);hit(a,b,Math.min(summonCount(a),12));},'normal','payoff',['attack']);
 add('summon','獣の餌場','🥩',2,S,'幻獣を1体召喚し、HPを3回復する。',(a,b)=>{summon(a,'beast',1);heal(a,3);},'normal','support',['heal']);
 add('summon','眷属の結界','🔮',3,D,'眷属1体につき盾2（最大24）。',(a,b)=>{gain(a,'shield',Math.min(summonCount(a),12)*2);},'normal','defense',['shield']);

 // ---- rare 27 (cost 0-4) ----
 add('summon','祝祭の群れ','🎉',3,S,'幻獣を3体召喚。眷属総数1体につき盾1（最大12）。',(a,b)=>{summon(a,'beast',3);gain(a,'shield',Math.min(summonCount(a),12));},'rare','setup',['shield']);
 add('summon','亡者の行列','⚰️',3,S,'不死者を3体召喚。不死者1体につき固定2ダメージ（最大24）。',(a,b)=>{summon(a,'undead',3);force(b,Math.min(summonCount(a,'undead'),12)*2);},'rare','payoff',['force']);
 add('summon','生贄の儀式・改','🩸',2,X,'眷属を最大3体生贄にし、生贄1体につき固定6ダメージ（最大18）。',(a,b)=>{force(b,spend(a,'minions',3)*6);},'rare','payoff',['sacrifice','force']);
 add('summon','機械兵の号令・真','📢',2,B,'機械兵を2体召喚。自分の熱を最大20消費し、同量の盾を得る。',(a,b)=>{summon(a,'machine',2);gain(a,'shield',spend(a,'heat',20));},'rare','support',['heat','shield']);
 add('summon','精霊の潮汐','🌊',2,S,'精霊を2体召喚。精霊1体につきHP2回復（最大24）。',(a,b)=>{summon(a,'spirit',2);heal(a,Math.min(summonCount(a,'spirit')*2,24));},'rare','payoff',['heal']);
 add('summon','竜の烈火','🌋',4,A,'竜を2体召喚。竜1体につき通常攻撃4（最大48）。',(a,b)=>{summon(a,'dragon',2);hit(a,b,Math.min(summonCount(a,'dragon'),12)*4);},'rare','payoff',['attack']);
 add('summon','眷属の贄宴','🍷',3,S,'眷属を最大3体生贄にし、生贄1体につき敵に罪2を刻む。',(a,b)=>{gain(b,'sin',spend(a,'minions',3)*2);},'rare','payoff',['sacrifice','sin']);
 add('summon','霜の幻獣','❄️',3,S,'幻獣を2体召喚。敵に霜2を与える。',(a,b)=>{summon(a,'beast',2);gain(b,'frost',2);},'rare','setup',['frost']);
 add('summon','毒の供犠・改','🧪',2,X,'眷属を1体生贄にし、敵に生贄1体につき毒4を与える。',(a,b)=>{gain(b,'poison',spend(a,'minions',1)*4);},'rare','payoff',['sacrifice','poison']);
 add('summon','不死の鎧','🦴',3,D,'不死者を2体召喚し、不死者1体につき盾4（最大48）。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*4);},'rare','defense',['shield']);
 add('summon','霊の残響','🎐',1,S,'精霊を1体召喚し、予兆3を得る。',(a,b)=>{summon(a,'spirit',1);gain(a,'omen',3);},'rare','setup',['omen']);
 add('summon','幻獣の追跡','🏹',2,A,'幻獣を1体召喚。幻獣1体につき通常攻撃3（最大36）。',(a,b)=>{summon(a,'beast',1);hit(a,b,Math.min(summonCount(a,'beast'),12)*3);},'rare','payoff',['attack']);
 add('summon','呪われた召喚書','📕',2,S,'不死者を1体召喚し、自分の負債2を得る。',(a,b)=>{summon(a,'undead',1);gain(a,'debt',2);},'rare','setup',['debt']);
 add('summon','小型骨竜','🦖',4,A,'竜と不死者を1体ずつ召喚し、通常攻撃6。',(a,b)=>{summon(a,'dragon',1);summon(a,'undead',1);hit(a,b,6);},'rare','setup',['attack']);
 add('summon','機関の守護','🔧',2,D,'機械兵を1体召喚。機械兵1体につき盾4（最大48）。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*4);},'rare','defense',['shield']);
 add('summon','血染めの招き','🩸',1,S,'幻獣を1体召喚。自分のHPを最大10払う（残HP1未満にはならない）。',(a,b)=>{summon(a,'beast',1);payLife(a,10);},'rare','setup',['lifecost']);
 add('summon','朝焼けの儀','🌅',3,S,'精霊と機械兵を1体ずつ召喚し、盾3を得て、HPを2回復する。',(a,b)=>{summon(a,'spirit',1);summon(a,'machine',1);gain(a,'shield',3);heal(a,2);},'rare','setup',['heal','shield']);
 add('summon','骨の大太鼓','🥁',4,B,'不死者を3体召喚。眷属総数1体につき攻撃力+1（最大12）。',(a,b)=>{summon(a,'undead',3);gain(a,'power',Math.min(summonCount(a),12));},'rare','payoff',['power']);
 add('summon','竜の逆鱗・極','🔥',3,S,'竜を1体召喚。自分の熱を最大20消費し、消費量×2の固定ダメージ（最大40）。',(a,b)=>{summon(a,'dragon',1);force(b,spend(a,'heat',20)*2);},'rare','payoff',['heat','force']);
 add('summon','獣霊の盟約','🤝',2,S,'幻獣と精霊を1体ずつ召喚し、予兆2を得る。',(a,b)=>{summon(a,'beast',1);summon(a,'spirit',1);gain(a,'omen',2);},'rare','setup',['omen']);
 add('summon','墓場の番犬','🐕',2,A,'不死者を1体召喚。不死者1体につき通常攻撃2（最大24）。',(a,b)=>{summon(a,'undead',1);hit(a,b,Math.min(summonCount(a,'undead'),12)*2);},'rare','payoff',['attack']);
 add('summon','鉄の錐','🔩',1,S,'機械兵を1体召喚し、敵の盾を2剥ぐ。',(a,b)=>{summon(a,'machine',1);spend(b,'shield',2);},'rare','setup',['shield']);
 add('summon','精霊の囁き手','🧙',3,S,'精霊を2体召喚。精霊1体につき盾2を得る（最大24）。',(a,b)=>{summon(a,'spirit',2);gain(a,'shield',Math.min(summonCount(a,'spirit'),12)*2);},'rare','support',['shield']);
 add('summon','召喚師の手札','🃏',1,S,'精霊を1体召喚し、1枚引く。',(a,b)=>{summon(a,'spirit',1);draw(a,1);},'rare','setup',['draw']);
 add('summon','不死鳥の卵','🪺',4,X,'不死者を全て生贄にし、生贄1体につき盾6（最大72）。',(a,b)=>{gain(a,'shield',sacrifice(a,summonCount(a,'undead'),'undead')*6);},'rare','defense',['sacrifice','shield']);
 add('summon','黄金の竜卵','🥚',3,X,'竜を全て生贄にし、生贄1体につき盾3（最大60）と熱1を得る。',(a,b)=>{const k=sacrifice(a,summonCount(a,'dragon'),'dragon');gain(a,'shield',Math.min(k*3,60));gain(a,'heat',k);},'rare','defense',['sacrifice','heat']);
 add('summon','魂の再召喚','🔁',4,S,'眷属を最大4体生贄にし、同じ数の精霊を召喚する。',(a,b)=>{summon(a,'spirit',sacrifice(a,4));},'rare','engine',['sacrifice','summon']);

 // ---- epic 22 (cost 1-6) ----
 add('summon','精霊王の降臨','👼',6,S,'精霊を5体召喚。精霊1体につきHP3回復（最大36）。',(a,b)=>{summon(a,'spirit',5);heal(a,Math.min(summonCount(a,'spirit'),12)*3);},'epic','payoff',['heal']);
 add('summon','幻獣の大号令・真','🐗',5,S,'幻獣を4体召喚。眷属総数1体につき固定4ダメージ（最大48）。',(a,b)=>{summon(a,'beast',4);force(b,Math.min(summonCount(a),12)*4);},'epic','payoff',['force']);
 add('summon','不死の供養祭','⚱️',4,X,'不死者を全て生贄にし、生贄1体につき固定8ダメージ（最大96）。',(a,b)=>{force(b,sacrifice(a,summonCount(a,'undead'),'undead')*8);},'epic','payoff',['sacrifice','force']);
 add('summon','鉄壁の行軍','🛡️',4,D,'機械兵を4体召喚。機械兵1体につき盾4（最大48）。',(a,b)=>{summon(a,'machine',4);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*4);},'epic','defense',['shield']);
 add('summon','竜の宴','🍗',5,S,'竜を2体召喚。自分の熱を最大30消費し、消費量×3の固定ダメージ（最大90）。',(a,b)=>{summon(a,'dragon',2);force(b,spend(a,'heat',30)*3);},'epic','payoff',['heat','force']);
 add('summon','眷属突撃','⚔️',4,A,'眷属を全て生贄にし、生贄1体につき通常攻撃6（最大72）。',(a,b)=>{hit(a,b,spend(a,'minions',12)*6);},'epic','payoff',['sacrifice','attack']);
 add('summon','霊樹の聖域','🌳',3,S,'精霊を3体召喚。精霊1体につきHP2回復と盾2（回復・盾とも最大24）。',(a,b)=>{summon(a,'spirit',3);const n=Math.min(summonCount(a,'spirit'),12);heal(a,n*2);gain(a,'shield',n*2);},'epic','payoff',['heal','shield']);
 add('summon','屍の大群','💀',4,S,'不死者を4体召喚し、敵の盾を半分（切り捨て）剥ぐ。',(a,b)=>{summon(a,'undead',4);spend(b,'shield',Math.floor(b.shield/2));},'epic','setup',['shield']);
 add('summon','竜神の爪','🐉',4,A,'竜を1体召喚。自分の熱を最大20消費し、消費量×2の攻撃（最大40）。',(a,b)=>{summon(a,'dragon',1);hit(a,b,spend(a,'heat',20)*2);},'epic','payoff',['heat','attack']);
 add('summon','骨の玉座','🪑',5,D,'不死者を3体召喚。不死者1体につき盾6（最大72）。',(a,b)=>{summon(a,'undead',3);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*6);},'epic','defense',['shield']);
 add('summon','空の聖櫃','🏛️',3,X,'眷属を全て生贄にし、生贄1体につき最大HP+2（回復はしない・最大24）。',(a,b)=>{growMax(a,Math.min(spend(a,'minions',12)*2,24),false);},'epic','payoff',['sacrifice','maxhp']);
 add('summon','大蛇の調べ','🎵',4,S,'幻獣を3体召喚。眷属総数1体につき敵に毒2を与える（最大24）。',(a,b)=>{summon(a,'beast',3);gain(b,'poison',Math.min(summonCount(a),12)*2);},'epic','payoff',['poison']);
 add('summon','贄の雨','☔',5,S,'眷属を最大3体生贄にし、生贄1体につき敵に罪3を刻み、固定5ダメージ。',(a,b)=>{const k=spend(a,'minions',3);gain(b,'sin',k*3);force(b,k*5);},'epic','payoff',['sacrifice','sin','force']);
 add('summon','機械王の鼓動','⚙️',6,D,'機械兵を6体召喚。眷属総数1体につき盾4（最大48）。',(a,b)=>{summon(a,'machine',6);gain(a,'shield',Math.min(summonCount(a),12)*4);},'epic','defense',['shield']);
 add('summon','冥府の行進','🌑',6,S,'不死者を5体召喚。敵の罪を最大30消費し、消費量×3の固定ダメージ（最大90）。',(a,b)=>{summon(a,'undead',5);force(b,spend(b,'sin',30)*3);},'epic','payoff',['sin','force']);
 add('summon','火竜の饗宴','🔥',5,A,'竜を2体召喚。自分の熱を最大30消費し、消費量×2の攻撃（最大60）。',(a,b)=>{summon(a,'dragon',2);hit(a,b,spend(a,'heat',30)*2);},'epic','payoff',['heat','attack']);
 add('summon','荒野の騎行','🐎',3,A,'幻獣を2体召喚。眷属総数1体につき通常攻撃3（最大36）。',(a,b)=>{summon(a,'beast',2);hit(a,b,Math.min(summonCount(a),12)*3);},'epic','payoff',['attack']);
 add('summon','盟約の鐘','🔔',4,S,'精霊・幻獣・不死者を各2体召喚。敵に罪4を刻み、自分に予兆4を得る。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);gain(b,'sin',4);gain(a,'omen',4);},'epic','payoff',['sin','omen']);
 add('summon','生命の循環・改','♻️',4,S,'眷属を全て生贄にし、生贄1体につきHP4回復（最大48）と盾2（最大24）。',(a,b)=>{const k=spend(a,'minions',12);heal(a,k*4);gain(a,'shield',k*2);},'epic','payoff',['sacrifice','heal','shield']);
 add('summon','精霊の断罪','⚖️',4,A,'精霊を全て生贄にし、生贄1体につき敵の盾3を剥ぎ、通常攻撃2（最大24）。',(a,b)=>{const k=sacrifice(a,summonCount(a,'spirit'),'spirit');spend(b,'shield',k*3);hit(a,b,k*2);},'epic','payoff',['sacrifice','attack']);
 add('summon','覚醒の竜脈','🌋',4,S,'竜を1体召喚。眷属総数1体につき熱1を得る（最大12）。',(a,b)=>{summon(a,'dragon',1);gain(a,'heat',Math.min(summonCount(a),12));},'epic','engine',['heat']);
 add('summon','眷属の大演習','🎖️',6,S,'五種族の眷属を各1体召喚。眷属総数1体につき固定3ダメージ（最大36）。',(a,b)=>{for(const r of ['spirit','beast','undead','machine','dragon'])summon(a,r,1);force(b,Math.min(summonCount(a),12)*3);},'epic','payoff',['force']);

 // ---- legend 18 (cost 3-9) ----
 add('summon','百花の騎兵隊','🏇',5,S,'幻獣と機械兵を4体ずつ召喚。眷属総数1体につき固定3ダメージ（最大36）。',(a,b)=>{summon(a,'beast',4);summon(a,'machine',4);force(b,Math.min(summonCount(a),12)*3);},'legend','payoff',['force']);
 add('summon','不死王の凱旋','👑',6,S,'不死者を6体召喚。不死者数×3の固定ダメージ（最大36）と盾×2（最大24）。',(a,b)=>{summon(a,'undead',6);const n=Math.min(summonCount(a,'undead'),12);force(b,n*3);gain(a,'shield',n*2);},'legend','payoff',['force','shield']);
 add('summon','竜王の号令','🐉',7,S,'竜を3体召喚。竜1体につき盾4と熱1を得る（盾は最大48）。',(a,b)=>{summon(a,'dragon',3);const n=Math.min(summonCount(a,'dragon'),12);gain(a,'shield',n*4);gain(a,'heat',n);},'legend','payoff',['shield','heat']);
 add('summon','大聖堂の鐘声','🕊️',5,S,'精霊を6体召喚。HPを40回復し、精霊1体につき予兆1（最大12）。',(a,b)=>{summon(a,'spirit',6);heal(a,40);gain(a,'omen',Math.min(summonCount(a,'spirit'),12));},'legend','payoff',['heal','omen']);
 add('summon','幻獣王の狩猟・改','🦌',6,X,'幻獣を全て生贄にし、生贄1体につき通常攻撃10（最大120）。',(a,b)=>{hit(a,b,sacrifice(a,summonCount(a,'beast'),'beast')*10);},'legend','payoff',['sacrifice','attack']);
 add('summon','機械王の要塞','🏰',7,D,'機械兵を5体召喚。自分の現在の盾と同量の盾を得る（最大60）。',(a,b)=>{summon(a,'machine',5);gain(a,'shield',Math.min(a.shield,60));},'legend','defense',['shield']);
 add('summon','不死の大聖堂・極','⛪',5,D,'不死者を4体召喚。不死者1体につき盾5と裂隙2（最大60・24）。',(a,b)=>{summon(a,'undead',4);const n=Math.min(summonCount(a,'undead'),12);gain(a,'shield',n*5);gain(a,'rift',n*2);},'legend','defense',['shield','rift']);
 add('summon','竜の墓標','🪦',6,X,'竜を全て生贄にし、生贄1体につき敵に毒3と罪2を与える（最大36・24）。',(a,b)=>{const k=sacrifice(a,summonCount(a,'dragon'),'dragon');gain(b,'poison',k*3);gain(b,'sin',k*2);},'legend','payoff',['sacrifice','poison','sin']);
 add('summon','百鬼の大行進','👹',8,S,'不死者・幻獣・機械兵を各3体召喚。敵の盾を全て剥ぎ、眷属総数×2の固定ダメージ（最大24）。',(a,b)=>{summon(a,'undead',3);summon(a,'beast',3);summon(a,'machine',3);spend(b,'shield',b.shield);force(b,Math.min(summonCount(a),12)*2);},'legend','payoff',['shield','force']);
 add('summon','天空竜の降臨','🌤️',8,S,'竜を4体召喚。敵に熱を竜数×2（最大24）与える。',(a,b)=>{summon(a,'dragon',4);gain(b,'heat',Math.min(summonCount(a,'dragon'),12)*2);},'legend','payoff',['heat']);
 add('summon','夜の狩人団','🌙',7,S,'幻獣と不死者を3体ずつ召喚。敵の盾を最大60消費し、消費量の固定ダメージ。',(a,b)=>{summon(a,'beast',3);summon(a,'undead',3);force(b,spend(b,'shield',60));},'legend','payoff',['shield','force']);
 add('summon','骨竜の大聖餐','🦴',9,X,'眷属を全て生贄にし、生贄1体につき固定5ダメージ（最大60）と盾3（最大36）。',(a,b)=>{const k=spend(a,'minions',12);force(b,Math.min(k*5,60));gain(a,'shield',Math.min(k*3,36));},'legend','payoff',['sacrifice','force','shield']);
 add('summon','生贄の大祭壇・改','🕍',8,X,'眷属を全て生贄にし、生贄1体につき最大HP+2（回復はしない）と敵に毒2（最大24）。',(a,b)=>{const k=spend(a,'minions',12);growMax(a,k*2,false);gain(b,'poison',Math.min(k*2,24));},'legend','payoff',['sacrifice','maxhp','poison']);
 add('summon','五王の盟約','🏵️',9,S,'五種族の眷属を各2体召喚。眷属総数1体につき盾3と固定2ダメージ（最大36・24）。',(a,b)=>{for(const r of ['spirit','beast','undead','machine','dragon'])summon(a,r,2);const n=Math.min(summonCount(a),12);gain(a,'shield',n*3);force(b,n*2);},'legend','payoff',['shield','force']);
 add('summon','猛獣の大暴走','🐗',7,A,'幻獣を3体召喚。幻獣1体につき通常攻撃6（最大72）。',(a,b)=>{summon(a,'beast',3);hit(a,b,Math.min(summonCount(a,'beast'),12)*6);},'legend','payoff',['attack']);
 add('summon','精霊の祝祷','🙏',5,B,'精霊を5体召喚。精霊1体につき最大HP+3（回復はしない・最大36）。',(a,b)=>{summon(a,'spirit',5);growMax(a,Math.min(summonCount(a,'spirit'),12)*3,false);},'legend','support',['maxhp']);
 add('summon','罪の竜王','🐲',9,A,'竜を2体召喚。竜1体につき通常攻撃5（最大60）。敵の罪を最大30消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{summon(a,'dragon',2);hit(a,b,Math.min(summonCount(a,'dragon'),12)*5);force(b,spend(b,'sin',30)*2);},'legend','payoff',['sin','attack','force']);
 add('summon','眷属再臨の儀','🌀',9,X,'眷属を全て生贄にし、生贄1体につき固定3ダメージ（最大36）。生贄数の半分（最大6）の精霊を召喚する。',(a,b)=>{const k=spend(a,'minions',12);force(b,k*3);summon(a,'spirit',Math.min(Math.floor(k/2),6));},'legend','engine',['sacrifice','force','summon']);

 // ---- mythic 5 (LR, cost 8-12) ----
 add('summon','五王の総攻撃','👑',12,S,'五種族を各3体召喚（合計12体まで）。眷属総数1体につき固定5ダメージ（最大60）。',(a,b)=>{for(const r of ['spirit','beast','undead','machine','dragon'])summon(a,r,3);force(b,Math.min(summonCount(a),12)*5);},'mythic','payoff',['summon','force']);
 add('summon','万魔の大行進・改','🌌',10,S,'幻獣・不死者・竜を各4体召喚。眷属総数×5の固定ダメージ（最大60）。敵の罪を最大30消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{summon(a,'beast',4);summon(a,'undead',4);summon(a,'dragon',4);force(b,Math.min(summonCount(a),12)*5);force(b,spend(b,'sin',30)*2);},'mythic','payoff',['sin','force']);
 add('summon','贄神の大爆発','🌋',11,X,'眷属を全て生贄にし、生贄1体につき固定10ダメージ（最大120）。盾を生贄数×3得る（最大36）。',(a,b)=>{const k=spend(a,'minions',12);force(b,k*10);gain(a,'shield',Math.min(k*3,36));},'mythic','payoff',['sacrifice','force','shield']);
 add('summon','赤竜王の降臨','🐉',10,S,'竜を6体召喚。竜1体につき通常攻撃5（最大60）。自分の熱を最大40消費し、消費量×2の固定ダメージ（最大80）。',(a,b)=>{summon(a,'dragon',6);hit(a,b,Math.min(summonCount(a,'dragon'),12)*5);force(b,spend(a,'heat',40)*2);},'mythic','payoff',['heat','attack','force']);
 add('summon','大死王の葬送','💀',8,X,'不死者を全て生贄にし、生贄1体につき最大HP+4（回復はしない・最大48）と敵に負債2（最大24）。',(a,b)=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');growMax(a,k*4,false);gain(b,'debt',k*2);},'mythic','payoff',['sacrifice','maxhp','debt']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
