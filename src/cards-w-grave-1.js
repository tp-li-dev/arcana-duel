/* 百花繚乱篇 grave-1（墓地・捨て札・除外）: 100 cards, edition 'wave'.
 * 序盤〜中盤を回す軽量カード（N0–2 中心）と、手札を捨てる・除外するその場で攻撃・盾・回復・ドローに変える一体型を中心にする。
 * 構成: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5。コストは各レアリティの指定範囲内。
 * Only CONTRACT.md helpers are used (toss, mill, recover, draw, hit, force, heal, gain, spend, payLife, rule, summon, growMax, mana).
 * No new fighter fields, no recursion, no new top-level identifiers. Every variable term is capped in the description.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28（cost 0–3）----
 add('grave','捨て札の刃','🗡️',1,A,'左端の手札を1枚捨てる。3＋捨てた枚数×4の通常攻撃。',(a,b)=>{const n=toss(a,1);hit(a,b,3+n*4);},'normal','setup',['discard','attack']);
 add('grave','骨噛みの盾','🦴',1,D,'左端の手札を2枚まで捨てる。捨てた枚数×3の盾。',(a,b)=>{gain(a,'shield',toss(a,2)*3);},'normal','support',['discard','shield']);
 add('grave','空隙の入替','🌫️',0,S,'左端の手札を1枚除外し、1枚引く。',(a,b)=>{toss(a,1,true);draw(a,1);},'normal','support',['exile','draw']);
 add('grave','墓穴の帰還','⚰️',2,S,'捨て札の最後の2枚を手札へ。その後、左端の手札を1枚捨てる。',(a,b)=>{recover(a,2);toss(a,1);},'normal','setup',['recover','discard']);
 add('grave','灰色の一閃','⚫',2,A,'左端の手札を3枚まで除外。3＋除外枚数×3の通常攻撃（最大12）。',(a,b)=>{const n=toss(a,3,true);hit(a,b,3+n*3);},'normal','support',['exile','attack']);
 add('grave','無言の盾壁','🧱',1,D,'山札の上から2枚を除外。除外1枚につき盾5。',(a,b)=>{gain(a,'shield',mill(a,2,true)*5);},'normal','setup',['rift','shield']);
 add('grave','墓石の一撃','🪦',2,A,'このターンに捨てた枚数×4＋2の通常攻撃（最大30）。',(a,b)=>{hit(a,b,2+Math.min(a.discarded,7)*4);},'normal','payoff',['discard','attack']);
 add('grave','手札の献上','🎁',0,S,'左端の手札を1枚捨てる。敵に毒2。',(a,b)=>{toss(a,1);gain(b,'poison',2);},'normal','setup',['discard','poison']);
 add('grave','捨て札の聖水','💧',2,S,'左端の手札を2枚まで捨てる。捨てた枚数×3のHPを回復。',(a,b)=>{heal(a,toss(a,2)*3);},'normal','support',['discard','heal']);
 add('grave','墓荒らし・極','🦝',1,S,'除外札の最後の1枚を手札へ。1枚引く。',(a,b)=>{recover(a,1,'exile');draw(a,1);},'normal','setup',['exile','draw']);
 add('grave','落ち葉の盾','🍂',0,D,'左端の手札を1枚捨てる。盾3。',(a,b)=>{toss(a,1);gain(a,'shield',3);},'normal','support',['discard','shield']);
 add('grave','深夜の書庫','📚',2,S,'山札の上から3枚捨てる。実際に捨てた枚数だけ引く。',(a,b)=>{draw(a,mill(a,3));},'normal','setup',['mill','draw']);
 add('grave','手放しの歌','🎶',1,A,'左端の手札を2枚まで捨てる。2＋捨てた枚数×3の通常攻撃（最大8）。',(a,b)=>{hit(a,b,2+toss(a,2)*3);},'normal','setup',['discard','attack']);
 add('grave','薄明の入替','🌒',1,S,'左端の手札を1枚除外する。魔力1を得る。',(a,b)=>{toss(a,1,true);mana(a,1);},'normal','support',['exile','energy']);
 add('grave','腐葉の火','🔥',2,A,'左端の手札を2枚まで捨てる。捨てた枚数×4の強制ダメージ（最大8）。',(a,b)=>{force(b,toss(a,2)*4);},'normal','payoff',['discard','force']);
 add('grave','手札の浄化','🧼',0,S,'左端の手札を1枚捨てる。HPを4回復。',(a,b)=>{toss(a,1);heal(a,4);},'normal','support',['discard','heal']);
 add('grave','残響の刃','🪽',3,A,'このターンに除外した枚数×5＋4の通常攻撃（最大24）。',(a,b)=>{hit(a,b,4+Math.min(a.exiled,4)*5);},'normal','payoff',['exile','attack']);
 add('grave','盾剥ぎの墓掘り','⛏️',2,S,'左端の手札を2枚まで捨てる。捨てた枚数×3だけ敵の盾を剥ぐ。',(a,b)=>{spend(b,'shield',toss(a,2)*3);},'normal','setup',['discard','shield']);
 add('grave','灰まとい','🌫',1,B,'左端の手札を1枚捨てる。攻撃力+3。',(a,b)=>{toss(a,1);gain(a,'power',3);},'normal','setup',['discard','power']);
 add('grave','穴埋めの祈り','🙏',2,S,'左端の手札を1枚除外し、除外1枚につきHP5回復。1枚引く。',(a,b)=>{heal(a,toss(a,1,true)*5);draw(a,1);},'normal','support',['exile','heal','draw']);
 add('grave','葬送の火','🕯️',2,S,'山札の上から2枚除外。除外1枚につき敵に毒2。',(a,b)=>{gain(b,'poison',mill(a,2,true)*2);},'normal','setup',['rift','poison']);
 add('grave','瓦礫の一振り','🪨',3,A,'左端の手札を3枚まで捨てる。捨てた枚数×4の通常攻撃。手札が空なら+6（最大18）。',(a,b)=>{const n=toss(a,3);hit(a,b,n*4+(a.hand.length===0?6:0));},'normal','payoff',['discard','attack']);
 add('grave','墓場の余熱','🌡️',1,S,'左端の手札を1枚捨てる。自分に熱2。',(a,b)=>{toss(a,1);gain(a,'heat',2);},'normal','setup',['discard','heat']);
 add('grave','追放の砂時計','⏳',2,S,'左端の手札を2枚除外。除外1枚につき敵に脆弱1（最大2）。',(a,b)=>{gain(b,'vuln',toss(a,2,true));},'normal','setup',['exile','vuln']);
 add('grave','空からの盾','☁️',1,D,'左端の手札を1枚捨てて1枚引く。盾3。',(a,b)=>{toss(a,1);draw(a,1);gain(a,'shield',3);},'normal','support',['discard','draw','shield']);
 add('grave','屍の束ね','🧺',2,S,'捨て札の最後の2枚を手札へ。山札の上から1枚除外。',(a,b)=>{recover(a,2);mill(a,1,true);},'normal','setup',['recover','rift']);
 add('grave','乾いた墓土','🪨',0,S,'左端の手札を1枚捨てる。魔力1を得る。',(a,b)=>{toss(a,1);mana(a,1);},'normal','support',['discard','energy']);
 add('grave','墓標の見張り','🪦',2,D,'このターン捨てた枚数×2の盾（最大10）。',(a,b)=>{gain(a,'shield',Math.min(a.discarded,5)*2);},'normal','defense',['discard','shield']);

 // ---- rare 27（cost 0–4）----
 add('grave','不滅の献上','🪙',2,R,'以後、自分が1枚捨てるたび盾3。',(a,b)=>{rule(a,'discard','shield',3);},'rare','setup',['discard','shield','rule']);
 add('grave','墓碑の記録','📜',1,R,'以後、自分が1枚除外するたび敵に強制2。',(a,b)=>{rule(a,'exile','force',2,'enemy');},'rare','setup',['exile','force','rule']);
 add('grave','空虚の執行','🕳️',2,A,'左端の手札を3枚まで除外。2＋除外枚数×5の通常攻撃（最大17）。',(a,b)=>{hit(a,b,2+toss(a,3,true)*5);},'rare','payoff',['exile','attack']);
 add('grave','白紙の墓','📄',1,S,'山札の上から2枚除外し、その枚数だけ引く。',(a,b)=>{draw(a,mill(a,2,true));},'rare','setup',['rift','draw']);
 add('grave','旧き棺','⚱️',2,D,'捨て札の枚数（最大15）×2の盾。',(a,b)=>{gain(a,'shield',Math.min(a.discard.length,15)*2);},'rare','payoff',['discard','shield']);
 add('grave','亡霊の一閃','👻',3,A,'敵の盾を全て消費し、消費量（最大40）の通常攻撃。',(a,b)=>{const s=spend(b,'shield',b.shield);hit(a,b,Math.min(s,40));},'rare','payoff',['shield','attack']);
 add('grave','反魂の書','📖',2,S,'除外札の最後の2枚を手札へ。その後、左端の手札を1枚捨てる。',(a,b)=>{recover(a,2,'exile');toss(a,1);},'rare','setup',['exile','discard']);
 add('grave','墓標の鐘','🔔',2,B,'このターン捨てた枚数×2の攻撃力を得る（最大+20）。',(a,b)=>{gain(a,'power',Math.min(a.discarded,10)*2);},'rare','payoff',['discard','power']);
 add('grave','冷たい墓室','🧊',3,D,'左端の手札を2枚まで捨てる。捨てた枚数×4の盾。敵に凍結1。',(a,b)=>{gain(a,'shield',toss(a,2)*4);gain(b,'frost',1);},'rare','setup',['discard','shield','frost']);
 add('grave','眠れる刃','🗡️',2,X,'左端の手札を2枚除外。除外1枚につき6の通常攻撃（最大12）。',(a,b)=>{hit(a,b,toss(a,2,true)*6);},'rare','payoff',['exile','attack']);
 add('grave','霊廟の治癒','🕯',2,S,'除外札の最後の2枚を手札へ。回収1枚につきHP4回復。',(a,b)=>{heal(a,recover(a,2,'exile')*4);},'rare','support',['exile','heal']);
 add('grave','腐臭の爆弾','💣',2,S,'左端の手札を2枚まで捨てる。捨てた枚数分の爆弾を敵に与える（爆弾1につき敵の開始時に強制10）。',(a,b)=>{gain(b,'bomb',toss(a,2));},'rare','setup',['discard','bomb']);
 add('grave','墓守の契約','🐺',2,S,'左端の手札を2枚まで捨てる。捨てた枚数と同じ数の幻獣を召喚。',(a,b)=>{gain(a,'minions',toss(a,2));},'rare','setup',['discard','summon']);
 add('grave','過去の反照','🪞',3,D,'捨て札の最後の1枚を手札へ。このターン捨てた枚数×3の盾（最大15）。',(a,b)=>{recover(a,1);gain(a,'shield',Math.min(a.discarded,5)*3);},'rare','support',['recover','shield']);
 add('grave','冥府の紅葉','🍁',3,A,'捨て札と除外札の合計枚数（最大30）の通常攻撃。',(a,b)=>{hit(a,b,Math.min(a.discard.length+a.exile.length,30));},'rare','payoff',['discard','exile','attack']);
 add('grave','不眠の墓番','👁️',3,R,'以後、自分が1枚引くたび盾2。',(a,b)=>{rule(a,'draw','shield',2);},'rare','setup',['draw','shield','rule']);
 add('grave','墓石の対価','⚖️',0,D,'HPを2支払う（1未満にはならない）。左端の手札を2枚まで捨て、捨てた枚数×3の盾。',(a,b)=>{payLife(a,2);gain(a,'shield',toss(a,2)*3);},'rare','payoff',['lifecost','discard','shield']);
 add('grave','空棺の儀式','⚰️',4,X,'山札の上から4枚除外。除外1枚につきHP2回復。',(a,b)=>{heal(a,mill(a,4,true)*2);},'rare','support',['rift','heal']);
 add('grave','凍てつく遺灰','❄️',2,S,'敵に凍結2。左端の手札を1枚除外する。',(a,b)=>{gain(b,'frost',2);toss(a,1,true);},'rare','setup',['frost','exile']);
 add('grave','使い捨ての刃','🔪',1,A,'左端の手札を1枚捨てる。残りの手札が2枚以下なら8、それ以外は3の通常攻撃。',(a,b)=>{toss(a,1);hit(a,b,a.hand.length<=2?8:3);},'rare','setup',['discard','attack']);
 add('grave','幽閉の鎖','⛓️',3,S,'敵に負債3。左端の手札を1枚除外する。',(a,b)=>{gain(b,'debt',3);toss(a,1,true);},'rare','setup',['debt','exile']);
 add('grave','蝋の日記','📔',1,R,'以後、自分が1枚捨てるたび攻撃力+1。',(a,b)=>{rule(a,'discard','power',1);},'rare','setup',['discard','power','rule']);
 add('grave','夜半の祈祷','🌙',2,S,'山札の上から3枚捨てる。捨てた枚数×2のHPを回復。',(a,b)=>{heal(a,mill(a,3)*2);},'rare','support',['mill','heal']);
 add('grave','忘却の弦','🏹',3,A,'左端の手札を3枚まで捨てる。捨てた枚数×6の貫通攻撃（最大18）。',(a,b)=>{hit(a,b,toss(a,3)*6,true);},'rare','payoff',['discard','pierce']);
 add('poison','腐食の鍵','🗝️',1,S,'敵の毒を全て消費し、消費量×2の強制ダメージ（消費量は20まで、最大40）。',(a,b)=>{force(b,Math.min(spend(b,'poison',b.poison),20)*2);},'rare','payoff',['poison','force']);
 add('grave','除外の抱擁','🤲',4,D,'除外札の最後の3枚を手札へ。回収1枚につき盾4。',(a,b)=>{gain(a,'shield',recover(a,3,'exile')*4);},'rare','support',['exile','shield']);
 add('grave','弔鐘の余韻','🔔',1,S,'このターン捨てた枚数×2の強制ダメージ（最大10）。',(a,b)=>{force(b,Math.min(a.discarded,5)*2);},'rare','payoff',['discard','force']);

 // ---- epic 22（cost 1–6）----
 add('grave','骨の大聖堂','⛪',2,S,'このターン捨てた枚数×3の盾（最大15）。以後、自分が1枚捨てるたびHP2回復。',(a,b)=>{gain(a,'shield',Math.min(a.discarded,5)*3);rule(a,'discard','heal',2);},'epic','engine',['discard','shield','heal','rule']);
 add('grave','墓場の大鎌','⚔️',3,A,'左端の手札を4枚まで捨てる。4＋捨てた枚数×5の貫通攻撃（最大24）。',(a,b)=>{hit(a,b,4+toss(a,4)*5,true);},'epic','payoff',['discard','pierce']);
 add('grave','虚無の城壁','🏰',4,D,'左端の手札を3枚まで除外。除外1枚につき盾6。装甲2。',(a,b)=>{gain(a,'shield',toss(a,3,true)*6);gain(a,'armor',2);},'epic','defense',['exile','shield','armor']);
 add('grave','死者の帳簿','📒',3,S,'除外札の最後の3枚を手札へ。回収1枚につき敵に毒3。',(a,b)=>{gain(b,'poison',recover(a,3,'exile')*3);},'epic','payoff',['exile','poison']);
 add('grave','亡骸の連打','💀',3,A,'捨て札の枚数（最大8）×3の通常攻撃。',(a,b)=>{hit(a,b,Math.min(a.discard.length,8)*3);},'epic','payoff',['discard','attack']);
 add('grave','深淵の封印','🌑',4,X,'山札の上から5枚除外。除外1枚につき敵に強制2（最大10）。',(a,b)=>{force(b,Math.min(mill(a,5,true)*2,10));},'epic','payoff',['rift','force']);
 add('grave','墓石の契約','📜',3,R,'以後、自分が1枚除外するたび盾5。以後、自分が1枚捨てるたび敵に毒1。',(a,b)=>{rule(a,'exile','shield',5);rule(a,'discard','poison',1,'enemy');},'epic','setup',['exile','discard','rule']);
 add('grave','凶刃の墓守','🗡️',5,A,'左端の手札を4枚まで捨てる。捨てた枚数×5の通常攻撃。盾は捨てた枚数×2（最大8）。',(a,b)=>{const n=toss(a,4);hit(a,b,n*5);gain(a,'shield',Math.min(n*2,8));},'epic','payoff',['discard','attack','shield']);
 add('blood','赤い墓碑','🩸',2,S,'HPを3支払う（1未満にはならない）。支払った量だけ敵に毒を与え、左端の手札を1枚捨てる。',(a,b)=>{const paid=payLife(a,3);gain(b,'poison',paid);toss(a,1);},'epic','setup',['lifecost','poison','discard']);
 add('grave','亡者の宴・改','🍷',4,B,'このターン捨てた枚数×2の攻撃力を得る（最大+30）。捨て札の最後の2枚を手札へ。',(a,b)=>{gain(a,'power',Math.min(a.discarded,15)*2);recover(a,2);},'epic','payoff',['discard','power','recover']);
 add('shield','砂塵の結界','🌪️',3,D,'敵の盾を全て消費し、消費量（最大30）の盾を得る。左端の手札を1枚除外。',(a,b)=>{gain(a,'shield',Math.min(spend(b,'shield',b.shield),30));toss(a,1,true);},'epic','defense',['shield','exile']);
 add('grave','墓場の拾い手','🧺',1,S,'左端の手札を2枚まで捨てる。捨てた枚数だけ引く。',(a,b)=>{draw(a,toss(a,2));},'epic','support',['discard','draw']);
 add('grave','三重の墓標','🪦',3,A,'左端の手札を3枚まで捨てる。捨てた枚数×2の通常攻撃を3回（各最大6）。',(a,b)=>{const n=toss(a,3);for(let i=0;i<3;i++)hit(a,b,n*2);},'epic','payoff',['discard','attack']);
 add('grave','亡者の号哭','👹',4,X,'捨て札の枚数（最大20）×4の強制ダメージ。',(a,b)=>{force(b,Math.min(a.discard.length,20)*4);},'epic','payoff',['discard','force']);
 add('grave','墓地の大聖櫃','🗄️',6,S,'除外札の最後の4枚を手札へ。回収1枚につき盾5と魔力1。',(a,b)=>{const n=recover(a,4,'exile');gain(a,'shield',n*5);mana(a,n);},'epic','support',['exile','shield','energy']);
 add('grave','永劫の墓番','🕰️',4,R,'以後、自分が1枚引くたび敵に強制1。以後、自分が1枚捨てるたび盾1。',(a,b)=>{rule(a,'draw','force',1,'enemy');rule(a,'discard','shield',1);},'epic','engine',['draw','discard','rule']);
 add('grave','夜霧の盾','🌫️',2,D,'山札の上から2枚捨てる。捨てた枚数×4の盾と、×2のHP回復。',(a,b)=>{const n=mill(a,2);gain(a,'shield',n*4);heal(a,n*2);},'epic','support',['mill','shield','heal']);
 add('grave','剥落の一閃','🌠',4,A,'左端の手札を2枚まで除外。除外1枚につき敵の盾を8剥ぎ、剥いだ量の通常攻撃（最大16）。',(a,b)=>{const n=toss(a,2,true);const s=spend(b,'shield',Math.min(b.shield,n*8));hit(a,b,s);},'epic','payoff',['exile','shield','attack']);
 add('frost','無限の霜灰','❄️',3,S,'敵の凍結を全て消費し、消費量×3の強制ダメージ（消費量は15まで、最大45）。左端の手札を1枚除外。',(a,b)=>{force(b,Math.min(spend(b,'frost',b.frost),15)*3);toss(a,1,true);},'epic','payoff',['frost','force','exile']);
 add('grave','永遠の刻印','🖋️',5,R,'以後、自分が1枚除外するたびHP3回復。以後、自分が1枚除外するたび魔力1。',(a,b)=>{rule(a,'exile','heal',3);rule(a,'exile','mana',1);},'epic','engine',['exile','heal','energy','rule']);
 add('grave','烙印の骨槍','🦴',2,A,'左端の手札を2枚まで捨てる。捨てた枚数×5＋2の貫通攻撃（最大12）。敵に罪1。',(a,b)=>{const n=toss(a,2);gain(b,'sin',1);hit(a,b,2+n*5,true);},'epic','setup',['discard','sin','pierce']);
 add('grave','冥府の大天蓋','☂️',5,D,'左端の手札を5枚まで除外。除外1枚につき盾6（最大30）。',(a,b)=>{gain(a,'shield',Math.min(toss(a,5,true)*6,30));},'epic','defense',['exile','shield']);

 // ---- legend(UR) 18（cost 3–9）----
 add('grave','幽冥の斬撃','🌘',3,A,'左端の手札を5枚まで捨てる。捨てた枚数×6の貫通攻撃（最大30）。',(a,b)=>{hit(a,b,toss(a,5)*6,true);},'legend','payoff',['discard','pierce']);
 add('grave','墓標の大審判','⚖️',5,S,'捨て札の枚数（最大12）×5の強制ダメージ（最大60）。',(a,b)=>{force(b,Math.min(a.discard.length,12)*5);},'legend','payoff',['discard','force']);
 add('grave','亡者の大行進','🐾',4,S,'左端の手札を3枚まで捨てる。捨てた枚数×2体の幻獣を召喚（最大6体）。',(a,b)=>{gain(a,'minions',toss(a,3)*2);},'legend','setup',['discard','summon']);
 add('grave','墓石の大聖堂','🏛️',6,D,'捨て札と除外札の合計（最大20）×3の盾。HPを全回復する。',(a,b)=>{gain(a,'shield',Math.min(a.discard.length+a.exile.length,20)*3);heal(a,a.max-a.hp);},'legend','defense',['discard','exile','heal']);
 add('grave','禁書の残骸','📕',4,S,'山札の上から4枚除外。除外1枚につき魔力1を得る。',(a,b)=>{mana(a,mill(a,4,true));},'legend','support',['rift','energy']);
 add('grave','灰燼の大鎌','☄️',6,A,'左端の手札を6枚まで除外。除外1枚につき8の通常攻撃（最大48）。',(a,b)=>{hit(a,b,toss(a,6,true)*8);},'legend','payoff',['exile','attack']);
 add('grave','冥府の大書','📚',5,S,'捨て札の最後の4枚を手札へ。回収1枚につき盾6と攻撃力+2。',(a,b)=>{const n=recover(a,4);gain(a,'shield',n*6);gain(a,'power',n*2);},'legend','support',['recover','shield','power']);
 add('poison','腐敗する聖櫃','🏺',4,D,'敵の毒を全て消費し、消費量の盾（最大60）と同量のHP回復（最大30）。',(a,b)=>{const k=spend(b,'poison',b.poison);gain(a,'shield',Math.min(k,60));heal(a,Math.min(k,30));},'legend','defense',['poison','shield','heal']);
 add('grave','夜明けの墓碑','🌅',7,X,'山札の上から6枚除外。除外1枚につき6の通常攻撃（最大36）と盾2。',(a,b)=>{const n=mill(a,6,true);hit(a,b,n*6);gain(a,'shield',n*2);},'legend','payoff',['rift','attack','shield']);
 add('heat','烈火の墓所','🔥',5,S,'自分の熱を全て消費し、消費量×2の強制ダメージ（消費量は20まで、最大40）。左端の手札を2枚捨てる。',(a,b)=>{force(b,Math.min(spend(a,'heat',a.heat),20)*2);toss(a,2);},'legend','payoff',['heat','force','discard']);
 add('summon','骸骨の王座','👑',6,S,'捨て札の枚数（最大10）体の不死者を召喚し、召喚できた不死者1体につき盾3。',(a,b)=>{const n=summon(a,'undead',Math.min(a.discard.length,10));gain(a,'shield',n*3);},'legend','setup',['summon','shield']);
 add('grave','永遠の屍櫃','⚱️',5,D,'除外札の枚数（最大10）×4の盾。除外札の最後の2枚を手札へ。',(a,b)=>{gain(a,'shield',Math.min(a.exile.length,10)*4);recover(a,2,'exile');},'legend','defense',['exile','shield']);
 add('grave','墓荒らしの王','🦴',3,S,'捨て札の最後の3枚を手札へ。回収1枚につき敵に毒2。',(a,b)=>{gain(b,'poison',recover(a,3)*2);},'legend','support',['recover','poison']);
 add('grave','空っぽの剣壁','🗡️',8,A,'左端の手札を9枚まで捨てる。6＋捨てた枚数×5の通常攻撃（最大51）。',(a,b)=>{hit(a,b,6+toss(a,9)*5);},'legend','payoff',['discard','attack']);
 add('grave','永眠の鐘','🔔',9,S,'除外札の枚数（最大8）だけ敵に毒と負債を与える。',(a,b)=>{const k=Math.min(a.exile.length,8);gain(b,'poison',k);gain(b,'debt',k);},'legend','payoff',['exile','poison','debt']);
 add('grave','墓標の狂宴','🎭',7,A,'左端の手札を9枚まで捨てる。捨てた枚数×4の貫通攻撃（最大36）。このターン捨てた枚数×2の盾（最大24）。',(a,b)=>{const n=toss(a,9);hit(a,b,n*4,true);gain(a,'shield',Math.min(a.discarded,12)*2);},'legend','payoff',['discard','pierce','shield']);
 add('grave','灰色の審判','⚖️',6,A,'敵の罪を全て消費し、消費量×3の強制ダメージ（消費量は30まで、最大90）。左端の手札を2枚捨て、捨てた枚数×5の通常攻撃。',(a,b)=>{force(b,Math.min(spend(b,'sin',b.sin),30)*3);hit(a,b,toss(a,2)*5);},'legend','payoff',['sin','force','discard']);
 add('grave','冥界の大鐘','🛎️',9,B,'攻撃力+（捨て札と除外札の合計、最大40）。以後、自分が1枚捨てるたび盾2。',(a,b)=>{gain(a,'power',Math.min(a.discard.length+a.exile.length,40));rule(a,'discard','shield',2);},'legend','engine',['discard','power','rule']);

 // ---- mythic(LR) 5（cost 8–12）----
 add('grave','墓所の大災禍','☠️',12,S,'左端の手札を9枚まで捨てる。捨てた枚数×10の強制ダメージ（最大90）。捨て札の枚数（最大10）×4の盾。',(a,b)=>{const n=toss(a,9);force(b,n*10);gain(a,'shield',Math.min(a.discard.length,10)*4);},'mythic','payoff',['discard','force','shield']);
 add('summon','冥府の大降臨','🌌',10,S,'捨て札の枚数（最大12）体の不死者を召喚。召喚できた不死者1体につき敵に3の強制ダメージ（最大36）。',(a,b)=>{const n=summon(a,'undead',Math.min(a.discard.length,12));force(b,n*3);},'mythic','payoff',['summon','force']);
 add('grave','永劫の墓標','🪦',11,R,'除外札の枚数（最大12）×5の盾。最大HPを+30する（今回の戦闘中のみ。満タンにはしない）。',(a,b)=>{gain(a,'shield',Math.min(a.exile.length,12)*5);growMax(a,30,false);},'mythic','payoff',['exile','shield','growth']);
 add('grave','終末の墓鐘','🕯️',8,X,'捨て札と除外札の合計（最大40）×2の強制ダメージ（最大80）。',(a,b)=>{force(b,Math.min(a.discard.length+a.exile.length,40)*2);},'mythic','payoff',['discard','exile','force']);
 add('grave','墓守の大王','👑',12,S,'捨て札の最後の3枚を手札へ。その後、左端の手札を9枚まで捨て、捨てた枚数×6の貫通攻撃（最大54）。',(a,b)=>{recover(a,3);const n=toss(a,9);hit(a,b,n*6,true);},'mythic','payoff',['recover','discard','pierce']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 grave-1 の登録数を確認してください: '+(cards.length-start));
}
