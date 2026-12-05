/* 百花繚乱篇 cards-w-omen-3 (予兆 / 3): 100 cards, edition 'wave'.
 * Focus: 終盤の切り札・降臨・召喚と大技（予兆の全消費の予言成就、精霊の大量召喚、未来を確定させる大技）.
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 * Only CONTRACT.md helpers are used (gain, spend, hit, force, heal, draw, summon, summonCount, payLife,
 * growMax, mill, toss, rule, peekCard, mana). No recursion, no new fighter fields, no U type.
 * Every variable term is capped in the description. Normal attacks state their cap; fixed damage <= 90.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('omen','星盤の下書き','🔭',0,B,'予兆3を得る。盾3。',(a)=>{gain(a,'omen',3);gain(a,'shield',3);},'normal','setup',['shield']);
 add('omen','薄明の祈り・改','🕯️',1,D,'予兆を最大3消費。消費量×4の盾。',(a)=>{const n=spend(a,'omen',3);gain(a,'shield',n*4);},'normal','defense',['shield']);
 add('omen','未完の占星','🌠',1,S,'予兆2を得る。HPが最大の半分以下なら1枚引く。',(a)=>{gain(a,'omen',2);if(a.hp<=a.max/2)draw(a,1);},'normal','setup',['draw']);
 add('omen','鈍い託宣','🔔',2,A,'予兆を最大5消費。4＋消費量×2ダメージ（通常攻撃、最大14）。',(a,b)=>{hit(a,b,4+spend(a,'omen',5)*2);},'normal','payoff',['attack']);
 add('omen','予知の矢','🏹',1,A,'予兆を最大2消費。3＋消費量×3ダメージ（通常攻撃、最大9）。',(a,b)=>{hit(a,b,3+spend(a,'omen',2)*3);},'normal','payoff',['attack']);
 add('omen','灰色の伝令','📯',2,S,'眷属を最大2体消費。1体につき予兆4を得る。',(a)=>{const n=spend(a,'minions',2);gain(a,'omen',n*4);},'normal','engine',['summon']);
 add('omen','鏡面の占い','🪞',1,S,'予兆を最大4消費。消費量だけHPを回復。',(a)=>{heal(a,spend(a,'omen',4));},'normal','support',['heal']);
 add('omen','残響の鐘','🔔',3,D,'予兆を最大10消費。消費量だけ盾を得る。',(a)=>{gain(a,'shield',spend(a,'omen',10));},'normal','defense',['shield']);
 add('omen','夜明け前','🌄',0,S,'予兆1を得る。魔力+1。',(a)=>{gain(a,'omen',1);mana(a,1);},'normal','support',['energy']);
 add('omen','吉兆の札','🎴',1,B,'予兆2を得る。攻撃力+1。',(a)=>{gain(a,'omen',2);gain(a,'power',1);},'normal','setup',['power']);
 add('omen','凶夢の余白','💤',2,S,'自分に強制2ダメージ。予兆5を得る。',(a)=>{force(a,2);gain(a,'omen',5);},'normal','setup',['blood']);
 add('omen','運勢の計算','🧮',2,S,'予兆が偶数なら1枚引く。奇数なら敵に毒3。',(a,b)=>{if(a.omen%2===0)draw(a,1);else gain(b,'poison',3);},'normal','engine',['draw','poison']);
 add('omen','夢見る盾','💤',2,D,'予兆を最大6消費。消費量×2の盾。6点消費したら1枚引く。',(a)=>{const n=spend(a,'omen',6);gain(a,'shield',n*2);if(n>=6)draw(a,1);},'normal','defense',['shield','draw']);
 add('omen','朝焼けの刃','🌅',2,A,'予兆を最大4消費。3＋消費量×2ダメージ（通常攻撃、最大11）。消費量だけ攻撃力+。',(a,b)=>{const n=spend(a,'omen',4);hit(a,b,3+n*2);gain(a,'power',n);},'normal','payoff',['attack','power']);
 add('omen','星屑の鳥','🐦',2,S,'精霊を1体召喚。予兆2を得る。',(a)=>{summon(a,'spirit',1);gain(a,'omen',2);},'normal','setup',['summon']);
 add('omen','骸骨の看板','🦴',2,S,'予兆を最大3消費。消費量の数だけ不死者を召喚。',(a)=>{const n=spend(a,'omen',3);if(n>0)summon(a,'undead',n);},'normal','payoff',['summon']);
 add('omen','機械仕掛けの占い','⚙️',2,D,'盾5。機械1体につき盾2を追加（機械は最大5体まで）。',(a)=>{gain(a,'shield',5+Math.min(summonCount(a,'machine'),5)*2);},'normal','defense',['summon','shield']);
 add('omen','揺れる天秤','⚖️',1,X,'予兆を最大4消費。消費量だけ敵に凍結を与える。',(a,b)=>{gain(b,'frost',spend(a,'omen',4));},'normal','payoff',['frost']);
 add('omen','白紙の予約','📝',0,S,'1枚引く。予兆1を得る。',(a)=>{draw(a,1);gain(a,'omen',1);},'normal','setup',['draw']);
 add('omen','蜃気楼','🌫️',3,D,'予兆を最大6消費。消費量の半分を回復し、消費量と同量の盾を得る。',(a)=>{const n=spend(a,'omen',6);heal(a,Math.floor(n/2));gain(a,'shield',n);},'normal','defense',['heal','shield']);
 add('omen','重い予言','🪨',3,A,'予兆を最大8消費。6＋消費量×2ダメージ（通常攻撃、最大22）。',(a,b)=>{hit(a,b,6+spend(a,'omen',8)*2);},'normal','payoff',['attack']);
 add('omen','宵闇の札束','💴',1,S,'魔力を1消費できれば予兆4、できなければ予兆1を得る。',(a)=>{if(spend(a,'energy',1))gain(a,'omen',4);else gain(a,'omen',1);},'normal','engine',['energy']);
 add('omen','予感の蓄音器','📻',1,R,'以後、カードを除外するたび予兆1。',(a)=>{rule(a,'exile','omen',1);},'normal','engine',['exile']);
 add('omen','夜の帳簿','📒',2,S,'山札の上2枚を除外し、1枚につき予兆3を得る。',(a)=>{const n=mill(a,2,true);gain(a,'omen',n*3);},'normal','engine',['exile']);
 add('omen','裂け目の印','🌀',2,S,'予兆2を得る。裂隙2を得る。',(a)=>{gain(a,'omen',2);gain(a,'rift',2);},'normal','setup',['rift']);
 add('omen','予兆の灯火','🕯️',0,D,'盾4。予兆1を得る。',(a)=>{gain(a,'shield',4);gain(a,'omen',1);},'normal','setup',['shield']);
 add('omen','三日月の占い','🌙',3,S,'予兆を最大10消費。5点以上消費したら敵に凍結5。',(a,b)=>{const n=spend(a,'omen',10);if(n>=5)gain(b,'frost',5);},'normal','payoff',['frost']);
 add('omen','焼け跡の占い','🔥',1,S,'熱を最大3消費。消費量と同量の予兆を得る。',(a)=>{gain(a,'omen',spend(a,'heat',3));},'normal','engine',['heat']);

 // ---- rare 27 (cost 0-4) ----
 add('omen','予言の号砲','🎺',2,A,'予兆を最大6消費。消費量×3ダメージ（通常攻撃、最大18）。',(a,b)=>{hit(a,b,spend(a,'omen',6)*3);},'rare','payoff',['attack']);
 add('omen','未来の花嫁','💐',3,S,'精霊を3体召喚。予兆を最大6消費し、消費量だけHPを回復。',(a)=>{summon(a,'spirit',3);heal(a,spend(a,'omen',6));},'rare','payoff',['summon','heal']);
 add('omen','大鐘の予告','🛎️',3,R,'以後、自分のターン終了時に眷属1。設置時、予兆2を得る。',(a)=>{rule(a,'end','minions',1);gain(a,'omen',2);},'rare','engine',['summon']);
 add('omen','予知の大楯','🛡️',3,D,'予兆を全消費（最大12）。消費量の2倍の盾。',(a)=>{const n=spend(a,'omen',12);gain(a,'shield',n*2);},'rare','defense',['shield']);
 add('omen','十字の予言','✝️',2,A,'眷属を最大4消費。1体につき5ダメージ（通常攻撃、最大20）。',(a,b)=>{hit(a,b,spend(a,'minions',4)*5);},'rare','payoff',['summon','attack']);
 add('omen','星の墓標','🪦',1,S,'予兆を最大5消費。消費量の半分の強制ダメージを敵に与える。',(a,b)=>{force(b,Math.floor(spend(a,'omen',5)/2));},'rare','payoff',['force']);
 add('omen','運命の転写','🔁',2,S,'予兆を最大4消費。消費量だけ1枚ずつ引く。',(a)=>{draw(a,spend(a,'omen',4));},'rare','engine',['draw']);
 add('omen','不滅の予言者','🧙',2,R,'予兆3を得る。今の戦闘で最大HPを2増やし、同量回復する。',(a)=>{gain(a,'omen',3);growMax(a,2);},'rare','setup',['hp']);
 add('omen','幽霊の占星術','👻',2,S,'予兆を最大6消費。消費量の半分の数だけ不死者を召喚。',(a)=>{const n=Math.floor(spend(a,'omen',6)/2);if(n>0)summon(a,'undead',n);},'rare','payoff',['summon']);
 add('omen','賭け金の追加','🎲',2,S,'HPを最大3支払う（1未満にはならない）。支払った1点につき予兆3を得る。',(a)=>{const paid=payLife(a,3);gain(a,'omen',paid*3);},'rare','engine',['blood']);
 add('omen','時計仕掛けの夢','⏰',2,R,'以後、自分のターン開始時に予兆2を得る。',(a)=>{rule(a,'start','omen',2);},'rare','engine',['chain']);
 add('omen','霧の受け流し','🌁',2,A,'予兆を最大5消費。3ダメージ（通常攻撃）。消費量の半分の盾を得る。',(a,b)=>{hit(a,b,3);gain(a,'shield',Math.floor(spend(a,'omen',5)/2));},'rare','payoff',['attack','shield']);
 add('omen','夢遊の浄化','🌿',1,D,'予兆を最大3消費。消費量だけ自分の毒を取り除く。',(a)=>{spend(a,'poison',spend(a,'omen',3));},'rare','support',['poison']);
 add('omen','凍る天啓','❄️',3,S,'予兆を最大4消費。消費量×3の熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'omen',4)*3);},'rare','payoff',['heat']);
 add('omen','竜の暗示','🐲',3,S,'竜を2体召喚し、予兆4を得る。',(a)=>{summon(a,'dragon',2);gain(a,'omen',4);},'rare','setup',['summon']);
 add('omen','天空の予約','🌤️',2,D,'盾6。予兆を最大2消費し、消費量だけ魔力+1。',(a)=>{gain(a,'shield',6);mana(a,spend(a,'omen',2));},'rare','support',['energy']);
 add('omen','先読みの目','👁️',0,S,'予兆2を得る。山札の一番上のコストが3以上なら、さらに予兆4を得る。',(a)=>{gain(a,'omen',2);const id=peekCard(a);if(id!==null&&cards[id].cost>=3)gain(a,'omen',4);},'rare','setup',['draw']);
 add('omen','黎明の集会','🌅',4,S,'精霊2体と不死者1体を召喚。予兆2を得る。',(a)=>{summon(a,'spirit',2);summon(a,'undead',1);gain(a,'omen',2);},'rare','setup',['summon']);
 add('omen','瞬く未来','✨',3,S,'予兆を最大8消費。消費量の半分の魔力を得る（最大4）。',(a)=>{mana(a,Math.min(Math.floor(spend(a,'omen',8)/2),4));},'rare','engine',['energy']);
 add('omen','隠された頁','📖',2,S,'手札を1枚捨てる。捨てた枚数1枚につき予兆4を得る。',(a)=>{gain(a,'omen',toss(a,1)*4);},'rare','engine',['grave']);
 add('omen','運命の結末','🏁',4,A,'予兆を最大10消費。消費量×2＋6ダメージ（通常攻撃、最大26）。',(a,b)=>{hit(a,b,6+spend(a,'omen',10)*2);},'rare','payoff',['attack']);
 add('omen','予言者の巡礼','🚶',2,R,'以後、被ダメージを受けるたび予兆1。',(a)=>{rule(a,'hurt','omen',1);},'rare','engine',['chain']);
 add('omen','凍てつく星','🧊',2,S,'凍結を最大4消費。消費量×2の予兆を得る。',(a)=>{gain(a,'omen',spend(a,'frost',4)*2);},'rare','engine',['frost']);
 add('omen','天球の号令','🌐',3,B,'予兆を最大6消費。消費量だけ攻撃力+。盾2を得る。',(a)=>{gain(a,'power',spend(a,'omen',6));gain(a,'shield',2);},'rare','support',['power']);
 add('omen','古びた占い盤','🧭',1,S,'予兆を最大4消費。消費量が0だったなら予兆3を得る。',(a)=>{if(spend(a,'omen',4)===0)gain(a,'omen',3);},'rare','setup',['omen']);
 add('omen','眷属の儀式','🕯️',3,S,'眷属を最大3消費。1体につき予兆3と盾2を得る。',(a)=>{const n=spend(a,'minions',3);gain(a,'omen',n*3);gain(a,'shield',n*2);},'rare','engine',['summon']);
 add('omen','星霜の鍵','🗝️',4,D,'盾15。予兆を最大10消費し、消費量の半分を回復する。',(a)=>{gain(a,'shield',15);heal(a,Math.floor(spend(a,'omen',10)/2));},'rare','defense',['heal']);

 // ---- epic 22 (cost 1-6) ----
 add('omen','予言の全消費','🔮',3,A,'予兆を全消費（最大30）。消費量×2ダメージ（通常攻撃、最大60）。',(a,b)=>{hit(a,b,spend(a,'omen',30)*2);},'epic','payoff',['attack']);
 add('omen','精霊の大行列','🕊️',4,S,'精霊を5体召喚。予兆を最大6消費し、消費量だけHPを回復。',(a)=>{summon(a,'spirit',5);heal(a,spend(a,'omen',6));},'epic','payoff',['summon','heal']);
 add('omen','未来の確定','📌',5,S,'予兆を全消費（最大40）。消費量÷4の枚数を引く（最大10枚）。',(a)=>{const n=spend(a,'omen',40);draw(a,Math.min(Math.floor(n/4),10));},'epic','payoff',['draw']);
 add('omen','降臨する神託','🌟',6,X,'予兆を全消費（最大30）。消費量×3の固定ダメージ（最大90）。消費量と同量の盾。',(a,b)=>{const n=spend(a,'omen',30);force(b,n*3);gain(a,'shield',n);},'epic','payoff',['force','shield']);
 add('omen','不死の宴','💀',4,S,'不死者を4体召喚。予兆を最大8消費し、消費量の数だけ盾を得る。',(a)=>{summon(a,'undead',4);gain(a,'shield',spend(a,'omen',8));},'epic','payoff',['summon','shield']);
 add('omen','大鐘の審判','🔔',5,S,'眷属を全消費（最大8）。1体につき6の固定ダメージ（最大48）。',(a,b)=>{force(b,spend(a,'minions',8)*6);},'epic','payoff',['summon','force']);
 add('omen','天翔ける暦','📅',3,R,'以後、自分のターン終了時に予兆5を得る。',(a)=>{rule(a,'end','omen',5);},'epic','engine',['chain']);
 add('omen','自己成就の行進','🎆',2,A,'予兆を最大10消費。3＋消費量ダメージ（通常攻撃、最大13）。消費量の半分の攻撃力+。',(a,b)=>{const n=spend(a,'omen',10);hit(a,b,3+n);gain(a,'power',Math.floor(n/2));},'epic','payoff',['attack','power']);
 add('omen','終わりの鐘','⛪',6,S,'精霊と竜を各2体召喚。予兆を全消費（最大20）し、消費量だけHPを回復。',(a)=>{summon(a,'spirit',2);summon(a,'dragon',2);heal(a,spend(a,'omen',20));},'epic','payoff',['summon','heal']);
 add('omen','竜の審判予告','🐉',5,S,'竜を3体召喚。予兆を最大10消費し、消費量の固定ダメージ（最大30）。',(a,b)=>{summon(a,'dragon',3);force(b,Math.min(spend(a,'omen',10),30));},'epic','payoff',['summon','force']);
 add('omen','機械仕掛けの神殿','🏛️',4,D,'機械を3体召喚。予兆を全消費（最大20）し、消費量だけ盾を得る。',(a)=>{summon(a,'machine',3);gain(a,'shield',spend(a,'omen',20));},'epic','defense',['summon','shield']);
 add('omen','星界の墓守','🌌',3,D,'不死者を2体召喚。HPを最大HPの半分まで回復する。',(a)=>{summon(a,'undead',2);heal(a,Math.max(0,Math.floor(a.max/2)-a.hp));},'epic','defense',['summon','heal']);
 add('omen','過去の帳尻','🧾',2,S,'予兆を全消費（最大12）。消費量だけ敵に借金を与える。',(a,b)=>{gain(b,'debt',spend(a,'omen',12));},'epic','payoff',['debt']);
 add('omen','予言の大爆発','💥',4,A,'予兆を全消費（最大25）。消費量×3ダメージ（通常攻撃、最大75）。',(a,b)=>{hit(a,b,spend(a,'omen',25)*3);},'epic','payoff',['attack']);
 add('omen','未来のお祝い','🎉',2,S,'予兆を最大8消費。消費量の半分の魔力を得る（最大4）。',(a)=>{mana(a,Math.min(Math.floor(spend(a,'omen',8)/2),4));},'epic','support',['energy']);
 add('omen','運命の天蓋','☂️',4,D,'盾20。予兆を最大6消費し、消費量×3の盾を追加する。',(a)=>{gain(a,'shield',20+spend(a,'omen',6)*3);},'epic','defense',['shield']);
 add('omen','凶星の帰還','☄️',4,A,'眷属を最大3消費。6ダメージ（通常攻撃）。消費1体につき敵に熱4。',(a,b)=>{const n=spend(a,'minions',3);hit(a,b,6);gain(b,'heat',n*4);},'epic','payoff',['summon','heat']);
 add('omen','未来の反逆','🪞',3,S,'予兆を全消費（最大18）。消費量の半分を自分に強制ダメージ、同量を敵に強制ダメージ。',(a,b)=>{const n=spend(a,'omen',18);force(a,Math.floor(n/2));force(b,n);},'epic','payoff',['force']);
 add('omen','星詠みの行進','🚶',5,S,'精霊・不死者・竜を各1体召喚。予兆を最大6消費し、消費量だけ攻撃力+。',(a)=>{summon(a,'spirit',1);summon(a,'undead',1);summon(a,'dragon',1);gain(a,'power',spend(a,'omen',6));},'epic','payoff',['summon','power']);
 add('omen','五重の覚醒','🌈',6,B,'予兆を全消費（最大15）。消費量×2の攻撃力を得て、5種の眷属を1体ずつ召喚。',(a)=>{const n=spend(a,'omen',15);gain(a,'power',n*2);summon(a,'spirit',1);summon(a,'beast',1);summon(a,'undead',1);summon(a,'machine',1);summon(a,'dragon',1);},'epic','payoff',['summon','power']);
 add('omen','千里の予告','📡',3,R,'以後、自分のターン開始時に予兆4と盾3を得る。',(a)=>{rule(a,'start','omen',4);gain(a,'shield',3);},'epic','engine',['chain']);
 add('omen','月影の報酬','🌙',2,S,'予兆を最大6消費。消費量×2の盾を得る。消費量が4以上なら1枚引く。',(a)=>{const n=spend(a,'omen',6);gain(a,'shield',n*2);if(n>=4)draw(a,1);},'epic','support',['shield','draw']);

 // ---- legend 18 (cost 3-9, UR) ----
 add('omen','未来の完成図','🖼️',6,A,'予兆を全消費（最大40）。消費量×2＋10ダメージ（通常攻撃、最大90）。',(a,b)=>{hit(a,b,10+spend(a,'omen',40)*2);},'legend','payoff',['attack']);
 add('omen','星群の降臨','🌠',7,S,'精霊・不死者・竜を各3体召喚。予兆を全消費（最大20）し、消費量だけHPを回復。',(a)=>{summon(a,'spirit',3);summon(a,'undead',3);summon(a,'dragon',3);heal(a,spend(a,'omen',20));},'legend','payoff',['summon','heal']);
 add('omen','不可逆の天命','⏳',8,X,'予兆を全消費（最大50）。消費量だけ敵に強制ダメージ。消費量の半分の盾を得る。',(a,b)=>{const n=spend(a,'omen',50);force(b,n);gain(a,'shield',Math.floor(n/2));},'legend','payoff',['force','shield']);
 add('omen','千刃の予知','🗡️',5,A,'予兆を最大12消費。消費1点につき4ダメージ（通常攻撃、最大48）。',(a,b)=>{hit(a,b,spend(a,'omen',12)*4);},'legend','payoff',['attack']);
 add('omen','大召喚の詠唱','🧙',7,S,'5種の眷属を各2体召喚。予兆を最大10消費し、消費量の3倍の盾（最大30）。',(a)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);summon(a,'machine',2);summon(a,'dragon',2);gain(a,'shield',Math.min(spend(a,'omen',10)*3,30));},'legend','payoff',['summon','shield']);
 add('omen','運命の大改稿','📚',8,S,'予兆を全消費（最大60）。消費量の半分を回復し、消費量（最大30）を敵に強制ダメージ。',(a,b)=>{const n=spend(a,'omen',60);heal(a,Math.floor(n/2));force(b,Math.min(n,30));},'legend','payoff',['heal','force']);
 add('omen','予言の天蓋','🌤️',6,D,'盾50。予兆を全消費（最大30）し、消費量だけ盾を得る。',(a)=>{gain(a,'shield',50);gain(a,'shield',spend(a,'omen',30));},'legend','defense',['shield']);
 add('omen','神代の帳','🌑',5,S,'不死者を6体召喚。予兆を最大10消費し、消費量×2の強制ダメージ（最大20）。',(a,b)=>{summon(a,'undead',6);force(b,Math.min(spend(a,'omen',10)*2,20));},'legend','payoff',['summon','force']);
 add('omen','時を織る手','🧶',4,S,'予兆を全消費（最大30）。消費量の半分（最大15）枚引く。魔力+1。',(a)=>{const n=spend(a,'omen',30);draw(a,Math.min(Math.floor(n/2),15));mana(a,1);},'legend','payoff',['draw','energy']);
 add('omen','天球の一撃','🌐',7,A,'予兆を全消費（最大30）。3＋消費量×3ダメージ（通常攻撃、最大93）。',(a,b)=>{hit(a,b,3+spend(a,'omen',30)*3);},'legend','payoff',['attack']);
 add('omen','灼熱の予言','🌋',6,S,'予兆を全消費（最大20）。敵に消費量の2倍の熱と、消費量の凍結を与える。',(a,b)=>{const n=spend(a,'omen',20);gain(b,'heat',n*2);gain(b,'frost',n);},'legend','payoff',['heat','frost']);
 add('omen','奇跡の逆算','🧮',9,S,'予兆を全消費（最大30）。消費量×3の固定ダメージ（最大90）。',(a,b)=>{force(b,spend(a,'omen',30)*3);},'legend','payoff',['force']);
 add('omen','白夜の陣','☀️',7,D,'盾30。HPを最大HPの半分まで回復。予兆を最大10消費し、消費量だけ盾を得る。',(a)=>{gain(a,'shield',30);heal(a,Math.max(0,Math.floor(a.max/2)-a.hp));gain(a,'shield',spend(a,'omen',10));},'legend','defense',['heal','shield']);
 add('omen','竜王の啓示','👑',8,S,'竜を4体召喚。予兆を全消費（最大25）し、消費量の2倍の固定ダメージ（最大50）。',(a,b)=>{summon(a,'dragon',4);force(b,spend(a,'omen',25)*2);},'legend','payoff',['summon','force']);
 add('omen','虚空の奉納','🕳️',5,X,'眷属を全消費（最大10）。1体につき予兆5と盾4を得る。',(a)=>{const n=spend(a,'minions',10);gain(a,'omen',n*5);gain(a,'shield',n*4);},'legend','payoff',['summon','shield']);
 add('omen','黄昏の総決算','🌅',9,A,'予兆を全消費（最大50）。10＋消費量×2ダメージ（通常攻撃、最大110）。敵の盾を全消費。',(a,b)=>{hit(a,b,10+spend(a,'omen',50)*2);spend(b,'shield',b.shield);},'legend','payoff',['attack','shield']);
 add('omen','終焉の予言書','📕',8,R,'設置時、予兆10を得る。以後、自分のターン終了時に予兆10を得る。',(a)=>{gain(a,'omen',10);rule(a,'end','omen',10);},'legend','engine',['chain']);
 add('omen','全知の目','👁️‍🗨️',3,S,'予兆を全消費（最大30）。消費量÷3の枚数を引く（最大10枚）。消費量÷2の魔力を得る（最大10）。',(a)=>{const n=spend(a,'omen',30);draw(a,Math.min(Math.floor(n/3),10));mana(a,Math.min(Math.floor(n/2),10));},'legend','payoff',['draw','energy']);

 // ---- mythic 5 (cost 7-12, LR) ----
 add('omen','神話の終局','🏆',10,A,'予兆を全消費（最大60）。20＋消費量×2ダメージ（通常攻撃、最大140）。',(a,b)=>{hit(a,b,20+spend(a,'omen',60)*2);},'mythic','payoff',['attack']);
 add('omen','千の精霊の降臨','🕊️',9,S,'精霊を8体召喚。予兆を全消費（最大30）し、消費量×2だけHPを回復（最大60）。',(a)=>{summon(a,'spirit',8);heal(a,spend(a,'omen',30)*2);},'mythic','payoff',['summon','heal']);
 add('omen','運命確定の大神託','📜',11,X,'予兆を全消費（最大40）。消費量×2の固定ダメージ（最大80）。消費量と同量の盾。消費量÷4の枚数を引く（最大10枚）。',(a,b)=>{const n=spend(a,'omen',40);force(b,n*2);gain(a,'shield',n);draw(a,Math.min(Math.floor(n/4),10));},'mythic','payoff',['force','shield','draw']);
 add('omen','五種の終焉','⚜️',12,S,'5種の眷属を各4体召喚。予兆を全消費（最大40）し、消費量の強制ダメージ（最大40）。',(a,b)=>{summon(a,'spirit',4);summon(a,'beast',4);summon(a,'undead',4);summon(a,'machine',4);summon(a,'dragon',4);force(b,Math.min(spend(a,'omen',40),40));},'mythic','payoff',['summon','force']);
 add('omen','不変の天命','🧿',12,R,'設置時、盾30と予兆20を得る。以後、自分のターン開始時に予兆8を得る。',(a)=>{gain(a,'shield',30);gain(a,'omen',20);rule(a,'start','omen',8);},'mythic','engine',['shield','chain']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
