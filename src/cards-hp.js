/* HPコンボ篇: 32 authored cards, appended after the 起点補完篇 (IDs 4096–4136 are taken there).
 * Two themes built on the HP resource:
 *  heal  — 最大HP成長 (growMax / shrinkMax): raising the ceiling is the payoff and the cost.
 *  blood — HP→盾・資源への変換 (payLife), and low-HP / lost-HP conditions that reward a damaged user.
 * Self-payment always goes through payLife (keep=1), so these cards can never kill their user.
 * No new state: only the engine helpers (growMax, shrinkMax, payLife) and CONTRACT.md helpers.
 * Descriptions state the same numbers as the effects; percentages use Math.floor.
 */
const HP_CARD_COUNT=32;
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,tags,rarity='normal',role='setup')=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'hp',...tags],edition:'hp'});
 };
 // Exact integer percentage that stays safe for large safe-integer inputs (floor, no float rounding).
 const pct=(n,p)=>Math.floor(n/100)*p+Math.floor((n%100)*p/100);
 // Lost HP (最大HP−HP), never negative.
 const lostHP=a=>Math.max(0,a.max-a.hp);

 // 1–9 最大HP成長 (theme heal)
 add('heal','肥沃な器','🌱',0,S,'最大HP+3。現在HPも同量増える。',a=>{growMax(a,3)},['hp','grow'],'normal','setup');
 add('heal','命の増築','🏯',1,D,'最大HP+5。現在HPも同量増える。盾5。',a=>{growMax(a,5);gain(a,'shield',5)},['hp','grow','shield'],'normal','setup');
 add('heal','脈打つ城壁','🧱',2,D,'最大HP+8。その後、最大HPの10%（切り捨て）の盾。',a=>{growMax(a,8);gain(a,'shield',pct(a.max,10))},['hp','grow','shield'],'rare','setup');
 add('heal','満ちる潮','🌊',2,S,'最大HP+4。使用前にHPが最大なら2枚引く。',a=>{const full=a.hp>=a.max;growMax(a,4);if(full)draw(a,2)},['hp','grow','draw'],'rare','payoff');
 add('heal','巨人の血','💪',3,B,'最大HP+12。その後、攻撃力+（最大HPの20分の1、切り捨て、最大15）。',a=>{growMax(a,12);gain(a,'power',Math.min(15,Math.floor(a.max/20)))},['hp','grow','attack'],'epic','setup');
 add('heal','大樹の誓い','🌳',3,U,'最大HP+（5と最大HPの10%のうち大きい方）。HPを全回復。',a=>{const n=Math.max(5,pct(a.max,10));growMax(a,n);heal(a,a.max)},['hp','grow','heal'],'epic','setup');
 add('heal','再生の種','🌰',1,D,'最大HP+3。使用前にHPが最大の半分以下ならHP10回復。',a=>{const low=a.hp<=Math.floor(a.max/2);growMax(a,3);if(low)heal(a,10)},['hp','grow','heal'],'normal','payoff');
 add('heal','不死鳥の血','🔥',3,D,'現在HPの半分（切り捨て）を支払い、最大HP+10。不死鳥（通常攻撃の致死を1度HP1で耐える）。',a=>{payLife(a,Math.floor(a.hp/2));growMax(a,10);gain(a,'guard',1)},['hp','grow','guard'],'epic','setup');
 add('heal','命の大聖堂','⛪',5,U,'最大HP+30。HPを全回復。軽減40%。',a=>{growMax(a,30);heal(a,a.max);gain(a,'resist',40)},['hp','grow','heal','resist'],'legend','setup');

 // 10–18 HP→盾・資源への変換 (theme blood)
 add('blood','血の盾','🩸',0,D,'HPを4支払う。支払った量×2の盾。',a=>{const paid=payLife(a,4);gain(a,'shield',paid*2)},['hp','shield'],'normal','setup');
 add('blood','献血','🧪',1,D,'HPを6支払う。支払った量×3の盾。',a=>{const paid=payLife(a,6);gain(a,'shield',paid*3)},['hp','shield'],'normal','setup');
 add('blood','肉を断つ','🥩',1,D,'HPを10支払う。支払った量×2の盾。支払った量が8以上なら装甲+1。',a=>{const paid=payLife(a,10);gain(a,'shield',paid*2);if(paid>=8)gain(a,'armor',1)},['hp','shield','armor'],'rare','setup');
 add('blood','血の城壁','🏰',2,D,'現HPの3分の1（切り捨て）を支払う。支払った量×3の盾。',a=>{const paid=payLife(a,Math.floor(a.hp/3));gain(a,'shield',paid*3)},['hp','shield'],'rare','setup');
 add('blood','自傷の薬','💊',0,S,'HPを3支払う。支払えたら2枚引く。',a=>{if(payLife(a,3)>0)draw(a,2)},['hp','draw'],'normal','setup');
 add('blood','痛みを糧に','🔪',1,B,'HPを5支払う。支払えたら攻撃力+3。',a=>{if(payLife(a,5)>0)gain(a,'power',3)},['hp','attack'],'normal','setup');
 add('blood','命の両替','💱',1,S,'最大HPを6減らし、盾20、攻撃力+4。',a=>{shrinkMax(a,6);gain(a,'shield',20);gain(a,'power',4)},['hp','shield','attack'],'rare','setup');
 add('blood','傷痕の誇り','🩹',1,D,'失ったHP（最大HP−HP）の30%（切り捨て、最大40）の盾。',a=>{gain(a,'shield',Math.min(40,pct(lostHP(a),30)))},['hp','shield'],'normal','payoff');
 add('blood','血の復讐','🗡️',2,A,'HPを3支払う。このターンに受けたダメージ×2のダメージ（最低4）。',(a,b)=>{const taken=a.damageTaken;payLife(a,3);hit(a,b,Math.max(4,Math.min(COMBAT_INTEGER_MAX,taken*2)))},['hp','attack'],'rare','payoff');

 // 19–27 低HP・失ったHPで強化 (theme blood)
 add('blood','背水の陣','🚩',1,B,'HPが最大の半分以下なら攻撃力+6、それ以外は+2。',a=>{gain(a,'power',a.hp<=Math.floor(a.max/2)?6:2)},['hp','attack'],'normal','payoff');
 add('blood','窮地の剣','⚔️',2,A,'8ダメージ。HPが最大の3分の1以下なら24ダメージ。',(a,b)=>{hit(a,b,a.hp<=Math.floor(a.max/3)?24:8)},['hp','attack'],'rare','payoff');
 add('blood','死に際の閃き','✨',1,S,'HPが最大の半分以下なら2枚引き魔力+1。それ以外は1枚引く。',a=>{if(a.hp<=Math.floor(a.max/2)){draw(a,2);mana(a,1)}else draw(a,1)},['hp','draw','energy'],'normal','payoff');
 add('blood','崖っぷち','🧗',2,D,'HPが最大の4分の1以下なら盾30、それ以外は盾8。',a=>{gain(a,'shield',a.hp<=Math.floor(a.max/4)?30:8)},['hp','shield'],'rare','payoff');
 add('blood','不屈の鼓動','💓',2,U,'HPが最大の半分以下なら軽減50%と再生3、それ以外は軽減20%。',a=>{if(a.hp<=Math.floor(a.max/2)){gain(a,'resist',50);gain(a,'regen',3)}else gain(a,'resist',20)},['hp','resist','heal'],'epic','payoff');
 add('blood','逆境の聖域','🕊️',3,X,'HPが最大の3分の1以下ならHP25回復と盾25、それ以外は軽減30%。',a=>{if(a.hp<=Math.floor(a.max/3)){heal(a,25);gain(a,'shield',25)}else gain(a,'resist',30)},['hp','heal','shield','resist'],'epic','payoff');
 add('blood','瀕死の咆哮','📯',1,A,'失ったHP（最大HP−HP）の25%（切り捨て、最低3）ダメージ。',(a,b)=>{hit(a,b,Math.max(3,pct(lostHP(a),25)))},['hp','attack'],'normal','payoff');
 add('blood','満ちた杯','🏆',2,A,'HPが最大なら最大HPの25%（切り捨て）ダメージ、それ以外は6ダメージ。',(a,b)=>{hit(a,b,a.hp>=a.max?pct(a.max,25):6)},['hp','attack'],'rare','payoff');
 add('blood','終焉の背水','☄️',5,A,'HPが最大の4分の1以下なら失ったHP（最大HP−HP）の2倍ダメージ、それ以外は10ダメージ。',(a,b)=>{hit(a,b,a.hp<=Math.floor(a.max/4)?Math.min(COMBAT_INTEGER_MAX,lostHP(a)*2):10)},['hp','attack'],'legend','payoff');

 // 28–32 橋渡し (theme blood: 最大HPと自傷の組み合わせ)
 add('blood','血の誓約','📜',1,S,'HPを5支払い、支払えたら最大HP+5。',a=>{if(payLife(a,5)>0)growMax(a,5)},['hp','grow'],'rare','setup');
 add('blood','苦痛の対価','🧾',2,B,'HPを8支払い、支払えたら攻撃力+5、盾8。',a=>{if(payLife(a,8)>0){gain(a,'power',5);gain(a,'shield',8)}},['hp','attack','shield'],'rare','setup');
 add('blood','脈動する傷','💠',2,D,'失ったHPの50%（切り捨て、最大40）の盾。HPが最大の半分以下なら最大HP+5。',a=>{const low=a.hp<=Math.floor(a.max/2);gain(a,'shield',Math.min(40,pct(lostHP(a),50)));if(low)growMax(a,5)},['hp','shield','grow'],'epic','payoff');
 add('blood','生贄の祭壇','🕯️',2,X,'HPを10支払い、支払えたら3枚引き魔力+2。',a=>{if(payLife(a,10)>0){draw(a,3);mana(a,2)}},['hp','draw','energy'],'epic','setup');
 add('blood','命の天秤','⚖️',3,U,'最大HPの20%（切り捨て）を支払い、支払えたら支払った量×2だけ最大HPを増やす（HPは回復しない）。同量の盾を得る。',a=>{const paid=payLife(a,pct(a.max,20));if(paid>0){const grown=growMax(a,paid*2,false);gain(a,'shield',grown)}},['hp','grow','shield'],'legend','setup');

 if(cards.length-start!==HP_CARD_COUNT)throw Error('HPコンボ篇の枚数が一致しません');
}
