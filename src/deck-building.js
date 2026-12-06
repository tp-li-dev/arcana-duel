/* Curated, reproducible deck recipes. Card IDs are resolved from the stable catalog.
 * A theme is not sufficient compatibility: every recipe includes its resource
 * producers, an outlet for the drawback, and a way to finish the opponent.
 * Random builds vary this reviewed list, never the entire 4,000-card catalog.
 */
const DECK_PLANS = Object.freeze({
 poison: {
  focus:'毒を育てて強制攻撃。解毒と転売で自傷を処理。',
  essential:['毒は薬','猛毒中毒','毒性爆発','毒の転売'],
  support:['毒の培養','蛇の抜け殻','解毒収入','微量投与','感染爆発','毒液採取','菌糸の保管庫','万毒帰一','流行の連鎖','毒見の杯','汚染装甲','感染証明','腐食の針','毒の呪印','先駆・培養の注ぎ足し','連環・毒瓶の割賦','先駆・毒素検査','残響・味覚の共有','余力・神経毒の拡散','城塞・毒煙幕','連環・培養の注ぎ足し','先駆・蛇毒の余韻','解毒拒否','余剰生命','再生の泉']
 },
 debt: {
  focus:'借金で魔力を増やし、返済前に移転・盾・召喚へ。',
  essential:['悪徳金融','債務の入替','負債の錬金術','債権譲渡'],
  support:['貸付窓口','返済準備','債権担保召喚','延滞の盾','免責特約','連鎖倒産','赤字帳簿','取り立て委託','利息だけ払う','先駆・与信照会','連環・未払いの夜明け','先駆・抵当権の刃','城塞・免債の返礼','先駆・利息の分解','冷却弁','熱交換器','余力・溶けた小銭','先駆・最後の貸し手','取り立ての針','寒波融資','死の借金','連帯保証','債務粉砕','熟成・与信照会','再生の泉','聖域']
 },
 blood: {
  focus:'自傷の記録を火力へ。保険・回復・巻き戻しで生還。',
  essential:['生命保険','損失繰越','損害賠償','吸血の刃'],
  support:['血の税金','人体錬成','血の供物','応急接合','血判の契約','採血契約','逆境の盾','記憶の巻き戻し','再生の泉','生還の証','傷口の複写','被虐の祝福','先駆・傷跡の通行料','再生・傷口の数え歌','残響・失血の反転写本','負傷者の反乱','不死鳥','傷の勲章','満身創痍','先駆・血の小舟','傷口の防壁','瀕死の着想','精霊の加護','傷跡収集','感電マッサージ','連撃']
 },
 bomb: {
  focus:'爆弾を送りつけて起爆。自分の爆弾は解体して魔力へ。',
  essential:['爆弾郵便','爆弾解体','計時装置','爆薬売却'],
  support:['時限爆弾','導火線の種','地雷原の招待','起爆剤','秒針の支配','爆薬密輸','連鎖点火','信管の切断','防爆シート','先駆・導火線の読み合わせ','連環・運命の時差爆破','魔力の逆流','先駆・空砲の礼儀','残響・空砲の礼儀','先駆・不発の祈り','冷却弁','熱誘導ミサイル','火種の手紙','熱交換器','火薬の配当','先駆・黒煙の包帯','残響・振動式点火','先駆・曇った水晶玉','城塞・時限式の護符','連環・爆音の召喚陣','再生の泉']
 },
 shield: {
  focus:'盾を増やし、攻撃力・強制攻撃へ転換。借金も清算。',
  essential:['盾の処刑','攻守逆転','負債の錬金術','連撃'],
  support:['鉄壁の心得','守勢の刃','盾の補修','紙の要塞','借り物の鎧','守護の記録','要塞の心臓','防具の換金','城壁の召喚','盾の贈り物','防御税','破城の徴税','棘の折返し','装甲鋳造','先駆・贈答用の要塞','城塞・門番の卵','城塞・曲がった胸当て','先駆・城壁の検算','残響・贈答用の要塞','砕けた誓約','鎧の脱皮','聖域','角を削る','反射結界','連環・装甲の頭金','債務の入替','連環・城壁の検算']
 },
 grave: {
  focus:'廃棄と除外を火力へ。回収札と返済札で循環を保つ。',
  essential:['墓地の巨人','忘却の軍勢','負債の錬金術','忘れ物の捜索'],
  support:['廃棄物発電','整理整頓','墓地の整流','記録の抹消','空腹の悪魔','供養の火','埋葬の盾','骨の積み木','廃棄の詩','炭化の斧','忘却の製錬','墓守の手','忘却王の戴冠','先駆・落丁した案内書','連環・墓地の質入れ','熟成・最後の頁を食む獣','追憶の帰還','債務の入替','先駆・失われた索引','失われた地図','空白の書','墓標の再録','禁書の焼却','忘却の研究所','裂け目の書庫','真空斬り','連環・死者の換金所']
 },
 chain: {
  focus:'軽い札とドローで連鎖を伸ばし、多段攻撃で決着。',
  essential:['口火の一撃','階段の魔術','同音異義','戦士の覚醒'],
  support:['連撃','連鎖反応','繋ぎの詠唱','幕間の呼吸','色違いの合図','終章の連弾','百花の手順','空っぽの王','締めの句点','二手目の盾','集中','最初の嘘','先駆・未完の導入','連環・安い札の余韻','残響・攻勢の休符','先駆・一筆書きの盾','連環・防御のあとさき','刻限の追い込み','連筆の刻印','安価な追撃','組曲の指揮','先駆・下降音階の扉','連環・下降音階の扉','一筆書き','三歩の助走','再生の泉','未来の横領']
 },
 heal: {
  focus:'回復を蓄電・火力・盾へ変える。毒と借金の出口も用意。',
  essential:['毒は薬','白衣の小刃','負債の錬金術','落雷請求書'],
  support:['余剰生命','再生の泉','余白の慈悲','過充電の心臓','神託の巣','温存の術','聖なる逆療法','傷の縫合','投薬周期','救護の分岐','苦いシロップ','過剰投薬','冷却弁','天使の副作用','解毒拒否','薬代の立替','先駆・無傷の着想','残響・薬湯の発電','再生・成長痛の温室','連環・傷のない鎧','精霊の加護','不死鳥','逆送電','群れの突撃','先駆・生き返らない葬送','連環・治癒の業火','先駆・免疫の楽譜']
 },
 heat: {
  focus:'発熱で加速し、熱を火力へ。冷却と回収で次の波を作る。',
  essential:['炉心点火','冷却弁','熱交換器','余熱ナイフ'],
  support:['火種の手紙','熱暴走','灼熱の押し売り','焼き直し','溶鉱鎧','燃料は我が身','熱誘導ミサイル','蒸気タービン','星を燃やす炉','先駆・鍛冶場の健康法','焼却炉の呼吸','灰からの産声','先駆・冷たい燃料','連環・赤熱のしおり','熟成・燃え尽きない星屑','先駆・復熱の誓約','残響・換気扇の逆風','連環・溶岩の貸金庫','融解会計','余力・溶けた小銭','落雷請求書','再生の泉','熱傷発電','逆送電','城塞・焦げ付きの防具','連環・逆噴射の演算']
 },
 frost: {
  focus:'凍結で魔力を前借りし、敵へ転送。凍結量を打点に変える。',
  essential:['氷漬けの前借り','冷凍郵便','冷却発電機','氷河の圧力'],
  support:['氷菓の契約','霜の針','雪解け水','凍傷の知識','氷床展開','氷上の踏み込み','凍結決算','氷の身代わり','永久凍土の王','寒波融資','霜封・氷の巣箱','先駆・氷室の小動物','先駆・曇った水晶玉','連環・氷河の延滞金','熟成・春を拒む天秤','先駆・凍結標本の観察','残響・雪解けの送金','先駆・絶対零度の手前','残響・霜焼けの針金','先駆・結晶の預言','連環・群れの数え歌','群れの突撃','再生の泉','保存食の魔術','冬眠資本','落雷請求書']
 },
 charge: {
  focus:'無料の発電と継続充電。蓄電を魔力・防御・大打点へ。',
  essential:['手回し発電','漏電契約','逆送電','落雷請求書'],
  support:['放電針','電磁装甲','摩擦発電','磁気回収','感電マッサージ','雷鳴の連結','雷神の停電','予備電源','短絡思考','雷の貯金箱','過充電の心臓','連撃','圧電の誓い','先駆・湿った配電盤','余力・静電気の手袋','連環・充電の見切り品','先駆・電池の質屋','余白の慈悲','熟成・永久機関の一秒','先駆・余剰電力の契約','負債の錬金術','再生の泉','電池泥棒','電磁砲の反動','先駆・電流の目盛り','余力・小口の星屑']
 },
 omen: {
  focus:'ドローで予兆を積み、借金・眷属・強制火力を使い分ける。',
  essential:['予言者の手記','路地裏の占い','運命の針','未確定の請求'],
  support:['星読みの休息','分岐する未来','悪夢の実体化','最悪の予報','運命の改稿','奇数の予言','偶数の予言','予言の代償','未来の担保','天気予報改竄','予言の自己成就','不吉な処分','悪夢の返品','先駆・朝刊の誤報','先駆・未来の虫眼鏡','連環・星読みの古書','熟成・外れた終末予言','先駆・占い師の釣り銭','群れの突撃','熟成・星屑の孵化予報','残響・曇った水晶玉','毒は薬','負債の錬金術','再生の泉','先駆・予言の余白','熟成・世界の裏面印刷']
 },
 summon: {
  focus:'召喚を継続補充。群れの打点と生贄の決定打を両立。',
  essential:['紙の使い魔','群れの孵化場','群れの突撃','負債の錬金術'],
  support:['契約更新','餌は手札','命の小分け','傭兵未払い','群狼の供物','百鬼の夜明け','小さな発電所','使い魔の献身','使い魔の救護','債権譲渡','先駆・群れの数え歌','残響・群れの数え歌','先駆・餌代の前借り','連環・鳴き声の保証人','熟成・百獣の一つの影','神託の巣','先駆・成長痛の温室','餌不足の進化','葬送の卵','先駆・迷い獣の置き手紙','連環・獣骨の筆記具','真空斬り','再生の泉','連環・毒袋の雛','病原の群れ','毒は薬']
 },
 rift: {
  focus:'除外で裂隙を作り、貫通火力へ。借金清算と回収で継続。',
  essential:['小さな穴','忘却の研究所','真空斬り','隔離された借金'],
  support:['穴掘りの代償','裂け目の書庫','穴あきの槍','記憶の燃料','裏面の電池','空白の終着点','裏側の避難所','存在証明','忘却のしおり','忘却の軍勢','記録の抹消','忘却の製錬','次元の仕送り','存在の差し押さえ','先駆・割れた方位磁針','先駆・開かずの書架','先駆・虚無のつり銭','連環・隔壁の向こうの刃','熟成・世界の裏面印刷','先駆・虚空の複写契約','残響・亀裂の縫合糸','先駆・傷んだ帰還符','連環・異界の抵当流れ','再生の泉','過去を食う門','空腹の悪魔','隠れた出入口']
 },
 numeric: {
  focus:'HPの割り算と端数を利用。安定した小打点で最後まで削る。',
  essential:['逆数の呪い','小数点の悪魔','桁和の針','剰余の剣'],
  support:['端数切り捨て','強制終了','素数裁判','奇数禁止令','対称な傷','三拍子の守り','偶奇の握手','最大公約の盾','端数の配当','幸運の七','素数の貯蓄','先駆・桁送りの手紙','城塞・偶数の救急箱','先駆・奇数の抜け道','残響・差分の包帯','連環・剰余の請求書','先駆・三分割の誓い','熟成・左右対称の痛み','熟成・整数だけの終末','先駆・素数の夕食','再生の泉','負債の錬金術','星読みの休息','奇跡の端数','健康税','吸血の刃']
 },
 energy: {
  focus:'魔力を増やして打点へ変換。使い切りと税金の回収を連鎖。',
  essential:['魔力の逆流','赤字の買い物','浪費の美学','負債の錬金術'],
  support:['空財布の魔術','小銭の刃','余り火','刻限の追い込み','ゼロ除算','未使用の防壁','魔力破産宣言','逆張り投資','強制節約','未来の横領','廃棄物発電','先駆・無利子のつけ払い','連環・使い切りの短剣','先駆・空財布の祝福','連環・空財布の祝福','先駆・余剰魔力の包帯','余力・小口の星屑','冷却弁','熟成・全財産の流星雨','元気の配当','赤字決算砲','連環・無利子のつけ払い','カード利用明細','魔力解放','再生の泉','空っぽの王','命で釣銭']
 },
 'summon-spirit': {
  race:'spirit', focus:'精霊を増やして回復と予兆を獲得。生贄や予言で決着。',
  essential:['連環・寝坊する使い魔','先駆・群れの数え歌','神託の巣','未確定の請求'],
  support:['残響・寝坊する使い魔','残響・群れの数え歌','群れの突撃','魔力の逆流','余剰生命','毒は薬','群狼の供物','運命の針','先駆・生贄の有給休暇','熟成・百獣の一つの影','最悪の予報','先駆・無傷の着想','先駆・成長痛の温室','連環・群れの数え歌','過充電の心臓','落雷請求書','余力・寝坊する使い魔','神託の巣','城塞・群れの数え歌','連環・成長痛の温室','再生の泉','先駆・未来の虫眼鏡','紙の使い魔','運命の改稿','先駆・免疫の楽譜']
 },
 'summon-beast': {
  race:'beast', focus:'幻獣を絶やさず攻め、竜への進化と一斉生贄を使い分ける。',
  essential:['紙の使い魔','群れの孵化場','群れの突撃','負債の錬金術'],
  support:['傭兵未払い','契約更新','群狼の供物','先駆・群れの数え歌','連環・餌代の前借り','残響・毒袋の雛','餌は手札','命の小分け','毒は薬','小さな発電所','債権譲渡','熟成・百獣の一つの影','使い魔の献身','連環・進化を急ぐ標本','残響・餌代の前借り','百鬼の夜明け','先駆・鳴き声の保証人','先駆・進化を急ぐ標本','先駆・成長痛の温室','病原の群れ','再生の泉','連環・群れの数え歌','冷却弁','熱交換器','使い魔の救護','餌不足の進化']
 },
 'summon-undead': {
  race:'undead', focus:'不死者を生贄にして裂隙・盾・回収を同時に得る。',
  essential:['連環・迷い獣の置き手紙','残響・迷い獣の置き手紙','真空斬り','負債の錬金術'],
  support:['先駆・獣骨の筆記具','穴あきの槍','熟成・迷い獣の置き手紙','群れの突撃','使い魔の献身','小さな発電所','群狼の供物','裏面の電池','存在証明','先駆・隔壁の向こうの刃','先駆・群れの数え歌','空白の終着点','隔離された借金','余力・迷い獣の置き手紙','残響・獣骨の筆記具','熟成・百獣の一つの影','先駆・虚空の複写契約','先駆・開かずの書架','城塞・迷い獣の置き手紙','城塞・獣骨の筆記具','再生の泉','先駆・亀裂の縫合糸','契約更新','紙の使い魔','裏側の避難所','余力・獣骨の筆記具']
 },
 'summon-machine': {
  race:'machine', focus:'凍結を機械兵へ変え、毎ターンの盾を強制火力に転換。',
  essential:['氷漬けの前借り','氷菓の契約','残響・氷の巣箱','盾の処刑'],
  support:['霜封・群れの数え歌','霜封・氷室の小動物','連環・氷の巣箱','攻守逆転','連撃','先駆・氷の巣箱','城塞・契約獣の再定義','先駆・契約獣の再定義','電磁装甲','逆送電','落雷請求書','霜封・氷上の契約印','氷床展開','霜封・群れの数え歌','先駆・群れの数え歌','群れの突撃','氷上の踏み込み','余力・氷の巣箱','城塞・氷の巣箱','感電マッサージ','霜封・湿った配電盤','先駆・余剰電力の契約','負債の錬金術','群狼の供物','再生の泉','霜封・凍結標本の観察']
 },
 'summon-dragon': {
  race:'dragon', focus:'竜の高火力を維持。借金は移転し、熱は追加攻撃へ。',
  essential:['連環・牙の共同債権','債務の入替','負債の錬金術','冷却弁'],
  support:['残響・牙の共同債権','熱交換器','群れの突撃','債権譲渡','灼熱の押し売り','先駆・群れの数え歌','先駆・利息の分解','熱暴走','先駆・餌代の前借り','残響・群れの数え歌','霜封・牙の共同債権','余熱ナイフ','群狼の供物','熟成・百獣の一つの影','先駆・鍛冶場の健康法','余力・牙の共同債権','先駆・進化を急ぐ標本','紙の使い魔','連環・免債の返礼','再生の泉','群れの孵化場','余力・餌代の前借り','先駆・火種の分配','星を燃やす炉','契約更新','熱誘導ミサイル']
 }
});

