/* 百花繚乱篇 cards-w-grave-2: 100 cards, focus grave (墓地・捨て札・除外), mid-game conversion.
 * Discards and exiles are turned into poison / heat / debt / shield / mana / charge / omen / rift / minions,
 * enemy resources are turned into recovery, and self resources (poison, heat, debt, frost, omen, rift, shield)
 * are spent as fuel to pull cards back from the graves. About half are self-contained (一体型).
 * Only CONTRACT.md helpers are used (gain, spend, hit, force, heal, summon, mana, mill, toss, recover, draw, rule,
 * growMax). No recursion, no new fighter fields, no U type. Every variable term is capped in the description.
 * Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };
 const cap=(n,m)=>Math.min(m,Math.max(0,Math.floor(n)));

 // ---- normal 28 (cost 0-3) ----
 add('grave','灰の手紙','🕊️',0,S,'捨て札の最後の1枚を手札へ。回収した枚数だけ自分に毒1。',(a)=>{gain(a,'poison',recover(a,1))},'normal','setup',['recover','poison']);
 add('heat','焦げた付箋','🏷️',1,S,'自分の捨て札1枚につき熱1（最大5）。捨て札は減らない。',(a)=>{gain(a,'heat',cap(a.discard.length,5))},'normal','setup',['heat','discard']);
 add('grave','空き箱の換金','📦',0,S,'自分の除外1枚につき魔力1（最大3）。除外は減らない。',(a)=>{mana(a,cap(a.exile.length,3))},'normal','setup',['rift','energy']);
 add('shield','紙吹雪の盾','🎊',1,D,'自分の捨て札1枚につき盾1（最大8）。',(a)=>{gain(a,'shield',cap(a.discard.length,8))},'normal','support',['shield','discard']);
 add('poison','腐敗の糧','🍄',1,S,'自分の毒を最大3消費し、消費量だけ捨て札の最後から手札へ。',(a)=>{recover(a,spend(a,'poison',3))},'normal','support',['poison','recover']);
 add('grave','供物の一包み','🎁',1,S,'山札の上2枚を捨て、捨てた枚数だけ敵に毒2。',(a,b)=>{gain(b,'poison',2*mill(a,2))},'normal','setup',['discard','poison']);
 add('debt','借り換えの帳簿','📒',1,S,'自分の借金を最大4消費し、消費量と同じ盾を得る。',(a)=>{gain(a,'shield',spend(a,'debt',4))},'normal','support',['debt','shield']);
 add('grave','墓場の帳尻','⚖️',2,S,'捨て札の最後の2枚を手札へ。回収1枚につき山札の上1枚を捨てる。',(a)=>{mill(a,recover(a,2))},'normal','setup',['recover','discard']);
 add('grave','紙片の投擲','📨',1,A,'自分の捨て札1枚につき2ダメージ（最大10）。通常攻撃。',(a,b)=>{hit(a,b,cap(a.discard.length*2,10))},'normal','payoff',['discard','attack']);
 add('grave','墨汁の一振り','🖋️',2,A,'自分の除外1枚につき2ダメージ（最大12）。通常攻撃。',(a,b)=>{hit(a,b,cap(a.exile.length*2,12))},'normal','payoff',['rift','attack']);
 add('frost','凍てた記録','🧊',1,D,'自分の凍結を最大6消費し、消費量と同じ盾。除外の最後の1枚を手札へ。',(a)=>{gain(a,'shield',spend(a,'frost',6));recover(a,1,'exile')},'normal','support',['frost','shield','rift']);
 add('charge','蓄電の逆流','🔋',1,S,'自分の蓄電を最大3消費し、消費量だけ敵の手札を左端から捨てさせる。',(a,b)=>{toss(b,spend(a,'charge',3))},'normal','setup',['charge','discard']);
 add('omen','予兆の帳面','📖',1,S,'自分の予兆を最大4消費し、消費量だけ山札の上から除外。除外1枚につき魔力1。',(a)=>{mana(a,mill(a,spend(a,'omen',4),true))},'normal','setup',['omen','rift','energy']);
 add('rift','裂け目の掃除','🧹',0,S,'自分の裂隙を最大2消費し、消費量だけ除外の最後から手札へ。',(a)=>{recover(a,spend(a,'rift',2),'exile')},'normal','support',['rift','recover']);
 add('grave','忘れ形見の一冊','📚',2,S,'捨て札の最後の3枚を手札へ。回収1枚につき自分に熱1。',(a)=>{gain(a,'heat',recover(a,3))},'normal','support',['heat','recover']);
 add('grave','廃墟の城壁','🏚️',3,D,'自分の捨て札1枚につき盾2（最大16）。装甲1。',(a)=>{gain(a,'shield',cap(a.discard.length*2,16));gain(a,'armor',1)},'normal','defense',['shield','armor']);
 add('debt','借金の種・改','💸',0,S,'自分に借金3。捨て札の最後の1枚を手札へ。',(a)=>{gain(a,'debt',3);recover(a,1)},'normal','setup',['debt','recover']);
 add('bomb','火薬の封筒','✉️',2,S,'捨て札の最後の2枚を手札へ。回収1枚につき敵に爆弾1。',(a,b)=>{gain(b,'bomb',recover(a,2))},'normal','setup',['bomb','recover']);
 add('summon','骨の蔵書','📕',2,S,'自分の除外2枚につき眷属1体（最大4体）。',(a)=>{gain(a,'minions',cap(a.exile.length/2,4))},'normal','setup',['summon','rift']);
 add('grave','廃紙の衝立','🗒️',1,D,'手札の左端1枚を捨て、捨てたら盾5。',(a)=>{if(toss(a,1))gain(a,'shield',5)},'normal','defense',['discard','shield']);
 add('grave','墨が乾くまで','🖍️',0,S,'手札の左端1枚を除外し、1枚引く。',(a)=>{toss(a,1,true);draw(a,1)},'normal','setup',['rift','draw']);
 add('heal','弔いの灯','🕯️',1,S,'自分の捨て札1枚につきHP2回復（最大12）。',(a)=>{heal(a,cap(a.discard.length*2,12))},'normal','support',['heal','discard']);
 add('grave','墓荒らしの斬撃','🗡️',2,A,'今ターンに捨てた枚数×2の通常攻撃（最大16）。',(a,b)=>{hit(a,b,cap(a.discarded*2,16))},'normal','payoff',['discard','attack']);
 add('rift','扉の鍵束','🗝️',1,S,'自分の除外1枚につき裂隙1（最大4）。',(a)=>{gain(a,'rift',cap(a.exile.length,4))},'normal','setup',['rift']);
 add('grave','身代わりの封筒','📭',0,S,'手札の左端1枚を捨てる。捨てたら山札の上1枚を除外。',(a)=>{if(toss(a,1))mill(a,1,true)},'normal','setup',['discard','rift']);
 add('grave','落とし物の山','🧺',2,S,'捨て札の最後の2枚を手札へ。その後、手札の左端1枚を除外。',(a)=>{recover(a,2);toss(a,1,true)},'normal','support',['recover','rift']);
 add('poison','墓地の毒煙','🌫️',2,S,'自分の捨て札1枚につき敵に毒1（最大6）。',(a,b)=>{gain(b,'poison',cap(a.discard.length,6))},'normal','setup',['poison','discard']);
 add('shield','盾の霊廟','🪦',2,D,'自分の盾を最大6消費し、消費量の半分（切り捨て）だけ捨て札を回収。',(a)=>{recover(a,Math.floor(spend(a,'shield',6)/2))},'normal','defense',['shield','recover']);

 // ---- rare 27 (cost 0-4) ----
 add('debt','墓場の利子','📈',2,S,'自分の借金を最大6消費し、消費量の半分（切り捨て）の捨て札を回収。',(a)=>{recover(a,Math.floor(spend(a,'debt',6)/2))},'rare','engine',['debt','recover']);
 add('heat','炉の吸い込み','🔥',2,S,'自分の熱を最大8消費。消費量の半分（切り捨て）だけ敵に毒。',(a,b)=>{gain(b,'poison',Math.floor(spend(a,'heat',8)/2))},'rare','setup',['heat','poison']);
 add('bomb','焼却済みの爆撃','💣',3,A,'自分の捨て札1枚につき2ダメージ（最大16）。敵に爆弾2。',(a,b)=>{gain(b,'bomb',2);hit(a,b,cap(a.discard.length*2,16))},'rare','payoff',['bomb','discard','attack']);
 add('charge','紙の蓄電池','🔋',1,S,'捨て札の最後の1枚を手札へ。回収した枚数だけ蓄電2。',(a)=>{gain(a,'charge',recover(a,1)*2)},'rare','support',['charge','recover']);
 add('frost','凍土の墓標','❄️',2,D,'自分の凍結を最大4消費し、消費量×2の盾（最大8）。捨て札の最後の1枚を手札へ。',(a)=>{gain(a,'shield',cap(spend(a,'frost',4)*2,8));recover(a,1)},'rare','defense',['frost','shield','recover']);
 add('omen','予言の墓暴き','🔮',2,S,'捨て札の最後の2枚を手札へ。回収1枚につき予兆2。',(a)=>{gain(a,'omen',recover(a,2)*2)},'rare','setup',['omen','recover']);
 add('rift','時効の郵便','📮',2,S,'山札の上2枚を除外。その後、除外の最後の1枚を手札へ。',(a)=>{mill(a,2,true);recover(a,1,'exile')},'rare','support',['rift','recover']);
 add('grave','墓石の転写','🪦',2,S,'今ターンに捨てた枚数分、除外の最後から手札へ（最大4）。',(a)=>{recover(a,cap(a.discarded,4),'exile')},'rare','payoff',['discard','recover']);
 add('grave','忘却の一閃','⚔️',3,A,'自分の除外1枚につき3ダメージ（最大18）。除外の最後の1枚を手札へ。',(a,b)=>{hit(a,b,cap(a.exile.length*3,18));recover(a,1,'exile')},'rare','payoff',['rift','attack']);
 add('grave','回り道の鍵','🗺️',2,S,'手札の左端1枚を除外。捨て札の最後の1枚を手札へ。',(a)=>{toss(a,1,true);recover(a,1)},'rare','setup',['rift','recover']);
 add('shield','砕けた盾の欠片・改','🛡️',2,D,'自分の盾を最大8消費。消費量と同じだけ敵の盾を剥ぐ。',(a,b)=>{spend(b,'shield',spend(a,'shield',8))},'rare','defense',['shield']);
 add('heal','供養の回帰','🕊️',2,S,'捨て札の最後の2枚を手札へ。回収1枚につきHP3回復。',(a)=>{heal(a,recover(a,2)*3)},'rare','support',['heal','recover']);
 add('summon','墓守の召集','👻',3,S,'自分の捨て札2枚につき不死者1体（最大3体）。',(a)=>{summon(a,'undead',cap(a.discard.length/2,3))},'rare','setup',['summon','discard']);
 add('poison','毒壺の空瓶','🧪',2,S,'自分の毒を最大5消費。消費量だけ山札の上から除外。',(a)=>{mill(a,spend(a,'poison',5),true)},'rare','setup',['poison','rift']);
 add('grave','封印された日記','📔',2,S,'手札の左端1枚を除外。その後、除外の最後の2枚を手札へ。',(a)=>{toss(a,1,true);recover(a,2,'exile')},'rare','support',['rift','recover']);
 add('grave','遺品の鎧','🎽',3,D,'自分の捨て札1枚につき盾3（最大18）。自分の除外1枚につき装甲1（最大3）。',(a)=>{gain(a,'shield',cap(a.discard.length*3,18));gain(a,'armor',cap(a.exile.length,3))},'rare','defense',['shield','armor','rift']);
 add('energy','墓所の帳簿係','📒',2,S,'今ターンに捨てた枚数だけ魔力（最大4）。除外の最後の1枚を手札へ。',(a)=>{mana(a,cap(a.discarded,4));recover(a,1,'exile')},'rare','support',['energy','rift']);
 add('debt','借金の墓碑','🪦',1,D,'自分に借金4。捨て札1枚につき盾2（最大16）。',(a)=>{gain(a,'debt',4);gain(a,'shield',cap(a.discard.length*2,16))},'rare','defense',['debt','shield']);
 add('heat','熱した紙吹雪','🎇',3,A,'自分の熱を最大10消費。消費量×2の強制ダメージ（最大20）。',(a,b)=>{force(b,cap(spend(a,'heat',10)*2,20))},'rare','payoff',['heat','force']);
 add('frost','氷結の墓標','🧊',3,A,'敵に凍結3。自分の除外1枚につき2ダメージ（最大12）。',(a,b)=>{gain(b,'frost',3);hit(a,b,cap(a.exile.length*2,12))},'rare','payoff',['frost','rift','attack']);
 add('rift','境界の書架','🗄️',3,S,'以後、自分が1枚除外するたび盾3。山札の上1枚を除外。',(a)=>{rule(a,'exile','shield',3);mill(a,1,true)},'rare','engine',['rift','shield','rule']);
 add('grave','除外の売掛','🧾',3,S,'以後、自分が1枚除外するたび敵に毒1。捨て札の最後の1枚を手札へ。',(a)=>{rule(a,'exile','poison',1,'enemy');recover(a,1)},'rare','engine',['rift','poison','rule']);
 add('heat','焦げ跡の一撃','🔥',2,A,'自分の熱1につき1ダメージ（最大12）。その後、熱を半分（切り捨て）消費。',(a,b)=>{hit(a,b,cap(a.heat,12));spend(a,'heat',Math.floor(a.heat/2))},'rare','payoff',['heat','attack']);
 add('shield','盾の墓掘り','🕳️',3,D,'自分の捨て札1枚につき盾2（最大16）。盾が10以上なら山札の上1枚を除外。',(a)=>{gain(a,'shield',cap(a.discard.length*2,16));if(a.shield>=10)mill(a,1,true)},'rare','defense',['shield','rift']);
 add('charge','蓄電された記録','⚡',3,S,'自分の蓄電を最大8消費し、同数の敵の手札を捨てさせ、同数の除外を手札へ。',(a,b)=>{const n=spend(a,'charge',8);toss(b,n);recover(a,n,'exile')},'rare','payoff',['charge','discard','rift']);
 add('omen','予見の墓碑','🗿',3,D,'自分の予兆を最大6消費し、消費量×2の盾。捨て札の最後の1枚を手札へ。',(a)=>{gain(a,'shield',spend(a,'omen',6)*2);recover(a,1)},'rare','defense',['omen','shield','recover']);
 add('grave','墓所の再録音','📼',4,X,'捨て札の最後の3枚と除外の最後の3枚を手札へ。回収1枚につき魔力1。',(a)=>{const n=recover(a,3)+recover(a,3,'exile');mana(a,n)},'rare','payoff',['recover','energy']);

 // ---- epic 22 (cost 1-6) ----
 add('grave','毒を綴る記録','📜',3,S,'以後、自分が1枚捨てるたび敵に毒2。',(a)=>{rule(a,'discard','poison',2,'enemy')},'epic','engine',['discard','poison','rule']);
 add('grave','墓碑の大斬撃','🪓',4,A,'今ターンに捨てた枚数×3＋除外の枚数（最大30）の通常攻撃。',(a,b)=>{hit(a,b,cap(a.discarded*3+a.exile.length,30))},'epic','payoff',['discard','rift','attack']);
 add('heat','熱の墓床','🔥',3,S,'以後、自分が1枚除外するたび熱2。',(a)=>{rule(a,'exile','heat',2)},'epic','engine',['rift','heat','rule']);
 add('grave','廃棄の供犠','☠️',3,S,'手札を全て除外し、除外した枚数×3の盾を得る。',(a)=>{gain(a,'shield',3*toss(a,a.hand.length,true))},'epic','support',['rift','shield']);
 add('poison','毒の大墓場','🍄',4,S,'敵の毒を最大10消費し、消費量の半分（切り捨て・最大5）だけ捨て札を回収。回収1枚につき盾4。',(a,b)=>{const k=recover(a,cap(spend(b,'poison',10)/2,5));gain(a,'shield',k*4)},'epic','payoff',['poison','recover','shield']);
 add('grave','墓所の召集簿','📇',3,S,'以後、自分が1枚除外するたび眷属1体。',(a)=>{rule(a,'exile','minions',1)},'epic','engine',['rift','summon','rule']);
 add('charge','蓄電の石棺','⚰️',3,D,'自分の蓄電を最大10消費し、消費量と同じ盾。同数（最大5）の捨て札を回収。',(a)=>{const n=spend(a,'charge',10);gain(a,'shield',n);recover(a,Math.min(5,n))},'epic','defense',['charge','shield','recover']);
 add('frost','凍った遺言','🧊',2,S,'自分の凍結を最大3消費し、消費量だけ捨て札の最後から手札へ。',(a)=>{recover(a,spend(a,'frost',3))},'epic','setup',['frost','recover']);
 add('omen','墓場の予言書','📜',4,S,'予兆を最大8消費し、消費量の半分（切り捨て）の除外を手札へ。',(a)=>{recover(a,Math.floor(spend(a,'omen',8)/2),'exile')},'epic','support',['omen','rift']);
 add('rift','空の書庫','📚',5,X,'自分の裂隙を最大10消費。消費量×2の盾。消費量の半分（最大5）の除外を手札へ。',(a)=>{const n=spend(a,'rift',10);gain(a,'shield',n*2);recover(a,Math.min(5,Math.floor(n/2)),'exile')},'epic','payoff',['rift','shield']);
 add('heat','焦熱の紙吹雪','🎆',4,A,'自分の熱を最大12消費し、消費量×2の通常攻撃（最大30）。',(a,b)=>{hit(a,b,cap(spend(a,'heat',12)*2,30))},'epic','payoff',['heat','attack']);
 add('grave','墓石の天蓋','🏛️',5,D,'山札の上3枚を除外。除外した枚数×4の盾（最大12）。',(a)=>{gain(a,'shield',cap(mill(a,3,true)*4,12))},'epic','defense',['rift','shield']);
 add('grave','墓場の交易・改','🪙',6,S,'捨て札の最後の4枚を手札へ。自分の除外1枚につき魔力1（最大4）。',(a)=>{recover(a,4);mana(a,cap(a.exile.length,4))},'epic','payoff',['recover','energy']);
 add('poison','毒の墓の掘削','🪏',3,S,'自分の毒を最大6消費。消費量だけ山札の上を除外し、同数の捨て札を回収。',(a)=>{const n=spend(a,'poison',6);mill(a,n,true);recover(a,n)},'epic','setup',['poison','rift','recover']);
 add('summon','墓守の大行列','👥',5,S,'自分の捨て札2枚につき不死者1体（最大4）。自分の除外2枚につき精霊1体（最大2）。',(a)=>{summon(a,'undead',cap(a.discard.length/2,4));summon(a,'spirit',cap(a.exile.length/2,2))},'epic','setup',['summon','discard','rift']);
 add('shield','盾の墓標化','🪦',4,D,'以後、自分が1枚捨てるたび盾2。盾を4得る。',(a)=>{rule(a,'discard','shield',2);gain(a,'shield',4)},'epic','engine',['shield','discard','rule']);
 add('heal','弔いの祭壇','⛪',4,S,'自分の除外1枚につきHP2回復（最大16）。以後、自分が1枚除外するたびHP1回復。',(a)=>{heal(a,cap(a.exile.length*2,16));rule(a,'exile','heal',1)},'epic','support',['heal','rift','rule']);
 add('grave','墓荒らしの鉤','🪝',2,A,'今ターンに除外した枚数×4の通常攻撃（最大24）。',(a,b)=>{hit(a,b,cap(a.exiled*4,24))},'epic','payoff',['rift','attack']);
 add('debt','借金の大葬列','💀',5,A,'自分の借金を最大12消費。消費量×2の固定ダメージ（最大24）。',(a,b)=>{force(b,cap(spend(a,'debt',12)*2,24))},'epic','payoff',['debt','force']);
 add('bomb','爆発する墓所','💥',4,S,'敵の爆弾を最大8消費し、消費量×3の固定ダメージ（最大24）。捨て札を3枚手札へ。',(a,b)=>{force(b,cap(spend(b,'bomb',8)*3,24));recover(a,3)},'epic','payoff',['bomb','force','recover']);
 add('grave','追放の宴','🎉',6,S,'今ターン除外1枚につき魔力1（最大6）。以後、自分が1枚除外するたび攻撃力1。',(a)=>{mana(a,cap(a.exiled,6));rule(a,'exile','power',1)},'epic','engine',['rift','energy','rule']);
 add('charge','墓場の充電機','🔌',2,S,'捨て札1枚につき蓄電1（最大5）。捨て札の最後の1枚を手札へ。',(a)=>{gain(a,'charge',cap(a.discard.length,5));recover(a,1)},'epic','setup',['charge','recover']);

 // ---- legend 18 (cost 3-9) ----
 add('grave','墓場の大倉庫','🏛️',3,S,'以後、自分が1枚捨てるたび熱1。以後、1枚除外するたび魔力1。捨て札の最後の2枚を手札へ。',(a)=>{rule(a,'discard','heat',1);rule(a,'exile','mana',1);recover(a,2)},'legend','engine',['discard','rift','rule']);
 add('grave','廃棄の大葬','⚰️',4,A,'捨て札1枚につき4ダメージ（最大32）。通常攻撃。その後、捨て札の最後の3枚を手札へ。',(a,b)=>{hit(a,b,cap(a.discard.length*4,32));recover(a,3)},'legend','payoff',['discard','attack','recover']);
 add('shield','盾の大墓所','🛡️',5,D,'自分の捨て札1枚につき盾5（最大40）。装甲2。以後、自分が1枚捨てるたび盾2。',(a)=>{gain(a,'shield',cap(a.discard.length*5,40));gain(a,'armor',2);rule(a,'discard','shield',2)},'legend','defense',['shield','discard','rule']);
 add('poison','腐敗の大礼','🍷',6,S,'敵の毒を最大15消費。消費量×3の固定ダメージ（最大45）。消費量の数（最大5）の捨て札を回収。',(a,b)=>{const k=spend(b,'poison',15);force(b,cap(k*3,45));recover(a,cap(k,5))},'legend','payoff',['poison','force','recover']);
 add('debt','墓場の大利息','📈',5,S,'自分の借金を最大12消費。消費量の3分の1（切り捨て）の除外を手札へ。同数の魔力を得る。',(a)=>{const k=cap(spend(a,'debt',12)/3,12);recover(a,k,'exile');mana(a,k)},'legend','payoff',['debt','rift','energy']);
 add('heat','炉心の大焼却','🌋',6,A,'自分の熱を最大15消費。消費量×2の固定ダメージ（最大40）。捨て札を3枚回収。',(a,b)=>{force(b,cap(spend(a,'heat',15)*2,40));recover(a,3)},'legend','payoff',['heat','force','recover']);
 add('frost','永久凍土の墓','❄️',4,D,'自分の凍結を最大12消費し、消費量×2の盾（最大24）。以後、自分が1枚除外するたび盾1。',(a)=>{gain(a,'shield',cap(spend(a,'frost',12)*2,24));rule(a,'exile','shield',1)},'legend','defense',['frost','shield','rule']);
 add('omen','予兆の墓暴き','🔮',5,S,'予兆を最大10消費。消費量の5まで除外を手札へ。残りは2倍の盾（最大20）。',(a)=>{const n=spend(a,'omen',10);const k=cap(n,5);recover(a,k,'exile');gain(a,'shield',cap((n-k)*2,20))},'legend','payoff',['omen','rift','shield']);
 add('rift','裂け目の大演説','🌌',6,S,'以後、自分が1枚除外するたび眷属1体。裂隙を最大8消費し、消費量と同数の眷属を得る。',(a)=>{rule(a,'exile','minions',1);gain(a,'minions',spend(a,'rift',8))},'legend','engine',['rift','summon','rule']);
 add('summon','墓守の大侵攻','🪽',6,X,'捨て札1枚につき不死者1体（最大4）。除外1枚につき精霊1体（最大4）。',(a)=>{summon(a,'undead',cap(a.discard.length,4));summon(a,'spirit',cap(a.exile.length,4))},'legend','payoff',['summon','discard','rift']);
 add('bomb','爆薬の墓場','🧨',4,S,'敵に爆弾4。捨て札の最後の3枚を手札へ。以後、自分が1枚捨てるたび敵に熱1。',(a,b)=>{gain(b,'bomb',4);recover(a,3);rule(a,'discard','heat',1,'enemy')},'legend','setup',['bomb','discard','rule']);
 add('heal','弔鐘の大礼拝','🔔',5,S,'捨て札と除外の合計1枚につきHP2回復（最大30）。除外の最後の3枚を手札へ。',(a)=>{heal(a,cap((a.discard.length+a.exile.length)*2,30));recover(a,3,'exile')},'legend','support',['heal','rift','recover']);
 add('energy','魔力の墓掘り人','⛏️',5,S,'以後、自分が1枚捨てるたび魔力1。以後、1枚除外するたび魔力1。2枚引く。',(a)=>{rule(a,'discard','mana',1);rule(a,'exile','mana',1);draw(a,2)},'legend','engine',['energy','discard','rift','rule']);
 add('charge','雷撃の墓碑','⚡',4,A,'自分の蓄電を最大12消費。消費量×2の通常攻撃（最大24）。',(a,b)=>{hit(a,b,cap(spend(a,'charge',12)*2,24))},'legend','payoff',['charge','attack']);
 add('grave','墓場の大剣','🗡️',6,A,'自分の除外1枚につき攻撃力1を得る（最大10）。その後、通常攻撃5ダメージ。',(a,b)=>{gain(a,'power',cap(a.exile.length,10));hit(a,b,5)},'legend','payoff',['rift','power','attack']);
 add('grave','百の墓碑','🪦',8,S,'捨て札1枚につき眷属1体（最大6）。除外1枚につき盾2（最大20）。',(a)=>{gain(a,'minions',cap(a.discard.length,6));gain(a,'shield',cap(a.exile.length*2,20))},'legend','payoff',['summon','rift','shield']);
 add('debt','借金の墓所','💸',7,X,'自分に借金10。捨て札の最後の5枚を手札へ。以後、自分が1枚捨てるたび魔力1。',(a)=>{gain(a,'debt',10);recover(a,5);rule(a,'discard','mana',1)},'legend','engine',['debt','discard','rule']);
 add('grave','墓場の大礼拝堂','⛪',9,D,'捨て札1枚につき盾4（最大40）。除外1枚につきHP2回復（最大30）。装甲3。',(a)=>{gain(a,'shield',cap(a.discard.length*4,40));heal(a,cap(a.exile.length*2,30));gain(a,'armor',3)},'legend','defense',['shield','heal','armor']);

 // ---- mythic 5 (LR, cost 7-12): 切り札の降臨 ----
 add('grave','墓所の大降臨','🌑',10,X,'捨て札と除外の合計1枚につき敵へ3の強制（最大90）。捨て札と除外の最後の9枚を手札へ。',(a,b)=>{force(b,cap((a.discard.length+a.exile.length)*3,90));recover(a,9)},'mythic','payoff',['discard','rift','force','recover']);
 add('grave','忘却の大葬送','⚱️',9,X,'捨て札1枚につき不死者1体（最大6）。除外1枚につき精霊1体（最大6）。その後、捨て札の枚数×2の通常攻撃（最大30）。',(a,b)=>{summon(a,'undead',cap(a.discard.length,6));summon(a,'spirit',cap(a.exile.length,6));hit(a,b,cap(a.discard.length*2,30))},'mythic','payoff',['summon','discard','attack']);
 add('grave','全焼の大禁書','📕',12,A,'自分の熱と、敵の毒・借金を全て消費。その合計×2の固定ダメージ（最大120）。',(a,b)=>{const k=spend(a,'heat',999)+spend(b,'poison',999)+spend(b,'debt',999);force(b,cap(k*2,120))},'mythic','payoff',['heat','poison','debt','force']);
 add('grave','墓場の大移植','🌳',8,S,'捨て札と除外の合計1枚につき最大HP2を増やす（最大60）。増えた分だけHPも回復する。',(a)=>{growMax(a,cap((a.discard.length+a.exile.length)*2,60),true)},'mythic','payoff',['discard','rift','heal']);
 add('grave','墓荒らしの王冠','👑',11,A,'今ターンに捨てた枚数×5と除外した枚数×5の通常攻撃（最大100）。不死者を捨てた枚数（最大4）召喚。',(a,b)=>{summon(a,'undead',cap(a.discarded,4));hit(a,b,cap((a.discarded+a.exiled)*5,100))},'mythic','payoff',['discard','rift','summon','attack']);

 if(cards.length-start!==100)throw Error('百花繚乱篇の登録数を確認してください: '+(cards.length-start));
}
