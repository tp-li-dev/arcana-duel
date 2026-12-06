/* 百花繚乱篇 cards-w-rift-3.js: 100 cards (rift 裂隙, file 3). edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技（裂隙の大崩壊、異界の眷属の大量召喚、全てを除外して放つ一撃）。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Only CONTRACT.md helpers and fixed integer formulas.
 * Every variable term is capped in the description. Fixed damage per card stays <=144 (mythic only).
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- mythic 5 (cost 11-12) ----
 add('rift','裂隙の大崩壊','🌋',12,S,'自分の裂隙を全て消費（最大18）。消費量×8の固定ダメージ（最大144）。消費量と同じ盾。',(a,b)=>{const k=spend(a,'rift',a.rift);const m=Math.min(k,18);force(b,m*8);gain(a,'shield',m);},'mythic','payoff',['rift','force','shield']);
 add('rift','異界の眷属大行軍','🌌',11,S,'精霊・幻獣・竜・不死者・機械兵を各2体召喚。眷属総数×3の固定ダメージ（12体まで、最大36）。裂隙3。',(a,b)=>{for(const r of ['spirit','beast','dragon','undead','machine'])summon(a,r,2);force(b,Math.min(summonCount(a),12)*3);gain(a,'rift',3);},'mythic','payoff',['summon','force','rift']);
 add('rift','全てを除外して放つ一撃','☄️',11,A,'手札を全て除外し、除外1枚につき裂隙1。除外枚数×10の固定ダメージ（12枚まで、最大120）。',(a,b)=>{const n=toss(a,9,true);gain(a,'rift',n);force(b,Math.min(n,12)*10);},'mythic','payoff',['exile','rift','force']);
 add('rift','次元と炎の終曲','🔥',12,S,'自分の裂隙と熱を全て消費。合計1につき固定4ダメージ（合計30まで、最大120）。半分（最大15）だけ最大HPを増やす（回復なし）。',(a,b)=>{const r=spend(a,'rift',a.rift),h=spend(a,'heat',a.heat);const t=r+h;force(b,Math.min(t,30)*4);growMax(a,Math.min(Math.floor(t/2),15),false);},'mythic','payoff',['rift','heat','force','maxhp']);
 add('rift','深淵の扉','🚪',12,S,'自分の山札を全て除外し、除外1枚につき裂隙1（最大40）。裂隙を全て消費し、消費量×3の固定ダメージ（最大120）。',(a,b)=>{const n=mill(a,a.deck.length,true);gain(a,'rift',Math.min(n,40));const k=spend(a,'rift',a.rift);force(b,Math.min(k,40)*3);},'mythic','payoff',['exile','rift','force']);

 // ---- legend 18 (cost 3-9) ----
 add('summon','次元の大召喚','🌀',9,S,'精霊・幻獣・不死者を各2体召喚。裂隙を3得る。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);gain(a,'rift',3);},'legend','payoff',['summon','rift']);
 add('rift','境界の書庫王','📚',7,S,'山札の上5枚を除外。除外1枚につき裂隙2と盾2。',(a,b)=>{const n=mill(a,5,true);gain(a,'rift',n*2);gain(a,'shield',n*2);},'legend','setup',['exile','rift','shield']);
 add('grave','空虚の号令','🕳️',6,A,'手札を2枚まで除外。除外1枚につき盾6と裂隙1を得る。',(a,b)=>{const n=toss(a,2,true);gain(a,'shield',n*6);gain(a,'rift',n);},'legend','setup',['exile','shield','rift']);
 add('rift','裂隙の大祭','🎆',8,S,'自分の裂隙を最大10消費。消費量×6の固定ダメージ（最大60）と、消費量の半分の回復（最大5）。',(a,b)=>{const k=spend(a,'rift',10);force(b,k*6);heal(a,Math.min(Math.floor(k/2),5));},'legend','payoff',['rift','force','heal']);
 add('summon','不死の総督','👑',7,S,'不死者を4体召喚。不死者1体につき盾5（12体まで、最大60）。',(a,b)=>{summon(a,'undead',4);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*5);},'legend','payoff',['summon','shield']);
 add('summon','竜の残響','🐲',9,S,'竜を3体召喚。眷属総数1体につき固定4ダメージ（12体まで、最大48）。',(a,b)=>{summon(a,'dragon',3);force(b,Math.min(summonCount(a),12)*4);},'legend','payoff',['summon','force']);
 add('rift','異界の嵐','🌪️',6,A,'敵の盾を全て消費し、消費量の固定ダメージ（最大80）。消費量と同じ裂隙を得る（最大20）。',(a,b)=>{const s=spend(b,'shield',b.shield);force(b,Math.min(s,80));gain(a,'rift',Math.min(s,20));},'legend','payoff',['shield','force','rift']);
 add('grave','時間の逆流','⏪',5,S,'捨て札から2枚、除外札から2枚まで手札へ戻す。裂隙を2得る。',(a,b)=>{recover(a,2,'discard');recover(a,2,'exile');gain(a,'rift',2);},'legend','engine',['recover','rift']);
 add('rift','鏡の反逆','🪞',4,D,'盾20。敵の裂隙を全て消費し、消費量×3の盾（最大60）。',(a,b)=>{gain(a,'shield',20);const k=spend(b,'rift',b.rift);gain(a,'shield',Math.min(k,20)*3);},'legend','defense',['shield','rift']);
 add('grave','忘れられた王','🫅',8,B,'除外札1枚につき攻撃力1（最大10）。裂隙2を得る。',(a,b)=>{gain(a,'power',Math.min(a.exile.length,10));gain(a,'rift',2);},'legend','payoff',['exile','power','rift']);
 add('grave','大渦の口','🌀',5,X,'山札を10枚除外し、除外1枚につき裂隙1。その後、盾10。',(a,b)=>{const n=mill(a,10,true);gain(a,'rift',n);gain(a,'shield',10);},'legend','setup',['exile','rift','shield']);
 add('rift','深淵の王冠','👑',9,S,'自分の裂隙と負債を全て消費。合計×3の固定ダメージ（合計40まで、最大120）。',(a,b)=>{const t=spend(a,'rift',a.rift)+spend(a,'debt',a.debt);force(b,Math.min(t,40)*3);},'legend','payoff',['rift','debt','force']);
 add('rift','裂け目の押し付け','🧷',7,S,'敵に裂隙5を押し付け、敵の裂隙を全て消費。消費量×3の固定ダメージ（最大90）。',(a,b)=>{gain(b,'rift',5);const k=spend(b,'rift',b.rift);force(b,Math.min(k,30)*3);},'legend','payoff',['rift','force']);
 add('summon','死者の行軍','💀',8,S,'不死者を5体召喚。不死者1体につき盾4と固定2ダメージ（12体まで）。',(a,b)=>{summon(a,'undead',5);const n=Math.min(summonCount(a,'undead'),12);gain(a,'shield',n*4);force(b,n*2);},'legend','payoff',['summon','shield','force']);
 add('grave','星屑の供物','✨',6,S,'山札の上4枚を除外。除外1枚につき固定10ダメージ（最大40）と裂隙1。',(a,b)=>{const n=mill(a,4,true);force(b,n*10);gain(a,'rift',n);},'legend','payoff',['exile','force','rift']);
 add('summon','虚空の精霊王','🌟',5,S,'精霊を5体召喚。精霊1体につきHP2回復（12体まで、最大24）。',(a,b)=>{summon(a,'spirit',5);heal(a,Math.min(summonCount(a,'spirit'),12)*2);},'legend','payoff',['summon','heal']);
 add('rift','絶望の守護者','🛡️',6,D,'裂隙を全て消費。消費量×4の盾（最大120）。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(k,30)*4);},'legend','defense',['rift','shield']);
 add('grave','次元の亀裂','⚡',3,S,'裂隙を3得る。手札を1枚除外し、盾8を得る。',(a,b)=>{gain(a,'rift',3);toss(a,1,true);gain(a,'shield',8);},'legend','setup',['rift','exile','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('rift','裂隙の書庫','📖',4,S,'山札の上3枚を除外。除外1枚につき裂隙2を得る。',(a,b)=>{const n=mill(a,3,true);gain(a,'rift',n*2);},'epic','setup',['exile','rift']);
 add('summon','空隙の号令','📯',3,S,'精霊を2体召喚。自分の裂隙を最大4消費し、消費量×4の固定ダメージ（最大16）。',(a,b)=>{summon(a,'spirit',2);force(b,spend(a,'rift',4)*4);},'epic','payoff',['summon','rift','force']);
 add('summon','墓標の不死者','🪦',2,D,'不死者を2体召喚。裂隙2を得る。不死者1体につき盾3（12体まで）。',(a,b)=>{summon(a,'undead',2);gain(a,'rift',2);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*3);},'epic','engine',['summon','rift','shield']);
 add('grave','異界の密輸','📦',2,B,'手札を1枚除外し、裂隙3を得て1枚引く。',(a,b)=>{toss(a,1,true);gain(a,'rift',3);draw(a,1);},'epic','setup',['exile','rift','draw']);
 add('rift','境界の大盾','🧱',4,D,'自分の裂隙を全て消費（最大30）。消費量×2の盾（最大60）。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(k,30)*2);},'epic','defense',['rift','shield']);
 add('grave','虚数の拳','👊',3,A,'除外札1枚につき2ダメージ（最大40）。盾に防がれる。',(a,b)=>{hit(a,b,Math.min(a.exile.length,20)*2);},'epic','payoff',['exile','attack']);
 add('summon','裂け目の咆哮','🦖',5,S,'竜を1体召喚。自分の裂隙を最大6消費し、消費量×5の固定ダメージ（最大30）。',(a,b)=>{summon(a,'dragon',1);force(b,spend(a,'rift',6)*5);},'epic','payoff',['summon','rift','force']);
 add('grave','逆流する記憶','🔁',2,S,'除外札を最大2枚手札へ。裂隙1を得る。',(a,b)=>{recover(a,2,'exile');gain(a,'rift',1);},'epic','engine',['exile','rift']);
 add('grave','千切れた空','🪁',3,X,'手札を2枚まで除外。除外1枚につき裂隙2を得る。',(a,b)=>{const n=toss(a,2,true);gain(a,'rift',n*2);},'epic','setup',['exile','rift']);
 add('summon','眷属の裂け目','🕸️',4,S,'眷属1体を生贄にし、裂隙3と盾3を得る（生贄が無ければ何も起きない）。',(a,b)=>{const s=spend(a,'minions',1);gain(a,'rift',s*3);gain(a,'shield',s*3);},'epic','engine',['summon','sin','rift']);
 add('rift','裂隙の巡礼','🧭',1,B,'裂隙1を得る。山札の上1枚を除外。',(a,b)=>{gain(a,'rift',1);mill(a,1,true);},'epic','setup',['rift','exile']);
 add('grave','空の大地図','🗺️',3,S,'山札の上2枚を除外。除外枚数と同じ魔力を得る。',(a,b)=>{const n=mill(a,2,true);mana(a,n);},'epic','setup',['exile','energy']);
 add('summon','異界の伝令','📣',4,S,'幻獣を3体召喚し、裂隙を3得る。',(a,b)=>{summon(a,'beast',3);gain(a,'rift',3);},'epic','support',['summon','rift']);
 add('grave','崩れ落ちる棺','⚰️',5,A,'除外札1枚につき固定3ダメージ（最大60）。裂隙を1得る。',(a,b)=>{force(b,Math.min(a.exile.length,20)*3);gain(a,'rift',1);},'epic','payoff',['exile','force','rift']);
 add('rift','裂隙の盾壁','🏯',3,D,'手札を1枚除外し、盾10と裂隙2を得る。',(a,b)=>{toss(a,1,true);gain(a,'shield',10);gain(a,'rift',2);},'epic','defense',['exile','shield','rift']);
 add('rift','再生する影','🌑',4,S,'裂隙を最大3消費。消費量×4のHP回復（最大12）。',(a,b)=>{heal(a,spend(a,'rift',3)*4);},'epic','engine',['rift','heal']);
 add('summon','不死の契約・改','📜',5,S,'不死者を3体召喚。不死者1体につき固定5ダメージ（12体まで、最大60）。裂隙1。',(a,b)=>{summon(a,'undead',3);force(b,Math.min(summonCount(a,'undead'),12)*5);gain(a,'rift',1);},'epic','payoff',['summon','force','rift']);
 add('rift','歪んだ天秤','⚖️',2,X,'自分の裂隙を半分（切り捨て）消費。消費量と同じ魔力を得る（最大5）。',(a,b)=>{const k=spend(a,'rift',Math.floor(a.rift/2));mana(a,Math.min(k,5));},'epic','setup',['rift','energy']);
 add('summon','深き残響','🔊',6,S,'自分の眷属を最大6体消費。消費量×3の固定ダメージ。消費量と同じ裂隙を得る。',(a,b)=>{const s=spend(a,'minions',6);force(b,s*3);gain(a,'rift',s);},'epic','payoff',['sin','rift','force']);
 add('rift','裂隙の封印','🔒',3,D,'敵の裂隙を全て消費。消費量×2の盾（最大60）。',(a,b)=>{const k=spend(b,'rift',b.rift);gain(a,'shield',Math.min(k,30)*2);},'epic','defense',['rift','shield']);
 add('grave','異界の行商','🛒',1,B,'山札の上1枚を除外し、裂隙2を得て1枚引く。',(a,b)=>{mill(a,1,true);gain(a,'rift',2);draw(a,1);},'epic','setup',['exile','rift','draw']);
 add('rift','星なき大渦','🌊',6,A,'自分の裂隙を全て消費（最大20）。消費量×3の攻撃（盾を貫通）。',(a,b)=>{const k=spend(a,'rift',a.rift);hit(a,b,Math.min(k,20)*3,true);},'epic','payoff',['rift','attack','pierce']);

 // ---- rare 27 (cost 0-4) ----
 add('rift','薄れた境界','🌫️',0,X,'裂隙1を得る。山札の上1枚を除外。',(a,b)=>{gain(a,'rift',1);mill(a,1,true);},'rare','setup',['rift','exile']);
 add('grave','欠けた鏡像','🪩',1,D,'盾4。除外札1枚につき盾2（最大10）。',(a,b)=>{gain(a,'shield',4+Math.min(a.exile.length,5)*2);},'rare','defense',['exile','shield']);
 add('rift','裂隙の鍵','🗝️',2,S,'手札を1枚除外し、裂隙3を得る。',(a,b)=>{toss(a,1,true);gain(a,'rift',3);},'rare','setup',['exile','rift']);
 add('summon','異界の呼び声','📯',2,S,'不死者を1体召喚。裂隙1を得る。',(a,b)=>{summon(a,'undead',1);gain(a,'rift',1);},'rare','engine',['summon','rift']);
 add('grave','空隙の斬撃','🗡️',2,A,'6ダメージ。除外札1枚につき+2（最大10）。',(a,b)=>{hit(a,b,6+Math.min(a.exile.length,5)*2);},'rare','payoff',['exile','attack']);
 add('grave','逆行する刻','⏳',3,S,'除外札を1枚手札へ。裂隙1を得る。',(a,b)=>{recover(a,1,'exile');gain(a,'rift',1);},'rare','engine',['exile','rift']);
 add('rift','裂け目の雫','💧',1,B,'裂隙を最大2消費。消費量×2の盾。',(a,b)=>{gain(a,'shield',spend(a,'rift',2)*2);},'rare','support',['rift','shield']);
 add('rift','深淵の爪','🐾',3,A,'裂隙を最大3消費。消費量×4の固定ダメージ（最大12）。',(a,b)=>{force(b,spend(a,'rift',3)*4);},'rare','payoff',['rift','force']);
 add('summon','幻の小隊','🎠',2,S,'幻獣を2体召喚。裂隙1を得る。',(a,b)=>{summon(a,'beast',2);gain(a,'rift',1);},'rare','engine',['summon','rift']);
 add('rift','虚無の盾','🌕',3,D,'盾6。裂隙を最大3消費し、消費量×3の盾。',(a,b)=>{gain(a,'shield',6);gain(a,'shield',spend(a,'rift',3)*3);},'rare','defense',['rift','shield']);
 add('grave','虚数の吐息','🌬️',1,S,'山札の上2枚を除外。魔力1を得る。',(a,b)=>{mill(a,2,true);mana(a,1);},'rare','setup',['exile','energy']);
 add('summon','眷属の生贄','🔪',1,X,'眷属1体を生贄にし、裂隙4を得る。',(a,b)=>{gain(a,'rift',spend(a,'minions',1)*4);},'rare','setup',['sin','rift']);
 add('rift','境界の灯','🕯️',0,S,'裂隙1を得て、1枚引く。',(a,b)=>{gain(a,'rift',1);draw(a,1);},'rare','setup',['rift','draw']);
 add('grave','次元の断片','🔷',4,A,'手札を2枚まで除外。除外1枚につき8ダメージ（最大16）。',(a,b)=>{const n=toss(a,2,true);hit(a,b,n*8);},'rare','payoff',['exile','attack']);
 add('rift','裂隙の鎖','⛓️',3,D,'敵の裂隙を最大2消費。消費量×4の盾。',(a,b)=>{gain(a,'shield',spend(b,'rift',2)*4);},'rare','defense',['rift','shield']);
 add('grave','白い墓碑','🪦',2,D,'捨て札1枚につき盾1（最大10）。',(a,b)=>{gain(a,'shield',Math.min(a.discard.length,10));},'rare','defense',['discard','shield']);
 add('summon','空を裂く竜','🐉',4,S,'竜を1体召喚。裂隙を2得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'rift',2);},'rare','engine',['summon','rift']);
 add('grave','大地の溜息','🌍',2,S,'山札の上3枚を除外。除外1枚につき盾2。',(a,b)=>{const n=mill(a,3,true);gain(a,'shield',n*2);},'rare','defense',['exile','shield']);
 add('rift','砕けた契約','📄',3,S,'自分の負債を全て消費（最大20）。消費量と同じ裂隙を得る。',(a,b)=>{gain(a,'rift',Math.min(spend(a,'debt',a.debt),20));},'rare','engine',['debt','rift']);
 add('summon','不死者の帰還','🕯️',2,B,'不死者を1体召喚。盾3を得る。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',3);},'rare','support',['summon','shield']);
 add('rift','次元の舌','👅',1,A,'2ダメージ。裂隙を1消費するたびに+3ダメージ。',(a,b)=>{const k=spend(a,'rift',1);hit(a,b,2+k*3);},'rare','payoff',['rift','attack']);
 add('rift','割れた鏡・改','💠',4,S,'敵の盾を全て消費し、消費量の固定ダメージ（最大40）。裂隙を2得る。',(a,b)=>{force(b,Math.min(spend(b,'shield',b.shield),40));gain(a,'rift',2);},'rare','payoff',['shield','force','rift']);
 add('rift','力の流砂','🌊',3,B,'攻撃力を2増やす。裂隙を2得る。',(a,b)=>{gain(a,'power',2);gain(a,'rift',2);},'rare','setup',['power','rift']);
 add('grave','過去の残響','🔮',3,X,'除外札を最大2枚手札へ。手札の枚数×2の盾。',(a,b)=>{recover(a,2,'exile');gain(a,'shield',a.hand.length*2);},'rare','engine',['exile','shield']);
 add('grave','遠い囁き','🌙',2,S,'山札の上2枚を除外。裂隙3を得る。',(a,b)=>{mill(a,2,true);gain(a,'rift',3);},'rare','setup',['exile','rift']);
 add('rift','不安定な大渦','🌀',4,A,'裂隙を全て消費（最大30）。消費量×2の攻撃（盾を貫通）。',(a,b)=>{const k=spend(a,'rift',a.rift);hit(a,b,Math.min(k,30)*2,true);},'rare','payoff',['rift','attack','pierce']);
 add('summon','歪んだ玉座','🪑',4,S,'幻獣を3体召喚。眷属総数1体につき盾3（12体まで、最大36）。',(a,b)=>{summon(a,'beast',3);gain(a,'shield',Math.min(summonCount(a),12)*3);},'rare','payoff',['summon','shield']);

 // ---- normal 28 (cost 0-3) ----
 add('rift','小さな裂け目・改','🫧',0,X,'裂隙1を得る。',(a,b)=>{gain(a,'rift',1);},'normal','setup',['rift']);
 add('grave','影の見習い','🥷',1,S,'山札の上1枚を除外し、魔力1を得る。',(a,b)=>{mill(a,1,true);mana(a,1);},'normal','setup',['exile','energy']);
 add('grave','欠けた硬貨','🪙',0,B,'除外札1枚につき魔力1（最大2）。',(a,b)=>{mana(a,Math.min(a.exile.length,2));},'normal','setup',['exile','energy']);
 add('grave','灰の護り','🪨',1,D,'盾5。捨て札1枚につき盾1（最大5）。',(a,b)=>{gain(a,'shield',5+Math.min(a.discard.length,5));},'normal','defense',['discard','shield']);
 add('grave','砂時計の帳','⌛',2,S,'手札を1枚除外し、1枚引く。',(a,b)=>{toss(a,1,true);draw(a,1);},'normal','setup',['exile','draw']);
 add('summon','迷子の幻獣','🦌',1,S,'幻獣を1体召喚。裂隙1を得る。',(a,b)=>{summon(a,'beast',1);gain(a,'rift',1);},'normal','setup',['summon','rift']);
 add('summon','不死の囁き','🫥',2,S,'不死者を1体召喚し、盾2を得る。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',2);},'normal','setup',['summon','shield']);
 add('summon','小竜の卵','🥚',3,S,'竜を1体召喚。裂隙1を得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'rift',1);},'normal','setup',['summon','rift']);
 add('grave','無名の刃','🔪',1,A,'3ダメージ。除外札1枚につき+1（最大5）。',(a,b)=>{hit(a,b,3+Math.min(a.exile.length,5));},'normal','payoff',['exile','attack']);
 add('rift','忘れ物の傘','☂️',1,D,'盾4。裂隙を1消費するたびに盾4（最大1回）。',(a,b)=>{gain(a,'shield',4+spend(a,'rift',1)*4);},'normal','defense',['rift','shield']);
 add('rift','反り返る砂','🏜️',2,A,'裂隙を最大2消費。消費量×4のダメージ（最大8）。',(a,b)=>{hit(a,b,spend(a,'rift',2)*4);},'normal','payoff',['rift','attack']);
 add('grave','扉の番人','🚪',2,D,'手札を1枚除外。盾8。',(a,b)=>{toss(a,1,true);gain(a,'shield',8);},'normal','defense',['exile','shield']);
 add('rift','地底の湧き水','💦',1,S,'HPを3回復。裂隙1を得る。',(a,b)=>{heal(a,3);gain(a,'rift',1);},'normal','support',['heal','rift']);
 add('summon','小さな召喚陣・改','🔯',2,S,'精霊を1体召喚し、裂隙1を得る。',(a,b)=>{summon(a,'spirit',1);gain(a,'rift',1);},'normal','setup',['summon','rift']);
 add('rift','虚ろな一呼吸','🌬️',0,S,'裂隙を1消費し、1枚引く。',(a,b)=>{spend(a,'rift',1);draw(a,1);},'normal','engine',['rift','draw']);
 add('rift','星の欠片','⭐',3,A,'敵の裂隙1につき固定2ダメージ（最大16）。',(a,b)=>{force(b,Math.min(b.rift,8)*2);},'normal','payoff',['rift','force']);
 add('grave','霧の盾','🌁',2,D,'盾6。除外札1枚につき盾1（最大4）。',(a,b)=>{gain(a,'shield',6+Math.min(a.exile.length,4));},'normal','defense',['exile','shield']);
 add('summon','眠る眷属','🛌',2,S,'機械兵を2体召喚。',(a,b)=>{summon(a,'machine',2);},'normal','setup',['summon','shield']);
 add('summon','欠けた魔法陣','🔺',1,B,'次ターンの魔力+1。裂隙1を得る。',(a,b)=>{gain(a,'boost',1);gain(a,'rift',1);},'normal','setup',['energy','rift']);
 add('grave','墓場の残り香','🌿',2,S,'捨て札を1枚手札へ戻す。裂隙1を得る。',(a,b)=>{recover(a,1,'discard');gain(a,'rift',1);},'normal','engine',['discard','rift']);
 add('grave','軽い衝撃','💢',0,A,'2ダメージ。',(a,b)=>{hit(a,b,2);},'normal','payoff',['attack']);
 add('grave','掠れた契約','✒️',3,X,'自分のHPを5払い、裂隙3を得る。',(a,b)=>{payLife(a,5);gain(a,'rift',3);},'normal','setup',['lifecost','rift']);
 add('grave','裂けた布地','🧣',1,D,'盾3。手札を1枚除外。',(a,b)=>{gain(a,'shield',3);toss(a,1,true);},'normal','defense',['exile','shield']);
 add('rift','幽閉の鍵','🔐',3,S,'敵の盾を最大5消費。消費量の固定ダメージ。',(a,b)=>{force(b,spend(b,'shield',5));},'normal','payoff',['shield','force']);
 add('grave','遅延する砂','⏱️',1,B,'山札の上1枚を除外し、盾3を得る。',(a,b)=>{mill(a,1,true);gain(a,'shield',3);},'normal','defense',['exile','shield']);
 add('summon','反響する大鐘','🔔',2,S,'眷属1体を生贄にし、裂隙2を得る。',(a,b)=>{gain(a,'rift',spend(a,'minions',1)*2);},'normal','engine',['sin','rift']);
 add('grave','通り雨','🌧️',1,S,'HPを3回復。盾2を得る。',(a,b)=>{heal(a,3);gain(a,'shield',2);},'normal','support',['heal','shield']);
 add('rift','青い護符','🔵',1,D,'盾5。魔力1を得る。',(a,b)=>{gain(a,'shield',5);mana(a,1);},'normal','defense',['shield','energy']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
