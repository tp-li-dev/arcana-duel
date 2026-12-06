/* 百花繚乱篇 cards-w-gen-4 (汎用): 100 cards, edition 'wave'.
 * 焦点: 召喚（精霊/幻獣/不死者/機械兵/竜を均等に。召喚しながら効果・種族シナジー）。
 * 18テーマ（poison/debt/fiend/bomb/blood/frost/charge/rift/numeric/energy/summon/omen/heat/shield/grave/chain/heal/slayer）に散らす。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic(LR) 5。
 * 可変値はすべて上限を説明文に明記（Math.min か spend の上限引数）。固定ダメージ最大120、通常攻撃上限を明記。
 * 新ヘルパー・新状態フィールド・再帰は使わない。種別は A/D/S/X のみ（U は使わない）。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- summon (召喚) 6 ----
 add('summon','幻獣の卵','🥚',1,S,'幻獣を1体召喚する。眷属が4体以上なら盾2を得る。',(a,b)=>{summon(a,'beast',1);if(summonCount(a)>=4)gain(a,'shield',2);},'normal','setup',['summon','beast']);
 add('summon','精霊の灯火','🕯️',2,S,'精霊を2体召喚し、精霊1体につきHP1回復（最大4回復）。',(a,b)=>{summon(a,'spirit',2);heal(a,Math.min(summonCount(a,'spirit'),4));},'normal','setup',['summon','spirit']);
 add('summon','機械兵の組立','⚙️',3,S,'機械兵を2体召喚する。機械兵1体につき盾2を得る（最大12体まで）。',(a,b)=>{summon(a,'machine',2);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*2);},'rare','setup',['summon','machine']);
 add('summon','死者の列','💀',4,S,'不死者を3体召喚する。不死者を1体生贄にし、敵に罪3を刻む。',(a,b)=>{summon(a,'undead',3);if(sacrifice(a,1,'undead'))gain(b,'sin',3);},'epic','payoff',['summon','undead']);
 add('summon','群れの誓約','📣',5,S,'精霊・幻獣・不死者・機械兵を各1体ずつ召喚する。眷属総数×2のHPを回復（最大24）。',(a,b)=>{for(const r of ['spirit','beast','undead','machine'])summon(a,r,1);heal(a,Math.min(summonCount(a),12)*2);},'epic','engine',['summon','mixed']);
 add('summon','竜群の号令','🐲',6,S,'竜を3体召喚し、竜1体につき固定3ダメージ（最大36）。自分の熱を竜の数だけ得る。',(a,b)=>{summon(a,'dragon',3);const n=Math.min(summonCount(a,'dragon'),12);force(b,n*3);gain(a,'heat',n);},'legend','payoff',['summon','dragon']);

 // ---- omen (予兆) 6 ----
 add('omen','微かな前兆','🔮',0,S,'予兆を2得て、1枚引く。',(a,b)=>{gain(a,'omen',2);draw(a,1);},'normal','setup',['omen']);
 add('omen','予兆の矢・改','🏹',2,A,'予兆を最大6消費し、通常4ダメージに消費量1ごとの追加1ダメージを加える。',(a,b)=>{const k=spend(a,'omen',6);hit(a,b,4+k);},'normal','payoff',['omen','attack']);
 add('omen','予言の守り','🛡️',3,D,'予兆1につき盾2を得る（予兆は最大10まで数える）。予兆は消費しない。',(a,b)=>{gain(a,'shield',Math.min(a.omen||0,10)*2);},'rare','defense',['omen','shield']);
 add('omen','星読みの夜','🌠',4,S,'予兆を5得る。敵の予兆を最大20消費し、消費量×2の固定ダメージ（最大40）。',(a,b)=>{gain(a,'omen',5);force(b,spend(b,'omen',20)*2);},'epic','payoff',['omen','force']);
 add('omen','精霊の予言','🧚',3,S,'精霊を2体召喚し、予兆を精霊の数だけ得る（精霊は最大12体まで）。',(a,b)=>{summon(a,'spirit',2);gain(a,'omen',Math.min(summonCount(a,'spirit'),12));},'epic','engine',['omen','spirit']);
 add('omen','星霊の大降臨','🌟',10,S,'精霊を5体召喚し、精霊1体につきHP2回復（最大12体で24）。予兆を精霊の数だけ得る（最大12）。',(a,b)=>{summon(a,'spirit',5);const n=Math.min(summonCount(a,'spirit'),12);heal(a,n*2);gain(a,'omen',n);},'mythic','payoff',['omen','spirit','summon']);

 // ---- heat (熱) 6 ----
 add('heat','熱の火花','✨',1,S,'熱を2得る。自分の熱が4以上なら敵に固定3ダメージ。',(a,b)=>{gain(a,'heat',2);if((a.heat||0)>=4)force(b,3);},'normal','setup',['heat']);
 add('heat','燃える拳','👊',2,A,'自分の熱を最大4消費し、消費量×2の通常攻撃（最大8）。',(a,b)=>{hit(a,b,spend(a,'heat',4)*2);},'normal','payoff',['heat','attack']);
 add('heat','炉心の再燃','🔥',3,S,'熱を3得る。自分の熱が5以上なら回復3。',(a,b)=>{gain(a,'heat',3);if((a.heat||0)>=5)heal(a,3);},'rare','engine',['heat','heal']);
 add('heat','炎の密約','🔥',4,X,'自分の熱を最大12消費し、消費量1につき固定3ダメージ（最大36）。使用後は消滅する。',(a,b)=>{force(b,spend(a,'heat',12)*3);},'epic','payoff',['heat','force']);
 add('heat','竜気の吐息','🐉',5,S,'竜を2体召喚する。自分の熱が竜の数以上なら、竜1体につき固定4ダメージ（竜は最大12体、最大48）。',(a,b)=>{summon(a,'dragon',2);const d=Math.min(summonCount(a,'dragon'),12);if((a.heat||0)>=d)force(b,d*4);},'epic','payoff',['heat','dragon','force']);
 add('heat','炎竜の炉心','🔥',12,S,'竜を4体召喚し、竜1体につき自分の熱を2得る（最大12体）。熱を最大20消費し、消費量×4の固定ダメージ（最大80）。',(a,b)=>{summon(a,'dragon',4);const n=Math.min(summonCount(a,'dragon'),12);gain(a,'heat',n*2);force(b,spend(a,'heat',20)*4);},'mythic','payoff',['heat','dragon','summon']);

 // ---- shield (盾) 6 ----
 add('shield','鉄壁の構え','🧱',2,D,'盾を4得る。盾が8以上なら1枚引く。',(a,b)=>{gain(a,'shield',4);if((a.shield||0)>=8)draw(a,1);},'normal','defense',['shield']);
 add('shield','薄手の装甲','🪖',1,D,'盾を2得る。手札が3枚以下ならさらに盾2を得る。',(a,b)=>{gain(a,'shield',2);if(a.hand.length<=3)gain(a,'shield',2);},'normal','defense',['shield']);
 add('shield','盾の墓標','🪦',3,S,'自分の盾を全て消費し、消費量の半分（最大15）を回復する。',(a,b)=>{heal(a,Math.min(Math.floor(spend(a,'shield',a.shield||0)/2),15));},'rare','engine',['shield','heal']);
 add('shield','機械の城壁','⚙️',4,D,'機械兵を3体召喚する。機械兵1体につき盾4を得る（最大12体で48）。',(a,b)=>{summon(a,'machine',3);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*4);},'epic','defense',['shield','machine']);
 add('shield','不死の盾','💀',5,D,'不死者を2体召喚する。不死者1体につき盾4と裂隙1を得る（最大12体まで）。',(a,b)=>{summon(a,'undead',2);const n=Math.min(summonCount(a,'undead'),12);gain(a,'shield',n*4);gain(a,'rift',n);},'epic','defense',['shield','undead']);
 add('shield','機神の聖壁','🏰',9,D,'機械兵を5体召喚する。機械兵1体につき盾6（最大12体で72）。盾が100以上なら敵に固定40ダメージ。',(a,b)=>{summon(a,'machine',5);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*6);if((a.shield||0)>=100)force(b,40);},'mythic','defense',['shield','machine','summon']);

 // ---- grave (墓地) 6 ----
 add('grave','墓守の指先','🪦',1,S,'捨て札から1枚を手札に戻す。',(a,b)=>{recover(a,1,'discard');},'normal','setup',['grave']);
 add('grave','遺骨の寄せ集め','🦴',2,S,'捨て札を最大2枚回収し、回収した枚数×2の盾を得る。',(a,b)=>{const r=recover(a,2,'discard');gain(a,'shield',r*2);},'normal','engine',['grave','shield']);
 add('grave','墓場の刃','⚰️',3,A,'捨て札1枚につき通常2ダメージ（捨て札は最大5枚まで数える）。',(a,b)=>{hit(a,b,Math.min(a.discard.length,5)*2);},'rare','payoff',['grave','attack']);
 add('grave','死霊の勧誘','👻',4,S,'捨て札から最大3枚回収し、回収した枚数×3の固定ダメージ（最大9）。',(a,b)=>{force(b,recover(a,3,'discard')*3);},'epic','payoff',['grave','force']);
 add('grave','骸の防壁','🦴',3,D,'捨て札の数×2の盾を得る（捨て札は最大10まで数え、最大20）。手札が4枚以下なら1枚引く。',(a,b)=>{gain(a,'shield',Math.min(a.discard.length,10)*2);if(a.hand.length<=4)draw(a,1);},'epic','defense',['grave','shield']);
 add('grave','不死の大葬列','⚰️',10,S,'不死者を5体召喚する。捨て札を最大10枚回収し、回収枚数×2の盾を得る。不死者1体につき裂隙1（最大12）。',(a,b)=>{summon(a,'undead',5);const r=recover(a,10,'discard');gain(a,'shield',r*2);gain(a,'rift',Math.min(summonCount(a,'undead'),12));},'mythic','payoff',['grave','undead','summon']);

 // ---- chain (連鎖) 5 ----
 add('chain','連鎖の糸','🧵',0,S,'このターンに使用済みのカード1枚につき盾2を得る（最大6）。',(a,b)=>{gain(a,'shield',Math.min(a.played||0,3)*2);},'normal','setup',['chain','shield']);
 add('chain','連続斬撃','⚔️',2,A,'連続数×2の通常攻撃（連続数は6まで、最大12）。',(a,b)=>{hit(a,b,Math.min(a.combo||0,6)*2);},'normal','payoff',['chain','attack']);
 add('chain','連鎖の号令・改','📯',3,S,'このターンに使用済みのカードが2枚以上なら、敵に固定3ダメージを与え1枚引く。',(a,b)=>{if((a.played||0)>=2){force(b,3);draw(a,1);}},'rare','engine',['chain','draw']);
 add('chain','種別の祝祭','🎭',3,S,'直前に使ったカードが技（スペル）なら、1枚引き盾3を得る。',(a,b)=>{if(a.lastType===S){draw(a,1);gain(a,'shield',3);}},'epic','engine',['chain','shield','draw']);
 add('chain','連鎖の雷鳴','⚡',5,A,'連続数×3の固定ダメージ（連続数は10まで、最大30）。使用済みカード数1につき通常1ダメージ（最大5）。',(a,b)=>{force(b,Math.min(a.combo||0,10)*3);hit(a,b,Math.min(a.played||0,5));},'legend','payoff',['chain','force','attack']);

 // ---- heal (回復) 6 ----
 add('heal','薬草の束','🌿',2,S,'回復4。このターン既に回復していたなら盾2を得る。',(a,b)=>{const before=a.healed||0;heal(a,4);if(before>0)gain(a,'shield',2);},'normal','support',['heal','shield']);
 add('heal','治癒の息吹','🌬️',3,S,'最大HPの1/10を回復する（最大15）。',(a,b)=>{heal(a,Math.min(Math.floor(a.max/10),15));},'normal','setup',['heal']);
 add('heal','薔薇の祈り','🌹',3,S,'最大HPを8増やし、同量回復する。',(a,b)=>{growMax(a,8,false);heal(a,8);},'rare','engine',['heal','maxhp']);
 add('heal','再生の湧き水','⛲',4,S,'このターンに回復した量の半分（最大30）をさらに回復する。',(a,b)=>{heal(a,Math.min(Math.floor((a.healed||0)/2),30));},'epic','payoff',['heal']);
 add('heal','精霊の癒し','✨',3,S,'精霊を2体召喚する。精霊1体につき回復1と盾1を得る（精霊は最大12体まで）。',(a,b)=>{summon(a,'spirit',2);const n=Math.min(summonCount(a,'spirit'),12);heal(a,n);gain(a,'shield',n);},'epic','engine',['heal','spirit','shield']);
 add('heal','聖域の天蓋','🕊️',7,S,'最大HPの半分（最大60）を回復し、同量の最大HPを増やす（増加分は回復しない）。',(a,b)=>{const r=Math.min(Math.floor(a.max/2),60);heal(a,r);growMax(a,r,false);},'legend','engine',['heal','maxhp']);

 // ---- slayer (神殺し/罪) 6 ----
 add('slayer','罪の爪','🦂',1,A,'敵の罪1につき通常1ダメージ（罪は最大10まで数える）。',(a,b)=>{hit(a,b,Math.min(b.sin||0,10));},'normal','payoff',['slayer','sin','attack']);
 add('slayer','罪の量り','⚖️',2,S,'敵に罪3を刻み、自分に軽減2%を得る。',(a,b)=>{gain(b,'sin',3);gain(a,'resist',2);},'normal','setup',['slayer','sin','resist']);
 add('slayer','剥がれた鎧','🛡️',3,A,'敵の軽減（%）を最大20消費し、消費量×2の貫通攻撃（最大40）。',(a,b)=>{hit(a,b,spend(b,'resist',20)*2,true);},'rare','payoff',['slayer','resist','pierce']);
 add('slayer','審判の鐘','🔔',4,S,'敵の罪の半分（最大10）を自分に得る。敵の罪を最大30消費し、消費量の固定ダメージ。',(a,b)=>{gain(a,'sin',Math.min(Math.floor((b.sin||0)/2),10));force(b,spend(b,'sin',30));},'epic','payoff',['slayer','sin','force']);
 add('slayer','竜眼の審問','👁️',5,S,'竜を1体召喚する。敵に罪2を刻み、敵の罪1につき固定1ダメージ（罪は最大12まで数える）。',(a,b)=>{summon(a,'dragon',1);gain(b,'sin',2);force(b,Math.min(b.sin||0,12));},'epic','payoff',['slayer','dragon','sin']);
 add('slayer','幻獣王の狩猟','🦁',11,S,'幻獣を6体召喚。敵の罪と盾をそれぞれ最大30消費し、消費量の合計×2の固定ダメージ（最大120）。',(a,b)=>{summon(a,'beast',6);const s=spend(b,'sin',30),sh=spend(b,'shield',30);force(b,(s+sh)*2);},'mythic','payoff',['slayer','beast','summon']);

 // ---- poison (毒) 6 ----
 add('poison','毒の刃・改','🧪',2,A,'敵に毒2を与え、通常2ダメージ。',(a,b)=>{gain(b,'poison',2);hit(a,b,2);},'normal','setup',['poison','attack']);
 add('poison','毒壺の蓋・改','🫙',2,S,'敵の毒を最大15消費し、消費量×2の固定ダメージ（最大30）。',(a,b)=>{force(b,spend(b,'poison',15)*2);},'rare','payoff',['poison','force']);
 add('poison','腐食の一撃','🦠',3,A,'敵の毒1につき通常1ダメージ（毒は最大12まで数える）。その後、敵の毒を2消費。',(a,b)=>{hit(a,b,Math.min(b.poison||0,12));spend(b,'poison',2);},'rare','payoff',['poison','attack']);
 add('poison','毒の祝宴','🍷',4,S,'自分の毒を最大20消費し、消費量×2回復（最大40）。消費量と同じ毒を敵に与える。',(a,b)=>{const k=spend(a,'poison',20);heal(a,k*2);gain(b,'poison',k);},'epic','engine',['poison','heal']);
 add('poison','毒蛇の大王','🐍',6,A,'敵の毒を最大30消費し、消費量×3の固定ダメージ（最大90）。消費量と同量の毒を自分に得る。',(a,b)=>{const k=spend(b,'poison',30);force(b,k*3);gain(a,'poison',k);},'legend','payoff',['poison','force']);
 add('poison','毒の大海・真','🌊',8,S,'敵に毒8を与える。敵の毒が20以上なら固定20ダメージ。',(a,b)=>{gain(b,'poison',8);if((b.poison||0)>=20)force(b,20);},'legend','setup',['poison','force']);

 // ---- debt (負債) 6 ----
 add('debt','借用証書・真','📜',1,S,'敵に負債2を押し付ける。自分の負債を1消費できた場合のみ盾2を得る。',(a,b)=>{gain(b,'debt',2);if(spend(a,'debt',1))gain(a,'shield',2);},'normal','setup',['debt','shield']);
 add('debt','借金取り','💰',2,A,'敵の負債を最大10消費し、消費量×2の通常攻撃（最大20）。',(a,b)=>{hit(a,b,spend(b,'debt',10)*2);},'rare','payoff',['debt','attack']);
 add('debt','返済の計画','📅',3,S,'自分の負債を最大20消費し、消費量の半分（最大10）を回復する。',(a,b)=>{heal(a,Math.floor(spend(a,'debt',20)/2));},'rare','engine',['debt','heal']);
 add('debt','負債の連鎖・改','⛓️',5,S,'敵に負債5を押し付ける。敵の負債が10以上なら、敵の負債と同量（最大20）を追加で押し付ける。',(a,b)=>{gain(b,'debt',5);if((b.debt||0)>=10)gain(b,'debt',Math.min(b.debt,20));},'epic','payoff',['debt','chain']);
 add('debt','国庫の鍵','🗝️',7,S,'自分の負債を最大30消費し、消費量×2の盾を得る。敵の負債を最大30消費し、消費量の固定ダメージ。',(a,b)=>{gain(a,'shield',spend(a,'debt',30)*2);force(b,spend(b,'debt',30));},'legend','engine',['debt','shield','force']);
 add('debt','債権回収','📕',9,A,'敵の負債を最大30消費し、消費量×4の通常攻撃（最大120）。',(a,b)=>{hit(a,b,spend(b,'debt',30)*4);},'legend','payoff',['debt','attack']);

 // ---- fiend (邪神/自傷) 6 ----
 add('fiend','魔の契約','📃',1,S,'自分のHPを最大8払い、払った量と同じ罪を得る。',(a,b)=>{gain(a,'sin',payLife(a,8));},'rare','setup',['fiend','sin','lifecost']);
 add('fiend','暗黒の爪','🌑',3,A,'自分の罪を最大40消費し、消費量の半分（最大20）の貫通攻撃。',(a,b)=>{hit(a,b,Math.floor(spend(a,'sin',40)/2),true);},'rare','payoff',['fiend','sin','pierce']);
 add('fiend','負の受胎','🥚',4,S,'自分の負債3と毒3を得る。自分のHPを最大10払い、払った量を敵の毒に変える。',(a,b)=>{gain(a,'debt',3);gain(a,'poison',3);gain(b,'poison',payLife(a,10));},'epic','engine',['fiend','debt','poison','lifecost']);
 add('fiend','魔王の盟約','😈',5,S,'自分のHPを最大20払い、払った量×2の盾と同量の罪を得る。',(a,b)=>{const p=payLife(a,20);gain(a,'shield',p*2);gain(a,'sin',p);},'legend','defense',['fiend','shield','sin','lifecost']);
 add('fiend','地獄の帳','⛈️',7,A,'自分の毒と負債をそれぞれ最大25消費し、消費量の合計×2の固定ダメージ（最大100）。',(a,b)=>{const k=spend(a,'poison',25)+spend(a,'debt',25);force(b,k*2);},'legend','payoff',['fiend','poison','debt','force']);
 add('fiend','堕ちた祭壇','🕯️',8,S,'自分のHPを最大40払い、払った量の罪を得る。敵の罪を最大30消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{gain(a,'sin',payLife(a,40));force(b,spend(b,'sin',30)*2);},'legend','payoff',['fiend','sin','force','lifecost']);

 // ---- bomb (爆弾) 5 ----
 add('bomb','遅発の爆弾','💣',1,S,'敵に爆弾1を仕掛ける（敵のターン開始時に固定10ダメージ）。',(a,b)=>{gain(b,'bomb',1);},'normal','setup',['bomb']);
 add('bomb','導火線の刃','🧨',2,A,'自分の爆弾を最大6消費し、消費量×3の通常攻撃（最大18）。',(a,b)=>{hit(a,b,spend(a,'bomb',6)*3);},'normal','payoff',['bomb','attack']);
 add('bomb','二重起爆・改','💥',2,S,'敵の爆弾を最大6消費し、消費量×10の固定ダメージ（最大60）。',(a,b)=>{force(b,spend(b,'bomb',6)*10);},'rare','payoff',['bomb','force']);
 add('bomb','遅延の盾','🛡️',3,D,'自分に爆弾1を仕掛け、盾8を得る。',(a,b)=>{gain(a,'bomb',1);gain(a,'shield',8);},'rare','defense',['bomb','shield']);
 add('bomb','大爆発の儀式','🌋',8,S,'敵に爆弾3を仕掛ける。自分の爆弾を最大20消費し、消費量×5の固定ダメージ（最大100）。',(a,b)=>{gain(b,'bomb',3);force(b,spend(a,'bomb',20)*5);},'legend','payoff',['bomb','force']);

 // ---- blood (血) 5 ----
 add('blood','血の一滴・改','🩸',0,S,'自分のHPを最大2払い、払った量×2の盾を得る。',(a,b)=>{gain(a,'shield',payLife(a,2)*2);},'normal','setup',['blood','shield','lifecost']);
 add('blood','吸血の鉤爪','🧛',2,A,'自分のHPを最大6払い、払った量の通常攻撃。払った量と同量回復する。',(a,b)=>{const p=payLife(a,6);hit(a,b,p);heal(a,p);},'rare','payoff',['blood','attack','lifecost']);
 add('blood','流血の儀式','🩸',3,S,'自分のHPを最大15払い、払った量の半分を敵の毒として与える。',(a,b)=>{gain(b,'poison',Math.floor(payLife(a,15)/2));},'rare','engine',['blood','poison','lifecost']);
 add('blood','鮮血の大鎌','🔪',4,A,'自分のHPを最大30払い、払った量の半分の固定ダメージと同量の盾を得る。',(a,b)=>{const p=payLife(a,30);force(b,Math.floor(p/2));gain(a,'shield',Math.floor(p/2));},'epic','payoff',['blood','force','lifecost']);
 add('blood','血の屍術','🦇',7,S,'幻獣を3体召喚する。自分のHPを最大20払い、払った量の固定ダメージ（最大20）。',(a,b)=>{summon(a,'beast',3);force(b,payLife(a,20));},'legend','payoff',['blood','beast','summon','lifecost']);

 // ---- frost (霜) 5 ----
 add('frost','薄氷の霜','❄️',1,D,'敵に霜3を与える（霜3ごとに敵の次ターン魔力-1）。盾2を得る。',(a,b)=>{gain(b,'frost',3);gain(a,'shield',2);},'normal','setup',['frost','shield']);
 add('frost','凍てつく息吹・改','🌬️',2,S,'敵に霜6を与える。敵の霜が9以上なら、敵の手札を1枚捨てさせる。',(a,b)=>{gain(b,'frost',6);if((b.frost||0)>=9)toss(b,1);},'rare','payoff',['frost','discard']);
 add('frost','氷槍','🧊',3,A,'敵の霜1につき通常2ダメージ（霜は最大10まで数える）。その後、敵の霜を半分消費。',(a,b)=>{hit(a,b,Math.min(b.frost||0,10)*2);spend(b,'frost',Math.floor((b.frost||0)/2));},'rare','payoff',['frost','attack']);
 add('frost','絶対の凍気','🌨️',6,S,'敵の霜を最大10消費し、消費量×4の固定ダメージ（最大40）。消費量と同じ盾を得る。',(a,b)=>{const k=spend(b,'frost',10);force(b,k*4);gain(a,'shield',k);},'legend','payoff',['frost','force']);
 add('frost','氷霜の機巧','❄️',8,S,'機械兵を3体召喚し、敵に霜12を与える。機械兵1体につき盾3（最大12体で36）。',(a,b)=>{summon(a,'machine',3);gain(b,'frost',12);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*3);},'legend','engine',['frost','machine','summon']);

 // ---- charge (蓄電) 5 ----
 add('charge','静電気','⚡',0,S,'蓄電を2得て、1枚引く。',(a,b)=>{gain(a,'charge',2);draw(a,1);},'normal','setup',['charge']);
 add('charge','放電の爪','🔌',2,A,'自分の蓄電を最大12消費し、消費量の通常攻撃（最大12）。',(a,b)=>{hit(a,b,spend(a,'charge',12));},'normal','payoff',['charge','attack']);
 add('charge','雷獣の召喚','🐗',3,S,'幻獣を2体召喚する。自分の蓄電を最大4消費し、消費量と同数の幻獣を追加で召喚。',(a,b)=>{summon(a,'beast',2);summon(a,'beast',spend(a,'charge',4));},'rare','engine',['charge','beast','summon']);
 add('charge','蓄電の嵐','🌩️',5,S,'蓄電を5得る。敵の蓄電を最大30消費し、消費量の固定ダメージ。',(a,b)=>{gain(a,'charge',5);force(b,spend(b,'charge',30));},'epic','payoff',['charge','force']);
 add('charge','百雷の王','👑',7,S,'自分の蓄電を最大20消費し、消費量×3の固定ダメージ（最大60）。消費量の半分（最大10）の魔力を得る。',(a,b)=>{const k=spend(a,'charge',20);force(b,k*3);mana(a,Math.floor(k/2));},'legend','payoff',['charge','energy','force']);

 // ---- rift (裂隙) 5 ----
 add('rift','裂け目','🕳️',1,S,'裂隙2と盾1を得る。',(a,b)=>{gain(a,'rift',2);gain(a,'shield',1);},'normal','setup',['rift']);
 add('rift','裂界の突き','🗡️',2,A,'自分の裂隙を最大16消費し、消費量の貫通攻撃。',(a,b)=>{hit(a,b,spend(a,'rift',16),true);},'rare','payoff',['rift','pierce']);
 add('rift','墓場の裂け目','🪦',4,S,'不死者を2体召喚する。不死者1体につき裂隙2を得る（最大12体）。',(a,b)=>{summon(a,'undead',2);gain(a,'rift',Math.min(summonCount(a,'undead'),12)*2);},'rare','engine',['rift','undead','summon']);
 add('rift','空間断裂','✴️',4,S,'自分の裂隙を最大40消費し、消費量の固定ダメージ。消費量の半分の盾を得る。',(a,b)=>{const k=spend(a,'rift',40);force(b,k);gain(a,'shield',Math.floor(k/2));},'epic','payoff',['rift','force','shield']);
 add('rift','虚空の大裂','🌌',6,S,'竜を2体召喚する。自分の裂隙を最大20消費し、消費量×3の固定ダメージ（最大60）。',(a,b)=>{summon(a,'dragon',2);force(b,spend(a,'rift',20)*3);},'legend','payoff',['rift','dragon','summon','force']);

 // ---- numeric (数値) 5 ----
 add('numeric','半減の天秤','⚖️',1,S,'自分のHPが最大HPの半分以下なら回復4。それ以外は盾3を得る。',(a,b)=>{if(a.hp<=a.max/2)heal(a,4);else gain(a,'shield',3);},'normal','setup',['numeric']);
 add('numeric','数の刃','🔢',2,A,'敵の手札枚数×2の通常攻撃（手札は8枚まで数える、最大16）。',(a,b)=>{hit(a,b,Math.min(b.hand.length,8)*2);},'normal','payoff',['numeric','attack']);
 add('numeric','偶数の祝福','🎲',3,S,'自分の手札が偶数なら敵に固定5ダメージ。奇数なら盾5を得る。',(a,b)=>{if(a.hand.length%2===0)force(b,5);else gain(a,'shield',5);},'rare','engine',['numeric']);
 add('numeric','十進の一撃','🔟',4,A,'自分の現在HPの1/10（最大40）の通常攻撃。',(a,b)=>{hit(a,b,Math.min(Math.floor(a.hp/10),40));},'rare','payoff',['numeric','attack']);
 add('numeric','七つの鍵','🗝️',6,X,'自分の手札が7枚以上なら敵に固定100ダメージ。それ未満なら手札1枚につき固定5ダメージ。使用後は消滅する。',(a,b)=>{if(a.hand.length>=7)force(b,100);else force(b,a.hand.length*5);},'legend','payoff',['numeric','force']);

 // ---- energy (魔力) 5 ----
 add('energy','魔力の欠片','💠',0,S,'魔力を1得て、1枚引く。',(a,b)=>{mana(a,1);draw(a,1);},'normal','setup',['energy']);
 add('energy','魔力の交換','🔁',1,S,'自分の魔力を全て消費し、消費量の盾（最大12）を得る。',(a,b)=>{const k=spend(a,'energy',99);gain(a,'shield',Math.min(k,12));},'rare','engine',['energy','shield']);
 add('energy','魔力の矢・改','🏹',2,A,'自分の魔力を最大5消費し、消費量×2の通常攻撃（最大10）。',(a,b)=>{hit(a,b,spend(a,'energy',5)*2);},'rare','payoff',['energy','attack']);
 add('energy','魔力の精霊','✨',3,S,'精霊を2体召喚する。魔力を精霊1体につき1得る（最大2）。',(a,b)=>{summon(a,'spirit',2);mana(a,Math.min(summonCount(a,'spirit'),2));},'epic','engine',['energy','spirit','summon']);
 add('energy','星魔の大渦','🌀',7,S,'自分の魔力を最大12消費し、消費量×5の固定ダメージ（最大60）。消費量の半分（最大6）の盾を得る。',(a,b)=>{const k=spend(a,'energy',12);force(b,k*5);gain(a,'shield',Math.floor(k/2));},'legend','payoff',['energy','force','shield']);

 if(cards.length-start!==100)throw Error('百花繚乱篇(gen-4)の登録数を確認してください: '+(cards.length-start));
}