// 血の税金 is already in the starting deck. Retain its high-HP finisher instead
// of silently downgrading every themed recipe by removing that decisive tool.
// Other signature finishers remain in their own themes, including numeric HP rewrites.
const DECK_COMMON_ENGINE=Object.freeze(['魔力吸収','星の契約','時間停止','血の税金','未来の横領']);
// Safe, initially owned fallback cards. No HP reset, suicide gamble, random
// drawback contract or unrelated resource spender can enter as random filler.
const DECK_SAFE_FALLBACK=Object.freeze(['魔力吸収','星の契約','時間停止','鉄壁の心得','戦士の覚醒','連撃','集中','再生の泉','未来の横領','呪縛','破滅の刻印','聖域','氷の障壁','反射結界','吸血の刃','精霊の加護','不死鳥','浄化','隕石召喚','貫通槍','雷鳴','竜の咆哮','炎の斬撃','月の癒し','処刑','防御税','強欲の罰','毒の呪印','解呪','魔力解放','強制節約','廃棄物発電','空っぽの王','墓地の巨人','小数点の悪魔','強制終了','奇数禁止令','素数裁判','健康税','恩を仇で返す','端数切り捨て','奇跡の端数','手札ルーレット','手札没収']);

function deckPlanFor(theme,coreNames=[]){
 const confluence=[...(typeof CONFLUENCE_PRESETS==='undefined'?[]:CONFLUENCE_PRESETS),...(typeof MANA_PRESETS==='undefined'?[]:MANA_PRESETS),...(typeof FACTION_PRESETS==='undefined'?[]:FACTION_PRESETS)].find(preset=>preset.core.length===6&&preset.core.every(name=>coreNames.includes(name)));
 if(confluence)return {key:confluence.id,theme:confluence.theme,race:null,focus:confluence.focus,note:confluence.note,essential:[...confluence.core],support:[...confluence.support]};
 const names=new Set(coreNames),racePreset=typeof EXPANSION_PRESETS!=='undefined'?EXPANSION_PRESETS.find(preset=>preset.race&&preset.core.every(name=>names.has(name))):null;
 const key=racePreset?'summon-'+racePreset.race:DECK_PLANS[theme]?theme:'chain',plan=DECK_PLANS[key];
 return {key,theme:THEMES[theme]?theme:'chain',race:plan.race||null,focus:plan.focus,note:plan.focus,essential:[...plan.essential],support:[...plan.support]};
}

