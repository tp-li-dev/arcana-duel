/* 共鳴篇: 48 authored cards, appended at IDs 4000–4047.
 * Existing IDs and effects remain in their original registration order.
 * Eight distinct effects per family; these are not aspect-name variants.
 */
const CONFLUENCE_CARD_COUNT=48;
const CONFLUENCE_PRESETS=[];
const CONFLUENCE_COMBOS=[];
{
 if(cards.length!==4000)throw Error('共鳴篇の登録開始位置を確認してください');
 const start=cards.length,rarities=['normal','normal','rare','rare','epic','rare','epic','legend'];
 const add=(theme,name,icon,cost,type,desc,fx,role='support',tags=[])=>{
  const races=tags.filter(tag=>['spirit','beast','undead','machine','dragon'].includes(tag));
  N(name,icon,cost,type,desc,fx,{theme,rarity:rarities[(cards.length-start)%8],role,tags:[theme,'confluence',...tags],confluence:true,edition:'confluence',summonRaces:races,summonRace:races.length===1?races[0]:races.length?'mixed':null});
 };
 const kinds=a=>{const roster=syncSummons(a);return Object.values(roster).filter(n=>n>0).length;};
 const exactSacrifice=(a,race,n)=>sacrifice(a,Math.min(n,summonCount(a,race)),race);
 const retained=a=>wasRetained(a);
 const paidAlive=(a,n)=>{force(a,n);return a.hp>0;};

 // 4000–4007: mixed races, distinct duties and selective sacrifice.
 add('summon','異種の呼び鈴','🔔',1,S,'精霊1体と幻獣1体を召喚。',a=>{summon(a,'spirit',1);summon(a,'beast',1)},'setup',['spirit','beast']);
 add('summon','骨鉄の握手','🤝',1,D,'不死者1体と機械兵1体を召喚。盾4。',a=>{summon(a,'undead',1);summon(a,'machine',1);gain(a,'shield',4)},'setup',['undead','machine','shield']);
 add('summon','種族横断の軍旗','🚩',1,B,'自分の召喚種族数×2の集中（最大10）。2種族以上なら1枚引く。',a=>{const n=kinds(a);gain(a,'focus',n*2);if(n>=2)draw(a,1)},'support',['attack','draw']);
 add('summon','多様性の牙','🦷',1,A,'4＋自分の召喚種族数×3ダメージ（基本威力は最大19）。',(a,b)=>hit(a,b,4+kinds(a)*3),'payoff',['attack']);
 add('summon','精霊葬の返礼','💐',1,S,'精霊と不死者を各1体まで生贄。1体につきHP4回復・予兆2。2体なら捨て札1枚を回収。',a=>{const n=exactSacrifice(a,'spirit',1)+exactSacrifice(a,'undead',1);heal(a,n*4);gain(a,'omen',n*2);if(n===2)recover(a,1)},'payoff',['spirit','undead','sacrifice','heal','omen','grave']);
 add('summon','竜骨の委任状','📜',2,S,'機械兵と不死者を各1体生贄にできれば竜2体を召喚。どちらか不足なら生贄にせず盾8・1枚ドロー。',a=>{if(summonCount(a,'machine')&&summonCount(a,'undead')){exactSacrifice(a,'machine',1);exactSacrifice(a,'undead',1);summon(a,'dragon',2)}else{gain(a,'shield',8);draw(a,1)}},'payoff',['machine','undead','dragon','sacrifice','shield','draw']);
 add('summon','共生の契約','🌳',2,R,'精霊1体を召喚。以後、自分の共鳴時に盾8。共鳴は各ターン1回。',a=>{summon(a,'spirit',1);rule(a,'resonance','shield',8)},'setup',['spirit','shield','resonance','rule']);
 add('summon','五族の円卓','⭕',3,X,'各種族を1体ずつ生贄。消費した種族数×6の強制ダメージと×3のHP回復。3種族以上なら2枚引く。',(a,b)=>{let n=0;for(const race of Object.keys(SUMMON_RACES))n+=exactSacrifice(a,race,1);force(b,n*6);heal(a,n*3);if(n>=3&&a.hp>0&&b.hp>0)draw(a,2)},'payoff',['sacrifice','force','heal','draw']);

 // 4008–4015: keep individual occurrences, build exile, choose when to return.
 add('rift','明日の栞','🔖',0,B,'予兆2。この札を前ターンからキープしていたなら魔力1・盾5も得る。',a=>{gain(a,'omen',2);if(retained(a)){mana(a,1);gain(a,'shield',5)}},'setup',['retain','omen','energy','shield']);
 add('rift','預けた刃','🗡️',1,A,'6ダメージ。この札を前ターンからキープしていたなら、代わりに盾無視の13ダメージ。',(a,b)=>hit(a,b,retained(a)?13:6,retained(a)),'payoff',['retain','attack']);
 add('rift','眠らせた護符','📿',1,D,'盾8。この札を前ターンからキープしていたなら、さらに盾8・自分の凍結を3減らす。',a=>{gain(a,'shield',8);if(retained(a)){gain(a,'shield',8);spend(a,'frost',3)}},'support',['retain','shield','frost']);
 add('rift','境界の私書箱','📬',1,S,'山札の上1枚を除外。裂隙2を得て1枚引く。',a=>{mill(a,1,true);gain(a,'rift',2);draw(a,1)},'setup',['grave','draw']);
 add('rift','除外の先払い','🎟️',0,U,'先に強制3自傷。生存時、山札の上1枚を除外できたら魔力1。',a=>{if(paidAlive(a,3)&&mill(a,1,true))mana(a,1)},'setup',['blood','grave','energy']);
 add('rift','空白の貸出証','📇',1,S,'除外の最後の1枚を回収。この札を前ターンからキープしていたなら、さらに1枚回収して自分に借金4。',a=>{recover(a,1,'exile');if(retained(a)){recover(a,1,'exile');gain(a,'debt',4)}},'support',['retain','grave','debt']);
 add('rift','キープの利息','⌛',2,R,'予兆3。以後、自分の共鳴時に裂隙4。共鳴は各ターン1回。',a=>{gain(a,'omen',3);rule(a,'resonance','rift',4)},'setup',['omen','resonance','rule']);
 add('rift','頁の向こうの一閃','📖',2,X,'裂隙を最大8消費。4＋消費量×2の強制ダメージ。前ターンからこの札をキープしていたなら消費量の盾・除外1枚回収。',(a,b)=>{const n=spend(a,'rift',8);force(b,4+n*2);if(retained(a)&&a.hp>0){gain(a,'shield',n);if(b.hp>0)recover(a,1,'exile')}},'payoff',['retain','force','shield','grave']);

 // 4016–4023: transfer risk between poison and debt, then close the position.
 add('poison','毒債の小切手','🧾',0,U,'自分に毒3・借金4。1枚引く。',a=>{gain(a,'poison',3);gain(a,'debt',4);draw(a,1)},'setup',['debt','draw']);
 add('poison','菌糸の債務整理','🍄',1,S,'自分の毒を最大6消費。消費量×2の借金を減らし、消費量の毒を敵に与える。',(a,b)=>{const n=spend(a,'poison',6);spend(a,'debt',n*2);gain(b,'poison',n)},'payoff',['debt','transfer']);
 add('poison','取り立ての培地','🧫',1,D,'自分の借金を最大8消費。消費量＋4の盾を得る。消費量÷4（切り上げ）の毒を自分に付ける。',a=>{const n=spend(a,'debt',8);gain(a,'shield',n+4);gain(a,'poison',Math.ceil(n/4))},'payoff',['debt','shield']);
 add('poison','清算菌の一刺し','🪡',1,A,'自分の毒と借金を同量ずつ最大4消費。4＋消費した組数×4ダメージ。',(a,b)=>{const n=Math.min(4,a.poison,a.debt);spend(a,'poison',n);spend(a,'debt',n);hit(a,b,4+n*4)},'payoff',['debt','attack']);
 add('poison','無菌の延滞証明','💊',1,B,'以後、自分の毒ダメージを回復に変える。盾6を得て、自分に借金6。',a=>{a.antidote=1;gain(a,'shield',6);gain(a,'debt',6)},'setup',['debt','heal','shield']);
 add('poison','毒利子の返済','🪙',2,S,'自分の借金を最大12消費。消費量の半分（切り上げ）の毒を敵に与え、同じ量HP回復。',(a,b)=>{const n=Math.ceil(spend(a,'debt',12)/2);gain(b,'poison',n);heal(a,n)},'payoff',['debt','heal']);
 add('poison','滞納する薬瓶','⚗️',1,R,'以後、自分の共鳴時に自分の毒2・蓄電3。共鳴は各ターン1回。',a=>{rule(a,'resonance','poison',2);rule(a,'resonance','charge',3)},'setup',['charge','resonance','rule']);
 add('poison','解毒不能の領収書','📜',3,X,'自分の毒と借金をそれぞれ最大10消費。消費合計×2の強制ダメージ（最大40）。自分に熱4。',(a,b)=>{const n=spend(a,'poison',10)+spend(a,'debt',10);force(b,n*2);gain(a,'heat',4)},'payoff',['debt','force','heat']);

 // 4024–4031: bounded rounding costs; no accidental HP=0 integer rewrites.
 add('numeric','端数採血','🩸',0,U,'自分のHPの一の位を最大5支払う（最低1は残す）。失った量×2の盾と予兆1。',a=>{const n=setHP(a,Math.max(1,a.hp-Math.min(5,a.hp%10)));gain(a,'shield',n*2);gain(a,'omen',1)},'setup',['blood','shield','omen']);
 add('numeric','三拍子の血印','🔺',1,B,'自分のHPを3の倍数へ切り下げる（最低1）。失ったHP＋2の集中。変更後のHPが3の倍数なら1枚引く。',a=>{const n=setHP(a,Math.max(1,a.hp-a.hp%3));gain(a,'focus',n+2);if(a.hp%3===0)draw(a,1)},'setup',['blood','attack','draw']);
 add('numeric','端数を射抜く槍','🔱',1,A,'5＋敵HPの一の位のダメージ。',(a,b)=>hit(a,b,5+b.hp%10),'payoff',['attack']);
 add('numeric','九死の算盤','🧮',1,D,'自分のHPの一の位＋5の盾。使用時HPが最大の半分以下ならHP5回復も得る。',a=>{const low=a.hp<=a.max/2;gain(a,'shield',a.hp%10+5);if(low)heal(a,5)},'support',['blood','shield','heal']);
 add('numeric','奇偶の受血','🌗',1,S,'双方のHPの偶奇が同じならHP8回復・予兆2。異なるなら敵に強制7、自分のHPを1減らす（最低1）。',(a,b)=>{if(a.hp%2===b.hp%2){heal(a,8);gain(a,'omen',2)}else{force(b,7);setHP(a,Math.max(1,a.hp-1))}},'payoff',['blood','heal','omen','force']);
 add('numeric','差額を覚える傷','📐',2,R,'以後、自分がHPを失うたび集中3。設置時、強制2自傷。',a=>{rule(a,'hurt','focus',3);force(a,2)},'setup',['blood','attack','rule']);
 add('numeric','端数の輸血','🩹',1,S,'自分のHPの一の位を支払う（最低1）。実際に失った量×2だけHP回復し、1枚引く。',a=>{const n=setHP(a,Math.max(1,a.hp-a.hp%10));heal(a,n*2);draw(a,1)},'support',['blood','heal','draw']);
 add('numeric','切り捨ての返礼','✂️',2,X,'6＋このターン自分が失ったHP×2の強制ダメージ（最大30）。その後、自分のHP6回復。',(a,b)=>{force(b,6+Math.min(12,a.damageTaken)*2);heal(a,6)},'payoff',['blood','force','heal']);

 // 4032–4039: the third distinct type earns resonance after its own effect.
 add('chain','異音の導入','🎼',0,B,'集中3。使用前にこのターン共鳴済みなら盾3も得る。',a=>{gain(a,'focus',3);if(a.resonated)gain(a,'shield',3)},'setup',['attack','shield','resonance']);
 add('chain','色を変える詠唱','🎨',1,S,'直前の札がスペル以外なら2枚、最初の札かスペルの後なら1枚引く。使用前に共鳴済みなら盾4も得る。',a=>{draw(a,a.lastType&&a.lastType!==S?2:1);if(a.resonated)gain(a,'shield',4)},'support',['draw','shield','resonance']);
 add('chain','防奏のアクセント','🥁',1,D,'盾7。直前の札が攻撃なら反射5も得る。',a=>{gain(a,'shield',7);if(a.lastType===A)gain(a,'reflect',5)},'support',['shield']);
 add('chain','返歌の短剣','🎶',1,A,'直前の札が防御なら12、それ以外は6ダメージ。使用前に共鳴済みならさらに強制2。',(a,b)=>{const resonance=!!a.resonated;hit(a,b,a.lastType===D?12:6);if(resonance&&a.hp>0&&b.hp>0)force(b,2)},'payoff',['attack','force','resonance']);
 add('chain','三色の誓約','🌈',2,R,'盾5。以後、自分の共鳴時にHP4回復・蓄電4。共鳴は各ターン1回。',a=>{gain(a,'shield',5);rule(a,'resonance','heal',4);rule(a,'resonance','charge',4)},'setup',['shield','heal','charge','resonance','rule']);
 add('chain','不協和の支払い','🎭',0,U,'盾6を得て自分に凍結3。使用前にこのターン共鳴済みなら、その後凍結3を減らす。',a=>{gain(a,'shield',6);gain(a,'frost',3);if(a.resonated)spend(a,'frost',3)},'setup',['shield','frost','resonance']);
 add('chain','共鳴の余白','🎵',1,S,'使用前にこのターン共鳴済みなら2枚ドロー・蓄電3。それ以外は1枚ドロー。',a=>{const active=!!a.resonated;draw(a,active?2:1);if(active)gain(a,'charge',3)},'support',['draw','charge','resonance']);
 add('chain','合奏の終止符','🎻',2,X,'使用前にこのターン共鳴済みなら強制18ダメージ・HP4回復。それ以外は強制6ダメージ。',(a,b)=>{const active=!!a.resonated;force(b,active?18:6);if(active)heal(a,4)},'payoff',['force','heal','resonance']);

 // 4040–4047: shield, heat and charge are separate, bounded inputs and outputs.
 add('charge','盾電の接点','🔌',0,B,'盾4・蓄電2を得て、自分に熱2。',a=>{gain(a,'shield',4);gain(a,'charge',2);gain(a,'heat',2)},'setup',['shield','heat']);
 add('charge','冷却の分割払い','🧊',1,D,'自分の熱を最大6消費。消費量＋4の盾と、消費量÷2（切り捨て）の魔力。',a=>{const n=spend(a,'heat',6);gain(a,'shield',n+4);mana(a,Math.floor(n/2))},'payoff',['heat','shield','energy']);
 add('charge','装甲蓄電器','🔋',1,S,'自分の盾を最大8消費。2点につき蓄電1（切り捨て）。1枚引く。',a=>{gain(a,'charge',Math.floor(spend(a,'shield',8)/2));draw(a,1)},'setup',['shield','draw']);
 add('charge','漏電する城壁','🏰',1,D,'盾8＋現在の蓄電（加算は最大8）。自分に熱3。蓄電は消費しない。',a=>{gain(a,'shield',8+Math.min(8,a.charge));gain(a,'heat',3)},'support',['shield','heat']);
 add('charge','熱線の返済','🔥',1,A,'自分の熱を最大6消費。6＋消費量ダメージ。自分の借金を消費量だけ減らす。',(a,b)=>{const n=spend(a,'heat',6);hit(a,b,6+n);spend(a,'debt',n)},'payoff',['heat','debt','attack']);
 add('charge','絶縁する不死者','💀',1,S,'不死者1体を召喚。自分の凍結を3減らし、蓄電2。',a=>{summon(a,'undead',1);spend(a,'frost',3);gain(a,'charge',2)},'setup',['undead','summon','frost']);
 add('charge','交替式の発電契約','⚙️',2,R,'自分に熱3。以後、自分の共鳴時に蓄電5。共鳴は各ターン1回。',a=>{gain(a,'heat',3);rule(a,'resonance','charge',5)},'setup',['heat','resonance','rule']);
 add('charge','炉心の放流','🌋',3,X,'蓄電を最大12、熱を最大8消費。消費合計×2の強制ダメージ（最大40）。自分に盾8。',(a,b)=>{const n=spend(a,'charge',12)+spend(a,'heat',8);force(b,n*2);gain(a,'shield',8)},'payoff',['heat','force','shield']);

 const preset=(id,name,theme,core,support,focus)=>CONFLUENCE_PRESETS.push({id:'confluence-'+id,name,theme,core,support,focus,note:focus});
 preset('chimera','五族の共生協奏','summon',
  ['異種の呼び鈴','骨鉄の握手','多様性の牙','精霊葬の返礼','竜骨の委任状','五族の円卓'],
  ['種族横断の軍旗','共生の契約','紙の使い魔','群れの孵化場','先駆・群れの数え歌','残響・寝坊する使い魔','先駆・迷い獣の置き手紙','霜封・氷の巣箱','先駆・牙の共同債権','群れの突撃','負債の錬金術','債務の入替','冷却弁','先駆・氷室の小動物','契約更新','群狼の供物','再生の泉','神託の巣'],
  '種族を増やして火力を上げ、必要な種族だけを生贄へ。スペル・防御・攻撃で共鳴。');
 preset('vault','境界に預ける明日','rift',
  ['明日の栞','預けた刃','眠らせた護符','境界の私書箱','空白の貸出証','頁の向こうの一閃'],
  ['除外の先払い','キープの利息','小さな穴','忘却の研究所','真空斬り','隔離された借金','存在証明','裂け目の書庫','忘却のしおり','裏面の電池','穴あきの槍','先駆・開かずの書架','先駆・虚空の複写契約','忘却の製錬','記録の抹消','再生の泉','負債の錬金術','忘却の軍勢'],
  'キープした札を強化・防御・攻撃に使い分け、除外した札を必要な時に回収。');
 preset('toxic-credit','毒債の相互清算','poison',
  ['毒債の小切手','菌糸の債務整理','取り立ての培地','清算菌の一刺し','無菌の延滞証明','解毒不能の領収書'],
  ['毒利子の返済','滞納する薬瓶','猛毒中毒','毒は薬','悪徳金融','負債の錬金術','毒性爆発','毒の転売','蛇の抜け殻','解毒収入','毒の培養','貸付窓口','返済準備','債務の入替','感染証明','菌糸の保管庫','冷却弁','落雷請求書'],
  '毒と借金を相互変換し、返済と攻撃を同時に行う。毒の回復化を早めに準備。');
 preset('scar-arithmetic','傷と端数の算術師','numeric',
  ['端数採血','三拍子の血印','端数を射抜く槍','九死の算盤','端数の輸血','切り捨ての返礼'],
  ['奇偶の受血','差額を覚える傷','生命保険','血判の契約','応急接合','吸血の刃','剰余の剣','桁和の針','再生の泉','逆境の盾','三拍子の守り','対称な傷','素数裁判','先駆・傷跡の通行料','先駆・血の小舟','不死鳥','損失繰越','損害賠償'],
  'HPを少しずつ調整し、自傷の履歴と集中を打点へ。端数の輸血で立て直す。');
 preset('orchestra','三色共鳴の楽団','chain',
  ['異音の導入','色を変える詠唱','防奏のアクセント','返歌の短剣','共鳴の余白','合奏の終止符'],
  ['三色の誓約','不協和の支払い','口火の一撃','階段の魔術','同音異義','二手目の盾','幕間の呼吸','繋ぎの詠唱','連鎖反応','終章の連弾','連撃','戦士の覚醒','逆送電','落雷請求書','感電マッサージ','冷却発電機','空っぽの王','再生の泉'],
  '異なる3種類で共鳴を作り、追加の魔力とドローを使って余白・終止符へつなぐ。');
 preset('induction','逆炉の循環工房','charge',
  ['盾電の接点','冷却の分割払い','装甲蓄電器','漏電する城壁','熱線の返済','炉心の放流'],
  ['絶縁する不死者','交替式の発電契約','手回し発電','漏電契約','炉心点火','冷却弁','逆送電','落雷請求書','電磁装甲','磁気回収','感電マッサージ','摩擦発電','熱交換器','火種の手紙','熱暴走','負債の錬金術','再生の泉','連撃'],
  '盾を蓄電へ、熱を魔力へ。資源を残すか放流するか選び、3種類の使用で共鳴。');

 const combo=(name,theme,names,note)=>CONFLUENCE_COMBOS.push({name,theme,cards:names,note});
 combo('四族から鳴らす共鳴','summon',['異種の呼び鈴','骨鉄の握手','種族横断の軍旗','多様性の牙'],'スペル→防御→強化の3種類で共鳴。4種族の軍旗は集中8を作り、多様性の牙へつながる。');
 combo('骨鉄から竜への委任','summon',['骨鉄の握手','竜骨の委任状','五族の円卓'],'不死者と機械兵を竜へ交換。不死者の生贄では裂隙2・盾2も得る。円卓は種族を増やしてから。');
 combo('眠らせた刃の解禁','rift',['明日の栞','境界の私書箱','預けた刃'],'栞と刃を前ターンからキープ。強化→スペル→攻撃で共鳴し、刃は盾無視13になる。');
 combo('除外を翌日の手札へ','rift',['除外の先払い','境界の私書箱','空白の貸出証','頁の向こうの一閃'],'先に除外と裂隙を作る。貸出証・一閃はキープすると追加効果がある。貸出証の借金4は別の札で処理。');
 combo('借金を毒で相殺','poison',['毒債の小切手','菌糸の債務整理','取り立ての培地'],'小切手の毒3で借金4を清算し、敵へ毒3。次に新たな借金を盾へ変えると毒が再び戻る。');
 combo('二つの代償を一枚に','poison',['無菌の延滞証明','毒債の小切手','解毒不能の領収書'],'毒の回復化を用意して借金と毒を蓄積。領収書は両方を最大10ずつ消費して最大40の強制火力。');
 combo('小さな痛みを集中へ','numeric',['差額を覚える傷','端数採血','三拍子の血印','端数を射抜く槍'],'HPを少し削るたび集中3。三拍子でさらに集中を得てから槍へ。HPの端数が0なら採血では自傷しない。');
 combo('輸血しても傷は残る','numeric',['生命保険','端数の輸血','切り捨ての返礼'],'輸血の自傷で盾を得て、HPは回復。このターンのHP損失記録は残り、返礼の打点になる。');
 combo('三色からの終止符','chain',['異音の導入','防奏のアクセント','返歌の短剣','合奏の終止符'],'強化→防御→攻撃で共鳴。共鳴は短剣の本体が終わった後に発動するので、追加強制2は次の使用から。');
 combo('共鳴後の蓄電合奏','chain',['三色の誓約','異音の導入','防奏のアクセント','共鳴の余白'],'法則→強化→防御で共鳴し、誓約の回復と蓄電も発動。共鳴後の余白は2枚引いて蓄電3。');
 combo('盾と熱の再投資','charge',['盾電の接点','冷却の分割払い','装甲蓄電器'],'強化→防御→スペルで共鳴。接点の熱を冷却で魔力に戻し、盾を蓄電に換えて次の札を引く。');
 combo('借金を返して炉心放流','charge',['炉心点火','熱線の返済','漏電する城壁','炉心の放流'],'点火の熱で攻撃と借金返済。城壁は蓄電を消費せず盾を作るので、残した蓄電と熱を最後に放流。');
 if(cards.length-start!==CONFLUENCE_CARD_COUNT)throw Error('共鳴篇のカード登録数を確認してください');
 const names=new Set(cards.map(card=>card.name));
 for(const plan of CONFLUENCE_PRESETS)for(const name of [...plan.core,...plan.support])if(!names.has(name))throw Error('共鳴篇プリセットのカード名を確認: '+name);
 for(const guide of CONFLUENCE_COMBOS)for(const name of guide.cards)if(!names.has(name))throw Error('共鳴篇コンボのカード名を確認: '+name);
}
