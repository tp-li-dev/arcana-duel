/* 百花繚乱篇 ファイル3 (slayer): 100 cards. 終盤の切り札・降臨・召喚と大技（神を討つ降臨、五種族の召喚と神罰の同時発動、罪の全消費大爆発）.
 * Theme 'slayer' (罪 = sin is the main resource; 眷属 summons are the second resource). edition 'wave'.
 * Rarity split: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5. Costs follow docs/wave-spec.md.
 * Only CONTRACT.md helpers and fixed integer formulas. No recursion, no new fighter fields, no U type.
 * Every variable term is capped in the description. Fixed damage per card <=120, normal attack caps stated.
 * Race-only sacrifices cap n at that race's count first (CONTRACT: preference falls back to other races otherwise).
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('slayer','罪の篝火・改','🔥',0,S,'敵に罪1を刻む。',(a,b)=>{gain(b,'sin',1);},'normal','setup',['sin']);
 add('slayer','審問の号令','📯',1,S,'敵に罪2を刻み、精霊を1体召喚する。',(a,b)=>{gain(b,'sin',2);summon(a,'spirit',1);},'normal','setup',['sin','summon']);
 add('slayer','精霊の灯し・改','🕯️',1,S,'精霊を1体召喚し、HPを2回復する。',(a,b)=>{summon(a,'spirit',1);heal(a,2);},'normal','setup',['summon','heal']);
 add('slayer','幻獣の足跡','🐾',1,S,'幻獣を2体召喚する。',(a,b)=>{summon(a,'beast',2);},'normal','setup',['summon']);
 add('slayer','不死者の目覚め','💀',2,S,'不死者を2体召喚し、盾2を得る。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',2);},'normal','setup',['summon','shield']);
 add('slayer','機械兵の歯車','⚙️',2,D,'機械兵を1体召喚し、盾3を得る。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',3);},'normal','setup',['summon','shield']);
 add('slayer','竜の幼卵','🥚',3,S,'竜を1体召喚し、敵に罪2を刻む。',(a,b)=>{summon(a,'dragon',1);gain(b,'sin',2);},'normal','setup',['summon','sin']);
 add('slayer','供物の契り','🏺',1,S,'眷属を1体生贄にし、生贄1体につき罪3を得る。',(a,b)=>{const k=sacrifice(a,1);gain(a,'sin',k*3);},'normal','support',['sacrifice','sin']);
 add('slayer','罪人の祈り','🙏',0,S,'罪1を得て、1枚引く。',(a,b)=>{gain(a,'sin',1);draw(a,1);},'normal','setup',['sin','draw']);
 add('slayer','刃の審判','🗡️',2,A,'敵の罪1につき1ダメージ（最大10）の通常攻撃。',(a,b)=>{hit(a,b,Math.min(b.sin,10));},'normal','payoff',['sin','attack']);
 add('slayer','降臨の前触れ・改','🌠',1,B,'攻撃力+2。',(a,b)=>{gain(a,'power',2);},'normal','support',['power']);
 add('slayer','罪の供物台','🕍',2,D,'自分の罪を最大5消費し、消費量×3の盾を得る（最大15）。',(a,b)=>{const s=spend(a,'sin',5);gain(a,'shield',s*3);},'normal','payoff',['sin','shield']);
 add('slayer','咎の一閃','⚔️',1,A,'敵の罪を最大6消費し、5＋消費量×2の通常攻撃（最大17）。',(a,b)=>{const s=spend(b,'sin',6);hit(a,b,5+s*2);},'normal','payoff',['sin','attack']);
 add('slayer','祈祷の鐘','🔔',2,S,'眷属1体につきHP2回復（眷属12体まで、最大24）。',(a,b)=>{heal(a,Math.min(summonCount(a),12)*2);},'normal','payoff',['summon','heal']);
 add('slayer','血濡れの盟約','🩸',0,X,'自分のHPを5払い、払った量と同じ罪を得る。',(a,b)=>{const p=payLife(a,5);gain(a,'sin',p);},'normal','setup',['lifecost','sin']);
 add('slayer','召喚の残響','🎶',2,D,'眷属の総数1体につき盾2（眷属12体まで、最大24）。',(a,b)=>{gain(a,'shield',Math.min(summonCount(a),12)*2);},'normal','payoff',['summon','shield']);
 add('slayer','覚醒の残り火','🔥',3,A,'自分の罪を最大30消費し、消費量×2の通常攻撃（最大60）。',(a,b)=>{const s=spend(a,'sin',30);hit(a,b,s*2);},'normal','payoff',['sin','attack']);
 add('slayer','魔獣の突進','🐗',3,A,'幻獣を2体召喚し、通常攻撃8。',(a,b)=>{summon(a,'beast',2);hit(a,b,8);},'normal','support',['summon','attack']);
 add('slayer','神罰の残滓','✨',1,S,'敵の盾を最大10消費し、消費量と同じ固定ダメージ。',(a,b)=>{force(b,spend(b,'shield',10));},'normal','payoff',['shield','force']);
 add('slayer','臆病な巡礼','🧭',0,D,'盾4を得る。',(a,b)=>{gain(a,'shield',4);},'normal','setup',['shield']);
 add('slayer','竜鱗の護り','🐉',2,D,'竜を1体召喚し、盾4を得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'shield',4);},'normal','support',['summon','shield']);
 add('slayer','石の霊廟','🗿',3,D,'不死者を2体召喚し、HPを5回復する。',(a,b)=>{summon(a,'undead',2);heal(a,5);},'normal','support',['summon','heal']);
 add('slayer','審判の矢','🏹',3,A,'通常攻撃8＋敵の罪1につき2（罪は6まで、最大20）。',(a,b)=>{hit(a,b,8+Math.min(b.sin,6)*2);},'normal','payoff',['sin','attack']);
 add('slayer','獣肉の供え','🍖',1,S,'幻獣がいれば1体を生贄にし、固定6ダメージ。',(a,b)=>{const d=Math.min(summonCount(a,'beast'),1);const k=d?sacrifice(a,d,'beast'):0;force(b,k*6);},'normal','payoff',['summon','force']);
 add('slayer','罪人の枷','⛓️',2,S,'敵に罪4を刻み、HPを3回復する。',(a,b)=>{gain(b,'sin',4);heal(a,3);},'normal','setup',['sin','heal']);
 add('slayer','聖誓の盾','🛡️',2,D,'自分の罪を全て消費し、消費量の盾を得る（最大30）。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'sin',a.sin),30));},'normal','payoff',['sin','shield']);
 add('slayer','眷属の陣','🪄',2,S,'眷属が2体以上なら盾10。そうでなければ幻獣を1体召喚する。',(a,b)=>{if(summonCount(a)>=2)gain(a,'shield',10);else summon(a,'beast',1);},'normal','support',['summon','shield']);
 add('slayer','神殺しの見習い','🧒',3,S,'敵に罪3を刻み、不死者を1体召喚して1枚引く。',(a,b)=>{gain(b,'sin',3);summon(a,'undead',1);draw(a,1);},'normal','setup',['sin','summon','draw']);

 // ---- rare 27 (cost 0-4) ----
 add('slayer','降臨の儀式・改','🕯️',4,S,'竜を2体・不死者を2体召喚し、敵に罪4を刻む。',(a,b)=>{summon(a,'dragon',2);summon(a,'undead',2);gain(b,'sin',4);},'rare','setup',['summon','sin']);
 add('slayer','神を討つ祝詞','📜',3,A,'敵の罪を全て消費し、消費量×2の通常攻撃（最大60）。',(a,b)=>{const s=spend(b,'sin',b.sin);hit(a,b,Math.min(s,30)*2);},'rare','payoff',['sin','attack']);
 add('slayer','五種の聖域','🏛️',4,D,'五種族を各1体召喚し、盾20を得る。',(a,b)=>{summon(a,'spirit',1);summon(a,'beast',1);summon(a,'undead',1);summon(a,'machine',1);summon(a,'dragon',1);gain(a,'shield',20);},'rare','support',['summon','shield']);
 add('slayer','血盟の献上','🩸',2,S,'眷属を1体生贄にする。生贄がいればHPを10回復し、罪2を得る。',(a,b)=>{const k=sacrifice(a,1);if(k){heal(a,10);gain(a,'sin',2);}},'rare','payoff',['sacrifice','heal','sin']);
 add('slayer','罪喰いの宴','🍷',2,X,'自分の罪を全て消費し、消費量だけHPを回復（最大30）。',(a,b)=>{heal(a,Math.min(spend(a,'sin',a.sin),30));},'rare','payoff',['sin','heal']);
 add('slayer','竜王の招来','🐲',4,S,'竜を2体召喚し、敵に罪を竜の総数×2刻む（最大20）。',(a,b)=>{summon(a,'dragon',2);gain(b,'sin',Math.min(summonCount(a,'dragon')*2,20));},'rare','payoff',['summon','sin']);
 add('slayer','審問の鎖','⛓️',1,A,'通常攻撃6＋敵の罪1につき1（最大10）。',(a,b)=>{hit(a,b,6+Math.min(b.sin,10));},'rare','setup',['sin','attack']);
 add('slayer','獣王の狩り','🦁',2,A,'幻獣がいれば1体を生贄にし、敵の盾を最大20消費して同量の固定ダメージ。',(a,b)=>{const d=Math.min(summonCount(a,'beast'),1);if(d)sacrifice(a,d,'beast');force(b,spend(b,'shield',20));},'rare','payoff',['summon','shield','force']);
 add('slayer','神殺しの烙印刃','🗡️',3,A,'敵の罪を最大5消費し、消費量×4の通常攻撃（最大20）。',(a,b)=>{hit(a,b,spend(b,'sin',5)*4);},'rare','payoff',['sin','attack']);
 add('slayer','機械兵の大号令','⚙️',3,D,'機械兵を3体召喚し、機械兵1体につき盾4（最大12体で48）。',(a,b)=>{summon(a,'machine',3);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*4);},'rare','payoff',['summon','shield']);
 add('slayer','死霊の帳','🕸️',2,D,'不死者を1体召喚し、不死者1体につき盾3（最大12体で36）。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*3);},'rare','payoff',['summon','shield']);
 add('slayer','罪の転嫁','🔁',3,A,'自分の罪を全て消費し、その量を敵の罪として刻む。消費量の通常攻撃（最大20）。',(a,b)=>{const s=spend(a,'sin',a.sin);gain(b,'sin',s);hit(a,b,Math.min(s,20));},'rare','payoff',['sin','attack']);
 add('slayer','精霊の聖歌','🎵',1,S,'精霊を2体召喚し、精霊1体につきHP3回復（最大12体で36）。',(a,b)=>{summon(a,'spirit',2);heal(a,Math.min(summonCount(a,'spirit'),12)*3);},'rare','setup',['summon','heal']);
 add('slayer','竜の火口・改','🌋',2,S,'竜を1体召喚し、熱2を得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'heat',2);},'rare','setup',['summon','heat']);
 add('slayer','不死の契約・真','📃',2,S,'自分の罪を全て消費し、消費量の数だけ不死者を召喚する（最大6体）。',(a,b)=>{summon(a,'undead',Math.min(spend(a,'sin',a.sin),6));},'rare','payoff',['sin','summon']);
 add('slayer','幻獣の群れ','🐺',2,S,'幻獣を2体召喚し、幻獣1体につき固定3ダメージ（最大12体で36）。',(a,b)=>{summon(a,'beast',2);force(b,Math.min(summonCount(a,'beast'),12)*3);},'rare','payoff',['summon','force']);
 add('slayer','断罪の鐘撞き','🔔',4,A,'通常攻撃10＋敵の罪1につき固定1（最大20）。',(a,b)=>{hit(a,b,10);force(b,Math.min(b.sin,20));},'rare','payoff',['sin','attack','force']);
 add('slayer','降臨の代償','💔',0,S,'自分のHPを10払い、罪を10得る。',(a,b)=>{gain(a,'sin',payLife(a,10));},'rare','setup',['lifecost','sin']);
 add('slayer','聖竜の眼','👁️',3,B,'竜を1体召喚し、攻撃力+4。',(a,b)=>{summon(a,'dragon',1);gain(a,'power',4);},'rare','support',['summon','power']);
 add('slayer','最後の審判鈴','🛎️',4,S,'敵の盾を全て消費し、消費量の固定ダメージ（最大60）。',(a,b)=>{force(b,Math.min(spend(b,'shield',b.shield),60));},'rare','payoff',['shield','force']);
 add('slayer','神器の招来','🏺',3,S,'機械兵を2体・精霊を2体召喚し、盾10を得る。',(a,b)=>{summon(a,'machine',2);summon(a,'spirit',2);gain(a,'shield',10);},'rare','support',['summon','shield']);
 add('slayer','審判の蜜酒','🍯',1,S,'罪を3得て、HPを5回復する。',(a,b)=>{gain(a,'sin',3);heal(a,5);},'rare','setup',['sin','heal']);
 add('slayer','眷属の大騒ぎ','🎉',4,S,'眷属を最大12体生贄にし、生贄1体につき固定5ダメージ（最大60）。',(a,b)=>{const k=sacrifice(a,Math.min(a.minions,12));force(b,Math.min(k,12)*5);},'rare','payoff',['sacrifice','force']);
 add('slayer','召喚の共鳴','🔮',3,S,'眷属1体につき罪1を得る（眷属12体まで）。',(a,b)=>{gain(a,'sin',Math.min(a.minions,12));},'rare','payoff',['summon','sin']);
 add('slayer','竜の逆鱗・真','🔥',4,A,'竜がいれば1体を生贄にし、通常攻撃30。',(a,b)=>{const d=Math.min(summonCount(a,'dragon'),1);if(d&&sacrifice(a,d,'dragon'))hit(a,b,30);},'rare','payoff',['summon','attack']);
 add('slayer','罪人の裁き','👨‍⚖️',2,A,'敵の罪を最大10消費し、消費量×3＋4の通常攻撃（最大34）。',(a,b)=>{hit(a,b,4+spend(b,'sin',10)*3);},'rare','payoff',['sin','attack']);
 add('slayer','祓いの大炎','🔥',4,S,'敵の熱を最大20消費し、消費量×4の固定ダメージ（最大80）。',(a,b)=>{force(b,spend(b,'heat',20)*4);},'rare','payoff',['heat','force']);

 // ---- epic 22 (cost 1-6) ----
 add('slayer','神を討つ降臨','☄️',6,S,'竜を3体・不死者を2体召喚。敵の罪を最大40消費し、消費量×3の固定ダメージ（最大120）。',(a,b)=>{summon(a,'dragon',3);summon(a,'undead',2);force(b,spend(b,'sin',40)*3);},'epic','payoff',['summon','sin','force']);
 add('slayer','五神降臨の鐘','🔔',6,S,'五種族を各2体召喚。眷属総数1体につき固定6ダメージ（眷属12体まで、最大72）。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);summon(a,'machine',2);summon(a,'dragon',2);force(b,Math.min(summonCount(a),12)*6);},'epic','payoff',['summon','force']);
 add('slayer','罪の大審判','⚖️',5,A,'敵の罪を最大25消費し、消費量×4の通常攻撃（最大100）。',(a,b)=>{hit(a,b,spend(b,'sin',25)*4);},'epic','payoff',['sin','attack']);
 add('slayer','竜の終焉','🐉',5,S,'竜を最大10体生贄にし、生贄1体につき固定12ダメージ（最大120）。',(a,b)=>{const d=Math.min(summonCount(a,'dragon'),10);const k=d?sacrifice(a,d,'dragon'):0;force(b,k*12);},'epic','payoff',['summon','force']);
 add('slayer','幻獣の大狩猟','🦌',4,A,'幻獣を3体召喚し、幻獣1体につき通常攻撃8（幻獣12体まで、最大96）。',(a,b)=>{summon(a,'beast',3);hit(a,b,Math.min(summonCount(a,'beast'),12)*8);},'epic','payoff',['summon','attack']);
 add('slayer','聖霊の大天蓋','☁️',4,D,'精霊を3体召喚し、精霊1体につきHP4回復（精霊12体まで、最大48）。',(a,b)=>{summon(a,'spirit',3);heal(a,Math.min(summonCount(a,'spirit'),12)*4);},'epic','payoff',['summon','heal']);
 add('slayer','死神の晩餐','🍽️',5,S,'不死者を4体召喚。敵の罪を最大40消費し、消費量×2の固定ダメージ（最大80）。',(a,b)=>{summon(a,'undead',4);force(b,spend(b,'sin',40)*2);},'epic','payoff',['summon','sin','force']);
 add('slayer','機械兵の要塞','🏰',3,D,'機械兵を4体召喚し、機械兵1体につき盾6（最大12体で72）。',(a,b)=>{summon(a,'machine',4);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*6);},'epic','payoff',['summon','shield']);
 add('slayer','神殺しの終列','🌑',6,A,'眷属を全て生贄にし、生贄1体につき固定5ダメージ（最大60）。通常攻撃10。',(a,b)=>{const k=sacrifice(a,a.minions);force(b,Math.min(k,12)*5);hit(a,b,10);},'epic','payoff',['sacrifice','force','attack']);
 add('slayer','罪濡れの大斧','🪓',4,A,'自分の罪を最大60消費し、消費量の通常攻撃。消費量の半分（切り捨て）を敵に罪として刻む。',(a,b)=>{const s=spend(a,'sin',60);hit(a,b,s);gain(b,'sin',Math.floor(s/2));},'epic','payoff',['sin','attack']);
 add('slayer','竜の大顎・改','🦖',5,A,'竜がいれば1体を生贄にし、通常攻撃25＋残った竜1体につき5（竜12体まで、最大85）。',(a,b)=>{const d=Math.min(summonCount(a,'dragon'),1);if(d)sacrifice(a,d,'dragon');hit(a,b,25+Math.min(summonCount(a,'dragon'),12)*5);},'epic','payoff',['summon','attack']);
 add('slayer','審問官の大鐘','🔔',4,S,'敵に罪10を刻み、敵の罪を最大30消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{gain(b,'sin',10);force(b,spend(b,'sin',30)*2);},'epic','payoff',['sin','force']);
 add('slayer','召喚の大交響','🎼',5,S,'五種族を各1体召喚し、眷属総数1体につき盾5（眷属12体まで、最大60）。',(a,b)=>{summon(a,'spirit',1);summon(a,'beast',1);summon(a,'undead',1);summon(a,'machine',1);summon(a,'dragon',1);gain(a,'shield',Math.min(summonCount(a),12)*5);},'epic','payoff',['summon','shield']);
 add('slayer','祈りの大杯','🏆',4,S,'自分の罪を最大100消費し、消費量の半分（切り捨て、最大50）だけHPを回復する。',(a,b)=>{heal(a,Math.min(Math.floor(spend(a,'sin',100)/2),50));},'epic','payoff',['sin','heal']);
 add('slayer','大罪の顕現','😈',6,S,'敵に罪20を刻み、眷属を全て生贄にし、生贄1体につき固定6ダメージ（最大72）。',(a,b)=>{gain(b,'sin',20);const k=sacrifice(a,a.minions);force(b,Math.min(k,12)*6);},'epic','payoff',['sin','sacrifice','force']);
 add('slayer','死者の帰還','⚰️',3,S,'捨て札を最大2枚手札に戻し、不死者を2体召喚する。',(a,b)=>{recover(a,2);summon(a,'undead',2);},'epic','support',['recover','summon']);
 add('slayer','終局の鎖','⛓️',5,A,'敵の罪を最大30消費し、消費量×3の通常攻撃（最大90）。',(a,b)=>{hit(a,b,spend(b,'sin',30)*3);},'epic','payoff',['sin','attack']);
 add('slayer','魂の香炉','🪔',2,S,'精霊を2体召喚し、罪2を得る。',(a,b)=>{summon(a,'spirit',2);gain(a,'sin',2);},'epic','setup',['summon','sin']);
 add('slayer','神域の盾','🛡️',4,D,'自分の罪を最大40消費し、消費量×3の盾を得る（最大120）。',(a,b)=>{gain(a,'shield',spend(a,'sin',40)*3);},'epic','payoff',['sin','shield']);
 add('slayer','雷鳴の竜騎','⚡',5,A,'竜を2体召喚し、通常攻撃20＋竜1体につき4（竜12体まで、最大68）。',(a,b)=>{summon(a,'dragon',2);hit(a,b,20+Math.min(summonCount(a,'dragon'),12)*4);},'epic','payoff',['summon','attack']);
 add('slayer','不滅の炉・改','🔥',4,S,'不死者を3体召喚し、熱3を得る。',(a,b)=>{summon(a,'undead',3);gain(a,'heat',3);},'epic','support',['summon','heat']);
 add('slayer','眷属の奉納','🙇',3,S,'眷属を最大3体生贄にし、生贄1体につきHP8回復と罪2を得る。',(a,b)=>{const k=sacrifice(a,3);heal(a,k*8);gain(a,'sin',k*2);},'epic','payoff',['sacrifice','heal','sin']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('slayer','神殺しの大降臨','✴️',9,S,'竜2・不死者2・精霊2体を召喚。敵の罪を最大40消費し、消費量×3の固定ダメージ（最大120）。',(a,b)=>{summon(a,'dragon',2);summon(a,'undead',2);summon(a,'spirit',2);force(b,spend(b,'sin',40)*3);},'legend','payoff',['summon','sin','force']);
 add('slayer','七星の審判','🌠',8,A,'眷属を全て生贄にし、生贄1体につき固定4ダメージ（最大48）。敵の罪を最大20消費し、消費量×2の通常攻撃（最大40）。',(a,b)=>{const k=sacrifice(a,a.minions);force(b,Math.min(k,12)*4);hit(a,b,spend(b,'sin',20)*2);},'legend','payoff',['sacrifice','sin','attack']);
 add('slayer','神々の墓標','🪦',7,D,'不死者を5体召喚し、不死者1体につき盾5（最大60）。HPを10回復する。',(a,b)=>{summon(a,'undead',5);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*5);heal(a,10);},'legend','payoff',['summon','shield','heal']);
 add('slayer','竜神の咆哮','🐲',8,A,'竜を3体召喚し、竜1体につき通常攻撃10（竜8体まで、最大80）。',(a,b)=>{summon(a,'dragon',3);hit(a,b,Math.min(summonCount(a,'dragon'),8)*10);},'legend','payoff',['summon','attack']);
 add('slayer','罪喰らいの聖鎌','⚔️',6,A,'敵の罪を最大40消費し、消費量×2の通常攻撃（最大80）。',(a,b)=>{hit(a,b,spend(b,'sin',40)*2);},'legend','payoff',['sin','attack']);
 add('slayer','鋼鉄の天蓋','🏯',7,D,'機械兵を4体召喚し、機械兵1体につき盾8（最大12体で96）。',(a,b)=>{summon(a,'machine',4);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*8);},'legend','payoff',['summon','shield']);
 add('slayer','聖霊の終曲','🎶',6,S,'精霊を5体召喚し、精霊1体につきHP6回復（精霊12体まで、最大72）。',(a,b)=>{summon(a,'spirit',5);heal(a,Math.min(summonCount(a,'spirit'),12)*6);},'legend','payoff',['summon','heal']);
 add('slayer','獣王の大号令','🦁',6,S,'幻獣を5体召喚し、幻獣1体につき固定5ダメージ（幻獣12体まで、最大60）。',(a,b)=>{summon(a,'beast',5);force(b,Math.min(summonCount(a,'beast'),12)*5);},'legend','payoff',['summon','force']);
 add('slayer','罪の大鐘楼','🔔',5,S,'敵に罪15を刻み、敵の罪を最大60消費し、消費量×2の固定ダメージ（最大120）。',(a,b)=>{gain(b,'sin',15);force(b,spend(b,'sin',60)*2);},'legend','payoff',['sin','force']);
 add('slayer','神殺しの軍神','🏇',7,A,'幻獣を2体召喚。眷属総数1体につき通常攻撃6（眷属12体まで、最大72）。',(a,b)=>{summon(a,'beast',2);hit(a,b,Math.min(a.minions,12)*6);},'legend','payoff',['summon','attack']);
 add('slayer','死者の王冠','👑',8,S,'捨て札を最大5枚手札に戻し、不死者を5体召喚する。',(a,b)=>{recover(a,5);summon(a,'undead',5);},'legend','payoff',['recover','summon']);
 add('slayer','血の降臨台','🩸',6,S,'自分のHPを最大50払い、払った量×2の固定ダメージ（最大100）。払った量と同じ罪を敵に刻む。',(a,b)=>{const p=payLife(a,50);force(b,p*2);gain(b,'sin',p);},'legend','payoff',['lifecost','force','sin']);
 add('slayer','機械仕掛けの審判','⚙️',5,A,'機械兵を2体召喚。敵の盾を最大60消費し、消費量の固定ダメージ。通常攻撃10。',(a,b)=>{summon(a,'machine',2);force(b,spend(b,'shield',60));hit(a,b,10);},'legend','payoff',['summon','shield','force']);
 add('slayer','神を殺す水晶','💎',4,X,'敵の罪を全て消費し、消費量の固定ダメージ（最大60）。自分の罪を5得る。',(a,b)=>{const s=spend(b,'sin',b.sin);force(b,Math.min(s,60));gain(a,'sin',5);},'legend','payoff',['sin','force']);
 add('slayer','竜王の大宴','🍖',9,S,'竜を4体召喚し、眷属総数1体につき固定6ダメージ（眷属12体まで、最大72）。',(a,b)=>{summon(a,'dragon',4);force(b,Math.min(summonCount(a),12)*6);},'legend','payoff',['summon','force']);
 add('slayer','罪の聖櫃','🗃️',7,D,'自分の罪を最大60消費し、消費量×2の盾を得る（最大120）。',(a,b)=>{gain(a,'shield',spend(a,'sin',60)*2);},'legend','payoff',['sin','shield']);
 add('slayer','幻影の大聖堂','🕍',6,D,'精霊2体・不死者2体・機械兵2体を召喚し、盾20を得て、HPを20回復する。',(a,b)=>{summon(a,'spirit',2);summon(a,'undead',2);summon(a,'machine',2);gain(a,'shield',20);heal(a,20);},'legend','payoff',['summon','shield','heal']);
 add('slayer','星墜の聖騎士','☄️',8,A,'眷属を全て生贄にし、生贄1体につき通常攻撃9（最大108）。',(a,b)=>{const k=sacrifice(a,a.minions);hit(a,b,Math.min(k,12)*9);},'legend','payoff',['sacrifice','attack']);

 // ---- mythic (LR) 5 (cost 7-12) ----
 add('slayer','天墜の神殺し','🌟',12,A,'眷属を全て生贄にし、生贄1体につき固定6ダメージ（最大72）。敵の罪を最大20消費し、消費量×3の固定ダメージ（最大60）。',(a,b)=>{const k=sacrifice(a,a.minions);force(b,Math.min(k,12)*6);force(b,spend(b,'sin',20)*3);},'mythic','payoff',['sacrifice','sin','force']);
 add('slayer','神殺しの降臨祭','🎆',10,S,'五種族を各2体召喚。眷属総数1体につき固定4ダメージ（眷属12体まで、最大48）。敵の罪を最大30消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);summon(a,'machine',2);summon(a,'dragon',2);force(b,Math.min(summonCount(a),12)*4);force(b,spend(b,'sin',30)*2);},'mythic','payoff',['summon','sin','force']);
 add('slayer','星墜の聖竜王','🐉',11,S,'竜を4体召喚。竜1体につき固定8ダメージ（竜12体まで、最大96）。',(a,b)=>{summon(a,'dragon',4);force(b,Math.min(summonCount(a,'dragon'),12)*8);},'mythic','payoff',['summon','force']);
 add('slayer','終焉の大鐘','🔔',12,S,'自分のHPを最大60払い、払った量×2の固定ダメージ（最大120）。払った量だけ最大HPを増やす（回復はしない）。',(a,b)=>{const p=payLife(a,60);force(b,p*2);growMax(a,p,false);},'mythic','payoff',['lifecost','force','maxhp']);
 add('slayer','神話の大葬列','⚰️',7,S,'不死者を4体・精霊を4体召喚。眷属総数1体につき盾4（眷属12体まで、最大48）。眷属12体までの数×2のHPを回復（最大24）。',(a,b)=>{summon(a,'undead',4);summon(a,'spirit',4);gain(a,'shield',Math.min(summonCount(a),12)*4);heal(a,Math.min(summonCount(a),12)*2);},'mythic','payoff',['summon','shield','heal']);

 if(cards.length-start!==100)throw Error('百花繚乱篇(slayer-3)の登録数を確認してください: '+(cards.length-start));
}
