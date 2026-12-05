/* 百花繚乱篇 cards-w-frost-2.js (frost 凍結 担当 ファイル2): 100 cards, edition 'wave'.
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し。凍結を盾/軽減/毒/借金/熱/罪/攻撃力へ変換し、
 * 凍結した相手への追撃を持つ。normal 28 / rare 27 / epic 22 / legend 18 / mythic 5.
 * CONTRACT.md の helper と既存状態のみを使う。再帰・新フィールド・新ヘルパーなし。可変値は上限を説明文に明記。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0–3) ----
 add('frost','霜結びの矢','🏹',1,A,'基本3ダメージ。敵の凍結1につき2追加（最大+12）。',(a,b)=>hit(a,b,3+Math.min(b.frost,6)*2),'normal','setup',['attack']);
 add('frost','白霧の護り','🌫️',1,D,'自分の凍結を最大3消費し、消費1につき盾3を加えて盾6を得る。',(a)=>gain(a,'shield',6+spend(a,'frost',3)*3),'normal','setup',['shield']);
 add('frost','凍土の子守歌','🎵',2,S,'敵に凍結4。1枚引く。',(a,b)=>{gain(b,'frost',4);draw(a,1);},'normal','setup',['draw']);
 add('frost','粗い氷塊','🧱',0,D,'盾3。自分の凍結1につき盾+1（最大+6）。',(a)=>gain(a,'shield',3+Math.min(a.frost,6)),'normal','support',['shield']);
 add('frost','融けない雪玉','⛄',2,A,'6ダメージ。自分の凍結が4以上なら凍結3を減らし、敵に凍結3。',(a,b)=>{hit(a,b,6);if(a.frost>=4){spend(a,'frost',3);gain(b,'frost',3);}},'normal','payoff',['attack']);
 add('frost','凍て溶かし','🔥',1,S,'自分の凍結を最大6消費し、同量の熱を得る。',(a)=>gain(a,'heat',spend(a,'frost',6)),'normal','setup',['heat']);
 add('frost','氷の伝言','📨',1,S,'自分の凍結を最大4消費し、同量の毒を敵に与える。',(a,b)=>gain(b,'poison',spend(a,'frost',4)),'normal','support',['poison']);
 add('frost','凍傷の小瓶','🧪',1,S,'敵の凍結を最大4消費し、同量の毒を敵に与える。',(a,b)=>gain(b,'poison',spend(b,'frost',4)),'normal','support',['poison']);
 add('frost','雪しまき','🌨️',2,A,'4ダメージ。敵に凍結3。自分の凍結が0なら追加で4ダメージ。',(a,b)=>{hit(a,b,4+(a.frost===0?4:0));gain(b,'frost',3);},'normal','setup',['attack']);
 add('frost','薄氷の盾','🪟',0,D,'盾5。自分に凍結1。',(a)=>{gain(a,'shield',5);gain(a,'frost',1);},'normal','setup',['shield']);
 add('frost','冷気の伝令','📯',1,B,'攻撃力+3。自分に凍結2。',(a)=>{gain(a,'power',3);gain(a,'frost',2);},'normal','setup',['power']);
 add('frost','凍った歯車','⚙️',2,B,'自分の凍結が5以上なら攻撃力+6、未満なら攻撃力+2。',(a)=>gain(a,'power',a.frost>=5?6:2),'normal','payoff',['power']);
 add('frost','霜の手綱','🪢',1,S,'敵に凍結3。敵の盾を最大4削る。',(a,b)=>{gain(b,'frost',3);spend(b,'shield',4);},'normal','setup',['shield']);
 add('frost','氷柱の矢束','🏹',3,A,'自分の凍結を全て消費し、消費1につき攻撃力+1（最大+8）。7ダメージ。',(a,b)=>{const k=spend(a,'frost',a.frost);gain(a,'power',Math.min(k,8));hit(a,b,7);},'normal','payoff',['attack','power']);
 add('frost','吹雪の残り香','🌬️',1,R,'以後、ターン終了時に敵に凍結1。',(a)=>rule(a,'end','frost',1,'enemy'),'normal','engine',['frost']);
 add('frost','凍てつく心臓・改','❤️',1,D,'自分の凍結を最大4消費し、消費量×2回復（最大8）。',(a)=>heal(a,spend(a,'frost',4)*2),'normal','support',['heal']);
 add('frost','雪道の旅人','🧭',0,S,'1枚引く。自分の凍結を1減らす。',(a)=>{draw(a,1);spend(a,'frost',1);},'normal','support',['draw']);
 add('frost','凍れる水鏡','🪞',2,D,'盾6。敵に凍結1。',(a,b)=>{gain(a,'shield',6);gain(b,'frost',1);},'normal','setup',['shield']);
 add('frost','砕けた氷片','💎',1,A,'敵の盾を最大4削り、5ダメージ。',(a,b)=>{spend(b,'shield',4);hit(a,b,5);},'normal','setup',['attack','shield']);
 add('frost','凍結の見張り','👁️',2,R,'以後、ターン開始時に魔力+1。自分に凍結2。',(a)=>{rule(a,'start','mana',1);gain(a,'frost',2);},'normal','engine',['energy']);
 add('frost','共に凍える','🤝',0,S,'自分と敵に凍結1ずつ。1枚引く。',(a,b)=>{gain(a,'frost',1);gain(b,'frost',1);draw(a,1);},'normal','setup',['draw']);
 add('frost','凍傷の刃','🗡️',2,A,'6ダメージ。敵の凍結が3以上なら、さらに6ダメージ。',(a,b)=>hit(a,b,6+(b.frost>=3?6:0)),'normal','payoff',['attack']);
 add('frost','凍りついた契約書','📜',3,D,'盾10。自分の借金1につき凍結1を得る（最大5）。',(a)=>{gain(a,'shield',10);gain(a,'frost',Math.min(a.debt,5));},'normal','setup',['debt','shield']);
 add('frost','霜の盾術','🛡️',2,S,'自分の盾を最大8消費し、同量の凍結を敵に与える。',(a,b)=>gain(b,'frost',spend(a,'shield',8)),'normal','support',['shield','frost']);
 add('frost','不死の寒気','💀',2,S,'不死者1体を召喚。自分に凍結2。',(a)=>{summon(a,'undead',1);gain(a,'frost',2);},'normal','setup',['undead','summon']);
 add('frost','凍る眼差し','👁️',1,X,'敵に凍結4。使用後、このカードは除外される。',(a,b)=>gain(b,'frost',4),'normal','setup',['frost']);
 add('frost','霜の牢獄','🏯',3,D,'盾8。敵に凍結5。',(a,b)=>{gain(a,'shield',8);gain(b,'frost',5);},'normal','setup',['shield']);
 add('frost','凍結の帳簿','📒',1,S,'自分の凍結を最大4消費し、同量の借金を敵に与える。',(a,b)=>gain(b,'debt',spend(a,'frost',4)),'normal','support',['debt']);

 // ---- rare 27 (cost 0–4) ----
 add('frost','凍土の再生','🌱',2,D,'自分の凍結を全て消費し、消費量×2の盾（最大30）。',(a)=>gain(a,'shield',Math.min(spend(a,'frost',a.frost)*2,30)),'rare','payoff',['shield']);
 add('frost','氷上の鎮魂','🕯️',2,S,'自分の凍結を最大8消費。消費量の半分を回復し、同量の盾を得る。',(a)=>{const k=spend(a,'frost',8);heal(a,Math.floor(k/2));gain(a,'shield',Math.floor(k/2));},'rare','payoff',['heal','shield']);
 add('frost','凍てつく天秤・改','⚖️',1,S,'自分と敵の凍結を入れ替える。',(a,b)=>{const x=a.frost,y=b.frost;spend(a,'frost',x);spend(b,'frost',y);gain(a,'frost',y);gain(b,'frost',x);},'rare','engine',['frost']);
 add('frost','凍結の献上・改','🎁',0,S,'自分の凍結を最大6敵へ移す。移した量と同じ盾を得る。',(a,b)=>{const k=spend(a,'frost',6);gain(b,'frost',k);gain(a,'shield',k);},'rare','support',['shield']);
 add('frost','霜の腐蝕','🦠',2,A,'敵の凍結を最大6消費し、同量の毒を与える。6ダメージ。',(a,b)=>{gain(b,'poison',spend(b,'frost',6));hit(a,b,6);},'rare','payoff',['poison','attack']);
 add('frost','凍傷の連鎖','🔗',3,A,'敵の凍結1につき3ダメージ（最大30）。',(a,b)=>hit(a,b,Math.min(b.frost,10)*3),'rare','payoff',['attack']);
 add('frost','凍った誓約','📜',1,D,'盾8。自分に凍結3。1枚引く。',(a)=>{gain(a,'shield',8);gain(a,'frost',3);draw(a,1);},'rare','setup',['shield','draw']);
 add('frost','霜の糧','🍞',1,S,'自分の凍結を最大5消費し、消費量の枚数だけ手札を引く。',(a)=>draw(a,spend(a,'frost',5)),'rare','engine',['draw']);
 add('frost','凍傷の印','🏷️',1,R,'以後、自分がダメージを受けるたび敵に凍結1。',(a)=>rule(a,'hurt','frost',1,'enemy'),'rare','engine',['frost']);
 add('frost','氷晶の蓄え','💠',2,B,'自分の凍結1につき攻撃力+1（最大+10）。凍結は消費しない。',(a)=>gain(a,'power',Math.min(a.frost,10)),'rare','payoff',['power']);
 add('frost','凍土の吐息','🐉',3,A,'自分の凍結を全て消費し、消費量×2ダメージ（最大30）。盾に防がれる。',(a,b)=>hit(a,b,Math.min(spend(a,'frost',a.frost),15)*2),'rare','payoff',['attack']);
 add('frost','熱の霜化','🌗',1,S,'自分の熱を最大6消費し、同量の凍結を敵に与える。',(a,b)=>gain(b,'frost',spend(a,'heat',6)),'rare','support',['heat']);
 add('frost','冷却された怒り','😤',2,A,'自分の凍結が敵の凍結より多ければ12ダメージ。そうでなければ5ダメージ。',(a,b)=>hit(a,b,a.frost>b.frost?12:5),'rare','payoff',['attack']);
 add('frost','凍てつく報酬','🎁',1,X,'敵の凍結を最大5消費し、消費量の半分の魔力を得る。使用後除外。',(a,b)=>mana(a,Math.floor(spend(b,'frost',5)/2)),'rare','engine',['energy']);
 add('frost','氷の贖罪','🙏',3,D,'自分の罪を最大6消費し、消費1につき盾3と凍結1を得る。',(a)=>{const s=spend(a,'sin',6);gain(a,'shield',s*3);gain(a,'frost',s);},'rare','setup',['sin','shield']);
 add('frost','霜石の封印','🪨',2,S,'敵の盾を全て消費し、消費量と同じ凍結を敵に与える。',(a,b)=>gain(b,'frost',spend(b,'shield',b.shield)),'rare','setup',['shield']);
 add('frost','凍った借用書・改','📄',2,S,'敵の借金1につき敵に凍結1（最大6）。',(a,b)=>gain(b,'frost',Math.min(b.debt,6)),'rare','setup',['debt']);
 add('frost','凍結ドレイン','🩸',3,A,'敵の凍結を最大8消費し、消費量だけ自分を回復。同量のダメージを与える。',(a,b)=>{const k=spend(b,'frost',8);heal(a,k);hit(a,b,k);},'rare','payoff',['heal','attack']);
 add('frost','氷壁の反射','🧊',2,D,'盾8。敵の凍結1につき盾+1（最大+8）。',(a,b)=>gain(a,'shield',8+Math.min(b.frost,8)),'rare','payoff',['shield']);
 add('frost','凍傷の舞','💃',3,B,'敵の凍結を2消費し、消費1につき攻撃力+4。',(a,b)=>gain(a,'power',spend(b,'frost',2)*4),'rare','payoff',['power']);
 add('frost','雪崩の予感','🏔️',3,S,'敵の盾を全て消費し、消費量の数だけ強制ダメージ（最大60）。',(a,b)=>force(b,Math.min(spend(b,'shield',b.shield),60)),'rare','payoff',['shield','force']);
 add('frost','冷気の舌','👅',1,S,'敵に凍結2。敵の魔力を1減らす。',(a,b)=>{gain(b,'frost',2);mana(b,-1);},'rare','setup',['energy']);
 add('frost','鋭い氷の爪','🦅',2,A,'4ダメージ。敵に凍結2。敵の凍結が4以上なら追加8ダメージ。',(a,b)=>{const bonus=b.frost>=4?8:0;hit(a,b,4+bonus);gain(b,'frost',2);},'rare','payoff',['attack']);
 add('frost','防氷の結界','🔰',3,D,'盾12。自分の凍結を全て消費し、消費1につき盾1追加（最大+20）。',(a)=>gain(a,'shield',12+Math.min(spend(a,'frost',a.frost),20)),'rare','payoff',['shield']);
 add('frost','凍った記憶','🧠',1,S,'捨て札1枚を手札へ戻す。自分に凍結2。',(a)=>{recover(a,1);gain(a,'frost',2);},'rare','support',['grave']);
 add('frost','凍てつく祝福','🎀',0,B,'攻撃力+2。盾3を得る。自分に凍結1。',(a)=>{gain(a,'power',2);gain(a,'shield',3);gain(a,'frost',1);},'rare','setup',['power','shield']);
 add('frost','凍り付く城壁','🏰',2,D,'盾10。敵の凍結を最大2消費し、消費量だけ盾を追加する。',(a,b)=>gain(a,'shield',10+spend(b,'frost',2)),'rare','support',['shield']);

 // ---- epic 22 (cost 1–6) ----
 add('frost','絶対零度の刻印','❄️',4,R,'以後、ターン開始時に敵に凍結2。',(a)=>rule(a,'start','frost',2,'enemy'),'epic','engine',['frost']);
 add('frost','氷河期の到来','🌨️',5,S,'敵の凍結を全て消費し、消費1につき敵の盾を2削る。自分は消費量（最大20）の盾を得る。',(a,b)=>{const k=spend(b,'frost',b.frost);spend(b,'shield',k*2);gain(a,'shield',Math.min(k,20));},'epic','payoff',['shield']);
 add('frost','凍て付く業火','🔥',3,S,'自分の熱を全て消費。熱12までにつき敵に凍結1と強制2を与える（最大24）。',(a,b)=>{const m=Math.min(spend(a,'heat',a.heat),12);gain(b,'frost',m);force(b,m*2);},'epic','payoff',['heat','force']);
 add('frost','霜の天蓋','⛺',3,D,'盾16。自分の凍結を全て消費し、消費1につき盾2（最大+20）。',(a)=>gain(a,'shield',16+Math.min(spend(a,'frost',a.frost),10)*2),'epic','payoff',['shield']);
 add('frost','凍てつく帰還','🔄',2,S,'捨て札を最大2枚手札へ戻す。戻した枚数1につき自分に凍結2。',(a)=>{const n=recover(a,2);gain(a,'frost',n*2);},'epic','engine',['grave']);
 add('frost','白銀の鎧','🥈',4,D,'盾20。自分の凍結を全て消費し、消費2につき軽減1%（最大30%）。',(a)=>{gain(a,'shield',20);gain(a,'resist',Math.min(Math.floor(spend(a,'frost',a.frost)/2),30));},'epic','payoff',['resist']);
 add('frost','凍結の債権','📈',2,X,'敵の凍結を全て消費し、消費1につき敵に借金1（最大30）。使用後除外。',(a,b)=>gain(b,'debt',Math.min(spend(b,'frost',b.frost),30)),'epic','payoff',['debt']);
 add('frost','冷たい共鳴','🎶',2,B,'自分と敵の凍結の合計1につき攻撃力+1（最大+15）。',(a,b)=>gain(a,'power',Math.min(a.frost+b.frost,15)),'epic','payoff',['power']);
 add('frost','凍傷の毒壺','🫙',3,S,'敵の凍結を最大12消費し、同量の毒を敵に与え、同量の盾を得る。',(a,b)=>{const k=spend(b,'frost',12);gain(b,'poison',k);gain(a,'shield',k);},'epic','payoff',['poison','shield']);
 add('frost','凍った古戦場','⚔️',4,A,'敵の凍結を全て消費し、消費1につき6ダメージ（最大48）。',(a,b)=>hit(a,b,Math.min(spend(b,'frost',b.frost),8)*6),'epic','payoff',['attack']);
 add('frost','霜の号令','📣',3,S,'不死者2体を召喚。自分に凍結4。',(a)=>{summon(a,'undead',2);gain(a,'frost',4);},'epic','setup',['undead','summon']);
 add('frost','機械の冷却','⚙️',3,D,'機械1体を召喚。盾8。自分の凍結を全て消費し、消費1につき盾1（最大20）。',(a)=>{summon(a,'machine',1);gain(a,'shield',8+Math.min(spend(a,'frost',a.frost),20));},'epic','setup',['machine','shield']);
 add('frost','凍った魂喰い','👻',3,A,'自分の罪を最大6消費し、消費1につき敵に凍結1。6ダメージ。',(a,b)=>{gain(b,'frost',spend(a,'sin',6));hit(a,b,6);},'epic','setup',['sin','attack']);
 add('frost','凍結の時計','⏳',4,R,'以後、ターン開始時に盾3と魔力1を得る。',(a)=>{rule(a,'start','shield',3);rule(a,'start','mana',1);},'epic','engine',['shield','energy']);
 add('frost','砕氷の号砲','💥',2,A,'基本3ダメージ。敵の盾を最大40消費し、消費1につき1ダメージ追加。',(a,b)=>hit(a,b,3+Math.min(spend(b,'shield',b.shield),40)),'epic','payoff',['attack','shield']);
 add('frost','氷結の監獄','🏯',5,S,'敵に凍結10。敵の盾を全て消費する。',(a,b)=>{gain(b,'frost',10);spend(b,'shield',b.shield);},'epic','setup',['shield']);
 add('frost','凍てつく遺産','🏺',5,B,'自分の凍結を全て消費し、消費1につき攻撃力+2（最大+30）。盾を消費量の半分得る。',(a)=>{const k=spend(a,'frost',a.frost);gain(a,'power',Math.min(k,15)*2);gain(a,'shield',Math.floor(k/2));},'epic','payoff',['power','shield']);
 add('frost','深霜の刃','🗡️',4,A,'自分の凍結を最大10消費し、消費1につき3ダメージ＋基本6（最大36）。',(a,b)=>hit(a,b,6+spend(a,'frost',10)*3),'epic','payoff',['attack']);
 add('frost','霜と毒の調律','🎼',2,S,'自分の凍結と毒を入れ替える。',(a)=>{const f=a.frost,p=a.poison;spend(a,'frost',f);spend(a,'poison',p);gain(a,'frost',p);gain(a,'poison',f);},'epic','engine',['poison']);
 add('frost','凍傷の大鎌','⚰️',4,A,'敵の凍結の半分（切り捨て、最大30）を消費し、消費量だけ強制ダメージ。',(a,b)=>{const n=Math.min(Math.floor(b.frost/2),30);spend(b,'frost',n);force(b,n);},'epic','payoff',['force']);
 add('frost','凍った熱傷','🌡️',2,S,'自分の凍結を最大6消費し、同量の熱を敵に与える。',(a,b)=>gain(b,'heat',spend(a,'frost',6)),'epic','support',['heat']);
 add('frost','氷嵐の鞭','🌪️',6,A,'敵の凍結を全て消費し、消費1につき5ダメージ（最大50）。自分の凍結が残れば5ダメージ追加。',(a,b)=>{const k=spend(b,'frost',b.frost);hit(a,b,Math.min(k,10)*5+(a.frost>0?5:0));},'epic','payoff',['attack']);

 // ---- legend 18 (cost 3–9) ----
 add('frost','凍土の大帳簿','📕',3,R,'以後、ターン開始時に敵に凍結3。自分が被ダメージするたび盾2。',(a)=>{rule(a,'start','frost',3,'enemy');rule(a,'hurt','shield',2);},'legend','engine',['frost','shield']);
 add('frost','絶氷の王冠','👑',5,B,'攻撃力+凍結の半分（最大+25）。盾+凍結の同量（最大30）。',(a)=>{const f=a.frost;gain(a,'power',Math.min(Math.floor(f/2),25));gain(a,'shield',Math.min(f,30));},'legend','payoff',['power','shield']);
 add('frost','氷の大聖堂','⛪',6,D,'盾30。自分の凍結を全て消費し、消費1につき盾2（最大40）。最大HP+5。',(a)=>{growMax(a,5);gain(a,'shield',30+Math.min(spend(a,'frost',a.frost),20)*2);},'legend','payoff',['shield','maxhp']);
 add('frost','凍て付く審判','⚖️',6,A,'敵の凍結を全て消費し、消費1につき盾3（最大60）。12ダメージ。',(a,b)=>{gain(a,'shield',Math.min(spend(b,'frost',b.frost),20)*3);hit(a,b,12);},'legend','payoff',['attack','shield']);
 add('frost','霜の大精霊','🧚',7,S,'精霊1体を召喚。敵に凍結6。自分に凍結3。',(a,b)=>{summon(a,'spirit',1);gain(b,'frost',6);gain(a,'frost',3);},'legend','setup',['summon']);
 add('frost','凍り付く時空','⏸️',8,S,'敵の凍結を全て消費し、消費量×2の強制ダメージ（最大80）。敵の魔力を2減らす。',(a,b)=>{const k=spend(b,'frost',b.frost);force(b,Math.min(k,40)*2);mana(b,-2);},'legend','payoff',['force','energy']);
 add('frost','氷華の反撃','🌸',5,D,'盾10。敵の凍結1につき盾+3（最大+30）。敵の凍結を半分消費（切り捨て）。',(a,b)=>{const f=b.frost;gain(a,'shield',10+Math.min(f,10)*3);spend(b,'frost',Math.floor(f/2));},'legend','payoff',['shield']);
 add('frost','凍傷の嵐','⛈️',5,A,'敵の凍結を全て消費し、消費1につき4ダメージ（最大60）。自分の凍結が5以上なら20追加。',(a,b)=>{const k=spend(b,'frost',b.frost);hit(a,b,Math.min(k,15)*4+(a.frost>=5?20:0));},'legend','payoff',['attack']);
 add('frost','冷厳の審問','🔍',4,X,'敵の凍結を全て消費し、同量の罪を敵に刻む。使用後除外。',(a,b)=>gain(b,'sin',spend(b,'frost',b.frost)),'legend','setup',['sin']);
 add('frost','霜の大罪','💀',7,B,'自分の罪を全て消費し、消費1につき攻撃力+3（最大+60）。消費量と同じ凍結を得る（最大20）。',(a)=>{const s=spend(a,'sin',a.sin);gain(a,'power',Math.min(s,20)*3);gain(a,'frost',Math.min(s,20));},'legend','payoff',['sin','power']);
 add('frost','霜焼けの呪文','🥀',4,S,'自分の凍結を全て消費し、消費1につき敵に毒2（最大40）。',(a,b)=>gain(b,'poison',Math.min(spend(a,'frost',a.frost),20)*2),'legend','payoff',['poison']);
 add('frost','凍土の大戦鎚','🔨',6,A,'自分の凍結を全て消費し、消費1につき6ダメージ（最大48）。盾に防がれる。',(a,b)=>hit(a,b,Math.min(spend(a,'frost',a.frost),8)*6),'legend','payoff',['attack']);
 add('frost','時凍る器','🏺',4,R,'以後、ターン終了時に盾4を得て、自分に凍結2。',(a)=>{rule(a,'end','shield',4);rule(a,'end','frost',2);},'legend','engine',['shield','frost']);
 add('frost','凍てついた王朝','🏰',9,S,'敵の盾・凍結・毒を全て消費し、消費合計1につき強制2（最大50）、同量の盾を得る。',(a,b)=>{const t=spend(b,'shield',b.shield)+spend(b,'frost',b.frost)+spend(b,'poison',b.poison);const m=Math.min(t,50);force(b,m);gain(a,'shield',m);},'legend','payoff',['shield','force']);
 add('frost','氷の大侵攻','🗻',7,S,'不死者2体と機械1体を召喚。敵に凍結4。',(a,b)=>{summon(a,'undead',2);summon(a,'machine',1);gain(b,'frost',4);},'legend','setup',['undead','machine']);
 add('frost','冷静の大賢者','🧙',5,B,'自分の凍結を全て消費し、消費2につき魔力1（最大+10）。',(a)=>mana(a,Math.min(Math.floor(spend(a,'frost',a.frost)/2),10)),'legend','engine',['energy']);
 add('frost','凍結の天啓','📜',6,B,'自分の予兆を最大8消費し、同量の凍結を敵に与え、同量の攻撃力を得る。',(a,b)=>{const k=spend(a,'omen',8);gain(b,'frost',k);gain(a,'power',k);},'legend','engine',['omen','power']);
 add('frost','白霜の大天使','😇',8,S,'自分の盾と凍結を全て消費。消費合計の半分（最大40）を回復し、消費合計（最大60）の強制ダメージ。',(a,b)=>{const t=spend(a,'shield',a.shield)+spend(a,'frost',a.frost);heal(a,Math.min(Math.floor(t/2),40));force(b,Math.min(t,60));},'legend','payoff',['heal','force']);

 // ---- mythic 5 (cost 7–12): 降臨 ----
 add('frost','凍絶の大帝国','👑',10,S,'敵の凍結・盾・罪・毒を全て消費し、消費合計1につき強制2（最大120）。同量の盾を得る（最大60）。',(a,b)=>{const t=spend(b,'frost',b.frost)+spend(b,'shield',b.shield)+spend(b,'sin',b.sin)+spend(b,'poison',b.poison);force(b,Math.min(t,60)*2);gain(a,'shield',Math.min(t,60));},'mythic','payoff',['force','shield']);
 add('frost','永劫の氷河','🏔️',11,B,'自分の凍結を全て消費し、消費1につき攻撃力+4（最大+120）。盾50を得る。',(a)=>{const k=spend(a,'frost',a.frost);gain(a,'power',Math.min(k,30)*4);gain(a,'shield',50);},'mythic','payoff',['power','shield']);
 add('frost','凍てつく世界樹','🌳',9,S,'最大HPを+30し全回復。自分の凍結を全て消費し、消費1回復（最大40）。',(a)=>{growMax(a,30);heal(a,Math.min(spend(a,'frost',a.frost),40));},'mythic','payoff',['maxhp','heal']);
 add('frost','氷神の審判','⚡',12,X,'敵の凍結と盾を全て消費し、消費1につき3の強制ダメージ（最大120）。使用後除外。',(a,b)=>{const k=spend(b,'frost',b.frost)+spend(b,'shield',b.shield);force(b,Math.min(k,40)*3);},'mythic','payoff',['force']);
 add('frost','凍土の大神楽','🎭',8,S,'自分の凍結・熱・罪を全て消費し、合計1につき強制2（最大120）。同量の盾（最大60）。',(a,b)=>{const t=spend(a,'frost',a.frost)+spend(a,'heat',a.heat)+spend(a,'sin',a.sin);const m=Math.min(t,60);force(b,m*2);gain(a,'shield',m);},'mythic','payoff',['force','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
