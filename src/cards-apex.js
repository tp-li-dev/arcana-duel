/* 最上位篇 (APEX): 24 legend payoff cards, costs 9–12, edition 'apex'. Appended after cards-enabler2.js.
 * Each card consumes or reads one resource of its theme (poison, debt, blood, bomb, shield, grave, chain,
 * heal, heat, frost, charge, omen, summon, rift, numeric, energy, slayer sin, fiend sin) and turns it into a burst.
 * Resource-scaled values are capped in the description, so huge status values stay finite.
 * Only CONTRACT.md helpers and fixed integer formulas are used. No recursion, no new fighter fields.
 * Numbers are draft values; final tuning belongs to the PM.
 */
const APEX_CARD_COUNT=24;
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,tags=[],variableMana=false)=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity:'legend',role:'payoff',tags:[theme,'apex',...tags],edition:'apex',...(variableMana?{variableMana:true}:{})});
 };

 // ---- 既存16テーマ（各1枚） ----
 // 毒: 敵の毒を全て消費（最大999）。消費量×4のダメージは最大100。消費量と同じ回復。
 add('poison','毒喰らいの大聖杯','🏺',9,S,'敵の毒を全て消費し、消費量×4の固定ダメージ（最大100）。消費量と同じHPを回復。',(a,b)=>{const k=spend(b,'poison',b.poison);force(b,Math.min(k,25)*4);heal(a,k);},['heal']);
 // 負債: 敵の負債を消費して強制ダメージ、自分の負債を消費して盾。
 add('debt','禁断の清算','📒',9,S,'敵の負債を全て消費し、消費量×5の固定ダメージ（最大100）。自分の負債を全て消費し、消費量×3の盾（最大90）。',(a,b)=>{const d=spend(b,'debt',b.debt);force(b,Math.min(d,20)*5);const s=spend(a,'debt',a.debt);gain(a,'shield',Math.min(s,30)*3);},['debt','shield']);
 // 血: HPを半分支払い、支払った量で固定ダメージ。
 add('blood','血の大契約','🩸',10,A,'自分のHPを半分（切り捨て）支払い、支払った量×3の固定ダメージ（最大120）。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));force(b,Math.min(paid,40)*3);},['lifecost','force']);
 // 爆弾: 敵の爆弾を全て消費して固定ダメージ。
 add('bomb','爆弾の一斉起爆','💣',12,S,'敵の爆弾を全て消費し、消費量×8の固定ダメージ（最大120）。',(a,b)=>{const k=spend(b,'bomb',b.bomb);force(b,Math.min(k,15)*8);},['bomb','force']);
 // 盾: 盾を全て消費して固定ダメージ。
 add('shield','要塞の崩落','🏰',10,A,'自分の盾を全て消費し、消費量×2の固定ダメージ（最大120）。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(s,60)*2);},['shield','force']);
 // 捨て札: 捨て札の枚数で通常攻撃。
 add('grave','忘却の大禁書','📕',9,A,'捨て札1枚につき敵に9ダメージ（最大90）。攻撃として盾に防がれる。',(a,b)=>{hit(a,b,Math.min(a.discard.length,10)*9);},['discard','attack']);
 // 連鎖: 今ターンに使ったカード数で通常攻撃。
 add('chain','連鎖の終端','⛓️',11,A,'今ターンに既に使ったカード1枚につき敵に11ダメージ（最大110）。攻撃として盾に防がれる。',(a,b)=>{hit(a,b,Math.min(a.played,10)*11);},['chain','attack']);
 // 回復: 最大HPを増やして全回復。
 add('heal','生命の大循環','🌳',10,S,'最大HPを+20し、HPを全回復する。',(a,b)=>{growMax(a,20,false);heal(a,a.max-a.hp);},['heal','maxhp']);
 // 熱: 熱を全て消費して固定ダメージと同量の盾。
 add('heat','熱の炉心','🌋',12,S,'自分の熱を全て消費し、消費量×4の固定ダメージ（最大120）。消費量と同じ盾（最大120）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(k,30)*4);gain(a,'shield',Math.min(k,120));},['heat','shield']);
 // 凍結: 敵の凍結を消費して固定ダメージ。
 add('frost','凍て付く終局','🧊',9,S,'敵の凍結を全て消費し、消費量×5の固定ダメージ（最大100）。',(a,b)=>{const k=spend(b,'frost',b.frost);force(b,Math.min(k,20)*5);},['frost','force']);
 // 充電: 充電を消費して通常攻撃。
 add('charge','雷霆の放電','🌩️',10,A,'自分の充電を全て消費し、充電1につき敵に10ダメージ（最大100）。攻撃として盾に防がれる。',(a,b)=>{const k=spend(a,'charge',a.charge);hit(a,b,Math.min(k,10)*10);},['charge','attack']);
 // 予兆: 予兆を攻撃力に変えて1枚引く。
 add('omen','予言の完成','🔮',11,B,'自分の予兆を全て消費し、予兆1につき攻撃力+2（最大+40）。1枚引く。',(a,b)=>{const k=spend(a,'omen',a.omen);gain(a,'power',Math.min(k,20)*2);draw(a,1);},['omen','power','draw']);
 // 眷属: 眷属を全て生贄にして固定ダメージ。
 add('summon','眷属の供犠','🐾',10,A,'自分の眷属を全て生贄にし、生贄1体につき敵に10の固定ダメージ（最大120）。',(a,b)=>{const n=sacrifice(a,a.minions);force(b,n*10);},['summon','force']);
 // 裂隙: 裂隙を消費して固定ダメージ。
 add('rift','裂隙の崩落','🌀',11,S,'自分の裂隙を全て消費し、消費量×6の固定ダメージ（最大108）。',(a,b)=>{const k=spend(a,'rift',a.rift);force(b,Math.min(k,18)*6);},['rift','force']);
 // 数理: HPの偶奇で分岐。
 add('numeric','数理の裁き','➗',9,X,'自分のHPが偶数なら敵に60の固定ダメージ。奇数なら自分に盾60。',(a,b)=>{if(a.hp%2===0)force(b,60);else gain(a,'shield',60);},['numeric','force']);
 // 魔力: 支払い後の魔力を全て消費して固定ダメージ。
 add('energy','魔力の大爆発','💠',12,S,'残り魔力から任意量を消費。魔力1につき敵に10の固定ダメージ（整数表現上限まで）。',(a,b,x)=>{const k=chosenMana(a,x);force(b,k*10);},['energy','force'],true);

 // ---- 追加8枚: 神殺し・邪神 各3、既存テーマ2 ----
 // 神殺し: 敵の罪を全て消費して神罰（固定ダメージ）。
 add('slayer','神殺しの一撃','🗡️',9,A,'敵の罪を全て消費し、固定ダメージ20＋消費量×5（最大90）。',(a,b)=>{const s=spend(b,'sin',b.sin);force(b,20+Math.min(s,14)*5);},['sin','force']);
 // 神殺し: 盾と軽減を剥いで通常攻撃。
 add('slayer','神殺しの剥奪','⚔️',10,A,'敵の盾と軽減を全て消し、40ダメージ。攻撃として扱う。',(a,b)=>{b.shield=0;b.resist=0;hit(a,b,40);},['pierce','attack']);
 // 神殺し: 罪を刻んでから罪の量で固定ダメージ。
 add('slayer','罪人の烙印','🔖',11,A,'敵に罪5を刻み、敵の罪1につき10の固定ダメージ（最大100）。',(a,b)=>{gain(b,'sin',5);force(b,Math.min(b.sin,10)*10);},['sin','force']);
 // 邪神: 自分の罪を攻撃力に変える。
 add('fiend','罪の大供物','🩸',9,B,'自分の罪を全て消費し、消費1につき攻撃力+5（最大+50）。',(a,b)=>{const s=spend(a,'sin',a.sin);gain(a,'power',Math.min(s,10)*5);},['sin','power']);
 // 邪神: 罪を毒に変えて敵へ。
 add('fiend','邪神の囁き','👁️',11,U,'敵に毒を、自分の罪1につき1付与（最大20）。自分に軽減20%。',(a,b)=>{gain(b,'poison',Math.min(a.sin,20));gain(a,'resist',20);},['poison','resist']);
 // 邪神: 自分の罪を全て消費して固定ダメージ。
 add('fiend','堕神の降臨','🌑',12,S,'自分の罪を全て消費し、消費量×8の固定ダメージ（最大120）。',(a,b)=>{const s=spend(a,'sin',a.sin);force(b,Math.min(s,15)*8);},['sin','force']);
 // 既存テーマの2枚目（毒は盾へ変換、充電は回復へ変換）。
 add('poison','毒泉の主','⛲',9,D,'敵の毒を全て消費し、消費量1につき盾+4（最大100）。',(a,b)=>{const k=spend(b,'poison',b.poison);gain(a,'shield',Math.min(k,25)*4);},['shield']);
 add('charge','充電の嵐','⚡',12,S,'自分の充電を全て消費し、充電1につきHP8回復（最大120）。',(a,b)=>{const k=spend(a,'charge',a.charge);heal(a,Math.min(k,15)*8);},['charge','heal']);

 if(cards.length-start!==APEX_CARD_COUNT)throw Error('最上位篇の登録数を確認してください: '+(cards.length-start));
}
