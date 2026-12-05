/* 百花繚乱篇 cards-w-poison-3 (poison 毒・ファイル3): 100 cards, edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技（毒を爆発させる、毒の眷属を呼ぶ、最大HPや盾へ変える）。
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Only CONTRACT.md helpers are used (summon / sacrifice / syncSummons / growMax / force / rule ...).
 * Race-only sacrifices cap n at that race's count before calling sacrifice (CONTRACT: preference fallback).
 * Every variable term is capped with Math.min in the description. Fixed damage <=120.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3): 終盤へ向けた毒と眷属の下準備 ----
 add('poison','腐毒の子蛇','🐍',0,S,'敵に毒1。幻獣1体を召喚。',(a,b)=>{gain(b,'poison',1);summon(a,'beast',1);},'normal','setup',['poison','summon']);
 add('poison','瘴気の供物台','⛩️',1,S,'自分の毒を最大3消費し、消費量と同数の不死者を召喚。',(a,b)=>{summon(a,'undead',spend(a,'poison',3));},'normal','setup',['poison','summon']);
 add('poison','膿の血判','🩸',1,S,'自分に毒2。HPを3支払う（1未満にはならない）。盾6。',(a,b)=>{gain(a,'poison',2);payLife(a,3);gain(a,'shield',6);},'normal','setup',['poison','shield','hp']);
 add('poison','眷属の殉葬','⚰️',2,D,'眷属を1体生贄にし、盾6。自分の毒を1消費。',(a,b)=>{sacrifice(a,1);gain(a,'shield',6);spend(a,'poison',1);},'normal','defense',['poison','minions','shield']);
 add('poison','蝕みの灯','🕯️',1,S,'敵の毒を最大2消費し、消費量×2の強制ダメージ（最大4）。',(a,b)=>{force(b,2*spend(b,'poison',2));},'normal','payoff',['poison','force']);
 add('poison','毒気の釘','📌',1,A,'敵に毒2。通常ダメージ2＋敵の毒の半分（切り捨て・最大+5）。',(a,b)=>{gain(b,'poison',2);hit(a,b,2+Math.min(5,Math.floor(b.poison/2)));},'normal','setup',['poison','attack']);
 add('poison','灰色の卵','🥚',0,S,'自分に毒1。精霊1体を召喚。',(a,b)=>{gain(a,'poison',1);summon(a,'spirit',1);},'normal','setup',['poison','summon']);
 add('poison','病の鉄床','⚒️',2,S,'自分に毒1。機械兵1体を召喚。盾2。',(a,b)=>{gain(a,'poison',1);summon(a,'machine',1);gain(a,'shield',2);},'normal','setup',['poison','summon','shield']);
 add('poison','腐肉の供出','🥩',1,X,'手札を1枚捨てた場合、敵に毒4。（使用後に消滅）',(a,b)=>{if(toss(a,1))gain(b,'poison',4);},'normal','setup',['poison','discard','exhaust']);
 add('poison','墓碑の守り','🪦',2,D,'自分の毒を最大3消費し、消費量×3の盾（最大9）。',(a,b)=>{gain(a,'shield',3*spend(a,'poison',3));},'normal','defense',['poison','shield']);
 add('poison','腐葉の精','🍂',0,S,'自分の毒を1消費し、1枚引く。精霊1体を召喚。',(a,b)=>{spend(a,'poison',1);draw(a,1);summon(a,'spirit',1);},'normal','setup',['poison','draw','summon']);
 add('poison','瘴気の護鎧','🛡️',2,D,'盾5。自分の毒が5以上なら装甲3。',(a,b)=>{gain(a,'shield',5);if(a.poison>=5)gain(a,'armor',3);},'normal','defense',['poison','shield','armor']);
 add('poison','毒の葡萄酒','🍷',1,S,'敵の盾を最大3剥がす。敵に毒2。',(a,b)=>{spend(b,'shield',3);gain(b,'poison',2);},'normal','setup',['poison','shield']);
 add('poison','蜂蜜の治癒','🍯',2,S,'自分の毒を最大2消費し、消費量×2のHPを回復（最大4）。',(a,b)=>{heal(a,Math.min(4,2*spend(a,'poison',2)));},'normal','payoff',['poison','heal']);
 add('poison','沼の招き','🪷',0,S,'自分の毒を最大2消費し、消費量と同数の幻獣を召喚。',(a,b)=>{summon(a,'beast',spend(a,'poison',2));},'normal','setup',['poison','summon']);
 add('poison','膿の鐘','🔔',1,B,'自分の毒を最大3消費し、消費量と同じ力。毒が0なら盾3。',(a,b)=>{if(a.poison===0)gain(a,'shield',3);gain(a,'power',spend(a,'poison',3));},'normal','payoff',['poison','power']);
 add('poison','冥土の代価','🪙',1,S,'手札を1枚捨て、捨てた枚数×2の毒を敵に。HPも同量回復。',(a,b)=>{const k=toss(a,1);gain(b,'poison',2*k);heal(a,2*k);},'normal','setup',['poison','discard','heal']);
 add('poison','怨霊の誓い','👻',2,S,'不死者1体を召喚。敵に毒2。',(a,b)=>{summon(a,'undead',1);gain(b,'poison',2);},'normal','setup',['poison','summon']);
 add('poison','猛毒の種床','🌾',3,S,'敵に毒5。自分に毒2。',(a,b)=>{gain(b,'poison',5);gain(a,'poison',2);},'normal','setup',['poison']);
 add('poison','腐った王冠','👑',3,B,'自分の毒を最大2消費し、消費量だけ最大HPを増やす（HPも同量）。',(a,b)=>{growMax(a,spend(a,'poison',2));},'normal','payoff',['poison','growth']);
 add('poison','水腫の吹き矢','🎯',1,A,'敵に毒1。通常ダメージ3（自分の毒が0なら5）。',(a,b)=>{gain(b,'poison',1);hit(a,b,a.poison===0?5:3);},'normal','setup',['poison','attack']);
 add('poison','眷属の囁き・改','📣',1,S,'眷属が1体以上なら敵に毒3。自分の毒を1消費。',(a,b)=>{if(a.minions>0)gain(b,'poison',3);spend(a,'poison',1);},'normal','setup',['poison','minions']);
 add('poison','幽火の蝋燭','🏮',0,S,'精霊1体を召喚。自分の毒を1消費し、同量のマナ。',(a,b)=>{summon(a,'spirit',1);mana(a,spend(a,'poison',1));},'normal','payoff',['poison','summon','energy']);
 add('poison','死蝶の鱗粉','🦋',2,S,'敵に毒3。敵の盾を2剥がす。精霊1体を召喚。',(a,b)=>{gain(b,'poison',3);spend(b,'shield',2);summon(a,'spirit',1);},'normal','setup',['poison','summon','shield']);
 add('poison','呪骨の拾い','🦴',2,D,'自分に毒1。眷属を1体生贄にし、HPを4回復（生贄1体につき）。',(a,b)=>{gain(a,'poison',1);heal(a,4*sacrifice(a,1));},'normal','payoff',['poison','minions','heal']);
 add('poison','毒鳥の羽毛','🪶',1,D,'自分に毒1。盾4。1枚引く。',(a,b)=>{gain(a,'poison',1);gain(a,'shield',4);draw(a,1);},'normal','defense',['poison','shield','draw']);
 add('poison','腐刃のとげ','🗡️',3,A,'敵に毒2。通常ダメージ5（敵の毒が4以上なら8）。',(a,b)=>{gain(b,'poison',2);hit(a,b,b.poison>=4?8:5);},'normal','payoff',['poison','attack']);
 add('poison','生者の無礼','🙇',0,S,'自分のHPを2支払う（1未満にはならない）。敵に毒2。',(a,b)=>{payLife(a,2);gain(b,'poison',2);},'normal','setup',['poison','hp']);

 // ---- rare 27 (cost 0-4): 毒の爆発・眷属の運用・小さな大技 ----
 add('poison','毒人形の儀式','🪆',2,S,'眷属を最大6体生贄にし、1体につき敵に毒3（最大18）。',(a,b)=>{const k=sacrifice(a,6);gain(b,'poison',3*k);},'rare','engine',['poison','minions']);
 add('poison','腐りかけの凱歌','🎺',3,B,'自分の毒を最大6消費し、消費量の半分（切り捨て）の力と盾。',(a,b)=>{const k=Math.floor(spend(a,'poison',6)/2);gain(a,'power',k);gain(a,'shield',k);},'rare','payoff',['poison','power','shield']);
 add('poison','死霊の宴会','🎭',3,S,'不死者3体を召喚。自分に毒2。',(a,b)=>{summon(a,'undead',3);gain(a,'poison',2);},'rare','setup',['poison','summon']);
 add('poison','毒の遺産・改','📜',2,S,'自分の毒を最大4消費し、消費量の半分（切り捨て）の幻獣を召喚。',(a,b)=>{summon(a,'beast',Math.floor(spend(a,'poison',4)/2));},'rare','payoff',['poison','summon']);
 add('poison','蛇の脱皮','🦎',1,S,'自分の毒を全て消費し、消費量の半分（最大12）の盾。',(a,b)=>{const k=spend(a,'poison',a.poison);gain(a,'shield',Math.min(12,Math.floor(k/2)));},'rare','payoff',['poison','shield']);
 add('poison','瘴気の炉','🔥',2,D,'自分の毒を最大5消費し、消費量と同じ盾。その半分のHPを回復。',(a,b)=>{const k=spend(a,'poison',5);gain(a,'shield',k);heal(a,Math.floor(k/2));},'rare','defense',['poison','shield','heal']);
 add('poison','腐食の刃型','⚔️',2,A,'敵の盾を全て剥がし、剥がした量の半分（最大10）の通常ダメージ。',(a,b)=>{const s=spend(b,'shield',b.shield);hit(a,b,Math.min(10,Math.floor(s/2)));},'rare','payoff',['poison','shield','attack']);
 add('poison','悪疫の大鐘','🔔',4,S,'敵に毒2。眷属1体につき敵に毒2（最大10）。',(a,b)=>{gain(b,'poison',2);gain(b,'poison',Math.min(10,2*a.minions));},'rare','setup',['poison','minions']);
 add('poison','毒泉の沸騰','♨️',3,S,'自分の毒を最大4消費し、消費量×2の強制ダメージ（最大8）。',(a,b)=>{force(b,Math.min(8,2*spend(a,'poison',4)));},'rare','payoff',['poison','force']);
 add('poison','機械と幻獣の鬨','🥁',4,S,'機械兵1体と幻獣1体を召喚。自分に毒3。',(a,b)=>{summon(a,'machine',1);summon(a,'beast',1);gain(a,'poison',3);},'rare','setup',['poison','summon']);
 add('poison','屍の宴','🍖',2,S,'不死者を1体生贄にできたら、敵に毒4。',(a,b)=>{if(sacrifice(a,Math.min(1,syncSummons(a).undead),'undead'))gain(b,'poison',4);},'rare','setup',['poison','minions']);
 add('poison','怨嗟の反射','🪞',2,D,'自分の毒の半分（切り捨て）を敵に付与。盾2。',(a,b)=>{gain(b,'poison',Math.floor(a.poison/2));gain(a,'shield',2);},'rare','defense',['poison','shield']);
 add('poison','眷属の護り','🧱',1,D,'眷属1体につき盾3（最大15）。自分に毒1。',(a,b)=>{gain(a,'shield',Math.min(15,3*a.minions));gain(a,'poison',1);},'rare','defense',['poison','minions','shield']);
 add('poison','毒の帰還','🔁',3,S,'捨て札から1枚回収。自分の毒を最大2消費し、消費量×2の盾。',(a,b)=>{recover(a,1);gain(a,'shield',2*spend(a,'poison',2));},'rare','support',['poison','recover','shield']);
 add('poison','膿の聖堂','⛪',4,B,'自分の毒が10以上なら全て消費し、消費量だけ最大HPを増やす（最大40）。',(a,b)=>{if(a.poison>=10)growMax(a,Math.min(40,spend(a,'poison',a.poison)));},'rare','payoff',['poison','growth']);
 add('poison','機械の瘴気','⚙️',3,S,'敵の毒を最大3消費し、消費量と同じ盾。機械兵1体を召喚。',(a,b)=>{gain(a,'shield',spend(b,'poison',3));summon(a,'machine',1);},'rare','setup',['poison','summon','shield']);
 add('poison','毒の逆流','↩️',2,A,'自分の毒を最大3消費し、消費量×2の通常ダメージ（最大6）。',(a,b)=>{hit(a,b,Math.min(6,2*spend(a,'poison',3)));},'rare','payoff',['poison','attack']);
 add('poison','不死の王命','🏴',4,S,'不死者2体を召喚。自分の毒が5以上なら敵に毒5。自分に毒1。',(a,b)=>{summon(a,'undead',2);if(a.poison>=5)gain(b,'poison',5);gain(a,'poison',1);},'rare','setup',['poison','summon']);
 add('poison','幻獣の屠殺','🐗',3,A,'幻獣を最大4体生贄にし、1体につき通常4ダメージ（最大16）。',(a,b)=>{const k=sacrifice(a,Math.min(4,syncSummons(a).beast),'beast');hit(a,b,4*k);},'rare','payoff',['poison','minions','attack']);
 add('poison','瘴気の血契','🧛',2,S,'自分のHPを最大5支払い（1未満不可）、支払った量×2の毒を敵に（最大10）。',(a,b)=>{const p=payLife(a,5);gain(b,'poison',Math.min(10,2*p));},'rare','setup',['poison','hp']);
 add('poison','膿の結界','🛡️',3,D,'自分の毒を最大6消費し、消費量×2の盾（最大12）。',(a,b)=>{gain(a,'shield',2*spend(a,'poison',6));},'rare','defense',['poison','shield']);
 add('poison','朽ち果てた王座','🪑',2,B,'眷属を1体生贄にできたら、力2と盾2。',(a,b)=>{if(sacrifice(a,1)){gain(a,'power',2);gain(a,'shield',2);}},'rare','payoff',['poison','minions','power']);
 add('poison','呪詛の徴税','💸',3,S,'敵の毒を最大4消費し、消費量×2の盾。',(a,b)=>{gain(a,'shield',2*spend(b,'poison',4));},'rare','setup',['poison','shield','steal']);
 add('poison','幽霊船の鐘','🛎️',4,S,'自分に毒3。精霊2体と不死者1体を召喚。',(a,b)=>{gain(a,'poison',3);summon(a,'spirit',2);summon(a,'undead',1);},'rare','setup',['poison','summon']);
 add('poison','腐った聖杯','🏆',4,B,'自分の毒を最大8消費し、消費量×2の力（最大16）。',(a,b)=>{gain(a,'power',Math.min(16,2*spend(a,'poison',8)));},'rare','payoff',['poison','power']);
 add('poison','毒使いの弔い','⚱️',2,S,'自分の毒が0なら敵に毒4。1以上なら毒を1消費し、盾3。',(a,b)=>{if(a.poison===0)gain(b,'poison',4);else gain(a,'shield',3*spend(a,'poison',1));},'rare','setup',['poison','shield']);
 add('poison','夜の毒蟲','🦂',1,A,'敵に毒1。通常ダメージ3＋眷属1体につき+1（最大+4）。',(a,b)=>{gain(b,'poison',1);hit(a,b,3+Math.min(4,a.minions));},'rare','setup',['poison','minions','attack']);

 // ---- epic 22 (cost 1-6): 眷属の大量運用と毒の爆発 ----
 add('poison','毒竜の胎動','🐲',4,S,'自分の毒を最大10消費し、4消費ごとに竜1体（最大3体）を召喚。',(a,b)=>{summon(a,'dragon',Math.min(3,Math.floor(spend(a,'poison',10)/4)));},'epic','payoff',['poison','summon']);
 add('poison','眷属の爆砕','💥',3,A,'眷属を最大5体生贄にし、1体につき敵に強制3（最大15）。',(a,b)=>{const k=sacrifice(a,5);force(b,3*k);},'epic','payoff',['poison','minions','force']);
 add('poison','毒の回廊','🌀',3,S,'（ルール）以後、自分のターン終了時に敵に毒2。同種は上書き。',(a,b)=>{rule(a,'end','poison',2,'enemy');},'epic','engine',['poison','rule']);
 add('poison','精霊の大葬','🧚',2,S,'精霊を全て生贄にし、1体につき最大HP+2（HPも同量）。',(a,b)=>{const k=sacrifice(a,syncSummons(a).spirit,'spirit');growMax(a,2*k);},'epic','payoff',['poison','minions','growth']);
 add('poison','生贄の盾術','🛡️',2,D,'眷属を最大4体生贄にし、1体につき盾5（最大20）。',(a,b)=>{const k=sacrifice(a,4);gain(a,'shield',Math.min(20,5*k));},'epic','defense',['poison','minions','shield']);
 add('poison','罪の毒祭','⚖️',4,S,'敵の罪を全て消費し、消費量×2の毒を敵に（最大30）。',(a,b)=>{gain(b,'poison',Math.min(30,2*spend(b,'sin',b.sin)));},'epic','payoff',['poison','sin']);
 add('poison','神罰の瘴気','✴️',5,A,'敵の罪を全て消費し、基礎10＋消費量×3の強制ダメージ（最大80）。',(a,b)=>{const s=spend(b,'sin',b.sin);force(b,Math.min(80,10+3*s));},'epic','payoff',['poison','sin','force']);
 add('poison','腐敗の大釜','🍲',5,S,'自分の毒を全て消費。その半分（最大30）を強制、残りを盾（最大60）。',(a,b)=>{const k=spend(a,'poison',a.poison);force(b,Math.min(30,Math.floor(k/2)));gain(a,'shield',Math.min(60,k-Math.floor(k/2)));},'epic','payoff',['poison','force','shield']);
 add('poison','不死の帰還','🌑',3,S,'不死者を全て生贄にし、1体につき盾4（最大40）。自分に毒1。',(a,b)=>{const k=sacrifice(a,syncSummons(a).undead,'undead');gain(a,'shield',Math.min(40,4*k));gain(a,'poison',1);},'epic','defense',['poison','minions','shield']);
 add('poison','眷属の婚礼','💒',4,S,'眷属を最大12体生贄にし、同数の幻獣を召喚。',(a,b)=>{const k=sacrifice(a,12);summon(a,'beast',k);},'epic','engine',['poison','minions','summon']);
 add('poison','毒の大渦','🌊',4,S,'敵の毒を全て消費し、消費量の半分（最大30）を強制ダメージ。',(a,b)=>{const k=spend(b,'poison',b.poison);force(b,Math.min(30,Math.floor(k/2)));},'epic','payoff',['poison','force']);
 add('poison','竜骨の鎧','🦴',5,D,'自分の毒を最大8消費し、消費量×3の盾（最大24）と装甲2。',(a,b)=>{gain(a,'shield',Math.min(24,3*spend(a,'poison',8)));gain(a,'armor',2);},'epic','defense',['poison','shield','armor']);
 add('poison','悪疫の霊廟','🏛️',5,S,'敵に毒10。眷属1体につき敵に毒2（最大10）。',(a,b)=>{gain(b,'poison',10);gain(b,'poison',Math.min(10,2*a.minions));},'epic','setup',['poison','minions']);
 add('poison','腐蝕の再生','♻️',3,S,'捨て札を最大3枚回収し、回収枚数×2の毒を自分に。',(a,b)=>{const k=recover(a,3);gain(a,'poison',2*k);},'epic','engine',['poison','recover']);
 add('poison','膿の王冠','👑',6,B,'自分の毒を全て消費し、消費量の力と盾（各最大40）。',(a,b)=>{const k=spend(a,'poison',a.poison);gain(a,'power',Math.min(40,k));gain(a,'shield',Math.min(40,k));},'epic','payoff',['poison','power','shield']);
 add('poison','屍竜の饗宴','🦖',6,S,'不死者と幻獣を全て生贄にし、1体につき敵に強制4（最大40）。',(a,b)=>{const r=syncSummons(a);const k=sacrifice(a,r.undead,'undead')+sacrifice(a,r.beast,'beast');force(b,Math.min(40,4*k));},'epic','payoff',['poison','minions','force']);
 add('poison','毒の冠婚','💍',2,S,'自分の毒を最大6消費し、消費量の半分（最大3）の精霊を召喚。',(a,b)=>{summon(a,'spirit',Math.min(3,Math.floor(spend(a,'poison',6)/2)));},'epic','payoff',['poison','summon']);
 add('poison','獄卒の鞭','⛓️',3,A,'敵に毒1。眷属1体につき通常3ダメージ（最大12）。',(a,b)=>{gain(b,'poison',1);hit(a,b,Math.min(12,3*a.minions));},'epic','payoff',['poison','minions','attack']);
 add('poison','冥府の帳簿・真','📕',3,S,'自分の毒を最大10消費し、消費量の半分（切り捨て・最大5）だけ引く。',(a,b)=>{draw(a,Math.floor(spend(a,'poison',10)/2));},'epic','engine',['poison','draw']);
 add('poison','蝕毒の精霊王','🧚',5,S,'精霊を3体召喚。自分の毒を全て消費し、消費量のHP回復（最大30）。',(a,b)=>{summon(a,'spirit',3);heal(a,Math.min(30,spend(a,'poison',a.poison)));},'epic','payoff',['poison','summon','heal']);
 add('poison','大病の聖域','🏯',6,D,'自分に毒5。盾30。精霊1体を召喚。',(a,b)=>{gain(a,'poison',5);gain(a,'shield',30);summon(a,'spirit',1);},'epic','defense',['poison','shield','summon']);
 add('poison','悪疫の眷属','🦠',2,S,'自分に毒2。不死者2体を召喚。',(a,b)=>{gain(a,'poison',2);summon(a,'undead',2);},'epic','setup',['poison','summon']);

 // ---- legend 18 (cost 3-9): 切り札級の爆発と大量召喚 ----
 add('poison','腐敗の戦鎚','🔨',4,A,'敵に毒6。自分の毒を全て消費し、消費量の通常ダメージ（最大30）。',(a,b)=>{gain(b,'poison',6);hit(a,b,Math.min(30,spend(a,'poison',a.poison)));},'legend','payoff',['poison','attack']);
 add('poison','不死者の大行進','🚶',7,S,'不死者5体を召喚。自分と敵に毒5。',(a,b)=>{summon(a,'undead',5);gain(a,'poison',5);gain(b,'poison',5);},'legend','setup',['poison','summon']);
 add('poison','屍骨の王冠','💀',6,B,'不死者を最大5体生贄にし、1体につき力3（最大15）。',(a,b)=>{const k=sacrifice(a,Math.min(5,syncSummons(a).undead),'undead');gain(a,'power',3*k);},'legend','payoff',['poison','minions','power']);
 add('poison','毒皇の御前','🤴',8,S,'敵の毒を全て消費し、消費量×2の強制ダメージ（最大80）。',(a,b)=>{const k=spend(b,'poison',b.poison);force(b,Math.min(80,2*k));},'legend','payoff',['poison','force']);
 add('poison','毒蛇の大神殿','🛕',9,S,'自分の毒を最大40消費。半分（最大20）を最大HPに、残りを力（最大20）。',(a,b)=>{const k=spend(a,'poison',40);growMax(a,Math.min(20,Math.floor(k/2)));gain(a,'power',Math.min(20,k-Math.floor(k/2)));},'legend','payoff',['poison','growth','power']);
 add('poison','眷属の饗宴','🍽️',5,A,'眷属を最大12体生贄にし、1体につき通常5ダメージ（最大40）。',(a,b)=>{const k=sacrifice(a,12);hit(a,b,Math.min(40,5*k));},'legend','payoff',['poison','minions','attack']);
 add('poison','大瘴気の結界','🧿',6,D,'自分の毒が20以上なら全て消費し、消費量の盾（最大100）。',(a,b)=>{if(a.poison>=20)gain(a,'shield',Math.min(100,spend(a,'poison',a.poison)));},'legend','defense',['poison','shield']);
 add('poison','精霊の大治癒','🌟',6,S,'精霊を全て生贄にし、1体につきHP8回復（最大60）。',(a,b)=>{const k=sacrifice(a,syncSummons(a).spirit,'spirit');heal(a,Math.min(60,8*k));},'legend','payoff',['poison','minions','heal']);
 add('poison','竜の墓場','⚰️',7,X,'竜を全て生贄にし、1体につき敵に毒10（最大50）。（使用後に消滅）',(a,b)=>{const k=sacrifice(a,syncSummons(a).dragon,'dragon');gain(b,'poison',Math.min(50,10*k));},'legend','payoff',['poison','minions','exhaust']);
 add('poison','毒の天秤・改','⚖️',4,S,'自分の毒が敵より多い場合、その差（最大30）を敵に付与。',(a,b)=>{gain(b,'poison',Math.min(30,Math.max(0,a.poison-b.poison)));},'legend','payoff',['poison']);
 add('poison','幽霊騎士団','🏇',5,S,'不死者2体と機械兵1体を召喚。自分に毒3。',(a,b)=>{summon(a,'undead',2);summon(a,'machine',1);gain(a,'poison',3);},'legend','setup',['poison','summon']);
 add('poison','冥界の大狩','🏹',5,A,'不死者と幻獣の数×2の通常ダメージ（最大30）。',(a,b)=>{const r=syncSummons(a);hit(a,b,Math.min(30,2*(r.undead+r.beast)));},'legend','payoff',['poison','minions','attack']);
 add('poison','竜王の血涙','🩸',8,S,'自分に毒8。竜2体を召喚し、敵に毒8。',(a,b)=>{gain(a,'poison',8);summon(a,'dragon',2);gain(b,'poison',8);},'legend','setup',['poison','summon']);
 add('poison','呪毒の大海','🕳️',9,S,'敵に毒12。自分の毒を最大15消費し、消費量×4の強制ダメージ（最大60）。',(a,b)=>{gain(b,'poison',12);force(b,Math.min(60,4*spend(a,'poison',15)));},'legend','payoff',['poison','force']);
 add('poison','墓標の盟約','🪦',3,D,'不死者を1体生贄にできたら盾10。自分に毒2。',(a,b)=>{if(sacrifice(a,Math.min(1,syncSummons(a).undead),'undead'))gain(a,'shield',10);gain(a,'poison',2);},'legend','defense',['poison','minions','shield']);
 add('poison','腐蝕の大鐘','🔔',5,S,'眷属1体につき盾3（最大30）。敵に毒1×眷属数（最大10）。',(a,b)=>{gain(a,'shield',Math.min(30,3*a.minions));gain(b,'poison',Math.min(10,a.minions));},'legend','setup',['poison','minions','shield']);
 add('poison','生ける災厄','☠️',6,A,'自分のHPを最大10支払い（1未満不可）、支払い量×2の強制ダメージ（最大20）。',(a,b)=>{const p=payLife(a,10);force(b,Math.min(20,2*p));},'legend','payoff',['poison','hp','force']);
 add('poison','瘴気の御霊','👤',4,B,'自分の毒を最大8消費し、消費量の半分（切り捨て・最大4）の精霊を召喚。',(a,b)=>{summon(a,'spirit',Math.floor(spend(a,'poison',8)/2));},'legend','payoff',['poison','summon']);

 // ---- mythic 5 (cost 7-12): 切り札・降臨 ----
 add('poison','毒竜の降臨','🐉',10,S,'敵の毒を全て消費。消費量10につき竜1体（最大4体）を召喚し、消費量の強制ダメージ（最大100）。',(a,b)=>{const k=spend(b,'poison',b.poison);summon(a,'dragon',Math.min(4,Math.floor(k/10)));force(b,Math.min(100,k));},'mythic','payoff',['poison','summon','force']);
 add('poison','永劫の毒庭','🌿',7,B,'自分の毒を最大40消費。半分（最大20）を最大HPに（HPも同量）、残りを盾（最大20）。',(a,b)=>{const k=spend(a,'poison',40);growMax(a,Math.min(20,Math.floor(k/2)));gain(a,'shield',Math.min(20,k-Math.floor(k/2)));},'mythic','payoff',['poison','growth','shield']);
 add('poison','不死王の大葬列','💠',11,S,'不死者を全て生贄にし、1体につき敵に強制3（最大60）と最大HP+2（最大24）。',(a,b)=>{const k=sacrifice(a,syncSummons(a).undead,'undead');force(b,Math.min(60,3*k));growMax(a,Math.min(24,2*k));},'mythic','payoff',['poison','minions','force','growth']);
 add('poison','神罰の毒壺','🏺',12,A,'敵の罪を全て消費し、基礎20＋消費量×3の強制ダメージ（最大120）。自分の毒を全て消費し、同量のHP回復（最大60）。',(a,b)=>{const s=spend(b,'sin',b.sin);force(b,Math.min(120,20+3*s));heal(a,Math.min(60,spend(a,'poison',a.poison)));},'mythic','payoff',['poison','sin','force','heal']);
 add('poison','大毒壺の爆裂','💥',9,S,'自分と敵の毒を全て消費し、合計量の強制ダメージ（最大120）。',(a,b)=>{const k=spend(a,'poison',a.poison)+spend(b,'poison',b.poison);force(b,Math.min(120,k));},'mythic','payoff',['poison','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
