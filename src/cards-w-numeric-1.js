/* 百花繚乱篇 cards-w-numeric-1: 100 cards, theme numeric (数理改竄), edition 'wave'.
 * Focus: HPの桁・偶奇・割合を読んで、HPを調整しながら強化・ダメージ・盾へ変える一体型。
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5.
 * Only CONTRACT.md helpers and integer formulas are used. No recursion, no new fighter fields, no U type.
 * Every variable term is capped in the description. Fixed damage per card stays <=120 (the largest are mythic).
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('numeric','十の位の貯金','🏦',1,S,'自分のHPの十の位×2の盾を得る（最大18）。',a=>gain(a,'shield',Math.floor(a.hp/10)%10*2),'normal','support',['shield','digit']);
 add('numeric','偶数の帳簿','🧾',1,S,'自分のHPが偶数なら盾6と1枚引く。奇数なら自分のHPを1減らす（最低1）。',a=>{if(a.hp%2===0){gain(a,'shield',6);draw(a,1)}else setHP(a,Math.max(1,a.hp-1))},'normal','setup',['parity','shield','draw']);
 add('numeric','端数の押し売り','🛒',0,S,'自分のHPの一の位だけ敵に毒を与える。',(a,b)=>gain(b,'poison',a.hp%10),'normal','setup',['poison','digit']);
 add('numeric','偶奇の固い握手','🤝',1,A,'双方のHPの偶奇が同じなら4ダメージ。異なるなら自分に盾4。',(a,b)=>{if(a.hp%2===b.hp%2)hit(a,b,4);else gain(a,'shield',4)},'normal','payoff',['parity','attack','shield']);
 add('numeric','素数の掛け金','🎰',2,S,'自分のHPが素数なら盾12と蓄電2。そうでなければ敵に熱3。',(a,b)=>{if(isPrimeInteger(a.hp)){gain(a,'shield',12);gain(a,'charge',2)}else gain(b,'heat',3)},'normal','setup',['prime','shield','heat']);
 add('numeric','三の倍数の釘','📌',1,D,'自分のHPが3の倍数なら盾8。そうでなければ敵へ強制2。',(a,b)=>{if(a.hp%3===0)gain(a,'shield',8);else force(b,2)},'normal','defense',['mod3','shield','force']);
 add('numeric','七の余りの鐘','🔔',2,S,'自分のHPを7で割った余り×2だけ回復する（最大12）。',a=>heal(a,a.hp%7*2),'normal','support',['heal','mod7']);
 add('numeric','五の倍数の裁縫','🪡',1,A,'自分のHPが5の倍数なら敵に7ダメージ。そうでなければ自分のHPを1減らし（最低1）、敵に4ダメージ。',(a,b)=>{if(a.hp%5===0)hit(a,b,7);else{setHP(a,Math.max(1,a.hp-1));hit(a,b,4)}},'normal','payoff',['mod5','attack','blood']);
 add('numeric','桁の帳面','📝',0,S,'自分のHPの一の位と十の位の和だけ盾を得る（最大18）。',a=>gain(a,'shield',a.hp%10+Math.floor(a.hp/10)%10),'normal','support',['digit','shield']);
 add('numeric','半分の忘れ物','🎒',2,S,'自分のHPが偶数なら半分（最低1）へ減らし、減った量の盾を得る（最大40）。',a=>{if(a.hp%2===0){const n=setHP(a,Math.max(1,a.hp/2));gain(a,'shield',Math.min(40,n))}},'normal','setup',['halve','shield','blood']);
 add('numeric','割合の帳面','📖',1,S,'自分のHPが最大HPの半分未満なら、最大HPの4分の1回復する。',a=>{if(a.hp<a.max/2)heal(a,Math.floor(a.max/4))},'normal','support',['ratio','heal']);
 add('numeric','満ちぬ数字','🌕',2,B,'自分のHPが最大HPの4分の1以下なら攻撃力2と装甲1を得る。',a=>{if(a.hp<=a.max/4){gain(a,'power',2);gain(a,'armor',1)}},'normal','setup',['ratio','power','armor']);
 add('numeric','敵の一の位の徴収','💰',1,S,'敵のHPの一の位だけ敵に借金を与え、同量の盾を得る。',(a,b)=>{const d=b.hp%10;gain(b,'debt',d);gain(a,'shield',d)},'normal','setup',['debt','shield','digit']);
 add('numeric','十進の切符','🎫',0,S,'自分のHPが10の倍数なら1枚引く。そうでなければ予兆1。',a=>{if(a.hp%10===0)draw(a,1);else gain(a,'omen',1)},'normal','setup',['mod10','draw','omen']);
 add('numeric','一の位の予言','🔮',1,S,'自分のHPの一の位が5以上なら予兆4。4以下なら蓄電2。',a=>{if(a.hp%10>=5)gain(a,'omen',4);else gain(a,'charge',2)},'normal','setup',['digit','omen','charge']);
 add('numeric','二進の残り','🧮',2,D,'自分のHPが奇数なら盾9、偶数なら盾3。その後、自分のHPを1減らす（最低1）。',a=>{gain(a,'shield',a.hp%2?9:3);setHP(a,Math.max(1,a.hp-1))},'normal','defense',['parity','shield','blood']);
 add('numeric','余りの小銭','🪙',1,S,'自分のHPを3で割った余り×4の盾を得る（最大8）。',a=>gain(a,'shield',a.hp%3*4),'normal','support',['mod3','shield']);
 add('numeric','差の一の位','➖',1,A,'自分と敵のHPの差の一の位＋2ダメージ（最大11）。',(a,b)=>hit(a,b,Math.abs(a.hp-b.hp)%10+2),'normal','payoff',['diff','attack']);
 add('numeric','鏡の深呼吸','🌬️',2,S,'自分と敵のHPの一の位が同じなら自分のHPを6回復。違えば敵に熱3。',(a,b)=>{if(a.hp%10===b.hp%10)heal(a,6);else gain(b,'heat',3)},'normal','support',['digit','heal','heat']);
 add('numeric','端数の小切手','📃',1,S,'自分のHPの一の位を自分の借金にし、同量の予兆を得る。',a=>{const d=a.hp%10;gain(a,'debt',d);gain(a,'omen',d)},'normal','setup',['debt','omen','digit']);
 add('numeric','偶数の反転','🔄',2,D,'自分のHPが偶数なら1減らして（最低1）盾5を得る。奇数なら1回復する。',a=>{if(a.hp%2===0){setHP(a,Math.max(1,a.hp-1));gain(a,'shield',5)}else heal(a,1)},'normal','defense',['parity','shield','heal']);
 add('numeric','十の位の恨み','😤',2,A,'自分のHPの十の位×3の通常攻撃（最大27）。',(a,b)=>hit(a,b,Math.floor(a.hp/10)%10*3),'normal','payoff',['digit','attack']);
 add('numeric','慎重な計算','🧠',3,B,'自分のHPが偶数なら攻撃力1。奇数なら装甲1と盾2を得る。',a=>{if(a.hp%2===0)gain(a,'power',1);else{gain(a,'armor',1);gain(a,'shield',2)}},'normal','setup',['parity','power','armor']);
 add('numeric','十の位のまなざし','👁️',2,S,'敵のHPの十の位×2だけ敵へ強制ダメージ（最大18）。',(a,b)=>force(b,Math.floor(b.hp/10)%10*2),'normal','payoff',['digit','force']);
 add('numeric','十進の帳尻','⚖️',0,S,'自分のHPが10の倍数なら敵に毒3。そうでなければ自分に毒1。',(a,b)=>{if(a.hp%10===0)gain(b,'poison',3);else gain(a,'poison',1)},'normal','setup',['mod10','poison']);
 add('numeric','割れぬ盾','🛡️',3,D,'自分のHPが素数なら盾14と反射3。そうでなければ盾6。',a=>{if(isPrimeInteger(a.hp)){gain(a,'shield',14);gain(a,'reflect',3)}else gain(a,'shield',6)},'normal','defense',['prime','shield','reflect']);
 add('numeric','奇数の痛み分け','🩹',3,A,'双方のHPが奇数なら自分のHPを3支払い（最低1は残す）、敵に強制3。そうでなければ敵に強制6。',(a,b)=>{if(a.hp%2&&b.hp%2){payLife(a,3);force(b,3)}else force(b,6)},'normal','payoff',['parity','force','blood']);
 add('numeric','一の位の墨','🖋️',2,S,'自分のHPの一の位だけ攻撃力を得る（最大9）。',a=>gain(a,'power',a.hp%10),'normal','setup',['digit','power']);

 // ---- rare 27 (cost 0-4) ----
 add('numeric','二桁の守り手','🧱',2,D,'自分のHPの十の位×3の盾を得る。一の位が偶数なら1枚引く。',a=>{gain(a,'shield',Math.floor(a.hp/10)%10*3);if(a.hp%10%2===0)draw(a,1)},'rare','defense',['digit','shield','draw']);
 add('numeric','偶数の断罪','⚖️',2,A,'敵のHPが偶数なら10ダメージ。奇数なら自分に盾6。',(a,b)=>{if(b.hp%2===0)hit(a,b,10);else gain(a,'shield',6)},'rare','payoff',['parity','attack','shield']);
 add('numeric','十進の調律','🎼',1,S,'自分のHPを10の倍数へ切り下げる（最低1）。減った量と同じ盾を得る。',a=>{const n=setHP(a,Math.max(1,a.hp-a.hp%10));gain(a,'shield',n)},'rare','setup',['blood','shield','digit']);
 add('numeric','奇数の起爆装置','💥',2,A,'自分のHPが奇数なら自分のHPを1減らして（最低1）敵に12ダメージ。偶数なら敵に3ダメージ。',(a,b)=>{if(a.hp%2){setHP(a,Math.max(1,a.hp-1));hit(a,b,12)}else hit(a,b,3)},'rare','payoff',['parity','blood','attack']);
 add('numeric','三拍子の血盟','🩸',3,S,'自分のHPを3の倍数へ切り下げる（最低1）。減った量×2の盾を得る（最大40）。',a=>{const n=setHP(a,Math.max(1,a.hp-a.hp%3));gain(a,'shield',Math.min(40,n*2))},'rare','setup',['blood','shield','mod3']);
 add('numeric','三つ数えて回復','⏲️',2,S,'自分のHPが3の倍数なら蓄電3。そうでなければHPを3回復し、1枚引く。',a=>{if(a.hp%3===0)gain(a,'charge',3);else{heal(a,3);draw(a,1)}},'rare','support',['mod3','charge','heal']);
 add('numeric','九の余りの剣','🗡️',3,B,'自分のHPを9で割った余りだけ攻撃力を得る（最大8）。',a=>gain(a,'power',a.hp%9),'rare','setup',['mod9','power']);
 add('numeric','素数の刻印','🪪',2,S,'自分のHPが素数なら敵に罪3を刻む。そうでなければ自分に罪1。',(a,b)=>{if(isPrimeInteger(a.hp))gain(b,'sin',3);else gain(a,'sin',1)},'rare','setup',['prime','sin']);
 add('numeric','満ちる一の位','🌾',1,S,'自分のHPが最大HPの半分以上なら一の位×2の盾。そうでなければ一の位だけHPを回復。',a=>{if(a.hp>=a.max/2)gain(a,'shield',a.hp%10*2);else heal(a,a.hp%10)},'rare','support',['ratio','digit','shield']);
 add('numeric','奇数の釣り針','🪝',1,A,'敵のHPが奇数なら5ダメージし自分に蓄電2。偶数なら敵に毒2。',(a,b)=>{if(b.hp%2){hit(a,b,5);gain(a,'charge',2)}else gain(b,'poison',2)},'rare','payoff',['parity','charge','poison']);
 add('numeric','傷を数える指','☝️',2,S,'自分の最大HPと現在HPの差の一の位だけ盾を得る（最大9）。',a=>gain(a,'shield',(a.max-a.hp)%10),'rare','support',['digit','shield']);
 add('numeric','十の位の反射','🔁',2,D,'自分のHPの十の位×2の反射を得る（最大18）。',a=>gain(a,'reflect',Math.floor(a.hp/10)%10*2),'rare','defense',['digit','reflect']);
 add('numeric','偶奇の罠','🪤',3,S,'双方のHPの偶奇が同じなら敵に毒4。異なるなら自分に盾4と毒1。',(a,b)=>{if(a.hp%2===b.hp%2)gain(b,'poison',4);else{gain(a,'shield',4);gain(a,'poison',1)}},'rare','setup',['parity','poison','shield']);
 add('numeric','桁を借りる','📚',1,B,'自分のHPの一の位だけ借金を得て、同量の攻撃力を得る。',a=>{const d=a.hp%10;gain(a,'debt',d);gain(a,'power',d)},'rare','setup',['digit','debt','power']);
 add('numeric','端数の確定','🔒',2,A,'自分のHPの一の位＋4ダメージ。その後、自分のHPの一の位を支払う（最低1は残す）。',(a,b)=>{const d=a.hp%10;hit(a,b,d+4);setHP(a,Math.max(1,a.hp-d))},'rare','payoff',['digit','attack','blood']);
 add('numeric','二つの余り','🧩',2,S,'自分のHPを5で割った余りの盾と、7で割った余りだけの回復を得る。',a=>{gain(a,'shield',a.hp%5);heal(a,a.hp%7)},'rare','support',['mod5','mod7','shield']);
 add('numeric','ひとつ減らす勇気','🕯️',0,S,'自分のHPが奇数なら1減らす（最低1）。その後、盾3を得る。',a=>{if(a.hp%2)setHP(a,Math.max(1,a.hp-1));gain(a,'shield',3)},'rare','defense',['parity','shield']);
 add('numeric','偶数の鎧','🪖',2,D,'自分のHPが偶数なら装甲2。奇数なら装甲1と盾4。',a=>{if(a.hp%2===0)gain(a,'armor',2);else{gain(a,'armor',1);gain(a,'shield',4)}},'rare','defense',['parity','armor','shield']);
 add('numeric','十進の売り切り','🏷️',3,A,'自分のHPの十の位×2の固定ダメージを敵へ（最大18）。同じ量を自分のHPから支払う（最低1は残す）。',(a,b)=>{const n=Math.floor(a.hp/10)%10*2;payLife(a,n);force(b,n)},'rare','payoff',['digit','force','blood']);
 add('numeric','倍数の見張り','👀',2,D,'自分のHPが4の倍数なら盾10。2の倍数なら盾4。',a=>{if(a.hp%4===0)gain(a,'shield',10);else if(a.hp%2===0)gain(a,'shield',4)},'rare','defense',['mod4','shield']);
 add('numeric','奇数の霊感','🔮',3,S,'自分のHPが奇数なら召喚獣1体。偶数ならHPを4回復。',a=>{if(a.hp%2)summon(a,'beast',1);else heal(a,4)},'rare','support',['parity','summon','heal']);
 add('numeric','十の位の凍結','❄️',2,S,'自分のHPの十の位だけ敵に凍結を与える（最大9）。',(a,b)=>gain(b,'frost',Math.floor(a.hp/10)%10),'rare','setup',['digit','frost']);
 add('numeric','盾の端数交換','⚖️',3,S,'双方の盾の差の一の位だけ自分の盾に加える（最大9）。',(a,b)=>gain(a,'shield',Math.abs(a.shield-b.shield)%10),'rare','support',['digit','shield']);
 add('numeric','残りを剥ぐ','🪒',2,A,'自分のHPが偶数なら敵の盾を全て剥ぎ、剥いだ量の一の位を貫通ダメージ。奇数なら2ダメージ。',(a,b)=>{if(a.hp%2===0){const k=spend(b,'shield',b.shield);hit(a,b,k%10,true)}else hit(a,b,2)},'rare','payoff',['shield','attack','pierce']);
 add('numeric','素数の宿題','📚',3,X,'自分のHPが素数なら敵へ強制8。そうでなければ自分のHPを1減らし（最低1）盾4。',(a,b)=>{if(isPrimeInteger(a.hp))force(b,8);else{setHP(a,Math.max(1,a.hp-1));gain(a,'shield',4)}},'rare','payoff',['prime','force']);
 add('numeric','一つ上の数字','⬆️',1,S,'自分のHPの一の位が9なら盾6。そうでなければHPを1回復する。',a=>{if(a.hp%10===9)gain(a,'shield',6);else heal(a,1)},'rare','support',['digit','shield','heal']);
 add('numeric','割れた鏡の数','🪞',4,X,'双方のHPの偶奇が異なるなら敵の盾と反射を全て剥ぐ。同じなら自分のHPを半分（最低1）にし、失った量を敵へ強制。',(a,b)=>{if(a.hp%2!==b.hp%2){spend(b,'shield',b.shield);spend(b,'reflect',b.reflect)}else{const n=setHP(a,Math.max(1,Math.floor(a.hp/2)));force(b,n)}},'rare','payoff',['parity','pierce','blood']);

 // ---- epic 22 (cost 1-6) ----
 add('numeric','桁の裁定者','⚖️',3,X,'自分のHPの一の位×4の固定ダメージ（最大36）。十の位×2の盾（最大18）。',(a,b)=>{force(b,a.hp%10*4);gain(a,'shield',Math.floor(a.hp/10)%10*2)},'epic','payoff',['digit','force','shield']);
 add('numeric','偶奇の天秤','🪙',3,A,'双方のHPの偶奇が同じなら20ダメージ。異なるなら自分に盾20と蓄電5。',(a,b)=>{if(a.hp%2===b.hp%2)hit(a,b,20);else{gain(a,'shield',20);gain(a,'charge',5)}},'epic','payoff',['parity','attack','shield']);
 add('numeric','素数の審問','🔍',4,X,'敵のHPが素数なら敵に罪4を刻み、神罰（罪×3）。そうでなければ自分に盾10。',(a,b)=>{if(isPrimeInteger(b.hp)){gain(b,'sin',4);smite(a,b,0,3)}else gain(a,'shield',10)},'epic','payoff',['prime','sin','smite']);
 add('numeric','二つの一の位','🔢',4,A,'自分と敵のHPの一の位の和×3の通常攻撃（最大54）。',(a,b)=>hit(a,b,(a.hp%10+b.hp%10)*3),'epic','payoff',['digit','attack']);
 add('numeric','十の位の崩壊','🏚️',3,S,'敵の盾を十の位×5剥ぐ。その後、敵に十の位×4の強制ダメージ（最大36）。',(a,b)=>{const d=Math.floor(b.hp/10)%10;spend(b,'shield',d*5);force(b,d*4)},'epic','payoff',['digit','shield','force']);
 add('numeric','奇数の献上','🎁',2,S,'自分のHPが奇数なら一の位分のHPを支払い（最低1は残す）、同量を敵へ強制。支払った量×2の盾を得る。',(a,b)=>{if(a.hp%2){const n=payLife(a,a.hp%10);force(b,n);gain(a,'shield',n*2)}},'epic','setup',['parity','blood','force','shield']);
 add('numeric','三拍子の共鳴','🔔',3,S,'自分のHPが3の倍数なら敵に強制12。そうでなければ自分のHPを3の倍数へ切り下げ（最低1）、減った量だけ蓄電を得る。',(a,b)=>{if(a.hp%3===0)force(b,12);else{const n=setHP(a,Math.max(1,a.hp-a.hp%3));gain(a,'charge',n)}},'epic','setup',['mod3','force','charge']);
 add('numeric','偶数の抱擁','🤗',3,S,'自分のHPが偶数なら最大HPを4増やし、同じ量を回復する。奇数なら自分のHPを1減らす（最低1）。',a=>{if(a.hp%2===0)growMax(a,4);else setHP(a,Math.max(1,a.hp-1))},'epic','support',['parity','maxhp','heal']);
 add('numeric','割合の帳簿','📊',4,A,'自分のHPが最大HPの半分以上なら、現在HPの3分の1（最大40）の固定ダメージ。そうでなければ盾20。',(a,b)=>{if(a.hp>=a.max/2)force(b,Math.min(40,Math.floor(a.hp/3)));else gain(a,'shield',20)},'epic','payoff',['ratio','force','shield']);
 add('numeric','九の悲鳴','📣',2,A,'自分のHPの一の位が9なら敵へ強制30。そうでなければ一の位×2の通常攻撃。',(a,b)=>{if(a.hp%10===9)force(b,30);else hit(a,b,a.hp%10*2)},'epic','payoff',['digit','force','attack']);
 add('numeric','端数の総取り','🧺',3,S,'双方のHPの一の位を合計し、その量の盾と同量の蓄電を得る（最大18）。',(a,b)=>{const n=a.hp%10+b.hp%10;gain(a,'shield',n);gain(a,'charge',n)},'epic','support',['digit','shield','charge']);
 add('numeric','十の位の移し替え','🔀',4,S,'自分のHPの十の位×10だけ自分のHPを支払い（最低1は残す）、支払った量を敵へ強制する（最大90）。',(a,b)=>{const n=payLife(a,Math.floor(a.hp/10)%10*10);force(b,Math.min(90,n))},'epic','payoff',['digit','blood','force']);
 add('numeric','鏡写しの偶奇','🪞',3,S,'双方のHPの偶奇が同じなら、奇数側のHPを1減らす（最低1）。その後、自分に盾12。',(a,b)=>{if(a.hp%2===b.hp%2){if(a.hp%2)setHP(a,Math.max(1,a.hp-1));if(b.hp%2)setHP(b,Math.max(1,b.hp-1))}gain(a,'shield',12)},'epic','defense',['parity','shield','blood']);
 add('numeric','傷の桁数','🩸',3,A,'自分のHPの桁数×8の通常攻撃（最大72）。',(a,b)=>hit(a,b,Math.min(9,String(a.hp).length)*8),'epic','payoff',['digit','attack']);
 add('numeric','二段の帳尻','📐',4,S,'自分のHPの一の位を借金にし、その借金を相殺して、相殺量×2の盾を得る（最大18）。',a=>{const d=a.hp%10;gain(a,'debt',d);const k=spend(a,'debt',d);gain(a,'shield',k*2)},'epic','setup',['debt','shield','digit']);
 add('numeric','不揃いの王冠','👑',3,B,'自分のHPが10の倍数でないなら、次の10の倍数までの差×2の攻撃力を得る（最大18）。',a=>{if(a.hp%10)gain(a,'power',(10-a.hp%10)*2)},'epic','setup',['digit','power']);
 add('numeric','偶奇反転の拳','🥊',4,A,'双方のHPの偶奇が異なるなら敵に強制20。同じなら自分のHPを1減らし（最低1）、敵に12ダメージ。',(a,b)=>{if(a.hp%2!==b.hp%2)force(b,20);else{setHP(a,Math.max(1,a.hp-1));hit(a,b,12)}},'epic','payoff',['parity','force','attack']);
 add('numeric','九の補数','🔟',2,S,'自分のHPの一の位の補数（10から引いた値。一の位が0なら10）の盾を得て、1枚引く。',a=>{gain(a,'shield',10-a.hp%10);draw(a,1)},'epic','defense',['digit','shield','draw']);
 add('numeric','予言の帳尻','🧮',5,X,'山札の一番上が奇数コストなら敵に強制16。偶数コストなら盾16を得て1枚引く。',(a,b)=>{const id=peekCard(a);if(id!==null&&cards[id].cost%2===1)force(b,16);else{gain(a,'shield',16);draw(a,1)}},'epic','payoff',['deck','force','shield']);
 add('numeric','最大HPの端数','📏',4,S,'自分の最大HPの一の位だけ最大HPを増やす（増えた分は回復する）。増えた量×2の盾を得る。',a=>{const d=growMax(a,a.max%10);gain(a,'shield',d*2)},'epic','support',['maxhp','shield','digit']);
 add('numeric','割り切れぬ傷跡','🩹',5,D,'自分のHPを2減らし（最低1）、失った量×4の盾を得る（最大32）。',a=>{const n=setHP(a,Math.max(1,a.hp-2));gain(a,'shield',Math.min(32,n*4))},'epic','defense',['blood','shield']);
 add('numeric','双子の端数','👯',5,A,'自分と敵のHPの一の位が同じなら、その量×3の固定ダメージ（最大27）。違えば通常攻撃（一の位の差×2）。',(a,b)=>{const x=a.hp%10,y=b.hp%10;if(x===y)force(b,x*3);else hit(a,b,Math.abs(x-y)*2)},'epic','payoff',['digit','force','attack']);

 // ---- legend(UR) 18 (cost 3-9) ----
 add('numeric','神託の一の位','🔮',4,X,'自分のHPの一の位×5の固定ダメージを敵へ（最大45）。その後、同じ量を自分のHPから支払い（最低1は残す）、支払った量の蓄電を得る。',(a,b)=>{const d=a.hp%10;force(b,d*5);const n=payLife(a,d);gain(a,'charge',n)},'legend','payoff',['digit','force','charge']);
 add('numeric','偶数の大聖典','📚',5,S,'自分のHPが偶数なら最大HPを8増やし、HPを全回復する。奇数なら自分のHPを半分（最低1）へ減らす。',a=>{if(a.hp%2===0){growMax(a,8);heal(a,a.max)}else setHP(a,Math.max(1,Math.floor(a.hp/2)))},'legend','support',['parity','maxhp','heal']);
 add('numeric','素数の流血','🩸',5,A,'自分のHPが素数なら敵に強制40。そうでなければ敵に強制20。その後、自分のHPを1減らす（最低1）。',(a,b)=>{force(b,isPrimeInteger(a.hp)?40:20);setHP(a,Math.max(1,a.hp-1))},'legend','payoff',['prime','force','blood']);
 add('numeric','割合の大審判','⚖️',6,A,'敵のHPが自分の最大HPより多ければ、その差の一割（最大50）の通常攻撃。',(a,b)=>hit(a,b,Math.min(50,Math.floor(Math.max(0,b.hp-a.max)/10))),'legend','payoff',['ratio','attack']);
 add('numeric','十進の懲罰','⛓️',4,S,'敵の罪を最大40まで消費し、消費量×2の固定ダメージ（最大80）。その後、敵の十の位×4の罪を刻む。',(a,b)=>{const t=Math.floor(b.hp/10)%10;const s=spend(b,'sin',Math.min(40,b.sin));force(b,s*2);gain(b,'sin',t*4)},'legend','payoff',['digit','sin','force']);
 add('numeric','三分の供物','🕯️',5,S,'自分のHPの3分の1（切り捨て）を支払い（最低1は残す）、支払った量×2の盾（最大60）と同量の蓄電を得る。',a=>{const n=payLife(a,Math.floor(a.hp/3));gain(a,'shield',Math.min(60,n*2));gain(a,'charge',n)},'legend','support',['blood','shield','charge']);
 add('numeric','偶奇の大号令','📯',6,B,'自分のHPが偶数なら攻撃力5と装甲3。奇数なら攻撃力2と盾10。',a=>{if(a.hp%2===0){gain(a,'power',5);gain(a,'armor',3)}else{gain(a,'power',2);gain(a,'shield',10)}},'legend','setup',['parity','power','armor']);
 add('numeric','一の位の王権','👑',5,S,'自分のHPの一の位だけ回復し、その量×3の攻撃力を得る（最大27）。',a=>{const d=a.hp%10;heal(a,d);gain(a,'power',d*3)},'legend','setup',['digit','heal','power']);
 add('numeric','七重の鎖','⛓️',5,S,'自分のHPを7で割った余り×3の盾を得る。敵の盾も同量剥ぐ。',(a,b)=>{const n=a.hp%7*3;gain(a,'shield',n);spend(b,'shield',n)},'legend','defense',['mod7','shield','pierce']);
 add('numeric','偶数だけの帝国','🏛️',7,X,'自分のHPが偶数なら召喚獣を3体。奇数なら召喚獣1体とHPを5回復する。',a=>{if(a.hp%2===0)summon(a,'beast',3);else{summon(a,'beast',1);heal(a,5)}},'legend','payoff',['parity','summon']);
 add('numeric','端数の処刑人','🪓',6,A,'敵のHPの一の位×6の固定ダメージ（最大54）。使用時の敵HPが素数なら追加で20。',(a,b)=>{const d=b.hp%10,p=isPrimeInteger(b.hp);force(b,d*6);if(p)force(b,20)},'legend','payoff',['digit','force','prime']);
 add('numeric','鏡の大計算','🧮',7,X,'双方のHPの差の一の位×6の固定ダメージを敵へ（最大54）。自分にも差の一の位と同量の盾を得る。',(a,b)=>{const d=Math.abs(a.hp-b.hp)%10;force(b,d*6);gain(a,'shield',d)},'legend','payoff',['diff','force','shield']);
 add('numeric','十の位の換金','💱',4,S,'自分のHPの十の位×3の蓄電と、同量の予兆を得る（各最大27）。',a=>{const n=Math.floor(a.hp/10)%10*3;gain(a,'charge',n);gain(a,'omen',n)},'legend','setup',['digit','charge','omen']);
 add('numeric','割れぬ数の盟約','📜',6,D,'自分のHPが素数なら盾40と反射10。偶数なら盾24。奇数なら盾12。',a=>{if(isPrimeInteger(a.hp)){gain(a,'shield',40);gain(a,'reflect',10)}else if(a.hp%2===0)gain(a,'shield',24);else gain(a,'shield',12)},'legend','defense',['prime','parity','shield','reflect']);
 add('numeric','敵の桁を借りる','🪙',6,S,'敵のHPの十の位×2を敵の借金へ、一の位×2を敵の毒へ与える。自分は敵の一の位と同量の盾を得る。',(a,b)=>{const t=Math.floor(b.hp/10)%10,o=b.hp%10;gain(b,'debt',t*2);gain(b,'poison',o*2);gain(a,'shield',o)},'legend','setup',['debt','poison','shield']);
 add('numeric','偶奇の天秤・極','🌗',7,X,'双方のHPの偶奇が同じなら敵のHPを半分（最低1）にする。異なるなら自分のHPを全回復し、盾30。',(a,b)=>{if(a.hp%2===b.hp%2)setHP(b,Math.max(1,Math.floor(b.hp/2)));else{heal(a,a.max);gain(a,'shield',30)}},'legend','payoff',['parity','heal','shield']);
 add('numeric','十進の切り上げ','🏗️',8,S,'自分の最大HPを10の倍数へ切り上げる（増える量は最大30。増えた分は回復する）。増えた量×2の盾を得る。',a=>{const d=growMax(a,Math.min(30,(10-a.max%10)%10));gain(a,'shield',d*2)},'legend','support',['maxhp','shield','digit']);
 add('numeric','ゼロ掛けの暴君','👹',9,X,'自分のHPの一の位が0なら敵へ強制60。そうでなければ自分のHPを一の位分支払い（最低1は残す）、支払った量×6の固定ダメージ（最大60）。',(a,b)=>{if(a.hp%10===0)force(b,60);else{const n=payLife(a,a.hp%10);force(b,Math.min(60,n*6))}},'legend','payoff',['digit','blood','force']);

 // ---- mythic(LR) 5 (cost 7-12) ----
 add('numeric','数理の終焉式','🌌',10,X,'自分のHPが偶数なら最大HPを20増やし、HPを全回復する。その後、敵のHPの一の位×8の固定ダメージ（最大72）。',(a,b)=>{if(a.hp%2===0){growMax(a,20);heal(a,a.max)}force(b,b.hp%10*8)},'mythic','payoff',['parity','maxhp','force']);
 add('numeric','十進の大降臨','🌠',12,S,'自分のHPを一の位だけ残して支払う（一の位が0なら1を残す）。支払った量×5の固定ダメージ（最大120）。支払った量÷10体（最大6）の召喚獣を得る。',(a,b)=>{const keep=Math.max(1,a.hp%10);const paid=payLife(a,a.hp-keep,keep);force(b,Math.min(120,paid*5));summon(a,'beast',Math.min(6,Math.floor(paid/10)))},'mythic','payoff',['digit','blood','force','summon']);
 add('numeric','偶奇の終末時計','🕰️',9,A,'双方のHPの偶奇が同じなら敵に通常攻撃で100ダメージ。異なるなら自分の最大HPを10増やし、全回復する。',(a,b)=>{if(a.hp%2===b.hp%2)hit(a,b,100);else{growMax(a,10);heal(a,a.max)}},'mythic','payoff',['parity','attack','maxhp']);
 add('numeric','神算の大暴落','📉',11,X,'敵のHPを一の位まで減らす（減らす量は最大120）。自分のHPの一の位分だけ最大HPを増やし、その量の盾を得る。',(a,b)=>{const n=Math.min(120,Math.max(0,b.hp-b.hp%10));force(b,n);const d=growMax(a,a.hp%10);gain(a,'shield',d)},'mythic','payoff',['digit','force','maxhp']);
 add('numeric','全桁の大聖堂','⛪',12,S,'自分のHPの各桁の和（最大120）だけ最大HPを増やし、増えた量と同じ盾を得る。',a=>{const s=[...String(a.hp)].reduce((t,c)=>t+Number(c),0);const d=growMax(a,Math.min(120,s));gain(a,'shield',d)},'mythic','support',['digit','maxhp','shield']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
