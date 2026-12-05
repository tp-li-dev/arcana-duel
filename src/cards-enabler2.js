/* 起点補完篇II: 26 authored cards, appended after the faction editions (IDs 4369–4394 in the shipped build).
 * 起点補完篇 left three race supplies thin: machine soldiers, dragons and the undead have
 * only a few cheap Normal/Rare summoners, and the payoff cards for those races (about 40
 * each) vastly outnumber them. Each card here summons one of those races AND carries a
 * different small second effect, several of which are themselves prerequisites (discard,
 * exile, heat, debt, poison, recover). Cheap (cost 0–2), Normal/Rare, no new state:
 * only CONTRACT.md helpers.
 * 4149–4162 are early-mana supply: mana-scaled sets are capped by round+2 mana on turns 1–2, so these
 * cards give mana now, next turn (boost) or every turn, each paying with a different resource (debt,
 * self damage, discard, heat, frost, exile). No card nets more than +2 mana now; loops end at the
 * deck size and resourceLimit, and rule-based hooks are cut by hookDepth.
 Descriptions reuse the fixed phrases src/deck-analysis.js reads.
 */
const ENABLER2_CARD_COUNT=26;
const ENABLER2_COMBOS=[];
{
 if(cards.length!==4137+(typeof HP_CARD_COUNT!=='undefined'?HP_CARD_COUNT:0)+(typeof SLAYER_A_COUNT!=='undefined'?SLAYER_A_COUNT+SLAYER_B_COUNT:0)+(typeof FIEND_A_COUNT!=='undefined'?FIEND_A_COUNT+FIEND_B_COUNT:0))throw Error('起点補完篇IIの登録開始位置を確認してください');
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,tags,rarity='normal')=>{
  const races=tags.filter(tag=>['spirit','beast','undead','machine','dragon'].includes(tag));
  N(name,icon,cost,type,desc,fx,{theme,rarity,role:'setup',tags:[theme,'enabler',...tags],enablerEdition:true,edition:'enabler2',summonRaces:races,summonRace:races.length===1?races[0]:races.length?'mixed':null});
 };
 const selfCut=(a,n)=>{const cut=Math.min(clamp(n,0,999),Math.max(0,a.hp-1));if(cut)force(a,cut);return cut;};

 // 4137–4140 機械兵 (discard / recover / rule / count-scaled hit: four different second effects)
 add('summon','古い設計図','📐',0,S,'機械兵1体を召喚。手札1枚を捨てる。',a=>{summon(a,'machine',1);toss(a,1)},['machine','discard']);
 add('summon','廃材の再利用','♻️',1,S,'機械兵1体を召喚。捨て札から1枚回収。',a=>{summon(a,'machine',1);recover(a,1)},['machine','recover']);
 add('summon','自動工場','🏗️',2,R,'以後、自分がカードを使うたび蓄電1。機械兵1体を召喚。',a=>{rule(a,'card','charge',1);summon(a,'machine',1)},['machine','rule','charge'],'rare');
 add('summon','量産型の号令','📣',1,A,'機械兵1体を召喚。機械兵1体につき3ダメージ。',(a,b)=>{summon(a,'machine',1);hit(a,b,3*summonCount(a,'machine'))},['machine','attack']);

 // 4141–4144 竜 (heat / shield / blood / debt as the price)
 add('summon','孵化の火','🔥',1,S,'竜1体を召喚。自分に熱1。',a=>{summon(a,'dragon',1);gain(a,'heat',1)},['dragon','heat']);
 add('summon','竜鱗の外套','🛡️',1,D,'竜1体を召喚。盾8。',a=>{summon(a,'dragon',1);gain(a,'shield',8)},['dragon','shield']);
 add('summon','竜の契約','📜',2,S,'自傷2（HPは1まで）。竜1体を召喚。2枚引く。',a=>{selfCut(a,2);summon(a,'dragon',1);draw(a,2)},['dragon','hp','draw'],'rare');
 add('summon','竜血の宴','🍷',0,S,'竜1体を召喚。自分に借金2。',a=>{summon(a,'dragon',1);gain(a,'debt',2)},['dragon','debt']);

 // 4145–4148 不死者 (mill / poison / exile / attack)
 add('summon','墓土の種まき','🪦',0,S,'不死者1体を召喚。山札の上から2枚捨てる。',a=>{summon(a,'undead',1);mill(a,2)},['undead','discard']);
 add('summon','弔いの鐘','🔔',1,S,'不死者1体を召喚。自分に毒2。盾5。',a=>{summon(a,'undead',1);gain(a,'poison',2);gain(a,'shield',5)},['undead','poison','shield']);
 add('summon','骸の行進','💀',2,S,'不死者2体を召喚。手札1枚を除外。',a=>{summon(a,'undead',2);toss(a,1,true)},['undead','exile'],'rare');
 add('summon','墓荒らしの戦利品','⛏️',1,A,'不死者1体を召喚。5ダメージ。',(a,b)=>{summon(a,'undead',1);hit(a,b,5)},['undead','attack']);

 // 4149–4162 序盤の魔力補給 (cost 0–1 mostly; each pays a different price)
 add('energy','湧き水の一口','🥤',0,S,'魔力2を得る。自分に凍結2。',a=>{mana(a,2);gain(a,'frost',2)},['energy','frost']);
 add('energy','借り入れの一服','🪙',0,S,'魔力2を得る。自分に借金3。',a=>{mana(a,2);gain(a,'debt',3)},['energy','debt']);
 add('energy','血を燃料に','🩸',0,S,'自傷2（HPは1まで）。魔力2を得る。',a=>{selfCut(a,2);mana(a,2)},['energy','hp']);
 add('energy','古札の換金','🧾',0,S,'手札1枚を捨てる。魔力2を得る。',a=>{toss(a,1);mana(a,2)},['energy','discard']);
 add('energy','予備の魔石','💎',1,S,'次の自ターン魔力+2。1枚引く。',a=>{gain(a,'boost',2);draw(a,1)},['energy','draw']);
 add('energy','夜明け前の備え','🌄',0,D,'次の自ターン魔力+1。盾4。',a=>{gain(a,'boost',1);gain(a,'shield',4)},['energy','shield']);
 add('energy','魔力の種火','🕯️',1,S,'魔力2を得る。次の自ターン魔力+1。',a=>{mana(a,2);gain(a,'boost',1)},['energy']);
 add('energy','満ちる井戸','⛲',2,R,'以後、自分のターン開始時に魔力1。1枚引く。',a=>{rule(a,'start','mana',1);draw(a,1)},['energy','rule','draw'],'rare');
 add('energy','熱を魔力へ','♨️',0,S,'自分に熱2。魔力2を得る。',a=>{gain(a,'heat',2);mana(a,2)},['energy','heat']);
 add('energy','不要札の供養','🪔',0,S,'山札の上から2枚除外。魔力1を得る。',a=>{mill(a,2,true);mana(a,1)},['energy','exile']);
 add('energy','借金の前払い','💳',1,S,'自分に借金5。魔力3を得る。',a=>{gain(a,'debt',5);mana(a,3)},['energy','debt']);
 add('energy','手札を回す','🔄',0,S,'手札1枚を捨て、1枚引く。魔力1を得る。',a=>{toss(a,1);draw(a,1);mana(a,1)},['energy','discard','draw']);
 add('energy','深呼吸','🌬️',0,S,'HP3回復。魔力1を得る。',a=>{heal(a,3);mana(a,1)},['energy','heal']);
 add('energy','灯火の祭壇','🗿',1,S,'自分に予兆2。魔力2を得る。',a=>{gain(a,'omen',2);mana(a,2)},['energy','omen']);

 if(cards.length-start!==ENABLER2_CARD_COUNT)throw Error('起点補完篇IIの枚数が一致しません');
 const combo=(name,theme,names,note)=>ENABLER2_COMBOS.push({name,theme,cards:names,note});
 combo('設計図から量産へ','summon',['古い設計図','廃材の再利用','量産型の号令'],'機械兵を作りつつ捨て札を回収し、機械兵の数だけ殴る。捨てることも燃料になる。');
 combo('竜を育てる代償','summon',['孵化の火','竜血の宴','竜の契約'],'熱・借金・自傷を代償に竜を増やし、2枚引いて次の一手へ。');
 combo('墓場の行進','summon',['墓土の種まき','骸の行進','弔いの鐘'],'山札と手札を墓地・除外へ送りながら不死者を並べる。毒は敵へ転売できる。');
 combo('序盤の魔力で一斉放流','energy',['湧き水の一口','魔力の種火','予備の魔石'],'1〜2ターン目の魔力上限を超えて魔力を用意し、魔力依存の大技を前倒しする。');
 combo('代償を魔力へ','energy',['借り入れの一服','血を燃料に','古札の換金'],'借金・自傷・捨て札を魔力へ変える。デメリットは次の札の燃料になる。');
 const names=new Set(cards.map(c=>c.name));
 for(const guide of ENABLER2_COMBOS)for(const name of guide.cards)if(!names.has(name))throw Error('起点補完篇IIのコンボ札が見つかりません: '+name);
}
