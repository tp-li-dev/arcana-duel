/* 魔力解放篇: 48 authored cards, appended at IDs 4048–4095.
 * Mana is a growth resource (cap 20 + permanent investment), so these cards
 * turn spent / remaining / capped mana into damage, healing, shields, draws and
 * summons. Eight distinct effects per family; none is a numeric recolor.
 * Only CONTRACT.md helpers are used. Remaining mana is read after the card's
 * own cost has been paid ("支払い後").
 */
const MANA_CARD_COUNT=48;
const MANA_PRESETS=[];
const MANA_COMBOS=[];
{
 if(cards.length!==4048)throw Error('魔力解放篇の登録開始位置を確認してください');
 const start=cards.length,rarities=['normal','normal','rare','rare','epic','rare','epic','legend'];
 const add=(theme,name,icon,cost,type,desc,fx,role='support',tags=[],variableMana=false)=>{
  const races=tags.filter(tag=>['spirit','beast','undead','machine','dragon'].includes(tag));
  N(name,icon,cost,type,desc,fx,{theme,rarity:rarities[(cards.length-start)%8],role,tags:[theme,'mana',...tags],manaEdition:true,edition:'mana',...(variableMana?{variableMana:true}:{}),summonRaces:races,summonRace:races.length===1?races[0]:races.length?'mixed':null});
 };
 // pay up to `max` mana (returns the amount actually paid); `all` pays everything left.
 const pay=(a,max)=>spend(a,'energy',max);
 const all=a=>spend(a,'energy',a.energy);
 const kinds=a=>Object.values(syncSummons(a)).filter(n=>n>0).length;

 // 4048–4055 魔力経済: spend what is left, or keep it as a reserve.
 add('energy','尽きる魔弾','🔫',0,A,'残り魔力から好きな量を支払い、支払量×3ダメージ。0なら不発。',(a,b,x)=>{const n=chosenMana(a,x);if(n)hit(a,b,n*3)},'payoff',['energy','attack'],true);
 add('energy','星屑の前払い','🌠',1,S,'魔力を最大3支払う。支払量＋1枚引く。',a=>{draw(a,pay(a,3)+1)},'setup',['energy','draw']);
 add('energy','圧縮魔導弾','💠',1,A,'魔力を最大4支払う。5＋支払量×4ダメージ。',(a,b)=>{hit(a,b,5+pay(a,4)*4)},'payoff',['energy','attack']);
 add('energy','余熱の障壁','🕯️',1,D,'残り魔力1につき盾5。魔力は消費しない。',a=>{gain(a,'shield',a.energy*5)},'support',['energy','shield']);
 add('energy','偶奇の魔導秤','⚖️',1,S,'使用後の残り魔力が偶数なら魔力1、奇数なら1枚引く。',a=>{if(a.energy%2===0)mana(a,1);else draw(a,1)},'support',['energy','draw']);
 add('energy','浪費の令状','📝',2,R,'魔力を1支払う（0なら支払わない）。以後、自分が札を使うたび予兆1。',a=>{pay(a,1);rule(a,'card','omen',1)},'setup',['energy','omen','rule']);
 add('energy','貯魔の定期預金','🏦',1,B,'魔力貯蔵庫を開設（上限1000＋育成分）。以後、残り魔力を次ターンへ全て持ち越す。魔力4、盾8。',a=>{openManaVault(a);mana(a,4);gain(a,'shield',8)},'setup',['energy']);
 add('energy','終端の大放流','🌌',3,X,'残り魔力から好きな量を支払う。支払量²＋6の強制ダメージ（整数表現上限まで）。',(a,b,x)=>{const n=chosenMana(a,x);force(b,n*n+6)},'payoff',['energy','force'],true);

 // 4056–4063 生命の反転: mana becomes recovery, recovery becomes mana.
 add('heal','祈りの両替','🙏',0,S,'魔力1を支払えればHP6回復。支払えなければ何も起きない。',a=>{if(a.energy>=1){pay(a,1);heal(a,6)}},'setup',['energy','heal']);
 add('heal','魔力輸血','💉',1,S,'魔力を最大3支払う。支払量×5HP回復。3支払えたなら盾6も得る。',a=>{const n=pay(a,3);heal(a,n*5);if(n===3)gain(a,'shield',6)},'payoff',['energy','heal','shield']);
 add('heal','余力の再生','🌱',1,B,'残り魔力の分だけ再生を得る。魔力は消費しない。',a=>{gain(a,'regen',a.energy)},'support',['energy','heal']);
 add('heal','命脈の増幅','🔆',2,R,'HP4回復。以後、自分が回復するたび魔力1。',a=>{rule(a,'heal','mana',1);heal(a,4)},'setup',['energy','heal','rule']);
 add('heal','血の貯水池','🩸',1,U,'先に強制4自傷。生存時、魔力2。',a=>{force(a,4);if(a.hp>0)mana(a,2)},'setup',['blood','energy']);
 add('heal','満ち足りた灯','🕊️',1,S,'HPが最大なら魔力2・盾6。そうでなければHP7回復。',a=>{if(a.hp>=a.max){mana(a,2);gain(a,'shield',6)}else heal(a,7)},'support',['energy','heal','shield']);
 add('heal','灯火の逆流','🪔',2,S,'魔力を全て支払う。支払量×4HP回復し、実際の回復量の半分（切り上げ）を敵への強制ダメージにする。',(a,b)=>{const n=all(a),healed=heal(a,n*4);if(healed)force(b,Math.ceil(healed/2))},'payoff',['energy','heal','force']);
 add('heal','不滅の灯台','🗼',3,X,'以後、回復の超過分を盾に変える。魔力を全て支払い、支払量×6HP回復。',a=>{a.overheal=1;heal(a,all(a)*6)},'payoff',['energy','heal','shield']);

 // 4064–4071 要塞反転: shields from mana, mana from shields, shields scaled by the cap.
 add('shield','魔力の鎧下','🥋',1,D,'魔力を最大3支払う。2＋支払量×6の盾。',a=>{gain(a,'shield',2+pay(a,3)*6)},'support',['energy','shield']);
 add('shield','盾から魔力へ','🔄',1,S,'盾を最大10消費し、5点につき魔力1（切り捨て）。',a=>{mana(a,Math.floor(spend(a,'shield',10)/5))},'support',['energy','shield']);
 add('shield','前払いの要塞契約','🏯',2,R,'魔力2を支払えるなら支払い、以後ターン開始時に盾8。払えなければ盾4のみ。',a=>{if(a.energy>=2){pay(a,2);rule(a,'start','shield',8)}else gain(a,'shield',4)},'setup',['energy','shield','rule']);
 add('shield','上限を鎧にする','🏛️',2,D,'現在の魔力上限×3の盾。魔力の恒久強化がそのまま盾になる。',a=>{gain(a,'shield',a.cap*3)},'payoff',['energy','shield']);
 add('shield','魔力反射板','🪞',1,D,'盾6。残り魔力1につき反射2。魔力は消費しない。',a=>{gain(a,'shield',6);gain(a,'reflect',a.energy*2)},'support',['energy','shield']);
 add('shield','魔力封じの杭','📌',1,S,'盾4。敵の次ターン魔力−2。',(a,b)=>{gain(a,'shield',4);gain(b,'tax',2)},'support',['shield','energy']);
 add('shield','空杯の防壁','🫗',1,D,'残り魔力が0なら盾14、そうでなければ盾5。',a=>{gain(a,'shield',a.energy===0?14:5)},'payoff',['energy','shield']);
 add('shield','魔力要塞','🧱',3,X,'残り魔力から好きな量を支払う。支払量×8＋10の盾。その後、盾の4分の1（切り捨て）を強制ダメージにする。',(a,b,x)=>{gain(a,'shield',chosenMana(a,x)*8+10);force(b,Math.floor(a.shield/4))},'payoff',['energy','shield','force'],true);

 // 4072–4079 予言書: surplus mana carried into charge, omen and next turn; zero-mana payoffs.
 add('omen','余り火の貯蔵','🪫',0,S,'魔力を最大3支払う。支払量×2の蓄電と、支払量と同じ予兆。',a=>{const n=pay(a,3);gain(a,'charge',n*2);gain(a,'omen',n)},'setup',['energy','charge','omen']);
 add('omen','放電式の補給','⚡',1,S,'蓄電を最大6消費し、2点につき魔力1（切り捨て）。1枚引く。',a=>{mana(a,Math.floor(spend(a,'charge',6)/2));draw(a,1)},'support',['energy','charge','draw']);
 add('omen','予兆の貯金箱','🐷',1,B,'予兆を最大4消費する。次の自ターン魔力＋消費量の半分（切り上げ）。',a=>{gain(a,'boost',Math.ceil(spend(a,'omen',4)/2))},'support',['energy','omen']);
 add('omen','空の杯の予言','🥂',1,S,'残り魔力が0なら予兆4・2枚引く。そうでなければ予兆1。',a=>{if(a.energy===0){gain(a,'omen',4);draw(a,2)}else gain(a,'omen',1)},'payoff',['energy','omen','draw']);
 add('omen','攻勢の魔力還流','♻️',2,R,'盾4。以後、自分が攻撃するたび魔力1。',a=>{gain(a,'shield',4);rule(a,'attack','mana',1)},'setup',['energy','shield','rule']);
 add('omen','零の演算','0️⃣',1,A,'残り魔力が0なら強制8ダメージ、そうでなければ4ダメージ。',(a,b)=>{if(a.energy===0)force(b,8);else hit(a,b,4)},'payoff',['energy','attack','force']);
 add('omen','逆算の導線','🧵',2,S,'このターン既に使った札1枚につき蓄電2（最大10）。使用後の魔力が0なら1枚引く。',a=>{gain(a,'charge',Math.min(10,a.played*2));if(a.energy===0)draw(a,1)},'support',['energy','charge','draw']);
 add('omen','大いなる貯蔵の解放','🏺',3,X,'蓄電・予兆・残り魔力を全て消費する。合計×3の強制ダメージ。',(a,b)=>{force(b,(spend(a,'charge',a.charge)+spend(a,'omen',a.omen)+all(a))*3)},'payoff',['energy','charge','omen','force']);

 // 4080–4087 禁断金融: debts, frost and tax are fuel; mana is the exchange currency.
 add('debt','前借りの魔力','💳',0,U,'自分に借金3。魔力2。',a=>{gain(a,'debt',3);mana(a,2)},'setup',['debt','energy']);
 add('debt','凍結を燃料に','🥶',1,S,'自分の凍結を最大6消費し、3点につき魔力1（切り捨て）。盾3。',a=>{mana(a,Math.floor(spend(a,'frost',6)/3));gain(a,'shield',3)},'support',['frost','energy','shield']);
 add('debt','魔力税の転嫁','📮',1,S,'自分の次ターン魔力減を最大4消費し、同量を敵へ移す。1枚引く。',(a,b)=>{gain(b,'tax',spend(a,'tax',4));draw(a,1)},'support',['energy','transfer','draw']);
 add('debt','代償の魔導炉','🏭',1,R,'借金6、魔力2、盾6。魔力貯蔵庫を開設し残り魔力を次ターンへ持ち越す（上限1000＋育成）。以後、開始時魔力4。',a=>{openManaVault(a);gain(a,'debt',6);mana(a,2);gain(a,'shield',6);rule(a,'start','mana',4)},'setup',['debt','energy','rule']);
 add('debt','返済の魔力','💰',1,S,'自分の借金を最大8消費し、2点につき魔力1（切り捨て）。',a=>{mana(a,Math.floor(spend(a,'debt',8)/2))},'payoff',['debt','energy']);
 add('debt','負債の魔導弾','🧨',1,A,'4＋自分の借金（最大12）ダメージ。その後、魔力1を支払えれば借金を半分（切り捨て）軽減。',(a,b)=>{hit(a,b,4+Math.min(12,a.debt));if(a.energy>=1){pay(a,1);spend(a,'debt',Math.floor(a.debt/2))}},'payoff',['debt','energy','attack']);
 add('debt','魔力の質入れ','🎫',0,U,'最も左の手札を捨て、魔力1（コスト2以上なら3）。コスト8以上なら魔力貯蔵庫を開設し、さらにコスト分の魔力と1枚ドロー。',a=>{const id=a.hand[0];if(id!==undefined&&toss(a,1)){const n=cards[id].cost;if(n>=8){openManaVault(a);mana(a,3+n);draw(a,1)}else mana(a,n>=2?3:1)}},'setup',['grave','energy']);
 add('debt','破産宣告','📕',3,X,'借金と残り魔力を全て支払う。借金×2＋魔力×3の強制ダメージ。',(a,b)=>{force(b,spend(a,'debt',a.debt)*2+all(a)*3)},'payoff',['debt','energy','force']);

 // 4088–4095 幻獣契約: mana buys creatures; sacrificed creatures buy mana.
 add('summon','魔力で呼ぶ小精霊','🧚',1,S,'魔力を最大2支払う。支払量と同じ数の精霊を召喚。0なら1枚引く。',a=>{const n=pay(a,2);if(n)summon(a,'spirit',n);else draw(a,1)},'setup',['spirit','energy','summon']);
 add('summon','生贄の魔力変換','🕳️',1,S,'召喚体を最大2体生贄にする。1体につき魔力2。',a=>{mana(a,sacrifice(a,2)*2)},'payoff',['sacrifice','energy']);
 add('summon','竜の魔力炉','🐲',2,S,'魔力2を支払えるなら支払って竜2体、払えなければ竜1体を召喚。',a=>{if(a.energy>=2){pay(a,2);summon(a,'dragon',2)}else summon(a,'dragon',1)},'setup',['dragon','energy','summon']);
 add('summon','精霊の共鳴箱','📦',1,B,'精霊1体を召喚し魔力1。精霊が3体以上なら1枚引く。',a=>{summon(a,'spirit',1);mana(a,1);if(summonCount(a,'spirit')>=3)draw(a,1)},'setup',['spirit','energy','summon','draw']);
 add('summon','不死者の魔力借り','🦴',1,U,'不死者2体を召喚。自分の次ターン魔力−1。',a=>{summon(a,'undead',2);gain(a,'tax',1)},'setup',['undead','energy','summon']);
 add('summon','群れの魔力配給','🥣',1,S,'召喚種族数と同じだけ魔力（最大4）。盾3。',a=>{mana(a,Math.min(4,kinds(a)));gain(a,'shield',3)},'support',['energy','shield','summon']);
 add('summon','魔導兵の一斉掃射','🎯',2,A,'魔力を最大3支払う。5＋支払量×3＋召喚体の数×2ダメージ。',(a,b)=>{const n=pay(a,3);hit(a,b,5+n*3+summonCount(a)*2)},'payoff',['energy','attack','summon']);
 add('summon','魔神降臨の儀','😈',3,X,'残り魔力と召喚体を全て支払う。魔力×3＋召喚体×5の強制ダメージ。竜2体（召喚体を支払えなければ1体）を召喚。',(a,b)=>{const n=all(a),s=sacrifice(a,12);force(b,n*3+s*5);if(a.hp>0)summon(a,'dragon',s?2:1)},'payoff',['dragon','sacrifice','energy','force']);

 const preset=(id,name,theme,core,support,focus)=>MANA_PRESETS.push({id:'mana-'+id,name,theme,core,support,focus,note:focus});
 preset('release','全魔力の一斉放流','energy',
  ['星屑の前払い','圧縮魔導弾','貯魔の定期預金','余熱の障壁','尽きる魔弾','終端の大放流'],
  ['偶奇の魔導秤','浪費の令状','手回し発電','背水・余り火の壁','冷却弁','先駆・氷室の小動物','連撃','戦士の覚醒','集中','刻限の追い込み','余力・無利子のつけ払い','聖域','背水・無利子のつけ払い'],
  '前ターンの預金と魔力獲得で山を作り、最後の1回で残りを放流。余った魔力は盾にも変えられる。');
 preset('lifeline','命脈の魔力循環','heal',
  ['祈りの両替','魔力輸血','余力の再生','命脈の増幅','灯火の逆流','不滅の灯台'],
  ['血の貯水池','満ち足りた灯','追放・救命の空白','応急接合','吸血の刃','生命保険','白衣の小刃','毒誓・治癒の業火','逆境の盾','霜封・親切の請求書','連環・親切の請求書','圧縮魔導弾','連環・使い切りの短剣'],
  '回復のたびに魔力が戻る。魔力を癒やしに、癒やしを魔力と火力へ換え続ける。');
 preset('fortress','上限を鎧にする要塞','shield',
  ['魔力の鎧下','盾から魔力へ','前払いの要塞契約','上限を鎧にする','空杯の防壁','魔力要塞'],
  ['余力・小口の星屑','魔力封じの杭','先駆・防壁の利子','鉄壁の心得','氷の障壁','奇相・小口の星屑','背水・小口の星屑','背水・空財布の祝福','圧縮魔導弾','背水・使い切りの短剣','防御税','連撃','献納・城門の衝突','魔力反射板'],
  '魔力と盾を相互に両替し、最後は積んだ盾の一部を強制ダメージへ。魔力を空にした時の防壁も使い分ける。');
 preset('zero-cup','空杯の予言者','omen',
  ['余り火の貯蔵','放電式の補給','予兆の貯金箱','空の杯の予言','零の演算','大いなる貯蔵の解放'],
  ['連環・無利子のつけ払い','逆算の導線','残響・曇った水晶玉','摩擦発電','炉心点火','連撃','戦士の覚醒','再生の泉','鉄壁の心得','再生・使い切りの短剣','冷却弁','霜封・曇った水晶玉','連環・曇った水晶玉','攻勢の魔力還流'],
  '魔力を使い切って零の条件を満たし、蓄電と予兆を最後の放出へ。余り火は次のターンの預金にもなる。');
 preset('leverage','魔導炉の金融業','debt',
  ['前借りの魔力','凍結を燃料に','代償の魔導炉','返済の魔力','負債の魔導弾','破産宣告'],
  ['魔力税の転嫁','血印・未払いの夜明け','先駆・予算の先食い','悪徳金融','残響・使い切りの短剣','残響・空財布の祝福','冷却弁','再生の泉','再生・余剰魔力の包帯','霜封・余剰魔力の包帯','刻限の追い込み','連撃','借約・未払いの夜明け','魔力の質入れ'],
  '借金と凍結を魔力へ両替し、毎ターンの追加魔力で動く。最後は借金と魔力をまとめて精算。');
 preset('reactor','生贄魔導炉の大召喚','summon',
  ['魔力で呼ぶ小精霊','生贄の魔力変換','竜の魔力炉','群れの魔力配給','魔導兵の一斉掃射','魔神降臨の儀'],
  ['精霊の共鳴箱','不死者の魔力借り','紙の使い魔','群れの孵化場','群れの突撃','毒誓・余剰魔力の包帯','再生の泉','借約・使い切りの短剣','血印・生贄の有給休暇','聖域','毒誓・群れの数え歌','連撃','献納・使い切りの短剣'],
  '魔力で召喚体を増やし、生贄で魔力と火力へ戻す。最後に全てを支払って竜を呼ぶ。');

 const combo=(name,theme,names,note)=>MANA_COMBOS.push({name,theme,cards:names,note});
 combo('預けて、全て放つ','energy',['貯魔の定期預金','星屑の前払い','尽きる魔弾','終端の大放流'],'定期預金で次ターンの魔力を厚くし、放流は残り魔力が多いほど支払量²で伸びる。魔弾は先に使えば残り魔力を使い切れる。');
 combo('余熱を壁にして偶奇を揃える','energy',['余熱の障壁','偶奇の魔導秤','浪費の令状'],'障壁は魔力を消費しない。秤で残り魔力を整えてから盾に変えると、次の札も撃てる。');
 combo('回復が魔力を呼ぶ','heal',['命脈の増幅','祈りの両替','魔力輸血','灯火の逆流'],'増幅を置くと回復のたび魔力1。祈りは魔力1で回復し、すぐ1戻る。逆流は最後に魔力を全て癒やしと強制ダメージへ。');
 combo('灯台で溢れた命を盾に','heal',['血の貯水池','満ち足りた灯','不滅の灯台'],'先に自傷して魔力を作り、灯台で回復の超過を盾へ。HPが最大なら満ち足りた灯が魔力と盾を同時に出す。');
 combo('上限を鎧に、鎧を魔力に','shield',['上限を鎧にする','盾から魔力へ','魔力要塞'],'魔力上限が育つほど鎧が厚くなる。盾から魔力を戻して要塞に全額を回し、盾の4分の1を強制ダメージにする。');
 combo('契約で毎ターンの盾','shield',['前払いの要塞契約','魔力封じの杭','空杯の防壁','魔力反射板'],'契約でターン開始時に盾8。魔力を使い切った後の防壁は盾14。封じの杭で敵の魔力を削る。');
 combo('空にしてから占う','omen',['零の演算','空の杯の予言','余り火の貯蔵'],'魔力を使い切ると零の演算は強制8、空の杯は2枚ドロー。余り火は魔力を蓄電と予兆に貯める。');
 combo('三つの貯蔵を一撃に','omen',['逆算の導線','予兆の貯金箱','放電式の補給','大いなる貯蔵の解放'],'札を使った分だけ蓄電を作り、予兆は次の魔力へ、蓄電は即座の魔力へ。残りを全て解放の強制火力にする。');
 combo('借金から始動して精算','debt',['前借りの魔力','代償の魔導炉','返済の魔力','破産宣告'],'借金3で魔力2、炉で毎ターン魔力4と持ち越し。返済で借金を魔力へ換え、宣告は残った借金と魔力を強制ダメージにする。');
 combo('凍結と税を燃料にする','debt',['凍結を燃料に','魔力税の転嫁','魔力の質入れ'],'凍結は魔力と盾に、次ターンの魔力減は敵へ。大型札を質に入れれば貯蔵庫を開き、コスト分の追加魔力とドロー。');
 combo('生贄を魔力へ、魔力を竜へ','summon',['魔力で呼ぶ小精霊','生贄の魔力変換','竜の魔力炉','魔神降臨の儀'],'精霊を呼び、生贄で魔力へ戻し、竜を呼ぶ。降臨の儀は魔力と召喚体を全て支払って竜を再召喚する。');
 combo('種族を揃えて掃射','summon',['精霊の共鳴箱','不死者の魔力借り','群れの魔力配給','魔導兵の一斉掃射'],'種族数ぶん魔力が増える。掃射は召喚体の数も威力に加える。不死者の魔力減は次ターンの配給で補える。');

 if(cards.length-start!==MANA_CARD_COUNT)throw Error('魔力解放篇のカード登録数を確認してください');
 const names=new Set(cards.map(card=>card.name));
 for(const plan of MANA_PRESETS)for(const name of [...plan.core,...plan.support])if(!names.has(name))throw Error('魔力解放篇プリセットのカード名を確認: '+name);
 for(const guide of MANA_COMBOS)for(const name of guide.cards)if(!names.has(name))throw Error('魔力解放篇コンボのカード名を確認: '+name);
}