function strategicNameMap(){return new Map(cards.map(card=>[card.name,card]));}
function strategicDeckBuild(theme,coreNames,count,allowed,random,options={}){
 const plan=deckPlanFor(theme,coreNames),byName=strategicNameMap(),ids=[],limit=clamp(count,20,40);
 const add=name=>{const card=byName.get(name);if(card&&allowed(card)&&!ids.includes(card.id)&&ids.length<limit)ids.push(card.id);};
 for(const name of coreNames)add(name);
 for(const name of plan.essential)add(name);
 for(const name of DECK_COMMON_ENGINE)add(name);
 // Keep the first two theme support slots as a stable secondary combo. Optional
 // variety is confined to the remaining reviewed support cards, not anchors.
 let support=[...plan.support];
 if(options.randomized){const fixed=support.splice(0,2);support=fixed.concat(randomize(support,random));}
 for(const name of support)add(name);
 const fallback=options.randomized?DECK_SAFE_FALLBACK.slice(0,4).concat(randomize(DECK_SAFE_FALLBACK.slice(4),random)):DECK_SAFE_FALLBACK;
 for(const name of fallback)add(name);
 // Automatic builds only: swap stuck cards for starters so dependent cards are not dead draws.
 // Fixed starter-kit recipes call this without `repair`, so granted kits never change.
 if(options.repair&&typeof repairDeckPrereqs==='function'&&ids.length>=20){
  const locked=new Set();
  for(const name of [...coreNames,...plan.essential,...DECK_COMMON_ENGINE]){const card=byName.get(name);if(card)locked.add(card.id);}
  return [...repairDeckPrereqs(ids,{allowed,locked,random:options.randomized?random:null})];
 }
 return ids;
}

