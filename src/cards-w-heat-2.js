/* 百花繚乱篇 cards-w-heat-2: 100 cards, theme 'heat', edition 'wave'.
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し（熱を盾／爆弾／凍結解除／借金に変換、熱で手札を捨てて強化）。
 * Normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Only CONTRACT.md helpers and capped integer formulas.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal (28) ----
 add('heat','熱の吐息','🌬️',0,S,'熱を1得る。1枚引く。',(a,b)=>{gain(a,'heat',1);draw(a,1);},'normal','setup',['heat','draw']);
 add('heat','余熱の盾','♨️',1,D,'自分の熱を全て消費し、消費量と同じ盾を得る（最大30）。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(k,30));},'normal','support',['heat','shield']);
 add('heat','火薬の包み','🧨',1,S,'自分の熱を最大2消費し、同量の爆弾を敵に与える（爆弾1個＝敵の開始時10ダメージ）。',(a,b)=>{gain(b,'bomb',spend(a,'heat',2));},'normal','support',['heat','bomb']);
 add('heat','凍て火の解放','🕯️',2,S,'自分の凍結を最大3解除し、解除量と同じ熱を得る。',(a,b)=>{gain(a,'heat',spend(a,'freeze',3));},'normal','support',['heat','freeze']);
 add('heat','借金の火種','🪙',1,S,'敵に借金2を与え、自分に熱2を得る。',(a,b)=>{gain(b,'debt',2);gain(a,'heat',2);},'normal','setup',['heat','debt']);
 add('heat','熱抜きの札束','💴',0,S,'自分の熱を最大2消費し、消費量と同じ枚数（最大2枚）引く。',(a,b)=>{draw(a,spend(a,'heat',2));},'normal','support',['heat','draw']);
 add('heat','焼き捨ての儀','🔥',1,S,'手札を最大2枚捨て、捨てた枚数×2の熱を得る。',(a,b)=>{const t=toss(a,2);gain(a,'heat',t*2);},'normal','setup',['heat','discard']);
 add('heat','蒸し返しの刃','♨️',2,A,'自分の熱を最大4消費し、消費量の攻撃（最大16）。',(a,b)=>{hit(a,b,Math.min(spend(a,'heat',4),16));},'normal','payoff',['heat','attack']);
 add('heat','熱湯の盾','🫖',1,D,'熱を2得て、盾6を得る。',(a,b)=>{gain(a,'heat',2);gain(a,'shield',6);},'normal','support',['heat','shield']);
 add('heat','燻る護符','🧿',2,D,'自分の熱を最大6消費し、2消費ごとに盾5（最大15）。余りの熱は消える。',(a,b)=>{const k=spend(a,'heat',6);gain(a,'shield',Math.min(Math.floor(k/2),3)*5);},'normal','support',['heat','shield']);
 add('heat','火の粉・真','✨',0,A,'攻撃4。自分の熱が1以上なら攻撃+2。',(a,b)=>{hit(a,b,a.heat>0?6:4);},'normal','payoff',['heat','attack']);
 add('heat','熱の献身','💧',0,S,'自分のHPを最大5払い、払った量×2の熱を得る。',(a,b)=>{gain(a,'heat',payLife(a,5)*2);},'normal','setup',['heat','lifecost']);
 add('heat','手札の燃えかす','🍂',1,S,'手札を1枚捨て、捨てた枚数×3の熱を得る。',(a,b)=>{const t=toss(a,1);gain(a,'heat',t*3);},'normal','setup',['heat','discard']);
 add('heat','冷却の誘い','🧊',2,S,'自分の熱を全て消費し、消費量の半分（最大10）を敵の熱として与える。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(b,'heat',Math.min(Math.floor(k/2),10));},'normal','payoff',['heat']);
 add('heat','凍結の押し付け・改','🥶',2,S,'自分の凍結を最大2消費し、同量の熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'freeze',2));},'normal','support',['heat','freeze']);
 add('heat','灰の守り','🪨',1,D,'手札を1枚捨て、盾8を得る。',(a,b)=>{toss(a,1);gain(a,'shield',8);},'normal','support',['heat','shield','discard']);
 add('heat','熱の拳','👊',2,A,'攻撃3。自分の熱1につき攻撃+1（最大+6）。',(a,b)=>{hit(a,b,3+Math.min(a.heat,6));},'normal','payoff',['heat','attack']);
 add('heat','焦げ付く札','📜',3,B,'自分の攻撃力を、熱の半分（最大8）だけ得る。',(a,b)=>{gain(a,'power',Math.min(Math.floor(a.heat/2),8));},'normal','support',['heat','power']);
 add('heat','火種の貯金','🪵',0,S,'熱を3得る。',(a,b)=>{gain(a,'heat',3);},'normal','setup',['heat']);
 add('heat','薪の交換','🌲',2,S,'自分の借金を最大2消去し、消去量×2の熱を得る。',(a,b)=>{gain(a,'heat',spend(a,'debt',2)*2);},'normal','support',['heat','debt']);
 add('heat','煙幕の煙','🌫️',2,D,'自分の熱を最大4消費し、消費量×2の盾（最大8）。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'heat',4)*2,8));},'normal','support',['heat','shield']);
 add('heat','熱の拍動','💓',1,S,'自分の熱が1以上なら敵の盾を2削る。自分に熱1を得る。',(a,b)=>{if(a.heat>0)spend(b,'shield',2);gain(a,'heat',1);},'normal','setup',['heat','shield']);
 add('heat','灰の囁き','🌫️',1,S,'捨て札から1枚回収する。',(a,b)=>{recover(a,1);},'normal','setup',['discard','recover']);
 add('heat','凍土の割れ目','🕳️',3,A,'敵の凍結を最大3消費し、消費量×3の攻撃（最大9）。',(a,b)=>{hit(a,b,Math.min(spend(b,'freeze',3),3)*3);},'normal','payoff',['freeze','attack']);
 add('heat','小さな爆竹','🎆',2,S,'自分の熱を最大3消費し、消費量×2の固定ダメージ（最大6）。',(a,b)=>{force(b,Math.min(spend(a,'heat',3)*2,6));},'normal','payoff',['heat','force']);
 add('heat','焚き火の宴','🏕️',3,S,'手札を最大2枚捨て、捨てた枚数ぶん引き、捨てた枚数×2の熱を得る。',(a,b)=>{const t=toss(a,2);draw(a,t);gain(a,'heat',t*2);},'normal','support',['heat','discard','draw']);
 add('heat','熱の返礼','🎁',2,A,'敵の熱を最大4消費し、消費量の攻撃（最大8）。',(a,b)=>{hit(a,b,Math.min(spend(b,'heat',4),8));},'normal','payoff',['heat','attack']);
 add('heat','冷えた鉄板','🍳',3,D,'自分の凍結を全て消費し、消費量×2の盾（最大30）。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'freeze',a.freeze)*2,30));},'normal','support',['freeze','shield']);

 // ---- rare (27) ----
 add('heat','熾火の反射','🌅',2,D,'自分の熱を全て消費し、消費量×2の盾（最大40）。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(k*2,40));},'rare','support',['heat','shield']);
 add('heat','爆熱の貸付','💸',3,S,'自分の熱を最大6消費し、同量の借金を敵に与える。',(a,b)=>{gain(b,'debt',spend(a,'heat',6));},'rare','payoff',['heat','debt']);
 add('heat','爆弾化の儀式','💣',2,S,'自分の熱を最大5消費し、同量の爆弾（最大5個）を敵に与える。',(a,b)=>{gain(b,'bomb',Math.min(spend(a,'heat',5),5));},'rare','payoff',['heat','bomb']);
 add('heat','凍て解きの炉','♨️',1,S,'自分の凍結を全て解除し、解除量（最大10）と同じ熱を得る。',(a,b)=>{gain(a,'heat',Math.min(spend(a,'freeze',a.freeze),10));},'rare','setup',['freeze','heat']);
 add('heat','手放す炎','🔥',1,S,'手札を最大4枚捨て、捨てた枚数×3の熱を得る。',(a,b)=>{const t=toss(a,Math.min(a.hand.length,4));gain(a,'heat',t*3);},'rare','setup',['heat','discard']);
 add('heat','熱の略奪','🏴',2,A,'敵の熱を最大6奪い、奪った量を自分の熱とし、奪った量の攻撃（最大12）。',(a,b)=>{const s=spend(b,'heat',6);gain(a,'heat',s);hit(a,b,Math.min(s,12));},'rare','payoff',['heat','attack']);
 add('heat','業火の継承','🌋',3,B,'自分の熱を最大4消費し、消費量の攻撃力を得る（最大8）。',(a,b)=>{gain(a,'power',Math.min(spend(a,'heat',4),8));},'rare','payoff',['heat','power']);
 add('heat','熱の再配分','⚖️',2,S,'自分の熱を全て消費し、半分（切り捨て）を自分に、残りを敵に与える。',(a,b)=>{const k=spend(a,'heat',a.heat);const mine=Math.floor(k/2);gain(a,'heat',mine);gain(b,'heat',k-mine);},'rare','support',['heat']);
 add('heat','燃料の徴収','🧯',2,S,'敵の盾を最大10削り、削った量と同じ熱を得る。',(a,b)=>{gain(a,'heat',spend(b,'shield',10));},'rare','setup',['heat','shield']);
 add('heat','熱炉の鎧','🛡️',3,D,'自分の熱を最大12消費し、消費量の盾（最大12）と、消費量÷4のHP回復（最大3）。',(a,b)=>{const k=spend(a,'heat',12);gain(a,'shield',Math.min(k,12));heal(a,Math.floor(k/4));},'rare','defense',['heat','shield','heal']);
 add('heat','焦げ目の拷問','🍖',2,A,'敵の熱を最大5消費し、消費量×2の固定ダメージ（最大10）。',(a,b)=>{force(b,Math.min(spend(b,'heat',5)*2,10));},'rare','payoff',['heat','force']);
 add('heat','借金の蒸留','🧪',3,S,'自分の借金を最大15消費し、消費量×2の熱を得る（最大30）。',(a,b)=>{gain(a,'heat',spend(a,'debt',15)*2);},'rare','support',['heat','debt']);
 add('heat','燃え残りの回収','🪵',1,S,'捨て札から1枚回収し、回収1枚につき熱2を得る。',(a,b)=>{gain(a,'heat',recover(a,1)*2);},'rare','setup',['heat','discard','recover']);
 add('heat','手札炉の火花','✨',2,S,'手札を2枚捨て、捨てた枚数×3の熱を得る。熱が10以上なら1枚引く。',(a,b)=>{const t=toss(a,2);gain(a,'heat',t*3);if(a.heat>=10)draw(a,1);},'rare','engine',['heat','discard','draw']);
 add('heat','熱砂の盾','🏜️',3,D,'自分の熱を最大12消費し、消費量の盾を得る。消費量が8以上なら敵に借金3。',(a,b)=>{const k=spend(a,'heat',12);gain(a,'shield',k);if(k>=8)gain(b,'debt',3);},'rare','defense',['heat','shield','debt']);
 add('heat','凍土からの逆流','🌊',3,S,'敵の凍結を最大5消費し、同量の熱を自分が得る。',(a,b)=>{gain(a,'heat',spend(b,'freeze',5));},'rare','support',['freeze','heat']);
 add('heat','熱の押し付け','📦',2,S,'敵に熱3を与える。敵の盾を3削る。',(a,b)=>{gain(b,'heat',3);spend(b,'shield',3);},'rare','setup',['heat','shield']);
 add('heat','手札の爆薬','🧨',2,S,'手札を1枚捨て、捨てた枚数×2の爆弾（最大2個）を敵に与える。',(a,b)=>{const t=toss(a,1);gain(b,'bomb',Math.min(t*2,2));},'rare','setup',['bomb','discard']);
 add('heat','熱の徴税','🧾',3,S,'敵の熱を全て消費し、消費量の盾（最大40）を得る。',(a,b)=>{gain(a,'shield',Math.min(spend(b,'heat',b.heat),40));},'rare','support',['heat','shield']);
 add('heat','赤熱の残響','🌇',3,B,'自分の熱を全て消費し、消費量の半分（最大10）だけ攻撃力を得る。',(a,b)=>{gain(a,'power',Math.min(Math.floor(spend(a,'heat',a.heat)/2),10));},'rare','payoff',['heat','power']);
 add('heat','爆弾の貸し出し','🎈',3,D,'自分の爆弾を全て消費し、消費量×5の盾（最大40）。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'bomb',a.bomb)*5,40));},'rare','defense',['bomb','shield']);
 add('heat','熱の交渉','🤝',2,S,'敵の熱を最大3奪い、奪った量+1の熱を自分が得る。',(a,b)=>{const s=spend(b,'heat',3);gain(a,'heat',s+1);},'rare','support',['heat']);
 add('heat','燃焼の割り当て','🔆',2,A,'自分の熱を最大3消費し、消費量×2の攻撃を加える（基本3）。',(a,b)=>{hit(a,b,3+Math.min(spend(a,'heat',3),3)*2);},'rare','payoff',['heat','attack']);
 add('heat','借り火の契約','📄',2,S,'自分に借金4を負い、熱8を得る。',(a,b)=>{gain(a,'debt',4);gain(a,'heat',8);},'rare','setup',['heat','debt']);
 add('heat','冷え込む報酬','🧊',4,S,'敵の凍結を全て消費し、消費量×3の盾（最大60）を得る。',(a,b)=>{gain(a,'shield',Math.min(spend(b,'freeze',b.freeze)*3,60));},'rare','support',['freeze','shield']);
 add('heat','業火の隠し球','🎯',4,S,'自分の熱を最大15消費し、消費量÷3の爆弾（最大5個）を敵に与え、同数の熱を得る。',(a,b)=>{const k=spend(a,'heat',15);const n=Math.floor(k/3);gain(b,'bomb',Math.min(n,5));gain(a,'heat',n);},'rare','payoff',['heat','bomb']);
 add('heat','煤の盾','🪔',1,D,'自分の凍結を全て消費し、消費量×2の盾（最大30）。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'freeze',a.freeze)*2,30));},'rare','support',['freeze','shield']);

 // ---- epic (22) ----
 add('heat','熱炉の再燃','🌋',3,S,'自分の熱を全て消費し、消費量×2の盾（最大60）。消費量の半分（最大10）の攻撃力を得る。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(k*2,60));gain(a,'power',Math.min(Math.floor(k/2),10));},'epic','payoff',['heat','shield','power']);
 add('heat','灼熱の質入れ','🏦',2,S,'自分の借金を最大10消費し、消費量×3の熱を得る（最大30）。',(a,b)=>{gain(a,'heat',spend(a,'debt',10)*3);},'epic','support',['heat','debt']);
 add('heat','手札炉','🍳',3,S,'手札を最大5枚捨て、捨てた枚数×4の熱を得る。',(a,b)=>{const t=toss(a,Math.min(a.hand.length,5));gain(a,'heat',t*4);},'epic','payoff',['heat','discard']);
 add('heat','熱暴の一閃','⚡',4,A,'自分の熱を最大60消費し、消費量の攻撃と、消費量の半分（最大12）の固定ダメージ。',(a,b)=>{const k=spend(a,'heat',60);hit(a,b,k);force(b,Math.min(Math.floor(k/2),12));},'epic','payoff',['heat','attack','force']);
 add('heat','凍てつく爆発物','🫧',3,S,'敵の凍結を最大6消費し、同量の爆弾を敵に与える。',(a,b)=>{gain(b,'bomb',Math.min(spend(b,'freeze',b.freeze),6));},'epic','setup',['freeze','bomb']);
 add('heat','灰燼の交換','🔄',2,S,'手札を2枚捨て、捨てた枚数×3の盾と、同数の熱を得る。',(a,b)=>{const t=toss(a,2);gain(a,'shield',t*3);gain(a,'heat',t);},'epic','support',['heat','shield','discard']);
 add('heat','熱の供給炉','🔥',4,B,'自分の熱を最大60消費し、消費量の半分（最大30）の攻撃力を得る。',(a,b)=>{const k=spend(a,'heat',60);gain(a,'power',Math.min(Math.floor(k/2),30));},'epic','payoff',['heat','power']);
 add('heat','借金の火山・改','🌋',3,S,'自分に借金5を負い、熱10を得る。敵の熱を全て消費し、消費量の盾（最大30）を得る。',(a,b)=>{gain(a,'debt',5);gain(a,'heat',10);gain(a,'shield',Math.min(spend(b,'heat',b.heat),30));},'epic','payoff',['heat','debt','shield']);
 add('heat','熱の交易所','🏪',2,S,'自分の熱を最大8消費し、同量の盾を得る。敵の熱を最大8消費し、同量の熱を自分が得る。',(a,b)=>{gain(a,'shield',spend(a,'heat',8));gain(a,'heat',spend(b,'heat',8));},'epic','support',['heat','shield']);
 add('heat','手札の燃料','⛽',2,A,'手札を最大3枚捨て、捨てた枚数×5の攻撃（基本5）。',(a,b)=>{const t=toss(a,3);hit(a,b,5+t*5);},'epic','payoff',['heat','attack','discard']);
 add('heat','冷熱の偏り','⚖️',4,S,'自分の凍結を全て消費し、同量の熱を得る。自分の熱の半分（最大20）を敵にも与える。',(a,b)=>{gain(a,'heat',spend(a,'freeze',a.freeze));gain(b,'heat',Math.min(Math.floor(a.heat/2),20));},'epic','payoff',['freeze','heat']);
 add('heat','煙る盾壁','🌁',3,D,'自分の熱を最大3消費し、熱の残量×2の盾（最大40）を得る。',(a,b)=>{spend(a,'heat',3);gain(a,'shield',Math.min(a.heat*2,40));},'epic','defense',['heat','shield']);
 add('heat','燃焼乱撃','💥',5,A,'自分の熱を最大12消費し、消費量÷3の攻撃を3回行う（敵が倒れたら止まる）。',(a,b)=>{const n=Math.floor(spend(a,'heat',12)/3);for(let i=0;i<3&&b.hp>0;i++)hit(a,b,n);},'epic','payoff',['heat','attack']);
 add('heat','捨て火の回収','🕯️',1,S,'捨て札から1枚回収し、回収1枚につき熱3を得る。',(a,b)=>{gain(a,'heat',recover(a,1)*3);},'epic','setup',['heat','discard','recover']);
 add('heat','熱の吸引器','🧲',3,S,'敵の熱を全て消費し、消費量の半分（最大15）の固定ダメージ。',(a,b)=>{const k=spend(b,'heat',b.heat);force(b,Math.min(Math.floor(k/2),15));},'epic','support',['heat','force']);
 add('heat','灰燼のドロー','📚',3,S,'自分の借金を最大6消費し、消費量3につき1枚引く（最大2枚）。',(a,b)=>{draw(a,Math.min(Math.floor(spend(a,'debt',6)/3),2));},'epic','support',['debt','draw']);
 add('heat','爆弾の質草','🎫',4,S,'自分の爆弾を全て消費し、消費量×10の盾（最大60）。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'bomb',a.bomb)*10,60));},'epic','payoff',['bomb','shield']);
 add('heat','熱の霜化・改','❄️',3,S,'自分の熱を全て消費し、消費量の半分（最大10）の霜を敵に与える。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(b,'frost',Math.min(Math.floor(k/2),10));},'epic','support',['heat','frost']);
 add('heat','熱の断頭','🪓',5,A,'敵の盾を全て消費し、消費量（最大30）を加えた貫通攻撃。自分の熱を最大10消費し、消費量×3の攻撃（最大30）。',(a,b)=>{const s=spend(b,'shield',b.shield);const k=spend(a,'heat',10);hit(a,b,Math.min(k*3,30)+Math.min(s,30),true);},'epic','payoff',['heat','shield','attack']);
 add('heat','焦げた契約','📝',2,S,'熱を4得て、借金2を負う。',(a,b)=>{gain(a,'heat',4);gain(a,'debt',2);},'epic','setup',['heat','debt']);
 add('heat','熱の遍在','🌞',6,B,'自分の熱を、現在の量まで（最大30）増やす。',(a,b)=>{gain(a,'heat',Math.min(a.heat,30));},'epic','payoff',['heat']);
 add('heat','火傷の財布','👛',1,D,'自分の熱を最大2消費し、消費量×4の盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'heat',2)*4);},'epic','support',['heat','shield']);

 // ---- legend (18) ----
 add('heat','炎帝の釜','♨️',5,S,'自分の熱を全て消費し、消費量×2の固定ダメージ（最大100）と、消費量の盾（最大30）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(k*2,100));gain(a,'shield',Math.min(k,30));},'legend','payoff',['heat','force','shield']);
 add('heat','業火の大鐘','🔔',6,S,'手札を全て捨て（最大6枚）、捨てた枚数×5の熱と、×3の盾を得る。',(a,b)=>{const t=toss(a,Math.min(a.hand.length,6));gain(a,'heat',t*5);gain(a,'shield',t*3);},'legend','payoff',['heat','discard','shield']);
 add('heat','鉄の爆弾庫','🏭',6,S,'自分の熱を全て消費し、消費量の半分（最大8個）の爆弾を敵に与える。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(b,'bomb',Math.min(Math.floor(k/2),8));},'legend','setup',['heat','bomb']);
 add('heat','借金の大戦','⚔️',7,A,'自分の借金を全て消費し、消費量の3倍（消費量は20まで）の貫通攻撃。',(a,b)=>{const s=spend(a,'debt',a.debt);hit(a,b,Math.min(s,20)*3,true);},'legend','payoff',['debt','attack']);
 add('heat','凍土の火口','🌋',5,B,'自分の凍結を全て消費し、消費量×5の攻撃力を得る（最大40）。',(a,b)=>{gain(a,'power',Math.min(spend(a,'freeze',a.freeze)*5,40));},'legend','payoff',['freeze','power']);
 add('heat','灰の王座','👑',4,D,'自分の熱を全て消費し、消費量×3の盾（最大90）。手札を2枚捨てる。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(k*3,90));toss(a,2);},'legend','defense',['heat','shield','discard']);
 add('heat','熾天の交換','🌠',5,S,'自分の熱を全て消費し、敵に消費量の借金（最大15）と、消費量÷4の爆弾（最大4個）を与える。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(b,'debt',Math.min(k,15));gain(b,'bomb',Math.min(Math.floor(k/4),4));},'legend','payoff',['heat','debt','bomb']);
 add('heat','熱の凱旋','🎺',7,S,'自分の熱を最大80消費し、その半分を敵の熱とし、残りを盾として得る。',(a,b)=>{const k=spend(a,'heat',80);const half=Math.floor(k/2);gain(b,'heat',half);gain(a,'shield',k-half);},'legend','payoff',['heat','shield']);
 add('heat','死灰の再生','🪦',6,S,'捨て札を最大4枚回収し、回収1枚につき熱4を得る。',(a,b)=>{gain(a,'heat',recover(a,4)*4);},'legend','payoff',['heat','discard','recover']);
 add('heat','冷火の審判','🔱',8,A,'敵の凍結と熱を全て消費し、消費量の合計（最大40）×3の固定ダメージ。',(a,b)=>{const s=spend(b,'freeze',b.freeze)+spend(b,'heat',b.heat);force(b,Math.min(s,40)*3);},'legend','payoff',['freeze','heat','force']);
 add('heat','熱炉の冠','👑',6,B,'自分の熱の4分の1（最大20）だけ最大HPを増やす（回復はしない）。',(a,b)=>{growMax(a,Math.min(Math.floor(a.heat/4),20),false);},'legend','support',['heat','maxhp']);
 add('heat','焼却の宣告','📯',5,S,'捨て札を最大3枚回収し、回収1枚につき熱5と盾3を得る。',(a,b)=>{const r=recover(a,3);gain(a,'heat',r*5);gain(a,'shield',r*3);},'legend','payoff',['heat','discard','shield']);
 add('heat','熱の無限炉','♾️',9,S,'自分の熱を最大120消費し、その半分（最大60）を敵の熱とし、残りを盾（最大60）として得る。',(a,b)=>{const k=spend(a,'heat',120);const half=Math.floor(k/2);gain(b,'heat',Math.min(half,60));gain(a,'shield',Math.min(k-half,60));},'legend','payoff',['heat','shield']);
 add('heat','凍結の宝珠','🔮',4,S,'敵に凍結2を与え、熱4を得る。',(a,b)=>{gain(b,'freeze',2);gain(a,'heat',4);},'legend','setup',['heat','freeze']);
 add('heat','冷と熱の炉心','🌌',8,A,'自分の熱と凍結を全て消費し、消費量の合計（最大40）×2の貫通攻撃（最大80）。',(a,b)=>{const s=spend(a,'heat',a.heat)+spend(a,'freeze',a.freeze);hit(a,b,Math.min(s,40)*2,true);},'legend','payoff',['heat','freeze','attack']);
 add('heat','借火の大盾','🛡️',5,D,'自分の借金を全て消費し、消費量×4の盾（最大80）。',(a,b)=>{gain(a,'shield',Math.min(spend(a,'debt',a.debt)*4,80));},'legend','defense',['debt','shield']);
 add('heat','爆発物の隠し箱','🗃️',5,S,'敵の盾と熱を各最大20消費し、合計量の借金（最大40）を敵に与える。',(a,b)=>{const s1=spend(b,'shield',20);const s2=spend(b,'heat',20);gain(b,'debt',Math.min(s1+s2,40));},'legend','support',['shield','heat','debt']);
 add('heat','熱の回廊','🌀',9,B,'自分の熱を最大50増やし、増やす前の熱の4分の1（最大20）の攻撃力を得る。',(a,b)=>{const h=a.heat;gain(a,'heat',Math.min(h,50));gain(a,'power',Math.min(Math.floor(h/4),20));},'legend','payoff',['heat','power']);

 // ---- mythic (5) ----
 add('heat','紅蓮の神火','☄️',10,S,'自分の熱を全て消費し、消費量×3の固定ダメージ（消費量は40まで、最大120）。消費量と同じ盾（最大120）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(k,40)*3);gain(a,'shield',Math.min(k,120));},'mythic','payoff',['heat','force','shield']);
 add('heat','業火の大祭','🎆',9,S,'手札を全て捨て（最大9枚）、捨てた枚数×6の熱と、×4の盾を得る。',(a,b)=>{const t=toss(a,9);gain(a,'heat',t*6);gain(a,'shield',t*4);},'mythic','payoff',['heat','discard','shield']);
 add('heat','太陽の炉心','☀️',12,B,'自分の熱を全て消費し、消費量の半分（最大100）の攻撃力と、同量の盾を得る。',(a,b)=>{const k=spend(a,'heat',a.heat);const h=Math.min(Math.floor(k/2),100);gain(a,'power',h);gain(a,'shield',h);},'mythic','payoff',['heat','power','shield']);
 add('heat','神焼きの爆撃','🌩️',11,S,'自分の熱を全て消費し、消費量（最大6個）の爆弾を敵に与える（爆弾1個＝開始時10ダメージ）。',(a,b)=>{const k=spend(a,'heat',a.heat);gain(b,'bomb',Math.min(k,6));},'mythic','payoff',['heat','bomb']);
 add('heat','灰燼の大王','🌑',12,S,'自分のHPを最大40払い、払った量×2の熱を得る。自分の熱を全て消費し、消費量×2の固定ダメージ（消費量は60まで、最大120）。',(a,b)=>{const paid=payLife(a,40);gain(a,'heat',paid*2);const k=spend(a,'heat',a.heat);force(b,Math.min(k,60)*2);},'mythic','payoff',['heat','lifecost','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
