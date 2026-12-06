/* 神級篇 (LR): 24 cards, rarity 'mythic', edition 'lr'. Appended after cards-allinone.js.
 * Each card is a deck's ultimate descent (降臨): costs 8–12, meant to be run as one or two copies per deck.
 *  神殺し 8 (slayer): sin burst, resist/shield strip, and summon descents across all five races.
 *  邪神 8 (fiend): self-payment (HP / poison / debt / sin) converted into damage, shield, heal and max HP.
 *  汎用 8 (heal, blood, shield, summon, numeric, energy, heat, debt): the peak of each general theme.
 * Only CONTRACT.md helpers and fixed integer formulas are used. No recursion, no new fighter fields, no U type.
 * Original effects have described gameplay caps; variable-mana LR damage/growth scales to safe integer limits.
 * Numbers are draft values; final tuning belongs to the PM.
 */
const LR_CARD_COUNT=24;
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,tags=[],variableMana=false)=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity:'mythic',role:'payoff',tags:[theme,'lr',...tags],edition:'lr',...(variableMana?{variableMana:true}:{})});
 };

 // ---- 神殺し 8 (theme slayer) ----
 // 罪を全て消費して固定ダメージ。
 add('slayer','終審の神罰','⚖️',12,A,'敵の罪を全消費（最大20を計算）。残り魔力から任意量を消費し、20＋罪×4＋魔力×3の固定ダメージ。',(a,b,x)=>{const s=spend(b,'sin',b.sin),n=chosenMana(a,x);force(b,20+Math.min(s,20)*4+n*3);},['sin','force','energy'],true);
 // 盾・反射・軽減を全て剥いで貫通攻撃。
 add('slayer','剥奪の極光','🌅',10,A,'敵の盾・反射・軽減を全て剥ぎ、30＋剥いだ軽減%（最大90）の貫通攻撃。攻撃力は加算される。',(a,b)=>{spend(b,'shield',b.shield);spend(b,'reflect',b.reflect);const cut=spend(b,'resist',b.resist);hit(a,b,30+Math.min(cut,90),true);},['resist','pierce','attack']);
 // 召喚: 精霊。
 add('slayer','聖霊の大祭','🕊️',9,S,'精霊を4体召喚し、精霊1体につきHP2回復（最大12体で24）。敵に罪3を刻む。',(a,b)=>{summon(a,'spirit',4);heal(a,Math.min(summonCount(a,'spirit'),12)*2);gain(b,'sin',3);},['summon','heal','sin']);
 // 召喚: 竜。敵の罪を爆発させる。
 add('slayer','竜王の審判','🐉',11,S,'竜を3体召喚し、敵の罪を全て消費して消費量×4の固定ダメージ（罪は30まで、最大120）。',(a,b)=>{summon(a,'dragon',3);const s=spend(b,'sin',b.sin);force(b,Math.min(s,30)*4);},['summon','sin','force']);
 // 召喚: 不死者。
 add('slayer','不死の大行進','💀',10,S,'不死者を5体召喚し、不死者1体につき固定3ダメージ（最大12体で36）。敵に罪3を刻む。',(a,b)=>{summon(a,'undead',5);gain(b,'sin',3);force(b,Math.min(summonCount(a,'undead'),12)*3);},['summon','sin','force']);
 // 召喚: 幻獣。敵の盾を固定ダメージに変える。
 add('slayer','幻獣の狩猟祭','🦌',9,A,'幻獣を4体召喚し、敵の盾を全て消費して消費量の固定ダメージ（最大60）。',(a,b)=>{summon(a,'beast',4);force(b,Math.min(spend(b,'shield',b.shield),60));},['summon','shield','force']);
 // 召喚: 機械兵。盾へ変換。
 add('slayer','機械兵の工廠','⚙️',10,D,'機械兵を5体召喚し、機械兵1体につき盾5（最大12体で60）。敵に罪2を刻む。',(a,b)=>{summon(a,'machine',5);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*5);gain(b,'sin',2);},['summon','shield','sin']);
 // 五種召喚と罪の爆発。
 add('slayer','神殺しの五神','🌌',12,A,'精霊・幻獣・竜・不死者・機械兵を各1体ずつ召喚し、敵の罪を全て消費して10＋消費量×4の固定ダメージ（罪は20まで、最大90）。',(a,b)=>{for(const r of ['spirit','beast','dragon','undead','machine'])summon(a,r,1);const s=spend(b,'sin',b.sin);force(b,10+Math.min(s,20)*4);},['summon','sin','force']);

 // ---- 邪神 8 (theme fiend) ----
 // HPと罪を支払って固定ダメージ。
 add('fiend','邪神の大降臨','👹',12,S,'自分のHPを最大40払い、その量の罪を得る。自分の罪を全て消費し、消費量×2の固定ダメージ（消費量は60まで、最大120）。',(a,b)=>{const paid=payLife(a,40);gain(a,'sin',paid);const s=spend(a,'sin',a.sin);force(b,Math.min(s,60)*2);},['sin','lifecost','force']);
 // 負債を盾と最大HPへ変換。
 add('fiend','負債の王冠','👑',10,S,'自分の負債を全て消費し、消費量×3の盾（消費量は30まで、最大90）。消費量（最大30）だけ最大HPを増やす（回復はしない）。',(a,b)=>{const d=spend(a,'debt',a.debt);gain(a,'shield',Math.min(d,30)*3);growMax(a,Math.min(d,30),false);},['debt','shield','maxhp']);
 // HPを毒に変えて固定ダメージ。
 add('fiend','毒の邪王','🐍',11,A,'自分のHPを最大30払い、払った量×3の固定ダメージ（最大90）。払った量と同じ毒を敵に与える。',(a,b)=>{const paid=payLife(a,30);gain(b,'poison',paid);force(b,paid*3);},['poison','lifecost','force']);
 // 召喚: 不死者。HPを罪へ。
 add('fiend','深淵の眷属','🦇',9,S,'不死者を3体召喚。自分のHPを最大20払い、その量の罪を得る。',(a,b)=>{summon(a,'undead',3);const paid=payLife(a,20);gain(a,'sin',paid);},['summon','sin','lifecost']);
 // 召喚: 竜。罪を固定ダメージへ。
 add('fiend','冥竜の召喚','🐲',11,S,'竜を2体召喚。自分の罪を全て消費し、消費量の固定ダメージ（最大60）。',(a,b)=>{summon(a,'dragon',2);const s=spend(a,'sin',a.sin);force(b,Math.min(s,60));},['summon','sin','force']);
 // 罪を最大HPへ変えて攻撃。
 add('fiend','永劫の堕落','🌑',10,A,'自分の罪を最大30消費し、消費量だけ最大HPを増やす（回復はしない）。その後、消費量×2の攻撃（最大60）。',(a,b)=>{const s=spend(a,'sin',30);growMax(a,s,false);hit(a,b,s*2);},['sin','maxhp','attack']);
 // 毒を盾と回復へ。
 add('fiend','腐毒の聖餐','🍄',10,D,'自分の毒を全て消費し、消費量×3の盾（消費量は30まで、最大90）と、消費量（最大30）のHP回復。',(a,b)=>{const p=spend(a,'poison',a.poison);gain(a,'shield',Math.min(p,30)*3);heal(a,Math.min(p,30));},['poison','shield','heal']);
 // 負債・毒・罪をすべて消費する終局。
 add('fiend','邪神の顕現','🔱',12,S,'負債・毒・罪を全消費（計算は合計120まで）。残り魔力から任意量を消費。合計＋魔力×4の固定ダメージ、最大HP＋合計の半分（最大20）＋魔力。回復なし。',(a,b,x)=>{const total=Math.min(120,spend(a,'debt',a.debt)+spend(a,'poison',a.poison)+spend(a,'sin',a.sin)),n=chosenMana(a,x);force(b,total+n*4);growMax(a,Math.min(Math.floor(total/2),20)+n,false);},['debt','poison','sin','force','maxhp','energy'],true);

 // ---- 汎用・HP系 8 (各テーマの頂点) ----
 // 最大HPを増やして同量回復し、その量の盾。
 add('heal','命の大聖樹','🌲',10,S,'残り魔力から任意量を消費。最大HPを60＋魔力×4増やし同量回復、同量の盾（資源上限まで）。',(a,b,x)=>{const n=chosenMana(a,x),d=growMax(a,60+n*4,true);gain(a,'shield',d);},['heal','maxhp','shield','energy'],true);
 // HPを払って固定ダメージ、最大HPへ成長。
 add('blood','血の王冠','🩸',11,A,'自分のHPを最大60払い、払った量×2の固定ダメージ（最大120）。払った量だけ最大HPを増やす（回復はしない）。',(a,b)=>{const paid=payLife(a,60);growMax(a,paid,false);force(b,paid*2);},['lifecost','maxhp','force']);
 // HPを払って盾。
 add('shield','鋼鉄の殉教','🛡️',10,D,'自分のHPを最大40払い、払った量×3の盾（最大120）。',(a,b)=>{const paid=payLife(a,40);gain(a,'shield',paid*3);},['lifecost','shield']);
 // 召喚: 幻獣5体。眷属総数で固定ダメージ。
 add('summon','群獣の大号令','🐺',12,S,'幻獣を5体召喚し、眷属の総数1体につき固定4ダメージ（眷属12体まで、最大48）。',(a,b)=>{summon(a,'beast',5);force(b,Math.min(summonCount(a),12)*4);},['summon','force']);
 // 低HPで超強力、それ以外は回復。
 add('numeric','臨終の天秤','⚖️',9,X,'自分のHPが最大HPの1/4以下なら敵に120の固定ダメージ。それ以外は最大HPの1/4を回復（最大40）。',(a,b)=>{if(a.hp<=a.max/4)force(b,120);else heal(a,Math.min(40,Math.floor(a.max/4)));},['numeric','force','heal']);
 // 魔力を固定ダメージと盾へ。
 add('energy','魔力の終焉','💠',12,S,'残り魔力から任意量を消費。12＋消費量×6の固定ダメージ、消費量×3の盾（各整数・資源上限まで）。',(a,b,x)=>{const k=chosenMana(a,x);force(b,12+k*6);gain(a,'shield',k*3);},['energy','force','shield'],true);
 // 熱を固定ダメージと回復へ。
 add('heat','太陽の炉','☀️',10,S,'自分の熱を全て消費し、熱1につき固定5ダメージ（熱20まで、最大100）と回復2（最大40）。',(a,b)=>{const k=spend(a,'heat',a.heat);force(b,Math.min(k,20)*5);heal(a,Math.min(k,20)*2);},['heat','force','heal']);
 // 敵へ負債を押し付けて清算させる。
 add('debt','強制清算の鐘','🔔',9,S,'敵に負債10を押し付け、敵の負債を全て消費し、消費量×5の固定ダメージ（消費量は20まで、最大100）。',(a,b)=>{gain(b,'debt',10);const d=spend(b,'debt',b.debt);force(b,Math.min(d,20)*5);},['debt','force']);

 if(cards.length-start!==LR_CARD_COUNT)throw Error('神級篇の登録数を確認してください: '+(cards.length-start));
}