function buildStrategicDeck(theme,coreNames=[],count=24,ownedOnly=false,random=secureRandom,maxId=cards.length,options={}){
 const owned=new Set(profile?.owned||[]),max=Number.isFinite(maxId)?Math.max(0,maxId):cards.length;
 return strategicDeckBuild(theme,coreNames,count,card=>card.id<max&&(!ownedOnly||owned.has(card.id)),random,{repair:true,...options});
}

// Revision 2 recipe: the first twenty-four cards of the plan in list order. Kept as the fallback and as the
// reference the revision-3 kits are measured against (scripts/starter-kits.cjs --variant=legacy).
function legacyStarterKitRecipe(coreIds,theme){
 const recipe=strategicDeckBuild(theme,coreIds.map(id=>cards[id].name),24,()=>true,()=>0);
 if(recipe.length!==24)throw Error('構築セットのレシピを確認してください');
 return recipe;
}
// Revision 3 recipes are fixed card lists (src/starter-kit-recipes.js, generated). A list is matched by kit id, or by
// its six core cards when the id is not known. Anything that does not resolve to 24 distinct existing cards that
// include every core card is ignored, so a stale list can never hand out a broken kit.
let starterKitRecipeNameIndex=null;
function starterKitRecipeIds(coreIds,kitId){
 if(typeof STARTER_KIT_RECIPES==='undefined')return null;
 if(!starterKitRecipeNameIndex||starterKitRecipeNameIndex.size!==cards.length)starterKitRecipeNameIndex=new Map(cards.map(card=>[card.name,card.id]));
 const resolve=names=>{const ids=names.map(name=>starterKitRecipeNameIndex.get(name));return ids.length===24&&new Set(ids).size===24&&ids.every(id=>Number.isInteger(id)&&cards[id])&&coreIds.every(id=>ids.includes(id))?ids:null;};
 if(typeof kitId==='string'&&Object.hasOwn(STARTER_KIT_RECIPES,kitId))return resolve(STARTER_KIT_RECIPES[kitId]);
 const coreNames=coreIds.map(id=>cards[id].name);
 for(const names of Object.values(STARTER_KIT_RECIPES))if(coreNames.every((name,i)=>names[i]===name))return resolve(names);
 return null;
}
function buildStarterKitRecipe(coreIds,theme,kitId){
 if(!Array.isArray(coreIds)||coreIds.some(id=>!Number.isInteger(id)||!cards[id]))throw Error('構築セットのカードを確認してください');
 return starterKitRecipeIds(coreIds,kitId)||legacyStarterKitRecipe(coreIds,theme);
}

