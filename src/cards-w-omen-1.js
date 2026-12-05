/* 百花繚乱篇 omen-1: 100 cards (theme omen / edition 'wave').
 * 焦点: 序盤〜中盤を回す軽量カードと一体型。予兆を積んでその場で消費し、ドロー・ダメージ・盾に変える。
 * 構成: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * tags に 'solo' を付けた64枚は一体型: 1枚の中で予兆を得て、その場で消費（または変換）して完結する（予兆の純増は0）。
 * 残り36枚は予兆の在庫を前提にする軸・支払い・設置札。
 * 新ヘルパー・新状態フィールド・再帰なし。可変値は全て上限を設け説明文に明記。
 * 数値は草案。最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('omen','寸借の予言','🔮',0,S,'予兆2を得てから、予兆1を消費して盾2。',a=>{gain(a,'omen',2);spend(a,'omen',1);gain(a,'shield',2);},'normal','setup',['shield','solo']);
 add('omen','手探りの占い','🃏',0,S,'予兆2を得てから、予兆1を消費して1枚引く。',a=>{gain(a,'omen',2);spend(a,'omen',1);draw(a,1);},'normal','setup',['draw','solo']);
 add('omen','火種の星図','⭐',1,B,'予兆3を得てから、予兆を3消費し、消費量と同じ蓄電を得る。',a=>{gain(a,'omen',3);gain(a,'charge',spend(a,'omen',3));},'normal','payoff',['charge','solo']);
 add('omen','凶兆の小刀','🗡️',1,A,'予兆2を得てから、予兆を2消費。2ダメージ＋消費量×2。',(a,b)=>{gain(a,'omen',2);hit(a,b,2+spend(a,'omen',2)*2);},'normal','payoff',['attack','solo']);
 add('omen','夜明け前の札','🌘',1,D,'予兆2を得る。盾4。',a=>{gain(a,'omen',2);gain(a,'shield',4);},'normal','setup',['shield']);
 add('omen','不眠の水晶','💎',1,D,'予兆4を得てから、予兆を4消費。消費量×2の盾。',a=>{gain(a,'omen',4);gain(a,'shield',spend(a,'omen',4)*2);},'normal','defense',['shield','solo']);
 add('omen','三つ目の目','👁️',1,S,'予兆1を得る。山札の一番上が魔力コスト1以下なら1枚引く。',a=>{const id=peekCard(a);gain(a,'omen',1);if(id!==null&&cards[id].cost<=1)draw(a,1);},'normal','setup',['draw','numeric']);
 add('omen','星屑の雑記','📝',2,S,'予兆2を得てから、予兆を2消費し、消費量と同じ枚数引く。',a=>{gain(a,'omen',2);draw(a,spend(a,'omen',2));},'normal','payoff',['draw','solo']);
 add('omen','紙片の鳩','🕊️',1,A,'予兆1を得る。2ダメージ。',(a,b)=>{gain(a,'omen',1);hit(a,b,2);},'normal','setup',['attack']);
 add('omen','薄明の祈り','🙏',1,D,'HPが最大の半分以下なら予兆3、それ以外は予兆1を得る。盾3。',a=>{gain(a,'omen',a.hp<=a.max/2?3:1);gain(a,'shield',3);},'normal','setup',['shield','numeric']);
 add('omen','逆位置の正義','⚖️',2,S,'予兆5を得てから、予兆を5消費。消費量の半分（切り捨て）HPを回復。',a=>{gain(a,'omen',5);heal(a,Math.floor(spend(a,'omen',5)/2));},'normal','support',['heal','solo']);
 add('omen','密輸の占い棒','🪄',2,A,'敵に毒2。予兆2を得る。3ダメージ。',(a,b)=>{gain(b,'poison',2);gain(a,'omen',2);hit(a,b,3);},'normal','setup',['poison','attack']);
 add('omen','道しるべ','🧭',0,S,'予兆1を得る。魔力1を得る。',a=>{gain(a,'omen',1);mana(a,1);},'normal','setup',['energy']);
 add('omen','空想の割符','🧩',2,B,'予兆3を得てから、予兆を3消費。消費量と同じ攻撃力を得る。',a=>{gain(a,'omen',3);gain(a,'power',spend(a,'omen',3));},'normal','payoff',['power','solo']);
 add('omen','霧の座標','🌫️',2,D,'予兆2を得る。自分に凍結2、盾6。',a=>{gain(a,'omen',2);gain(a,'frost',2);gain(a,'shield',6);},'normal','defense',['frost','shield']);
 add('omen','砂時計の残量','⏳',1,S,'予兆4を得てから、予兆を4消費。消費量の半分（切り捨て・最大2）の弱体を敵に与える。',(a,b)=>{gain(a,'omen',4);gain(b,'weak',Math.min(2,Math.floor(spend(a,'omen',4)/2)));},'normal','payoff',['weak','solo']);
 add('omen','先読みの一手','♟️',1,S,'予兆2を得てから、予兆を2消費。消費量×2ダメージ。',(a,b)=>{gain(a,'omen',2);hit(a,b,spend(a,'omen',2)*2);},'normal','payoff',['attack','solo']);
 add('omen','蓄えの帳面','📒',2,S,'HPを3支払う（1は残る）。予兆4を得る。',a=>{payLife(a,3,1);gain(a,'omen',4);},'normal','setup',['blood']);
 add('omen','雨宿りの札','☔',0,D,'盾2。予兆1を得る。',a=>{gain(a,'shield',2);gain(a,'omen',1);},'normal','defense',['shield']);
 add('omen','吉兆の鈴','🔔',1,B,'予兆2を得る。次の自ターン魔力+1。',a=>{gain(a,'omen',2);gain(a,'boost',1);},'normal','setup',['energy']);
 add('omen','遠見の鏡','🪞',3,S,'予兆6を得てから、予兆を6消費。消費量の3分の1（切り捨て）枚引く。',a=>{gain(a,'omen',6);draw(a,Math.floor(spend(a,'omen',6)/3));},'normal','payoff',['draw','solo']);
 add('omen','小石の占星術','🪨',0,A,'予兆1を得てから、予兆を1消費。2ダメージ＋消費量。',(a,b)=>{gain(a,'omen',1);hit(a,b,2+spend(a,'omen',1));},'normal','payoff',['attack','solo']);
 add('omen','不器用な盾','🪵',2,D,'盾4。予兆が4以上なら予兆2を消費し、盾をさらに4。',a=>{gain(a,'shield',4);if(a.omen>=4){spend(a,'omen',2);gain(a,'shield',4);}},'normal','defense',['shield']);
 add('omen','灰色の予報','🌫️',2,A,'2ダメージ。敵に熱2。自分に予兆2。',(a,b)=>{hit(a,b,2);gain(b,'heat',2);gain(a,'omen',2);},'normal','setup',['heat','attack']);
 add('omen','逆流の瞳','👁️',3,S,'予兆5を得てから、予兆を5消費。消費量の半分（切り捨て）HPを回復し、敵の盾を消費量だけ剥ぐ。',(a,b)=>{gain(a,'omen',5);const n=spend(a,'omen',5);heal(a,Math.floor(n/2));spend(b,'shield',n);},'normal','payoff',['heal','shield','solo']);
 add('omen','石版の改竄','🪨',1,S,'自分の予兆が0なら予兆3を得る。そうでなければ1枚引く。',a=>{if(a.omen===0)gain(a,'omen',3);else draw(a,1);},'normal','setup',['draw']);
 add('omen','巡る前兆','🌀',2,B,'予兆を最大3消費し、予兆2を得る。消費が0だったなら1枚引く。',a=>{const k=spend(a,'omen',3);gain(a,'omen',2);if(k===0)draw(a,1);},'normal','engine',['draw']);
 add('omen','薄氷の予見','❄️',0,S,'自分に凍結2。予兆3を得る。',a=>{gain(a,'frost',2);gain(a,'omen',3);},'normal','setup',['frost']);

 // ---- rare 27 (cost 0-4) ----
 add('omen','予言者の一刀','🗡️',2,A,'予兆4を得てから、予兆を4消費。4ダメージ＋消費量×2。',(a,b)=>{gain(a,'omen',4);hit(a,b,4+spend(a,'omen',4)*2);},'rare','payoff',['attack','solo']);
 add('omen','満ちる月の札','🌕',2,D,'予兆8を得てから、予兆を8消費。消費量×2の盾と、消費量の4分の1（切り捨て）枚のドロー。',a=>{gain(a,'omen',8);const n=spend(a,'omen',8);gain(a,'shield',n*2);draw(a,Math.floor(n/4));},'rare','payoff',['shield','draw','solo']);
 add('omen','星詠みの連鎖','⭐',1,S,'予兆3を得てから、予兆を最大2消費し、消費量と同じ枚数引く。',a=>{gain(a,'omen',3);draw(a,spend(a,'omen',2));},'rare','setup',['draw','solo']);
 add('omen','凶星の計算','🌠',1,A,'予兆3を得てから、予兆を3消費。敵の盾を消費量だけ剥ぎ、消費量×2ダメージ。',(a,b)=>{gain(a,'omen',3);const n=spend(a,'omen',3);spend(b,'shield',n);hit(a,b,n*2);},'rare','payoff',['shield','attack','solo']);
 add('omen','未払いの予約券','🎫',0,S,'予兆4を得る。自分に借金3。',a=>{gain(a,'omen',4);gain(a,'debt',3);},'rare','setup',['debt']);
 add('omen','予言の鍵束','🗝️',2,S,'予兆5を得てから、予兆を5消費。消費量の半分（切り捨て）の盾を得て、残りを敵に強制ダメージ。',(a,b)=>{gain(a,'omen',5);const n=spend(a,'omen',5);const h=Math.floor(n/2);gain(a,'shield',h);force(b,n-h);},'rare','payoff',['shield','force','solo']);
 add('omen','夕暮れの測量','🌇',1,B,'予兆2を得る。次の自ターン魔力+1、盾2。',a=>{gain(a,'omen',2);gain(a,'boost',1);gain(a,'shield',2);},'rare','setup',['energy']);
 add('omen','夜更けの占い師','🕯️',1,S,'1枚引く。予兆2を得て、自分に毒1。',a=>{draw(a,1);gain(a,'omen',2);gain(a,'poison',1);},'rare','setup',['draw','poison']);
 add('omen','百の札の輪','🪙',3,X,'予兆6を得てから、予兆を6消費。消費量の半分（切り上げ）の魔力と、同量の盾。',a=>{gain(a,'omen',6);const n=spend(a,'omen',6);mana(a,Math.ceil(n/2));gain(a,'shield',n);},'rare','payoff',['energy','shield','solo']);
 add('omen','凍りつく天気図','🌨️',2,A,'敵に凍結3。予兆3を得てから、予兆を3消費し、消費量×3ダメージ。',(a,b)=>{gain(b,'frost',3);gain(a,'omen',3);hit(a,b,spend(a,'omen',3)*3);},'rare','payoff',['frost','attack','solo']);
 add('omen','熱を帯びた予感','🔥',1,S,'予兆3を得る。自分に熱2。',a=>{gain(a,'omen',3);gain(a,'heat',2);},'rare','setup',['heat']);
 add('omen','予見の残響','🔊',2,R,'予兆2を得る。以後、自分のターン終了時に盾2。',a=>{gain(a,'omen',2);rule(a,'end','shield',2);},'rare','engine',['rule','shield']);
 add('omen','鏡写しの灯','🏮',1,D,'予兆2を得てから、予兆を2消費。消費量×3の盾。',a=>{gain(a,'omen',2);gain(a,'shield',spend(a,'omen',2)*3);},'rare','defense',['shield','solo']);
 add('omen','夜明けの号砲','🎺',2,A,'予兆3を得てから、予兆を3消費。3ダメージ。消費量と同じ毒を敵に与える。',(a,b)=>{gain(a,'omen',3);const n=spend(a,'omen',3);hit(a,b,3);gain(b,'poison',n);},'rare','payoff',['poison','attack','solo']);
 add('omen','秘密の筆写','📜',0,S,'捨て札の最後の1枚を手札へ。予兆2を得る。',a=>{recover(a,1);gain(a,'omen',2);},'rare','setup',['grave']);
 add('omen','断ち切る鎖','⛓️',2,D,'予兆4を得てから、予兆を4消費。自分の凍結を同量減らし、消費量の半分（切り捨て）の盾。',a=>{gain(a,'omen',4);const n=spend(a,'omen',4);spend(a,'frost',n);gain(a,'shield',Math.floor(n/2));},'rare','defense',['frost','shield','solo']);
 add('omen','運勢の転写','🔁',3,S,'予兆4を得てから、予兆を4消費。同量の予兆を敵に与え、同量の強制ダメージ。',(a,b)=>{gain(a,'omen',4);const n=spend(a,'omen',4);gain(b,'omen',n);force(b,n);},'rare','payoff',['force','solo']);
 add('omen','千里眼の代価','👁️',2,S,'山札の一番上が魔力コスト2以上なら予兆4、それ以外は予兆2を得て1枚引く。',a=>{const id=peekCard(a);if(id!==null&&cards[id].cost>=2)gain(a,'omen',4);else{gain(a,'omen',2);draw(a,1);}},'rare','setup',['numeric']);
 add('omen','燃える帳簿・改','📕',2,S,'借金を最大4減らす。減らした量と同じ予兆を得る。',a=>{gain(a,'omen',spend(a,'debt',4));},'rare','payoff',['debt']);
 add('omen','寄り道の一句','🎋',1,B,'予兆2を得てから、予兆を2消費。次の自ターン魔力+消費量。',a=>{gain(a,'omen',2);gain(a,'boost',spend(a,'omen',2));},'rare','payoff',['energy','solo']);
 add('omen','黄昏の盾守','🌆',3,D,'盾6。予兆4を得る。HPが最大の半分以下なら盾をさらに6。',a=>{gain(a,'shield',6);gain(a,'omen',4);if(a.hp<=a.max/2)gain(a,'shield',6);},'rare','defense',['shield','numeric']);
 add('omen','狂騒のコイン','🪙',1,S,'自分のHPが偶数なら予兆2を消費して2枚引く。奇数なら予兆1を得る。',a=>{if(a.hp%2===0){spend(a,'omen',2);draw(a,2);}else gain(a,'omen',1);},'rare','payoff',['numeric','draw']);
 add('omen','星座の見張り','♈',2,D,'予兆6を得てから、予兆を6消費。消費量×2の盾と、消費量の3分の1（切り捨て）のHP回復。',a=>{gain(a,'omen',6);const n=spend(a,'omen',6);gain(a,'shield',n*2);heal(a,Math.floor(n/3));},'rare','defense',['shield','heal','solo']);
 add('omen','溶ける未来','🫠',3,A,'予兆4を得てから、予兆を4消費。消費量だけ敵の盾を剥ぎ、3ダメージ＋剥いだ量の半分（最大+12）。',(a,b)=>{gain(a,'omen',4);const n=spend(a,'omen',4);const cut=spend(b,'shield',n);hit(a,b,3+Math.min(12,Math.floor(cut/2)));},'rare','payoff',['shield','attack','solo']);
 add('omen','吹雪の密約','🌬️',2,S,'自分の凍結を最大4消費し、同量の予兆を得る。',a=>{gain(a,'omen',spend(a,'frost',4));},'rare','payoff',['frost']);
 add('omen','心の予算','💰',1,S,'魔力が1以上なら魔力1を支払う。予兆3を得る。',a=>{if(a.energy>0)mana(a,-1);gain(a,'omen',3);},'rare','setup',['energy']);
 add('omen','黎明の大図書','📚',4,S,'予兆8を得てから、予兆を8消費。消費量の半分（切り捨て）枚引き、消費量と同じHPを回復。',a=>{gain(a,'omen',8);const n=spend(a,'omen',8);draw(a,Math.floor(n/2));heal(a,n);},'rare','support',['draw','heal','solo']);

 // ---- epic 22 (cost 1-6) ----
 add('omen','未来を前借りする手','🖐️',2,S,'HPを3支払う（1は残る）。予兆6を得て1枚引く。',a=>{payLife(a,3,1);gain(a,'omen',6);draw(a,1);},'epic','setup',['blood','draw']);
 add('omen','神託の盾陣','🛡️',3,D,'予兆6を得てから、予兆を6消費。消費量×2の盾。消費量が4以上なら魔力+1。',a=>{gain(a,'omen',6);const n=spend(a,'omen',6);gain(a,'shield',n*2);if(n>=4)mana(a,1);},'epic','payoff',['shield','energy','solo']);
 add('omen','星の逆算','🌌',3,A,'予兆8を得てから、予兆を8消費。消費量だけ敵の盾を剥ぎ、消費量×2ダメージ。',(a,b)=>{gain(a,'omen',8);const n=spend(a,'omen',8);spend(b,'shield',n);hit(a,b,n*2);},'epic','payoff',['shield','attack','solo']);
 add('omen','滅びの予言者','💀',4,X,'予兆10を得てから、予兆を10消費。消費量×3の強制ダメージ。自分に借金を消費量の半分（切り捨て）。',(a,b)=>{gain(a,'omen',10);const n=spend(a,'omen',10);force(b,n*3);gain(a,'debt',Math.floor(n/2));},'epic','payoff',['force','debt','solo']);
 add('omen','天啓の回廊','🏛️',3,S,'予兆3を得てから、予兆を3消費し、消費量と同じ枚数引く。',a=>{gain(a,'omen',3);draw(a,spend(a,'omen',3));},'epic','support',['draw','solo']);
 add('omen','未来の受領書','🧾',2,B,'予兆5を得る。盾5。自分に借金2。',a=>{gain(a,'omen',5);gain(a,'shield',5);gain(a,'debt',2);},'epic','setup',['debt','shield']);
 add('omen','霊鳥の予兆','🐦',3,S,'精霊を1体召喚。予兆3を得る。',a=>{summon(a,'spirit',1);gain(a,'omen',3);},'epic','setup',['summon']);
 add('omen','運命の選別','⚖️',2,S,'予兆4を得てから、予兆を4消費。消費量と同じ枚数、手札の左から捨て、捨てた枚数×2の盾。',a=>{gain(a,'omen',4);const t=toss(a,spend(a,'omen',4));gain(a,'shield',t*2);},'epic','payoff',['grave','shield','solo']);
 add('omen','烈火の占星盤','🔥',3,A,'予兆5を得てから、予兆を5消費。5ダメージ＋消費量×2。敵に熱1。',(a,b)=>{gain(a,'omen',5);const n=spend(a,'omen',5);hit(a,b,5+n*2);gain(b,'heat',1);},'epic','payoff',['heat','attack','solo']);
 add('omen','空白の大予言','🪄',3,B,'予兆20を得てから、予兆を20消費。消費量×2の攻撃力（最大+40）。',a=>{gain(a,'omen',20);gain(a,'power',Math.min(40,spend(a,'omen',20)*2));},'epic','payoff',['power','solo']);
 add('omen','白夜の輪舞','🌓',4,S,'予兆4を得てから、予兆を4消費。消費量×2のHPを回復し、消費量の半分（切り捨て）の盾。',a=>{gain(a,'omen',4);const n=spend(a,'omen',4);heal(a,n*2);gain(a,'shield',Math.floor(n/2));},'epic','support',['heal','shield','solo']);
 add('omen','凍える天秤の暗示','❄️',2,S,'自分の凍結を最大5消費し、消費量だけ敵に強制ダメージ。予兆1を得る。',(a,b)=>{const n=spend(a,'frost',5);force(b,n);gain(a,'omen',1);},'epic','payoff',['frost','force']);
 add('omen','伏せられた名前','🎭',1,S,'予兆2を得てから、予兆を2消費。消費量と同数の幻獣を得る。',a=>{gain(a,'omen',2);gain(a,'minions',spend(a,'omen',2));},'epic','payoff',['summon','solo']);
 add('omen','蒼穹の占い寺','⛩️',4,D,'予兆6を得てから、予兆を6消費。消費量の半分（切り捨て）HPを回復し、消費量と同じ盾。',a=>{gain(a,'omen',6);const n=spend(a,'omen',6);heal(a,Math.floor(n/2));gain(a,'shield',n);},'epic','defense',['heal','shield','solo']);
 add('omen','逆さの暦','📅',2,A,'予兆8を得てから、予兆を8消費。その量だけHPを支払い（1は残る）、支払ったHP×2ダメージ。',(a,b)=>{gain(a,'omen',8);const paid=payLife(a,spend(a,'omen',8),1);hit(a,b,paid*2);},'epic','payoff',['blood','attack','solo']);
 add('omen','繰り返す結末','🔄',3,X,'予兆6を得てから、予兆を6消費。同量の予兆を敵に与え、同量の盾を得る。',(a,b)=>{gain(a,'omen',6);const n=spend(a,'omen',6);gain(b,'omen',n);gain(a,'shield',n);},'epic','payoff',['shield','solo']);
 add('omen','未確認の小鳥','🐤',1,S,'予兆2を得る。幻獣を1体召喚。',a=>{gain(a,'omen',2);summon(a,'beast',1);},'epic','setup',['summon']);
 add('omen','砕けた時計','⌚',2,B,'予兆4を得てから、予兆を4消費。消費量の半分（切り捨て）の魔力を得る。次の自ターン魔力+1。',a=>{gain(a,'omen',4);mana(a,Math.floor(spend(a,'omen',4)/2));gain(a,'boost',1);},'epic','payoff',['energy','solo']);
 add('omen','炎の夢解き','🌋',4,A,'予兆6を得てから、予兆を6消費。6ダメージ＋消費量。敵に熱2。',(a,b)=>{gain(a,'omen',6);hit(a,b,6+spend(a,'omen',6));gain(b,'heat',2);},'epic','payoff',['heat','attack','solo']);
 add('omen','盾の占い師','🧿',2,D,'予兆3を得てから、予兆を3消費し、消費量と同じ盾。盾4。',a=>{gain(a,'omen',3);gain(a,'shield',spend(a,'omen',3));gain(a,'shield',4);},'epic','defense',['shield','solo']);
 add('omen','夢見る借用書','📃',1,S,'自分に借金4。予兆5を得る。',a=>{gain(a,'debt',4);gain(a,'omen',5);},'epic','setup',['debt']);
 add('omen','星々の授受','✨',5,X,'予兆12を得てから、予兆を12消費。消費量×2の盾を得て、消費量のHPを回復。敵に消費量の凍結。',(a,b)=>{gain(a,'omen',12);const n=spend(a,'omen',12);gain(a,'shield',n*2);heal(a,n);gain(b,'frost',n);},'epic','payoff',['shield','heal','frost','solo']);

 // ---- legend (UR) 18 (cost 3-9) ----
 add('omen','運命の断片','🧩',3,A,'予兆6を得てから、予兆を6消費。6ダメージ＋消費量×3。',(a,b)=>{gain(a,'omen',6);hit(a,b,6+spend(a,'omen',6)*3);},'legend','payoff',['attack','solo']);
 add('omen','未来を裂く刃','🗡️',4,A,'予兆10を得てから、予兆を10消費。消費量だけ敵の盾を剥ぎ、消費量×2ダメージ。',(a,b)=>{gain(a,'omen',10);const n=spend(a,'omen',10);spend(b,'shield',n);hit(a,b,n*2);},'legend','payoff',['shield','attack','solo']);
 add('omen','黎明の大聖堂','⛪',5,D,'予兆8を得てから、予兆を8消費。消費量×3の盾と、消費量の半分（切り捨て）のHP回復。',a=>{gain(a,'omen',8);const n=spend(a,'omen',8);gain(a,'shield',n*3);heal(a,Math.floor(n/2));},'legend','defense',['shield','heal','solo']);
 add('omen','星見の大天使','👼',5,S,'精霊を2体召喚。予兆4を得て1枚引く。',a=>{summon(a,'spirit',2);gain(a,'omen',4);draw(a,1);},'legend','setup',['summon','draw']);
 add('omen','千の未来の雨','🌧️',5,X,'予兆12を得てから、予兆を12消費。その半分（切り捨て）の毒と凍結を敵に与える。',(a,b)=>{gain(a,'omen',12);const n=spend(a,'omen',12);gain(b,'poison',Math.floor(n/2));gain(b,'frost',Math.floor(n/2));},'legend','payoff',['poison','frost','solo']);
 add('omen','裏返された予言書','📖',3,R,'予兆2を得る。以後、自分がHPを失うたび盾2。',a=>{gain(a,'omen',2);rule(a,'hurt','shield',2);},'legend','engine',['rule']);
 add('omen','神域の歯車','⚙️',4,B,'予兆9を得てから、予兆を9消費。消費量の3分の1（切り捨て）の魔力と、消費量と同じ蓄電。',a=>{gain(a,'omen',9);const n=spend(a,'omen',9);mana(a,Math.floor(n/3));gain(a,'charge',n);},'legend','payoff',['energy','charge','solo']);
 add('omen','宿命の綴り手','✒️',6,S,'予兆10を得てから、予兆を10消費。消費量の半分（切り捨て・最大5）枚を捨て札から回収し、同数の予兆を得る。',a=>{gain(a,'omen',10);const k=recover(a,Math.min(5,Math.floor(spend(a,'omen',10)/2)));gain(a,'omen',k);},'legend','engine',['grave','solo']);
 add('omen','選ばれた不幸','🎯',3,X,'予兆5を得てから、予兆を5消費。消費量の半分（切り捨て）の眷属を敵に与え、消費量と同じ借金を得る。',(a,b)=>{gain(a,'omen',5);const n=spend(a,'omen',5);gain(b,'minions',Math.floor(n/2));gain(a,'debt',n);},'legend','payoff',['debt','summon','solo']);
 add('omen','無限の再訪','🔁',5,S,'予兆12を得てから、予兆を12消費。消費量の3分の1（最大4）枚引き、4分の1（切り捨て）HPを回復。',a=>{gain(a,'omen',12);const n=spend(a,'omen',12);draw(a,Math.min(4,Math.floor(n/3)));heal(a,Math.floor(n/4));},'legend','support',['draw','heal','solo']);
 add('omen','燃える遺言','🕯️',6,A,'HPを10支払う（1は残る）。予兆10を得てから、予兆を10消費。消費量×3ダメージ。',(a,b)=>{payLife(a,10,1);gain(a,'omen',10);hit(a,b,spend(a,'omen',10)*3);},'legend','payoff',['blood','attack','solo']);
 add('omen','星屑の大行進','🌠',6,S,'幻獣を2体召喚。予兆6を得てから、予兆を6消費し、消費量の半分（切り捨て）の眷属を得る。',a=>{summon(a,'beast',2);gain(a,'omen',6);gain(a,'minions',Math.floor(spend(a,'omen',6)/2));},'legend','payoff',['summon','solo']);
 add('omen','地平線の監視者','🏔️',4,D,'盾10。予兆5を得てから、予兆を5消費し、消費量×2のHPを回復。',a=>{gain(a,'shield',10);gain(a,'omen',5);heal(a,spend(a,'omen',5)*2);},'legend','defense',['shield','heal','solo']);
 add('omen','真夜中の大清算','💸',4,S,'借金を最大10減らし、減らした量と同じ予兆を得る。その半分（切り捨て）を敵に与える。',(a,b)=>{const n=spend(a,'debt',10);gain(a,'omen',n);hit(a,b,Math.floor(n/2));},'legend','payoff',['debt']);
 add('omen','過去と未来の天秤','⚖️',5,X,'予兆8を得てから、予兆を8消費。消費量×2の強制ダメージを敵に。自分は消費量の半分（切り捨て）のHPを支払う（1は残る）。',(a,b)=>{gain(a,'omen',8);const n=spend(a,'omen',8);force(b,n*2);payLife(a,Math.floor(n/2),1);},'legend','payoff',['force','blood','solo']);
 add('omen','手札の断捨離','🗑️',3,S,'手札の左から最大3枚を捨てる。捨てた枚数×3の予兆を得る。',a=>{const t=toss(a,3);gain(a,'omen',t*3);},'legend','engine',['grave','solo']);
 add('omen','幻の二重予言','👥',6,S,'予兆6を得てから、予兆を6消費。同量の予兆と盾を得る。',a=>{gain(a,'omen',6);const n=spend(a,'omen',6);gain(a,'omen',n);gain(a,'shield',n);},'legend','payoff',['shield','solo']);
 add('omen','運命の断章','📕',9,X,'予兆15を得てから、予兆を15消費。消費量×3の強制ダメージ。消費量の半分（切り捨て）の魔力と盾。',(a,b)=>{gain(a,'omen',15);const n=spend(a,'omen',15);force(b,n*3);mana(a,Math.floor(n/2));gain(a,'shield',Math.floor(n/2));},'legend','payoff',['force','energy','solo']);

 // ---- mythic (LR) 5 (cost 9-12): 降臨。予兆を大量に積んで一撃に変える ----
 add('omen','終末の予言書','📕',12,X,'予兆30を得てから、予兆を30消費。消費量×3の強制ダメージ。消費量の3分の1（切り捨て・最大10）枚引く。',(a,b)=>{gain(a,'omen',30);const n=spend(a,'omen',30);force(b,n*3);draw(a,Math.min(10,Math.floor(n/3)));},'mythic','payoff',['force','draw','solo']);
 add('omen','百年の星図','🌌',10,B,'予兆24を得てから、予兆を24消費。消費量×2の攻撃力（最大+48）と、消費量の半分（切り捨て）の盾。',a=>{gain(a,'omen',24);const n=spend(a,'omen',24);gain(a,'power',Math.min(48,n*2));gain(a,'shield',Math.floor(n/2));},'mythic','payoff',['power','shield','solo']);
 add('omen','神託の大天使','👑',9,S,'精霊を3体召喚。予兆10を得てから、予兆を10消費し、消費量×2のHPを回復。',a=>{summon(a,'spirit',3);gain(a,'omen',10);heal(a,spend(a,'omen',10)*2);},'mythic','payoff',['summon','heal','solo']);
 add('omen','歴史を書き換える者','🖋️',11,S,'予兆16を得てから、予兆を16消費。消費量の半分（切り捨て）のHPを回復し、敵の盾を消費量だけ剥いで、その半分（切り捨て）を強制ダメージ。',(a,b)=>{gain(a,'omen',16);const n=spend(a,'omen',16);heal(a,Math.floor(n/2));spend(b,'shield',n);force(b,Math.floor(n/2));},'mythic','payoff',['heal','shield','force','solo']);
 add('omen','最後の審判の予兆','⚡',12,A,'予兆20を得てから、予兆を20消費。消費量×2ダメージ（通常攻撃）＋消費量の強制ダメージ。',(a,b)=>{gain(a,'omen',20);const n=spend(a,'omen',20);hit(a,b,n*2);force(b,n);},'mythic','payoff',['attack','force','solo']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
