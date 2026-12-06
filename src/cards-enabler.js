/* 起点補完篇: 41 authored cards, appended at IDs 4096–4136.
 * Many payoff cards in the catalog need a prerequisite (heat, frost, charge, omen, rift,
 * a summoned creature of a given race, debt, poison, exiled cards, lost HP) that the
 * starting 112 cards cannot create. Each card here starts one of those prerequisites
 * AND is worth playing on its own (a small shield, a draw, a small hit), and each uses a
 * different mechanism. Cheap (cost 0–2), Normal/Rare. No new state: only CONTRACT.md helpers.
 * Descriptions use the same fixed phrases that src/deck-analysis.js reads, so the deck
 * analyzer counts these cards as starters ("自分に熱2", "不死者1体を召喚", "自傷2", ...).
 */
const ENABLER_CARD_COUNT=41;
const ENABLER_COMBOS=[];
{
 if(cards.length!==4096)throw Error('起点補完篇の登録開始位置を確認してください');
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,tags,rarity='normal')=>{
  const races=tags.filter(tag=>['spirit','beast','undead','machine','dragon'].includes(tag));
  N(name,icon,cost,type,desc,fx,{theme,rarity,role:'setup',tags:[theme,'enabler',...tags],enablerEdition:true,edition:'enabler',summonRaces:races,summonRace:races.length===1?races[0]:races.length?'mixed':null});
 };
 // Self damage that can never kill the user (the HP floor is 1).
 const selfCut=(a,n)=>{const cut=Math.min(clamp(n,0,999),Math.max(0,a.hp-1));if(cut)force(a,cut);return cut;};

 // 4096–4099 熱 (start-of-turn self burn is the price; dragons and heat payoffs turn it into value)
 add('heat','火種の小瓶','🧴',0,S,'自分に熱2。盾3。',a=>{gain(a,'heat',2);gain(a,'shield',3)},['heat','shield']);
 add('heat','炉の呼び水','♨️',1,B,'自分に熱3。攻撃力+2。',a=>{gain(a,'heat',3);gain(a,'power',2)},['heat','attack'],'rare');
 add('heat','余熱を抱く外套','🧥',1,D,'自分に熱2。盾9。',a=>{gain(a,'heat',2);gain(a,'shield',9)},['heat','shield']);
 add('heat','点火剤の定期便','🚚',2,R,'以後、自分のターン開始時に熱2。1枚引く。',a=>{rule(a,'start','heat',2);draw(a,1)},['heat','rule','draw'],'rare');

 // 4100–4102 凍結 (frost taxes next turn's mana; frost payoffs and the steam turbine pay it back)
 add('frost','霜の種','❄️',0,S,'自分に凍結2。1枚引く。',a=>{gain(a,'frost',2);draw(a,1)},['frost','draw']);
 add('frost','冷えた掌','🧤',1,A,'自分に凍結2。5ダメージ。',(a,b)=>{gain(a,'frost',2);hit(a,b,5)},['frost','attack']);
 add('frost','氷室の備蓄','🧊',2,D,'自分に凍結3。盾14。',a=>{gain(a,'frost',3);gain(a,'shield',14)},['frost','shield'],'rare');

 // 4103–4107 蓄電 (no innate effect: pure fuel for discharge cards)
 add('charge','豆電球','💡',0,S,'自分に蓄電3。盾3。',a=>{gain(a,'charge',3);gain(a,'shield',3)},['charge','shield']);
 add('charge','予備の蓄電池','🔋',1,S,'自分に蓄電4。1枚引く。',a=>{gain(a,'charge',4);draw(a,1)},['charge','draw']);
 add('charge','静電気の毛布','🧶',1,D,'自分に蓄電2。盾8。',a=>{gain(a,'charge',2);gain(a,'shield',8)},['charge','shield']);
 add('charge','雷鳴の予習','🌩️',1,A,'自分に蓄電3。6ダメージ。',(a,b)=>{gain(a,'charge',3);hit(a,b,6)},['charge','attack'],'rare');
 add('charge','摩擦の習慣','🧵',2,R,'以後、自分が1枚引くたび蓄電1。1枚引く。',a=>{rule(a,'draw','charge',1);draw(a,1)},['charge','rule','draw'],'rare');

 // 4108–4111 予兆
 add('omen','小さな占い','🔮',0,S,'自分に予兆2。HP2回復。',a=>{gain(a,'omen',2);heal(a,2)},['omen','heal']);
 add('omen','星読みの下書き','📜',1,S,'自分に予兆3。1枚引く。',a=>{gain(a,'omen',3);draw(a,1)},['omen','draw']);
 add('omen','凶兆の写し','🪞',1,A,'自分に予兆2。5ダメージ。',(a,b)=>{gain(a,'omen',2);hit(a,b,5)},['omen','attack']);
 add('omen','前触れの鐘','🔔',2,R,'以後、自分のターン終了時に予兆2。盾6。',a=>{rule(a,'end','omen',2);gain(a,'shield',6)},['omen','rule','shield'],'rare');

 // 4112–4115 裂隙
 add('rift','裂け目の覗き窓','🪟',0,S,'自分に裂隙2。盾3。',a=>{gain(a,'rift',2);gain(a,'shield',3)},['rift','shield']);
 add('rift','次元の綻び','🧷',1,A,'自分に裂隙2。6ダメージ。',(a,b)=>{gain(a,'rift',2);hit(a,b,6)},['rift','attack']);
 add('rift','隙間風の護り','🍃',1,D,'自分に裂隙2。盾8。',a=>{gain(a,'rift',2);gain(a,'shield',8)},['rift','shield']);
 add('rift','世界の継ぎ目','🪡',2,R,'以後、自分が1枚除外するたび裂隙1。裂隙2。',a=>{rule(a,'exile','rift',1);gain(a,'rift',2)},['rift','rule','exile'],'rare');

 // 4116–4125 眷属: the catalog has only 3 cards that summon undead, 2 machines, and none give a dragon from the start.
 add('summon','墓守の見習い','⚰️',1,S,'不死者1体を召喚。盾4。',a=>{summon(a,'undead',1);gain(a,'shield',4)},['undead','shield']);
 add('summon','骨の灯台','🦴',2,B,'不死者2体を召喚。1枚引く。',a=>{summon(a,'undead',2);draw(a,1)},['undead','draw'],'rare');
 add('summon','歯車の小兵','⚙️',1,S,'機械兵1体を召喚。盾3。',a=>{summon(a,'machine',1);gain(a,'shield',3)},['machine','shield']);
 add('summon','組立ラインの試作','🏭',2,S,'機械兵2体を召喚。1枚引く。',a=>{summon(a,'machine',2);draw(a,1)},['machine','draw'],'rare');
 add('summon','鉄屑の番人','🛠️',2,R,'機械兵1体を召喚。以後、自分のターン終了時に盾2。',a=>{summon(a,'machine',1);rule(a,'end','shield',2)},['machine','rule','shield'],'rare');
 add('summon','竜の卵','🥚',1,S,'竜1体を召喚。盾3。',a=>{summon(a,'dragon',1);gain(a,'shield',3)},['dragon','shield']);
 add('summon','火吹きの幼竜','🐲',2,A,'竜1体を召喚。6ダメージ。',(a,b)=>{summon(a,'dragon',1);hit(a,b,6)},['dragon','attack'],'rare');
 add('summon','森のささやき','🌿',1,S,'精霊1体を召喚。HP3回復。',a=>{summon(a,'spirit',1);heal(a,3)},['spirit','heal']);
 add('summon','迷い仔の獣','🐺',0,S,'幻獣1体を召喚。盾2。',a=>{summon(a,'beast',1);gain(a,'shield',2)},['beast','shield']);
 add('summon','寄せ集めの隊列','🚩',2,S,'精霊1体、幻獣1体、機械兵1体を召喚。盾3。',a=>{summon(a,'spirit',1);summon(a,'beast',1);summon(a,'machine',1);gain(a,'shield',3)},['spirit','beast','machine','shield'],'rare');

 // 4126–4127 借金 (a debt is repaid at the start of the next own turn: 借金 payoffs turn it into mana or minions)
 add('debt','小口の融資','💴',0,S,'自分に借金4。魔力2を得る。',a=>{gain(a,'debt',4);mana(a,2)},['debt','mana']);
 add('debt','前借りの招待状','💌',1,S,'自分に借金3。2枚引く。',a=>{gain(a,'debt',3);draw(a,2)},['debt','draw']);

 // 4128–4129 毒
 add('poison','毒の試飲','🍷',0,S,'自分に毒2。盾4。',a=>{gain(a,'poison',2);gain(a,'shield',4)},['poison','shield']);
 add('poison','水漏れの瓶','🫗',1,A,'自分に毒3。7ダメージ。',(a,b)=>{gain(a,'poison',3);hit(a,b,7)},['poison','attack']);

 // 4130–4132 捨て札・除外の準備
 add('grave','反故の山','🗑️',0,S,'山札の上2枚を捨て札へ。1枚引く。',a=>{mill(a,2);draw(a,1)},['grave','draw']);
 add('grave','書庫の整理','🗂️',1,S,'手札の左端1枚を捨て札へ。2枚引く。',a=>{toss(a,1);draw(a,2)},['grave','draw']);
 add('grave','除外の予備箱','📦',1,S,'山札の上2枚を除外。盾4。',a=>{mill(a,2,true);gain(a,'shield',4)},['grave','exile','shield'],'rare');

 // 4133–4135 HP損失 (self damage never reduces HP below 1)
 add('blood','針の儀式','🪡',0,S,'自傷2（HPは1まで）。攻撃力+2。',a=>{selfCut(a,2);gain(a,'power',2)},['hp','attack']);
 add('blood','瀉血の準備','🩸',1,S,'自傷3（HPは1まで）。2枚引く。',a=>{selfCut(a,3);draw(a,2)},['hp','draw']);
 add('blood','擦り傷の勲章','🎖️',2,R,'以後、自分がHPを失うたび盾2。自傷2（HPは1まで）。',a=>{rule(a,'hurt','shield',2);selfCut(a,2)},['hp','rule','shield'],'rare');

 // 4136 魔力が0の状態を作る
 add('energy','財布をひっくり返す','👛',0,S,'残り魔力を全て支払い、支払量+1枚引く。',a=>{const n=spend(a,'energy',a.energy);draw(a,n+1)},['energy','draw']);

 if(cards.length-start!==ENABLER_CARD_COUNT)throw Error('起点補完篇の枚数が一致しません');
 const combo=(name,theme,names,note)=>ENABLER_COMBOS.push({name,theme,cards:names,note});
 combo('熱を盾へ','heat',['火種の小瓶','余熱を抱く外套','安全距離'],'熱を軽く溜めてから、全消費して盾へ変える。熱の自傷は盾が受け止める。');
 combo('熱と凍結の相殺','frost',['炉の呼び水','霜の種','蒸気タービン'],'熱と凍結を同量ずつ消費して魔力へ。両方を起点札で用意できる。');
 combo('蓄電から手札へ','charge',['予備の蓄電池','豆電球','短絡思考'],'蓄電を溜めて、消費量に応じてドローへ変える。');
 combo('予兆の一撃','omen',['星読みの下書き','小さな占い','運命の針'],'予兆を積んでから消費し、予兆量に比例した大ダメージ。');
 combo('裂隙の槍','rift',['次元の綻び','裂け目の覗き窓','穴あきの槍'],'裂隙を貫通ダメージに変える。盾を無視する。');
 combo('借金を眷属へ','debt',['小口の融資','前借りの招待状','債権担保召喚'],'借金を負って魔力とドローを得て、借金を眷属へ変える。');
 combo('毒の転売','poison',['毒の試飲','水漏れの瓶','毒の転売'],'自分に毒を持ち、その毒をそのまま敵へ押し付ける。');
 combo('自傷を強制ダメージへ','blood',['針の儀式','擦り傷の勲章','血判の契約'],'自傷のたびに盾を得て、HPを失うたび強制ダメージ。HPは1まで残る。');
 combo('異種の生贄','summon',['墓守の見習い','森のささやき','精霊葬の返礼'],'不死者と精霊を用意し、まとめて生贄にしてHP・予兆・回収へ。');
 combo('蓄電する眷属','summon',['歯車の小兵','組立ラインの試作','小さな発電所'],'機械兵を増やし、眷属を蓄電と魔力へ変える。');
 const names=new Set(cards.map(c=>c.name));
 for(const guide of ENABLER_COMBOS)for(const name of guide.cards)if(!names.has(name))throw Error('起点補完篇のコンボ札が見つかりません: '+name);
}
