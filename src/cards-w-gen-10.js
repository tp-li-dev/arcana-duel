/* 百花繚乱篇 cards-w-gen-10: 100 cards (汎用・テーマ橋渡し), edition 'wave'.
 * 2つ以上の系統の資源を同時に使う新コンボを中心にする（毒×熱、借金×血、盾×蓄電、裂隙×召喚、予兆×連鎖 など）。
 * rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Only CONTRACT.md helpers are used.
 * No new fighter fields, no recursion, no U type. Every variable term is capped in the description.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('poison','腐食の火花','🧪',1,S,'自分の熱を最大3消費し、同量の毒を敵に与える。敵に毒2。',(a,b)=>{gain(b,'poison',2);gain(b,'poison',spend(a,'heat',3));},'normal','setup',['poison','heat']);
 add('debt','借り受けの札','📝',0,S,'敵に負債2を与え、自分の盾を2得る。',(a,b)=>{gain(b,'debt',2);gain(a,'shield',2);},'normal','setup',['debt','shield']);
 add('blood','血の献上・真','🩸',1,A,'自分のHPを2支払い（1未満にはならない）、敵に5ダメージ。',(a,b)=>{payLife(a,2);hit(a,b,5);},'normal','setup',['lifecost','attack']);
 add('bomb','時限の小包','📦',2,S,'敵に爆弾2を与え、自分に盾3を得る。',(a,b)=>{gain(b,'bomb',2);gain(a,'shield',3);},'normal','setup',['bomb','shield']);
 add('shield','守りの石畳','🪨',2,D,'盾5を得て、装甲1を得る。',(a,b)=>{gain(a,'shield',5);gain(a,'armor',1);},'normal','defense',['shield','armor']);
 add('grave','墓所の帰還','⚰️',2,S,'自分の捨札の最後の2枚を手札へ戻し、HPを2回復する。',(a,b)=>{recover(a,2);heal(a,2);},'normal','support',['discard','heal']);
 add('chain','連鎖の号令','📣',1,A,'1ダメージ＋連続同種数×2（最大+6）の攻撃。',(a,b)=>{hit(a,b,1+Math.min(3,a.combo||0)*2);},'normal','payoff',['chain','attack']);
 add('heal','薬草の調合','🌿',1,S,'HPを4回復する。自分の毒を1消費するごとにHPを1追加回復。',(a,b)=>{heal(a,4);heal(a,spend(a,'poison',1));},'normal','support',['heal','poison']);
 add('heat','熱の喚起','🌡️',2,S,'自分に熱2を得て、敵に熱1を与える。',(a,b)=>{gain(a,'heat',2);gain(b,'heat',1);},'normal','setup',['heat']);
 add('frost','霜の罠','❄️',1,S,'敵に霜3を与える（敵の次の開始時、魔力-1）。',(a,b)=>{gain(b,'frost',3);},'normal','setup',['frost']);
 add('charge','蓄電の杭','🔋',1,S,'自分に蓄電2と盾1を得る。',(a,b)=>{gain(a,'charge',2);gain(a,'shield',1);},'normal','setup',['charge','shield']);
 add('omen','予兆の札','🔮',0,S,'自分に予兆1を得て、1枚引く。',(a,b)=>{gain(a,'omen',1);draw(a,1);},'normal','setup',['omen','draw']);
 add('summon','小さな使い魔・改','🐾',2,S,'獣を2体召喚し、敵に毒1を与える。',(a,b)=>{summon(a,'beast',2);gain(b,'poison',1);},'normal','setup',['summon','poison']);
 add('rift','裂け目の入口','🕳️',1,S,'自分に裂隙2を得て、手札の左端1枚を除外する。',(a,b)=>{gain(a,'rift',2);toss(a,1,true);},'normal','setup',['rift']);
 add('numeric','数の儀式','🔢',1,B,'自分の手札枚数×2の盾を得る（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,a.hand.length*2));},'normal','support',['numeric','shield']);
 add('energy','魔力の一雫','💧',0,S,'魔力を1得て、1枚引く。',(a,b)=>{gain(a,'energy',1);draw(a,1);},'normal','support',['energy','draw']);
 add('slayer','聖の鐘','🔔',2,S,'敵に罪2を刻み、自分のHPを2回復する。',(a,b)=>{gain(b,'sin',2);heal(a,2);},'normal','setup',['sin','heal']);
 add('fiend','夜の契約','🌘',1,S,'自分のHPを2支払い（1未満にはならない）、自分に罪2を刻む。',(a,b)=>{payLife(a,2);gain(a,'sin',2);},'normal','setup',['lifecost','sin']);
 add('debt','毒薬の小瓶','🧴',0,S,'敵に毒2を与え、自分の盾を1得る。',(a,b)=>{gain(b,'poison',2);gain(a,'shield',1);},'normal','setup',['poison','shield']);
 add('bomb','導火の札','🧨',1,S,'敵に爆弾1を与え、敵の盾を2剥ぐ。',(a,b)=>{gain(b,'bomb',1);spend(b,'shield',2);},'normal','setup',['bomb','shield']);
 add('shield','薄絹の外衣','🧥',1,D,'盾4を得る。自分の毒を最大2消費し、消費量と同じ盾を追加。',(a,b)=>{gain(a,'shield',4+spend(a,'poison',2));},'normal','defense',['shield','poison']);
 add('grave','古い棺桶','🪦',2,D,'自分の捨札が5枚以上なら盾6、そうでなければ盾2を得る。',(a,b)=>{gain(a,'shield',(a.discard.length>=5)?6:2);},'normal','defense',['discard','shield']);
 add('chain','二連の構え','🥋',1,D,'自分の連続同種数（最大3）×2の盾を得る。',(a,b)=>{gain(a,'shield',Math.min(3,a.combo||0)*2);},'normal','defense',['chain','shield']);
 add('heal','癒しの灯','🕯️',2,S,'HPを5回復する。自分の熱を最大2消費し、消費1つにつきHP+2。',(a,b)=>{heal(a,5+spend(a,'heat',2)*2);},'normal','support',['heal','heat']);
 add('charge','充電の拳','⚡',2,A,'自分の蓄電を最大3消費し、消費量×3の通常攻撃（最大9）。',(a,b)=>{hit(a,b,spend(a,'charge',3)*3);},'normal','payoff',['charge','attack']);
 add('omen','占いの矢','🏹',2,A,'自分の予兆を最大3消費し、消費量×2＋2の通常攻撃（最大8）。',(a,b)=>{hit(a,b,2+spend(a,'omen',3)*2);},'normal','payoff',['omen','attack']);
 add('summon','獣の訓練','🐺',3,S,'獣を2体召喚し、盾2を得る。',(a,b)=>{summon(a,'beast',2);gain(a,'shield',2);},'normal','setup',['summon','shield']);
 add('energy','余剰の魔力','🔆',1,S,'魔力を2得て、手札の左端1枚を捨てる。',(a,b)=>{gain(a,'energy',2);toss(a,1);},'normal','support',['energy','discard']);

 // ---- rare 27 (cost 0-4) ----
 add('poison','毒と熱の湯','♨️',2,S,'敵に毒3。自分に熱2。自分の熱が4以上なら、その熱（最大6）を敵の毒に加える。',(a,b)=>{gain(b,'poison',3);gain(a,'heat',2);if(a.heat>=4)gain(b,'poison',Math.min(6,a.heat));},'rare','payoff',['poison','heat']);
 add('blood','血の借用','🩸',2,A,'自分のHPを4支払い、払った量の負債を敵に与える。3ダメージ。',(a,b)=>{const paid=payLife(a,4);gain(b,'debt',paid);hit(a,b,3);},'rare','payoff',['lifecost','debt','attack']);
 add('bomb','時限の封書','💣',2,S,'敵に爆弾2。自分の盾を最大3消費し、消費量と同じ爆弾を敵に加える。',(a,b)=>{gain(b,'bomb',2);gain(b,'bomb',spend(a,'shield',3));},'rare','payoff',['bomb','shield']);
 add('shield','蓄電の外殻','🛡️',2,D,'盾6を得る。自分の蓄電を最大4消費し、消費量と同じ盾を追加。',(a,b)=>{gain(a,'shield',6+spend(a,'charge',4));},'rare','defense',['shield','charge']);
 add('grave','墓荒らし','🪓',2,S,'捨札を2枚手札へ戻す。敵の山札の一番上を1枚捨てさせる。',(a,b)=>{recover(a,2);mill(b,1);},'rare','engine',['discard','mill']);
 add('chain','連撃の残響','🌀',3,A,'3＋連続同種数×2（最大+8）の貫通攻撃。',(a,b)=>{hit(a,b,3+Math.min(4,a.combo||0)*2,true);},'rare','payoff',['chain','pierce']);
 add('heal','再生の雨','🌧️',3,S,'HPを8回復する。自分の毒を最大4消費し、消費量だけさらに回復。',(a,b)=>{heal(a,8);heal(a,spend(a,'poison',4));},'rare','support',['heal','poison']);
 add('heat','過熱の一閃','🔥',3,A,'自分の熱を最大5消費し、消費量×2の固定ダメージ（最大10）。',(a,b)=>{force(b,spend(a,'heat',5)*2);},'rare','payoff',['heat','force']);
 add('frost','霜の壁','🧊',2,D,'敵に霜4を与え、自分に盾4を得る。',(a,b)=>{gain(b,'frost',4);gain(a,'shield',4);},'rare','defense',['frost','shield']);
 add('frost','霜の転写','🌨️',3,S,'自分に蓄電4を得る。敵の霜を最大6消費し、消費量を蓄電に追加。',(a,b)=>{gain(a,'charge',4+spend(b,'frost',6));},'rare','engine',['frost','charge']);
 add('omen','予言の一手','📿',2,S,'予兆2を得て、2枚引く。',(a,b)=>{gain(a,'omen',2);draw(a,2);},'rare','engine',['omen','draw']);
 add('summon','三霊の呼び声','🌠',3,S,'精霊2体と獣1体を召喚し、敵に毒2を与える。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',1);gain(b,'poison',2);},'rare','setup',['summon','poison']);
 add('rift','裂隙の隠し扉','🚪',3,S,'自分に裂隙3を得て、手札の左端2枚を除外する。',(a,b)=>{gain(a,'rift',3);toss(a,2,true);},'rare','setup',['rift']);
 add('rift','裂隙の召し','🌑',2,S,'自分の裂隙を最大3消費し、消費量と同数の不死者を召喚する（最大12体）。',(a,b)=>{summon(a,'undead',spend(a,'rift',3));},'rare','payoff',['rift','summon']);
 add('numeric','力の加算','➕',2,B,'攻撃力+3を得て、1枚引く。',(a,b)=>{gain(a,'power',3);draw(a,1);},'rare','payoff',['numeric','power']);
 add('energy','魔力の循環','♾️',1,S,'魔力2を得る。捨札から1枚手札へ戻す。',(a,b)=>{gain(a,'energy',2);recover(a,1);},'rare','support',['energy','discard']);
 add('slayer','咎人の裁き','⚖️',3,A,'敵に罪2を刻み、神罰（基礎4）。',(a,b)=>{gain(b,'sin',2);smite(a,b,4,2);},'rare','payoff',['sin','smite']);
 add('slayer','審問の灯火','🕯️',2,S,'敵に罪2を刻み、敵の軽減を20％剥ぐ。自分の盾を2得る。',(a,b)=>{gain(b,'sin',2);spend(b,'resist',20);gain(a,'shield',2);},'rare','setup',['sin','resist','shield']);
 add('fiend','血の刻印・改','🩸',3,S,'自分のHPを最大6支払い、払った量の罪を得る。自分の罪を最大5消費し、同量のHP回復。',(a,b)=>{const paid=payLife(a,6);gain(a,'sin',paid);heal(a,spend(a,'sin',5));},'rare','engine',['lifecost','sin','heal']);
 add('debt','負債の果実','🍎',2,S,'敵に負債2。敵の負債1につき自分の盾2（最大10）。',(a,b)=>{gain(b,'debt',2);gain(a,'shield',Math.min(10,b.debt*2));},'rare','payoff',['debt','shield']);
 add('poison','毒の水鏡','🪞',2,S,'自分の毒を最大5消費し、消費量だけHP回復と盾を得る。',(a,b)=>{const p=spend(a,'poison',5);heal(a,p);gain(a,'shield',p);},'rare','support',['poison','heal','shield']);
 add('blood','血の杯・真','🍷',2,A,'自分のHPを最大5支払い、払った量×2の貫通攻撃（最大10）。',(a,b)=>{hit(a,b,payLife(a,5)*2,true);},'rare','payoff',['lifecost','pierce']);
 add('bomb','火薬の撒布','🧨',1,S,'敵に爆弾2。敵の盾を最大3剥ぐ。',(a,b)=>{gain(b,'bomb',2);spend(b,'shield',3);},'rare','setup',['bomb','shield']);
 add('charge','蓄電の換金','🪙',2,S,'自分の蓄電を最大6消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'charge',6));},'rare','defense',['charge','shield']);
 add('slayer','予兆の前触れ','🌙',2,S,'予兆を2得る。予兆が2以上なら敵に罪2を刻む。',(a,b)=>{gain(a,'omen',2);if(a.omen>=2)gain(b,'sin',2);},'rare','engine',['omen','sin']);
 add('shield','獣の盾','🐗',3,S,'獣2体を召喚。獣1体につき盾2（最大12体で24）。',(a,b)=>{summon(a,'beast',2);gain(a,'shield',Math.min(12,summonCount(a,'beast'))*2);},'rare','defense',['summon','shield']);
 add('numeric','最大の一歩','🪜',2,S,'最大HPを+5し、同量回復する。',(a,b)=>{growMax(a,5,true);},'rare','support',['numeric','maxhp']);

 // ---- epic 22 (cost 1-6) ----
 add('debt','借金の連鎖・改','💰',3,A,'敵に負債3。自分のHPを2支払い、敵の負債を最大5消費して消費量×2の固定ダメージ（最大10）。',(a,b)=>{gain(b,'debt',3);payLife(a,2);force(b,spend(b,'debt',5)*2);},'epic','payoff',['debt','lifecost','force']);
 add('blood','血染めの胸当て','🩸',4,D,'自分のHPを最大10支払い、払った量×2の盾を得る（最大20）。装甲1。',(a,b)=>{gain(a,'shield',payLife(a,10)*2);gain(a,'armor',1);},'epic','defense',['lifecost','shield']);
 add('heat','熱の導火線','🧯',3,S,'敵に爆弾1。自分の熱を最大4消費し、消費1つにつき敵に爆弾1を加える。',(a,b)=>{gain(b,'bomb',1+spend(a,'heat',4));},'epic','payoff',['bomb','heat']);
 add('grave','墓場の遺言','📜',4,S,'捨札を最大4枚手札へ戻す。敵の手札の左端1枚を捨てさせる。',(a,b)=>{recover(a,4);toss(b,1);},'epic','engine',['discard','recover']);
 add('chain','連鎖の槍','🔱',4,A,'4＋連続同種数×3（最大+15）の貫通攻撃。',(a,b)=>{hit(a,b,4+Math.min(5,a.combo||0)*3,true);},'epic','payoff',['chain','pierce']);
 add('shield','盾の治癒','🌼',5,S,'HPを10回復する。自分の盾を最大10消費し、消費量だけさらに回復。',(a,b)=>{heal(a,10);heal(a,spend(a,'shield',10));},'epic','support',['heal','shield']);
 add('heat','熱の炉','🌋',4,A,'自分に熱4を得て、熱の半分（最大6）×2の固定ダメージ（最大12）。',(a,b)=>{gain(a,'heat',4);force(b,Math.min(6,Math.floor(a.heat/2))*2);},'epic','payoff',['heat','force']);
 add('frost','霜の凍てつき','🥶',3,S,'敵の霜を全て消費（最大16）し、消費量×2の固定ダメージ。敵に霜4を与える。',(a,b)=>{force(b,Math.min(16,spend(b,'frost',b.frost)*2));gain(b,'frost',4);},'epic','payoff',['frost','force']);
 add('charge','蓄電の盾','🛡️',4,S,'自分の蓄電を最大20消費し、消費量×3の盾を得る（最大60）。',(a,b)=>{gain(a,'shield',spend(a,'charge',20)*3);},'epic','defense',['charge','shield']);
 add('omen','予兆の占い','🎴',3,S,'予兆を最大4消費し、消費量だけ引く。',(a,b)=>{draw(a,spend(a,'omen',4));},'epic','engine',['omen','draw']);
 add('summon','百鬼の召集','👺',5,S,'精霊・獣・不死者を各2体召喚。敵に毒2を与える。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);gain(b,'poison',2);},'epic','setup',['summon','poison']);
 add('rift','裂隙の吸い込み','🌀',4,S,'自分の裂隙を最大3消費し、消費量だけ敵の手札を左から捨てさせる。',(a,b)=>{toss(b,spend(a,'rift',3));},'epic','engine',['rift','discard']);
 add('numeric','手札の力','✊',4,B,'手札1枚につき攻撃力+2（最大8）を得る。',(a,b)=>{gain(a,'power',Math.min(8,a.hand.length*2));},'epic','payoff',['numeric','power']);
 add('energy','魔力の奔流','🌊',2,S,'魔力を3得て、2枚引く。手札の左端1枚を捨てる。',(a,b)=>{gain(a,'energy',3);draw(a,2);toss(a,1);},'epic','engine',['energy','draw']);
 add('slayer','盾砕きの一撃','🗡️',4,A,'敵の盾を全て消費し、消費量（最大20）の貫通攻撃。敵に罪2を刻む。',(a,b)=>{hit(a,b,Math.min(20,spend(b,'shield',b.shield)),true);gain(b,'sin',2);},'epic','payoff',['shield','pierce','sin']);
 add('fiend','自傷の代償','🕷️',5,S,'自分のHPを最大10支払い、同量の罪を得てすぐ消費し、同量の固定ダメージ。',(a,b)=>{const paid=payLife(a,10);gain(a,'sin',paid);force(b,spend(a,'sin',paid));},'epic','payoff',['lifecost','sin','force']);
 add('poison','毒の清算','💉',3,A,'敵の毒を全て消費（最大20）し、消費量の固定ダメージ。',(a,b)=>{force(b,Math.min(20,spend(b,'poison',b.poison)));},'epic','payoff',['poison','force']);
 add('bomb','爆薬の清算','💥',5,S,'敵の爆弾を最大10消費し、消費量×10の固定ダメージ（最大100）。',(a,b)=>{force(b,spend(b,'bomb',10)*10);},'epic','payoff',['bomb','force']);
 add('chain','連鎖の盾','🧱',2,D,'連続同種数（最大5）×4の盾（最大20）を得る。',(a,b)=>{gain(a,'shield',Math.min(5,a.combo||0)*4);},'epic','defense',['chain','shield']);
 add('heal','大樹の恵み','🌳',4,S,'最大HPを+8し、同量回復する。自分の毒を最大5消費し、同量回復。',(a,b)=>{growMax(a,8,true);heal(a,spend(a,'poison',5));},'epic','support',['heal','maxhp','poison']);
 add('summon','供物の祭壇','🩸',3,A,'自分の召喚を最大3体生贄にし、生贄1体につき固定5ダメージ（最大15）。',(a,b)=>{const k=Number(sacrifice(a,Math.min(3,a.minions)))||0;force(b,k*5);},'epic','payoff',['summon','sacrifice','force']);
 add('omen','予兆の矢','🎯',3,A,'予兆を最大4消費し、消費×2＋連続同種数×2の攻撃（最大16）。',(a,b)=>{hit(a,b,Math.min(16,spend(a,'omen',4)*2+Math.min(4,a.combo||0)*2));},'epic','payoff',['omen','chain','attack']);

 // ---- legend 18 (cost 3-9) ----
 add('poison','毒熱の大釜','🫕',6,S,'自分の毒を最大30消費し、同量の熱を敵に与える。自分の熱を最大10消費し、消費量×2の固定ダメージ（最大20）。',(a,b)=>{gain(b,'heat',spend(a,'poison',30));force(b,Math.min(20,spend(a,'heat',10)*2));},'legend','payoff',['poison','heat','force']);
 add('debt','負債の返済','🏦',5,A,'敵の負債を最大30消費し、消費量の固定ダメージ。同量を自分のHPに回復。',(a,b)=>{const d=spend(b,'debt',30);force(b,d);heal(a,d);},'legend','payoff',['debt','heal','force']);
 add('blood','血の大契','🩸',6,A,'自分のHPを最大40支払い、払った量の固定ダメージ。払った量だけ最大HPを増やす（回復はしない）。',(a,b)=>{const paid=payLife(a,40);force(b,paid);growMax(a,paid,false);},'legend','payoff',['lifecost','force','maxhp']);
 add('bomb','爆雷の盾','🛡️',5,D,'敵の爆弾を最大20消費し、消費量×5の盾（最大100）。敵に爆弾3を与える。',(a,b)=>{gain(a,'shield',Math.min(20,spend(b,'bomb',20))*5);gain(b,'bomb',3);},'legend','defense',['bomb','shield']);
 add('shield','盾の錬成','⚒️',5,A,'自分の盾を最大30消費し、消費量の固定ダメージ。',(a,b)=>{force(b,spend(a,'shield',30));},'legend','payoff',['shield','force']);
 add('grave','墓所の大回帰','🌅',7,S,'捨札を最大5枚手札へ戻し、戻した枚数×4のHP回復。',(a,b)=>{const k=recover(a,5);heal(a,k*4);},'legend','engine',['discard','heal']);
 add('chain','連鎖の大槍','🌪️',6,A,'10＋連続同種数×5（最大+40）の貫通攻撃（最大50）。',(a,b)=>{hit(a,b,10+Math.min(8,a.combo||0)*5,true);},'legend','payoff',['chain','pierce']);
 add('heal','生命の大樹','🌲',4,S,'最大HPを+15し、同量回復する。',(a,b)=>{growMax(a,15,true);},'legend','support',['heal','maxhp']);
 add('heat','灼熱の心臓','❤️‍🔥',6,A,'自分の熱を全て消費（最大20）し、消費量×3の固定ダメージ（最大60）。',(a,b)=>{force(b,Math.min(20,spend(a,'heat',20))*3);},'legend','payoff',['heat','force']);
 add('frost','極寒の凍結','🌬️',5,S,'敵の霜を最大30消費し、消費量の半分（最大15）だけ敵の魔力を減らす。',(a,b)=>{const s=spend(b,'frost',30);spend(b,'energy',Math.min(15,Math.floor(s/2)));},'legend','payoff',['frost','energy']);
 add('charge','蓄電の大爆発','⚡',6,S,'自分の蓄電を全て消費（最大30）し、消費量と同量の盾と、消費量の半分のHP回復。',(a,b)=>{const s=spend(a,'charge',30);gain(a,'shield',s);heal(a,Math.floor(s/2));},'legend','payoff',['charge','shield','heal']);
 add('omen','大予言','🌌',7,S,'予兆を最大10消費し、消費量だけ引く。攻撃力を消費量×2得る（最大20）。',(a,b)=>{const k=spend(a,'omen',10);draw(a,k);gain(a,'power',Math.min(20,k*2));},'legend','engine',['omen','draw','power']);
 add('summon','百鬼夜行','🏮',8,S,'精霊・幻獣・不死者を各3体召喚し、HPを6回復する。',(a,b)=>{summon(a,'spirit',3);summon(a,'beast',3);summon(a,'undead',3);heal(a,6);},'legend','setup',['summon','heal']);
 add('rift','裂隙の大門','⛩️',5,A,'自分の裂隙を最大8消費し、消費1つにつき貫通4ダメージ（最大32）。',(a,b)=>{hit(a,b,spend(a,'rift',8)*4,true);},'legend','payoff',['rift','pierce']);
 add('numeric','剛力の歌','🎶',4,B,'攻撃力+10を得て、2枚引く。',(a,b)=>{gain(a,'power',10);draw(a,2);},'legend','payoff',['numeric','power']);
 add('energy','魔力の大海','🌀',4,S,'魔力を5得て、3枚引く。',(a,b)=>{mana(a,5);draw(a,3);},'legend','engine',['energy','draw']);
 add('slayer','神殺しの断罪','⚔️',7,A,'敵の罪を最大40消費し、消費量×2の貫通攻撃（最大80）。',(a,b)=>{hit(a,b,spend(b,'sin',40)*2,true);},'legend','payoff',['sin','pierce']);
 add('fiend','罪の還流王','👑',4,S,'自分の罪を最大30消費し、消費量×2のHP回復（最大60）。',(a,b)=>{heal(a,spend(a,'sin',30)*2);},'legend','support',['sin','heal']);

 // ---- mythic 5 (cost 7-12, LR) ----
 add('summon','百鬼の大祭','🎭',11,S,'精霊・獣・竜・不死者・機械兵を各2体召喚。総召喚数×3の固定ダメージ（最大60）。',(a,b)=>{for(const r of ['spirit','beast','dragon','undead','machine'])summon(a,r,2);force(b,Math.min(60,a.minions*3));},'mythic','payoff',['summon','force']);
 add('poison','毒熱の大爆発','🌋',10,S,'自分の毒と熱を全て消費（各最大30）。毒＋熱×2の固定ダメージ（最大100）。',(a,b)=>{const p=spend(a,'poison',30);const h=spend(a,'heat',30);force(b,Math.min(100,p+h*2));},'mythic','payoff',['poison','heat','force']);
 add('heal','神樹の再誕','🌳',9,S,'最大HPを+80し同量回復する。盾を40得る。',(a,b)=>{growMax(a,80,true);gain(a,'shield',40);},'mythic','support',['heal','maxhp','shield']);
 add('blood','血債の審判','⚖️',12,A,'自分のHPを最大50支払い、払った量×2の固定ダメージ（最大100）。敵の負債を全て消費。',(a,b)=>{const paid=payLife(a,50);force(b,Math.min(100,paid*2));spend(b,'debt',b.debt);},'mythic','payoff',['lifecost','debt','force']);
 add('rift','裂隙の連鎖王','🌠',10,A,'自分の裂隙を最大10消費し、同数の不死者を召喚。貫通（消費量×4＋連続同種数×4、最大60）の攻撃。',(a,b)=>{const k=spend(a,'rift',10);summon(a,'undead',k);hit(a,b,Math.min(60,k*4+Math.min(10,a.combo||0)*4),true);},'mythic','payoff',['rift','summon','chain']);

 if(cards.length-start!==100)throw Error('百花繚乱篇の登録数を確認してください: '+(cards.length-start));
}