function buildStrategicStarterDeck(coreIds,theme){
 const permitted=new Set([...(profile?.owned||[]),...coreIds]);
 const deck=strategicDeckBuild(theme,coreIds.map(id=>cards[id]?.name).filter(Boolean),24,card=>permitted.has(card.id),()=>0);
 if(deck.length!==24)throw Error('構築済みデッキに必要なカードがありません');
 return deck;
}

// Advanced recipes are optional drafts (not free starter-kit grants). They use
// stable existing IDs via unique names; trial works before collecting every LR.
const LR_MANA_ENGINE=Object.freeze(['貯魔の定期預金','代償の魔導炉','魔力の種火','湧き水の一口','未来の横領','魔力吸収','時間停止','星の契約','魔力の質入れ','満ち足りた灯']);
const LR_DECK_PRESETS=Object.freeze([
 {id:'lr-arcane',name:'LR・魔力の超臨界炉',theme:'energy',note:'魔力を貯め、必要な分だけ放出する。終焉と大聖樹を切り札にする。',extra:['魔力の終焉','命の大聖樹','魔力の大爆発','終端の大放流','尽きる魔弾','魔力要塞','余熱の障壁','命脈の増幅','前借りの魔力','放電式の補給','先駆・無傷の着想','余力・傷のない鎧','祈りの両替','返済の魔力']},
 {id:'lr-fiend',name:'LR・邪神の大降臨',theme:'fiend',note:'罪と借金を蓄え、邪神の顕現へ。持ち越し魔力で高コスト札を降臨させる。',extra:['邪神の大降臨','邪神の顕現','腐毒の聖餐','罪の刻印','深く刻む罪','呪詛の共鳴','罪の錬成','軽減への変換','罪の回帰','呪詛の転写','腐れた杯','罪人の断罪','血の税金','返済の魔力']},
 {id:'lr-slayer',name:'LR・神殺しの終審',theme:'slayer',note:'敵の罪を刻み、守りを剥ぎ、終審の神罰と極光で締める。',extra:['終審の神罰','剥奪の極光','竜王の審判','罪の印','罪の烙印','神の名札','神罰の鐘','軽減の亀裂','神喰いの一撃','神威断ち','神殺しの鉄鎖','白炎の矢','血の税金','神罰の後の壁']},
 {id:'lr-life',name:'LR・生命神の奇跡',theme:'heal',note:'回復と蓄電から魔力を作り、命の大聖樹・魔力の終焉で逆転。最高神・神域と好相性。',extra:['命の大聖樹','魔力の終焉','生命の大循環','命脈の増幅','祈りの両替','終端の大放流','血の税金','先駆・免疫の楽譜','再生・成長痛の温室','余力・電磁吸血','熟成・余剰生命の苗床','城塞・鎮痛剤の後払い','余力・傷のない鎧','背水・死を癒す聖杯']}
].map(d=>Object.freeze({...d,core:Object.freeze(d.extra.slice(0,6)),recipe:Object.freeze([...d.extra,...LR_MANA_ENGINE]),extra:undefined})));
function lrDeckRecipe(id){
 const preset=LR_DECK_PRESETS.find(d=>d.id===id);if(!preset)return null;
 const names=new Map(cards.map(c=>[c.name,c.id])),ids=preset.recipe.map(n=>names.get(n));
 if(ids.length!==24||new Set(ids).size!==24||ids.some(i=>!Number.isInteger(i)))throw Error('LR構築の定義を確認してください: '+id);
 return ids;
}
