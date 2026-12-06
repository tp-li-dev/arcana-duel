/* 百花繚乱篇 cards-w-rift-1: 100 cards (theme rift 裂隙), edition 'wave'.
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。裂隙を開き、その場で消費してダメージ・ドロー・除外回収する。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. 一体型（1枚で完結）を過半数に置く。
 * 使用は CONTRACT.md の既存ヘルパーのみ（gain, spend, hit, force, heal, summon, draw, mill, toss, recover, mana, growMax, payLife, rule）。
 * 可変値はすべて Math.min で上限を設け、説明文に上限を書く。再帰・新フィールドなし。
 * 数値は草案。最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('rift','裂け目の覗き穴','🕳️',0,A,'裂隙2を開き、その場で全て消費して消費量×2の攻撃。',(a,b)=>{gain(a,'rift',2);hit(a,b,spend(a,'rift',2)*2);},'normal','setup',['rift','attack']);
 add('rift','薄皮の割れ目','🩹',1,D,'裂隙3を開き、その場で全て消費して消費量×2の盾。',(a,b)=>{gain(a,'rift',3);gain(a,'shield',spend(a,'rift',3)*2);},'normal','setup',['rift','shield']);
 add('rift','千切れた地図','🗺️',1,S,'裂隙2を開き、その場で全て消費して消費量だけ引く。',(a,b)=>{gain(a,'rift',2);draw(a,spend(a,'rift',2));},'normal','setup',['rift','draw']);
 add('rift','空隙の一呼吸','🌬️',0,S,'裂隙1を開き、その場で消費して1枚引く。',(a,b)=>{gain(a,'rift',1);if(spend(a,'rift',1)>0)draw(a,1);},'normal','support',['rift','draw']);
 add('rift','開きかけの扉','🚪',1,S,'裂隙4を得る。次の自分のターン開始時に裂隙1。',(a,b)=>{gain(a,'rift',4);rule(a,'start','rift',1);},'normal','setup',['rift','rule']);
 add('rift','裂隙の切り抜き','✂️',1,A,'裂隙を最大2消費。敵の盾を4剥ぎ、3＋消費量×2の攻撃。',(a,b)=>{const k=spend(a,'rift',2);spend(b,'shield',4);hit(a,b,3+k*2);},'normal','payoff',['rift','shield','attack']);
 add('rift','欠けた呪文','🌀',1,S,'裂隙を最大3消費し、消費量×2の固定ダメージ（最大6）。',(a,b)=>{force(b,Math.min(6,spend(a,'rift',3)*2));},'normal','payoff',['rift','force']);
 add('rift','薄氷の封印','❄️',2,S,'裂隙3を開く。敵に霜2。',(a,b)=>{gain(a,'rift',3);gain(b,'frost',2);},'normal','setup',['rift','frost']);
 add('rift','小石の落下','🪨',0,A,'2ダメージ＋裂隙を最大2消費し、消費量×3の攻撃。',(a,b)=>{hit(a,b,2+spend(a,'rift',2)*3);},'normal','payoff',['rift','attack']);
 add('rift','反響する穴','🔊',1,B,'裂隙2を開き、その場で全て消費して消費量と同じ攻撃力を得る。',(a,b)=>{gain(a,'rift',2);gain(a,'power',spend(a,'rift',2));},'normal','support',['rift','power']);
 add('rift','裏返す封筒','✉️',2,S,'左端の手札1枚を除外。除外できたら裂隙3を得て、その数だけ引く。',(a,b)=>{const n=toss(a,1,true);gain(a,'rift',n*3);draw(a,n);},'normal','support',['rift','exile','draw']);
 add('rift','落ちる砂時計','⏳',2,S,'山札の上2枚を除外。1枚につき裂隙2を得る。',(a,b)=>{const n=mill(a,2,true);gain(a,'rift',n*2);},'normal','support',['rift','exile']);
 add('rift','崩れた回廊','🏚️',2,D,'裂隙を最大6消費し、消費量×2の盾（最大12）。',(a,b)=>{gain(a,'shield',Math.min(12,spend(a,'rift',6)*2));},'normal','defense',['rift','shield']);
 add('rift','押し込まれた影','🌑',1,S,'裂隙を最大4消費し、消費量だけ敵に借金。',(a,b)=>{gain(b,'debt',spend(a,'rift',4));},'normal','payoff',['rift','debt']);
 add('rift','割れた鏡','🪞',2,R,'以後、自分がドローするたび裂隙1。',(a,b)=>{rule(a,'draw','rift',1);},'normal','engine',['rift','rule']);
 add('rift','断層の衝撃','💥',2,A,'3ダメージ＋裂隙を最大5消費し、消費量×2の攻撃。',(a,b)=>{hit(a,b,3+spend(a,'rift',5)*2);},'normal','payoff',['rift','attack']);
 add('rift','拾い集めの手','🤲',1,S,'除外の最後の1枚を手札へ。回収できたら裂隙4を得る。',(a,b)=>{const n=recover(a,1,'exile');gain(a,'rift',n*4);},'normal','setup',['rift','recover']);
 add('rift','裂け目のささやき','🫧',0,S,'裂隙1を得る。自分のターン終了時に裂隙2を得る。',(a,b)=>{gain(a,'rift',1);rule(a,'end','rift',2);},'normal','setup',['rift','rule']);
 add('rift','閉じない傷口','🩸',1,X,'自分に強制3ダメージ。裂隙5を得る。',(a,b)=>{force(a,3);gain(a,'rift',5);},'normal','setup',['rift','blood']);
 add('rift','裂隙の番人','🛡️',3,D,'盾4と装甲1を得て、裂隙2を得る。',(a,b)=>{gain(a,'shield',4);gain(a,'armor',1);gain(a,'rift',2);},'normal','defense',['rift','shield','armor']);
 add('rift','逆さまの扉','🙃',1,S,'裂隙2を開き、その場で全て消費して魔力2。',(a,b)=>{gain(a,'rift',2);mana(a,spend(a,'rift',2));},'normal','setup',['rift','energy']);
 add('rift','霧の裂き目','🌫️',1,S,'裂隙を最大3消費し、消費量だけ敵の盾を剥ぐ。',(a,b)=>{spend(b,'shield',spend(a,'rift',3));},'normal','payoff',['rift','shield']);
 add('rift','小さな魔法陣','✨',3,B,'裂隙4を得て、蓄電2を得る。',(a,b)=>{gain(a,'rift',4);gain(a,'charge',2);},'normal','setup',['rift','charge']);
 add('rift','欠片の拾い方','🧩',2,S,'左端の手札1枚を捨て札へ。捨てたら裂隙3を得て1枚引く。',(a,b)=>{const n=toss(a,1,false);gain(a,'rift',n*3);draw(a,n);},'normal','support',['rift','draw']);
 add('rift','穴の底の覗き込み','🔍',2,S,'2枚引く。引いた枚数×2の裂隙を得る。',(a,b)=>{const before=a.hand.length;draw(a,2);gain(a,'rift',(a.hand.length-before)*2);},'normal','support',['rift','draw']);
 add('rift','裂け目の小鬼','👹',3,A,'不死者1体を召喚。裂隙を最大3消費し、消費量×2の攻撃。',(a,b)=>{summon(a,'undead',1);hit(a,b,spend(a,'rift',3)*2);},'normal','setup',['rift','summon','attack']);
 add('rift','裂隙の献上','🎁',0,S,'自分の裂隙を全て消費し、消費量の半分（最大10）だけHP回復。',(a,b)=>{heal(a,Math.min(10,Math.floor(spend(a,'rift',a.rift)/2)));},'normal','support',['rift','heal']);
 add('rift','薄れる穴','🌘',3,A,'6ダメージ。裂隙2を得る。',(a,b)=>{hit(a,b,6);gain(a,'rift',2);},'normal','payoff',['rift','attack']);

 // ---- rare 27 (cost 0-4) ----
 add('rift','開口の号令','📯',1,S,'裂隙3を開く。敵に熱2。',(a,b)=>{gain(a,'rift',3);gain(b,'heat',2);},'rare','setup',['rift','heat']);
 add('rift','二重の裂け目','🕳️',2,A,'裂隙4を開き、その場で全て消費して消費量×2＋2の攻撃。',(a,b)=>{gain(a,'rift',4);hit(a,b,spend(a,'rift',4)*2+2);},'rare','setup',['rift','attack']);
 add('rift','引き裂く手','🫳',2,A,'4＋裂隙を最大5消費し消費量×2の貫通攻撃。',(a,b)=>{hit(a,b,4+spend(a,'rift',5)*2,true);},'rare','payoff',['rift','pierce']);
 add('rift','除外の蔵','🏺',2,S,'除外の札を最大2枚手札へ。1枚につき裂隙3を得る。',(a,b)=>{const n=recover(a,2,'exile');gain(a,'rift',n*3);},'rare','support',['rift','recover']);
 add('rift','次元の杭','📌',1,D,'裂隙を最大4消費し、消費量×2の盾と装甲1。',(a,b)=>{gain(a,'shield',spend(a,'rift',4)*2);gain(a,'armor',1);},'rare','defense',['rift','shield','armor']);
 add('rift','火花の裂隙','🔥',2,S,'裂隙を最大6消費し、消費量だけ敵に熱。',(a,b)=>{gain(b,'heat',spend(a,'rift',6));},'rare','payoff',['rift','heat']);
 add('rift','引き寄せの穴','🧲',1,S,'裂隙2を得て1枚引く。',(a,b)=>{gain(a,'rift',2);draw(a,1);},'rare','support',['rift','draw']);
 add('rift','連なる亀裂','⛓️',3,A,'2＋裂隙を最大6消費し、消費量2つごとに4ダメージ（切り捨て）。',(a,b)=>{hit(a,b,2+Math.floor(spend(a,'rift',6)/2)*4);},'rare','payoff',['rift','attack']);
 add('rift','眠れる龍穴','🐉',3,S,'竜1体を召喚し、裂隙3を得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'rift',3);},'rare','setup',['rift','summon']);
 add('rift','巻き戻しの盤','♟️',2,S,'捨て札の最後の1枚を手札へ。回収できたら裂隙2を得る。',(a,b)=>{gain(a,'rift',recover(a,1,'discard')*2);},'rare','support',['rift','recover']);
 add('rift','空隙の盾','🫥',2,D,'裂隙を全て消費し、消費量の盾（最大40）。',(a,b)=>{gain(a,'shield',Math.min(40,spend(a,'rift',a.rift)));},'rare','defense',['rift','shield']);
 add('rift','剥がれ落ちる皮','🐚',1,S,'敵の盾を全て剥ぎ、剥いだ量（最大30）と同じ裂隙を得る。',(a,b)=>{const s=spend(b,'shield',b.shield);gain(a,'rift',Math.min(30,s));},'rare','payoff',['rift','shield']);
 add('rift','割り込む亀裂','🪓',3,S,'敵の毒を最大5消費し、同じ量の裂隙を得る。全裂隙を消費して固定ダメージ（最大60）。',(a,b)=>{gain(a,'rift',spend(b,'poison',5));force(b,Math.min(60,spend(a,'rift',a.rift)));},'rare','payoff',['rift','poison','force']);
 add('rift','奈落の番人','🕷️',2,X,'山札の上3枚を除外。1枚につき敵に毒2と裂隙1。',(a,b)=>{const n=mill(a,3,true);gain(b,'poison',n*2);gain(a,'rift',n);},'rare','setup',['rift','exile','poison']);
 add('rift','凍てつく裂け目','🧊',2,S,'裂隙を最大4消費し、消費量だけ敵に霜。',(a,b)=>{gain(b,'frost',spend(a,'rift',4));},'rare','payoff',['rift','frost']);
 add('rift','虚ろの肢','🦴',4,A,'左端の手札1枚を除外できたら、裂隙を全て消費して消費量×2の攻撃（最大80）。',(a,b)=>{if(toss(a,1,true)>0)hit(a,b,Math.min(80,spend(a,'rift',a.rift)*2));},'rare','payoff',['rift','exile','attack']);
 add('rift','二段階の起動','🔁',3,S,'裂隙2を得る。以後、自分のターン開始時に裂隙2。',(a,b)=>{gain(a,'rift',2);rule(a,'start','rift',2);},'rare','engine',['rift','rule']);
 add('rift','滑落する防壁','🧱',2,D,'裂隙を全て消費し、消費量の装甲（最大20）。',(a,b)=>{gain(a,'armor',Math.min(20,spend(a,'rift',a.rift)));},'rare','defense',['rift','armor']);
 add('rift','幻の抜け道','🌁',1,S,'裂隙2を得る。手札が5枚以下なら1枚引く。',(a,b)=>{gain(a,'rift',2);if(a.hand.length<=5)draw(a,1);},'rare','support',['rift','draw']);
 add('rift','崩れる境界','🌉',4,A,'裂隙を最大10消費し、消費量×3の貫通攻撃（最大30）。',(a,b)=>{hit(a,b,Math.min(30,spend(a,'rift',10)*3),true);},'rare','payoff',['rift','pierce']);
 add('rift','戦火の亀裂','🌋',3,A,'敵の熱を全て消費し、消費量だけ裂隙を得る。消費量と同じ攻撃（最大30）。',(a,b)=>{const h=spend(b,'heat',b.heat);gain(a,'rift',h);hit(a,b,Math.min(30,h));},'rare','payoff',['rift','heat','attack']);
 add('rift','薄紙の結界','📄',0,D,'裂隙1を開き、その場で消費して盾4。',(a,b)=>{gain(a,'rift',1);gain(a,'shield',spend(a,'rift',1)*4);},'rare','defense',['rift','shield']);
 add('rift','滅びの回廊','🌑',4,S,'裂隙を全て消費し、その半分（最大20）の毒と熱を敵に与える。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(b,'poison',Math.min(20,Math.floor(k/2)));gain(b,'heat',Math.min(20,Math.floor(k/2)));},'rare','payoff',['rift','poison','heat']);
 add('rift','三連の裂目','🔺',4,A,'裂隙3を開き、その場で全て消費して3＋消費量×3の貫通攻撃。',(a,b)=>{gain(a,'rift',3);hit(a,b,3+spend(a,'rift',3)*3,true);},'rare','payoff',['rift','pierce']);
 add('rift','ほどける宝箱','🎁',3,X,'山札の上1枚を除外し、裂隙4を得る。',(a,b)=>{mill(a,1,true);gain(a,'rift',4);},'rare','setup',['rift','exile']);
 add('rift','鏡の地平','🌅',2,S,'裂隙を最大4消費し、消費量×2のHP回復。',(a,b)=>{heal(a,spend(a,'rift',4)*2);},'rare','support',['rift','heal']);
 add('rift','浮かぶ破片','💠',1,S,'裂隙2を開き、その場で全て消費して消費量と同じ蓄電を得る。',(a,b)=>{gain(a,'rift',2);gain(a,'charge',spend(a,'rift',2));},'rare','setup',['rift','charge']);

 // ---- epic 22 (cost 1-6) ----
 add('rift','裂隙の大狩り','🐗',4,A,'裂隙を最大8消費し、消費量×2＋3の攻撃と同量の盾。',(a,b)=>{const k=spend(a,'rift',8);hit(a,b,k*2+3);gain(a,'shield',k);},'epic','payoff',['rift','attack','shield']);
 add('rift','亀裂の連鎖','🔗',3,R,'裂隙2を得る。以後、自分がカードを除外するたび裂隙3。',(a,b)=>{gain(a,'rift',2);rule(a,'exile','rift',3);},'epic','engine',['rift','rule','exile']);
 add('rift','除外の凱旋','🎖️',4,S,'除外の札を最大4枚手札へ。1枚につき裂隙3を得る。',(a,b)=>{const n=recover(a,4,'exile');gain(a,'rift',n*3);},'epic','support',['rift','recover']);
 add('rift','深淵の書庫','📚',5,S,'山札の上4枚を除外。1枚につき裂隙3、さらに魔力を最大2得る。',(a,b)=>{const n=mill(a,4,true);gain(a,'rift',n*3);mana(a,Math.min(n,2));},'epic','setup',['rift','exile','energy']);
 add('rift','穿つ虚空','🕳️',3,A,'裂隙を最大6消費し、消費量×3の貫通攻撃。',(a,b)=>{hit(a,b,spend(a,'rift',6)*3,true);},'epic','payoff',['rift','pierce']);
 add('rift','扉の番人・改','🚪',3,D,'裂隙を全て消費し、消費量×2の盾（最大60）と装甲2。',(a,b)=>{gain(a,'shield',Math.min(60,spend(a,'rift',a.rift)*2));gain(a,'armor',2);},'epic','defense',['rift','shield','armor']);
 add('rift','裂け目の発火','🧨',2,A,'4ダメージ。裂隙を最大5消費し、消費量だけ敵に熱。',(a,b)=>{hit(a,b,4);gain(b,'heat',spend(a,'rift',5));},'epic','payoff',['rift','heat','attack']);
 add('rift','凍れる亀裂','🌨️',2,S,'裂隙を全て消費し、消費量（最大20）だけ敵に霜。',(a,b)=>{gain(b,'frost',Math.min(20,spend(a,'rift',a.rift)));},'epic','payoff',['rift','frost']);
 add('rift','死の裂け目','☠️',4,A,'自分のHPを最大10払い、払った量×2の裂隙を得る。全て消費し消費量の攻撃（最大60）。',(a,b)=>{const p=payLife(a,10);gain(a,'rift',p*2);hit(a,b,Math.min(60,spend(a,'rift',a.rift)));},'epic','payoff',['rift','lifecost','attack']);
 add('rift','貯め込む空隙','🫙',2,B,'裂隙6を得る。以後、自分のターン開始時に裂隙2。',(a,b)=>{gain(a,'rift',6);rule(a,'start','rift',2);},'epic','setup',['rift','rule']);
 add('rift','空の手札、満ちる裂け目','🌌',2,S,'手札が2枚以下なら裂隙5を得て2枚引く。',(a,b)=>{if(a.hand.length<=2){gain(a,'rift',5);draw(a,2);}},'epic','support',['rift','draw']);
 add('rift','ねじれた召喚門','🌀',4,S,'不死者2体を召喚。裂隙を最大4消費し、消費量×2の盾。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',spend(a,'rift',4)*2);},'epic','setup',['rift','summon','shield']);
 add('rift','割れた王冠','👑',5,A,'敵の盾を全て剥ぎ、剥いだ量（最大40）の裂隙を得る。その量＋5の貫通攻撃。',(a,b)=>{const s=spend(b,'shield',b.shield);gain(a,'rift',Math.min(40,s));hit(a,b,Math.min(40,s)+5,true);},'epic','payoff',['rift','shield','pierce']);
 add('rift','虚空の供物','🕯️',4,X,'手札を最大2枚除外。1枚につき裂隙4を得て、その数だけ引く。',(a,b)=>{const n=toss(a,2,true);gain(a,'rift',n*4);draw(a,n);},'epic','setup',['rift','exile','draw']);
 add('rift','空間の飢え','🌪️',3,A,'裂隙を全て消費し、消費量の貫通攻撃（最大50）。',(a,b)=>{hit(a,b,Math.min(50,spend(a,'rift',a.rift)),true);},'epic','payoff',['rift','pierce']);
 add('rift','魔導の四隅','🔷',6,S,'裂隙10を開き、全て消費して消費量のうち最大6を魔力に。',(a,b)=>{gain(a,'rift',10);mana(a,Math.min(6,spend(a,'rift',a.rift)));},'epic','support',['rift','energy']);
 add('rift','亀裂の帳簿','📒',2,S,'敵の借金を最大10消費し、消費量だけ裂隙を得る。',(a,b)=>{gain(a,'rift',spend(b,'debt',10));},'epic','payoff',['rift','debt']);
 add('rift','霧の騎兵','🐺',3,S,'幻獣1体を召喚。裂隙3を得て、敵に毒2。',(a,b)=>{summon(a,'beast',1);gain(a,'rift',3);gain(b,'poison',2);},'epic','setup',['rift','summon','poison']);
 add('rift','裂隙の陣','🔯',5,D,'裂隙を全て消費し、消費量の半分（最大30）だけ回復し、消費量（最大30）の盾。',(a,b)=>{const k=spend(a,'rift',a.rift);heal(a,Math.min(30,Math.floor(k/2)));gain(a,'shield',Math.min(30,k));},'epic','defense',['rift','heal','shield']);
 add('rift','予約された亀裂','📅',1,S,'裂隙2を得る。以後、自分のターン開始時に裂隙3。',(a,b)=>{gain(a,'rift',2);rule(a,'start','rift',3);},'epic','engine',['rift','rule']);
 add('rift','三界の穴','🌑',6,A,'裂隙を最大12消費し、消費量×3の貫通攻撃（最大36）。',(a,b)=>{hit(a,b,spend(a,'rift',12)*3,true);},'epic','payoff',['rift','pierce']);
 add('rift','ドロップする記憶','💭',3,S,'山札の上3枚を除外し、その枚数を手札へ戻す。戻した数だけ裂隙を得る。',(a,b)=>{const n=mill(a,3,true);recover(a,n,'exile');gain(a,'rift',n);},'epic','support',['rift','exile','recover']);

 // ---- legend 18 (cost 3-9) ----
 add('rift','裂隙の大鎌','⚔️',5,A,'裂隙を最大12消費し、消費量×3の貫通攻撃（最大36）。',(a,b)=>{hit(a,b,Math.min(36,spend(a,'rift',12)*3),true);},'legend','payoff',['rift','pierce']);
 add('rift','虚空の織り手','🧶',6,S,'手札を最大9枚除外。1枚につき裂隙4を得て、その数（最大4）だけ引く。',(a,b)=>{const n=toss(a,9,true);gain(a,'rift',n*4);draw(a,Math.min(n,4));},'legend','setup',['rift','exile','draw']);
 add('rift','断層の王座','👑',7,B,'裂隙を全て消費し、消費量×2の攻撃力（最大60）。',(a,b)=>{gain(a,'power',Math.min(60,spend(a,'rift',a.rift)*2));},'legend','payoff',['rift','power']);
 add('rift','二つの虚空','🌓',4,X,'手札を最大3枚除外。1枚につき裂隙5を得て、全て消費し消費量の固定ダメージ（最大60）。',(a,b)=>{const n=toss(a,3,true);gain(a,'rift',n*5);force(b,Math.min(60,spend(a,'rift',a.rift)));},'legend','payoff',['rift','exile','force']);
 add('rift','次元の食卓','🍽️',8,S,'敵の盾と毒を全て消費し、合計量（最大50）の裂隙を得る。全て消費し消費量×2の固定ダメージ（最大100）。',(a,b)=>{const t=spend(b,'shield',b.shield)+spend(b,'poison',b.poison);gain(a,'rift',Math.min(50,t));force(b,Math.min(100,spend(a,'rift',a.rift)*2));},'legend','payoff',['rift','shield','poison','force']);
 add('rift','空間の回廊・改','🏛️',5,R,'以後、自分のターン開始時に裂隙4。ドローするたび裂隙1。',(a,b)=>{rule(a,'start','rift',4);rule(a,'draw','rift',1);},'legend','engine',['rift','rule']);
 add('rift','忘却の極み','🌫️',4,S,'除外の札を最大9枚手札へ。1枚につき裂隙2を得る。',(a,b)=>{const n=recover(a,9,'exile');gain(a,'rift',n*2);},'legend','support',['rift','recover']);
 add('rift','臨界の吸い込み','🌀',6,D,'裂隙を全て消費し、消費量×2の盾（最大120）と、消費量の半分（最大30）のHP回復。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(120,k*2));heal(a,Math.min(30,Math.floor(k/2)));},'legend','defense',['rift','shield','heal']);
 add('rift','割れ目の王冠','💎',7,A,'自分のHPを最大20払い、払った量×2の裂隙を得る。全て消費し消費量の貫通攻撃（最大80）。',(a,b)=>{const p=payLife(a,20);gain(a,'rift',p*2);hit(a,b,Math.min(80,spend(a,'rift',a.rift)),true);},'legend','payoff',['rift','lifecost','pierce']);
 add('rift','黙示の穴','📖',9,S,'山札の上8枚を除外。1枚につき敵に毒3と裂隙2を得る。',(a,b)=>{const n=mill(a,8,true);gain(b,'poison',n*3);gain(a,'rift',n*2);},'legend','setup',['rift','exile','poison']);
 add('rift','小さな王座','🪑',3,S,'裂隙6を開き、全て消費して消費量×2の攻撃力を得る。',(a,b)=>{gain(a,'rift',6);gain(a,'power',spend(a,'rift',6)*2);},'legend','setup',['rift','power']);
 add('rift','奈落の聖餐','🥂',8,X,'手札を最大9枚除外。1枚につき裂隙2を得る。除外数（最大9）×5の固定ダメージ。',(a,b)=>{const n=toss(a,9,true);force(b,Math.min(9,n)*5);gain(a,'rift',n*2);},'legend','payoff',['rift','exile','force']);
 add('rift','逆流の裂け目','🌊',6,A,'捨て札1枚につき貫通6ダメージ（最大10枚まで）。同じ数の裂隙を得る。',(a,b)=>{const d=Math.min(a.discard.length,10);hit(a,b,d*6,true);gain(a,'rift',d);},'legend','payoff',['rift','discard','pierce']);
 add('rift','彼方の亀裂','🌠',5,S,'裂隙を最大30消費し、消費量だけ敵に霜。',(a,b)=>{gain(b,'frost',spend(a,'rift',30));},'legend','payoff',['rift','frost']);
 add('rift','破棄の祝福','🕊️',4,R,'以後、自分が手札を捨てるたび裂隙3。',(a,b)=>{rule(a,'discard','rift',3);},'legend','engine',['rift','rule','discard']);
 add('rift','裂け目の血統','🩸',9,B,'裂隙を全て消費し、消費量の半分（最大40）だけ最大HPを増やす（回復はしない）。',(a,b)=>{growMax(a,Math.min(40,Math.floor(spend(a,'rift',a.rift)/2)),false);},'legend','payoff',['rift','maxhp']);
 add('rift','連続する虚空','🌩️',7,S,'裂隙を全て消費し、消費量（最大50）の盾と同量の固定ダメージ。',(a,b)=>{const k=Math.min(50,spend(a,'rift',a.rift));gain(a,'shield',k);force(b,k);},'legend','payoff',['rift','shield','force']);
 add('rift','扉の向こうの神殿','🏯',6,S,'不死者1体と竜1体を召喚。裂隙5を得る。',(a,b)=>{summon(a,'undead',1);summon(a,'dragon',1);gain(a,'rift',5);},'legend','setup',['rift','summon']);

 // ---- mythic 5 (cost 8-12): 裂隙の降臨 ----
 add('rift','世界裂界・開闢','🌌',10,S,'裂隙12を開き、全て消費して消費量×3の固定ダメージ（最大120）。消費量の半分（最大30）だけ最大HPを増やす（回復はしない）。',(a,b)=>{gain(a,'rift',12);const k=spend(a,'rift',a.rift);force(b,Math.min(120,k*3));growMax(a,Math.min(30,Math.floor(k/2)),false);},'mythic','payoff',['rift','force','maxhp']);
 add('rift','次元裂壊の大顎','🦈',12,A,'山札の上5枚を除外し、1枚につき裂隙3。全て消費し消費量×2の貫通攻撃（最大120）。',(a,b)=>{const n=mill(a,5,true);gain(a,'rift',n*3);hit(a,b,Math.min(120,spend(a,'rift',a.rift)*2),true);},'mythic','payoff',['rift','exile','pierce']);
 add('rift','空白の回廊','🕳️',9,S,'裂隙を全て消費し、消費量×3の盾（最大90）。消費量が12以上なら2枚引く。',(a,b)=>{const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(90,k*3));if(k>=12)draw(a,2);},'mythic','defense',['rift','shield','draw']);
 add('rift','除外の終焉','⌛',11,S,'除外の札を最大9枚手札へ。1枚につき裂隙5を得て、全て消費し消費量×2の固定ダメージ（最大120）。',(a,b)=>{const n=recover(a,9,'exile');gain(a,'rift',n*5);force(b,Math.min(120,spend(a,'rift',a.rift)*2));},'mythic','payoff',['rift','recover','force']);
 add('rift','無限の裂け目','♾️',8,R,'以後、自分がドローするたび裂隙2、ターン開始時に裂隙5。全裂隙を消費し消費量の毒（最大60）を敵に与える。',(a,b)=>{rule(a,'draw','rift',2);rule(a,'start','rift',5);gain(b,'poison',Math.min(60,spend(a,'rift',a.rift)));},'mythic','engine',['rift','rule','poison']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
