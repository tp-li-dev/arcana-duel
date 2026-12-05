/* 百花繚乱篇 cards-w-debt-2: 100 cards, edition 'wave'. 担当テーマ: debt（借金）。
 * 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し。
 *  - 借金を毒・熱・凍結・盾・HP・力・魔力へ変換する（spend の戻り値をそのまま別資源へ渡す）。
 *  - 敵へ借金を押し付け、敵のターン開始の強制ダメージに変える（借金の燃料化）。
 *  - 敵の毒・熱・凍結・盾・借金を借金／盾／ダメージへ移す（相手資源の横取り）。
 * 使うのは CONTRACT.md の既存ヘルパーのみ（gain, spend, hit, force, heal, payLife, growMax, draw, mana）。
 * 新フィールド・再帰・ループ無し。可変値は必ず上限（Math.min か 消費上限）を説明文に明記する。
 * 数値は草案。最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('debt','小口の取り立て','🧾',0,S,'自分の借金を最大2消費し、消費量と同じ盾を得る。',(a,b)=>{gain(a,'shield',spend(a,'debt',2));},'normal','setup',['shield']);
 add('debt','借用証書','📝',1,S,'敵に借金2。自分に盾1。',(a,b)=>{gain(b,'debt',2);gain(a,'shield',1);},'normal','setup',['shield']);
 add('debt','催促状・改','✉️',1,A,'敵の借金を最大4消費し、消費量×2＋3ダメージ（最大11）。',(a,b)=>{hit(a,b,3+spend(b,'debt',4)*2);},'normal','payoff',['attack']);
 add('debt','返済猶予','⏳',1,S,'自分の借金の半分（切り捨て、最大10）を消費する。',(a,b)=>{spend(a,'debt',Math.min(10,Math.floor(a.debt/2)));},'normal','setup',[]);
 add('debt','利払いの鐘','🔔',2,S,'自分の借金を最大3消費し、消費量×2のHPを回復（最大6）。',(a,b)=>{heal(a,spend(a,'debt',3)*2);},'normal','setup',['heal']);
 add('debt','押し付けの手形','📄',2,S,'敵に借金4。自分の借金を最大2消費する。',(a,b)=>{gain(b,'debt',4);spend(a,'debt',2);},'normal','setup',[]);
 add('debt','借金の種','🌱',0,S,'自分に借金2。魔力1を得る。',(a,b)=>{gain(a,'debt',2);mana(a,1);},'normal','setup',['mana']);
 add('poison','毒入りの返済','🧪',2,S,'自分の借金を最大4消費し、消費量と同じ毒を敵に与える。',(a,b)=>{gain(b,'poison',spend(a,'debt',4));},'normal','setup',['poison']);
 add('heat','熱い返済','🔥',2,S,'自分の借金を最大4消費し、消費量と同じ熱を敵に与える。',(a,b)=>{gain(b,'heat',spend(a,'debt',4));},'normal','setup',['heat']);
 add('frost','凍てつく督促・改','❄️',2,S,'自分の借金を最大3消費し、消費量と同じ凍結を敵に与える。',(a,b)=>{gain(b,'frost',spend(a,'debt',3));},'normal','setup',['frost']);
 add('debt','血の利子','🩸',1,A,'自分の借金を最大3消費し、その量を加えた基礎3の攻撃（最大9）。',(a,b)=>{hit(a,b,3+spend(a,'debt',3));},'normal','payoff',['attack','heal']);
 add('debt','担保の盾','🛡️',2,D,'盾2。自分の借金1につき盾1を追加（最大6）。',(a,b)=>{gain(a,'shield',2+Math.min(6,a.debt));},'normal','payoff',['shield']);
 add('debt','借り換え','🔁',1,S,'自分の借金を最大3消費し、同じ量の借金を敵に与える。',(a,b)=>{gain(b,'debt',spend(a,'debt',3));},'normal','setup',[]);
 add('debt','赤字の札','📉',0,S,'敵に借金1。手札を1枚引く。',(a,b)=>{gain(b,'debt',1);draw(a,1);},'normal','setup',['draw']);
 add('debt','借金の雨','🌧️',2,A,'敵に借金2。敵の借金1につき1ダメージ（最大5）。',(a,b)=>{gain(b,'debt',2);hit(a,b,Math.min(5,b.debt));},'normal','payoff',['attack']);
 add('debt','借金の換金','💱',1,S,'自分の借金を最大3消費し、消費量だけ魔力を得る。',(a,b)=>{mana(a,spend(a,'debt',3));},'normal','setup',['mana']);
 add('debt','無利子の盾','🧱',1,D,'盾3。自分の借金が無ければさらに盾3。',(a,b)=>{gain(a,'shield',a.debt>0?3:6);},'normal','support',['shield']);
 add('debt','借金の火花','✨',1,A,'自分の借金を最大2消費し、消費量の強制ダメージ（最大2）。',(a,b)=>{force(b,spend(a,'debt',2));},'normal','setup',['force']);
 add('debt','負債の鎖','⛓️',2,S,'敵に借金2と凍結1。',(a,b)=>{gain(b,'debt',2);gain(b,'frost',1);},'normal','setup',['frost']);
 add('debt','借金のしずく','💧',0,S,'自分の借金を1消費し、HPを1回復。',(a,b)=>{heal(a,spend(a,'debt',1));},'normal','setup',['heal']);
 add('debt','借金の盾返し','🪞',2,D,'自分の借金を最大3消費し、消費量×2の盾を得る（最大6）。',(a,b)=>{gain(a,'shield',spend(a,'debt',3)*2);},'normal','payoff',['shield']);
 add('debt','借金の加速','🚀',1,B,'自分に借金2。力2を得る。',(a,b)=>{gain(a,'debt',2);gain(a,'power',2);},'normal','setup',['power']);
 add('poison','毒の借金化','⚗️',2,A,'敵の毒を最大3消費し、同じ量の借金を敵に与える。基礎2の攻撃。',(a,b)=>{gain(b,'debt',spend(b,'poison',3));hit(a,b,2);},'normal','payoff',['poison','attack']);
 add('heat','熱の債権','🌡️',2,S,'敵の熱を最大4消費し、同じ量の借金を敵に与える。',(a,b)=>{gain(b,'debt',spend(b,'heat',4));},'normal','payoff',['heat']);
 add('frost','凍結の盾','🧊',1,D,'敵の凍結を最大3消費し、同じ量の盾を得る。',(a,b)=>{gain(a,'shield',spend(b,'frost',3));},'normal','support',['shield']);
 add('blood','血の帳尻','🩸',0,S,'自分のHPを2支払う（1未満にはならない）。自分の借金を2消費。',(a,b)=>{payLife(a,2);spend(a,'debt',2);},'normal','setup',['lifecost']);
 add('debt','借金の鏡','🪞',2,D,'敵の借金を最大3消費し、消費量の盾を得る。自分に借金1。',(a,b)=>{gain(a,'shield',spend(b,'debt',3));gain(a,'debt',1);},'normal','support',['shield']);
 add('debt','担保の炎','🔥',3,A,'自分の借金を最大4消費し、基礎2＋消費量の攻撃（最大6）。敵に借金1。',(a,b)=>{hit(a,b,2+spend(a,'debt',4));gain(b,'debt',1);},'normal','payoff',['attack']);

 // ---- rare 27 (cost 0-4) ----
 add('debt','借金の火柱','🔥',3,A,'自分の借金を最大5消費し、消費量×2の攻撃（最大10）。',(a,b)=>{hit(a,b,Math.min(10,spend(a,'debt',5)*2));},'rare','payoff',['attack']);
 add('debt','債権の回収・改','📜',2,S,'敵の借金を全て消費し、消費量×2の固定ダメージ（最大20）。',(a,b)=>{force(b,Math.min(20,spend(b,'debt',b.debt)*2));},'rare','payoff',['force']);
 add('poison','借金の毒壺','🧪',2,S,'自分の借金を最大6消費。半分（切り捨て）の毒を敵に、残りを盾にする。',(a,b)=>{const s=spend(a,'debt',6);gain(b,'poison',Math.floor(s/2));gain(a,'shield',s-Math.floor(s/2));},'rare','payoff',['poison','shield']);
 add('debt','連判の押し付け','✍️',2,D,'敵に借金3。敵の借金（最大5）と同じ量の盾を得る。',(a,b)=>{gain(b,'debt',3);gain(a,'shield',Math.min(5,b.debt));},'rare','setup',['shield']);
 add('heat','熱の利息','🔥',2,S,'自分の借金を最大4消費し、消費量×2の熱を敵に与える（最大8）。',(a,b)=>{gain(b,'heat',spend(a,'debt',4)*2);},'rare','payoff',['heat']);
 add('frost','凍る借金','❄️',3,A,'敵に凍結3。敵の借金1につき2ダメージ（最大10）。',(a,b)=>{gain(b,'frost',3);hit(a,b,Math.min(10,b.debt)*2);},'rare','payoff',['frost','attack']);
 add('blood','血の清算','🩸',1,S,'自分のHPを最大3支払い（1未満にはならない）、支払った量と同じ借金を消費。',(a,b)=>{spend(a,'debt',payLife(a,3));},'rare','payoff',['lifecost']);
 add('debt','借金の再生','💚',2,D,'自分の借金を最大5消費。半分（切り捨て）を回復し、残りを盾にする。',(a,b)=>{const s=spend(a,'debt',5);heal(a,Math.floor(s/2));gain(a,'shield',s-Math.floor(s/2));},'rare','payoff',['heal','shield']);
 add('shield','盾の督促','⛓️',2,S,'敵の盾を最大8消費し、同じ量の借金を敵に与える。',(a,b)=>{gain(b,'debt',spend(b,'shield',8));},'rare','setup',['shield','debt']);
 add('poison','負債の疫病','🦠',3,S,'敵に毒3と借金3。自分の借金を1消費。',(a,b)=>{gain(b,'poison',3);gain(b,'debt',3);spend(a,'debt',1);},'rare','setup',['poison']);
 add('debt','借金の大槌','🔨',3,A,'自分の借金を最大8消費し、基礎2＋消費量の攻撃（最大10）。',(a,b)=>{hit(a,b,2+spend(a,'debt',8));},'rare','payoff',['attack']);
 add('debt','借金の城壁','🏯',3,D,'敵に借金5。敵の借金（押し付け後）より自分の借金が多ければ盾5。',(a,b)=>{gain(b,'debt',5);if(a.debt>b.debt)gain(a,'shield',5);},'rare','setup',['shield']);
 add('debt','帳消しの盾','📒',1,D,'自分の借金を全て消費し、消費量だけ盾を得る（最大15）。',(a,b)=>{gain(a,'shield',Math.min(15,spend(a,'debt',a.debt)));},'rare','payoff',['shield']);
 add('debt','債務の変換炉','⚗️',2,X,'自分の借金を最大5消費し、消費量と同じ熱を自分に与え、同量の力を得る。',(a,b)=>{const s=spend(a,'debt',5);gain(a,'heat',s);gain(a,'power',s);},'rare','payoff',['heat','power']);
 add('frost','凍り付く督促','❄️',2,S,'敵の借金を最大3消費し、同じ量の凍結を敵に与える。',(a,b)=>{gain(b,'frost',spend(b,'debt',3));},'rare','payoff',['frost']);
 add('debt','負債の城壁','🧱',3,D,'自分の借金1につき盾2（最大10）。敵に借金1。',(a,b)=>{gain(a,'shield',Math.min(10,a.debt*2));gain(b,'debt',1);},'rare','setup',['shield']);
 add('blood','血の借り入れ','🩸',0,S,'自分に借金3。HPを4回復。',(a,b)=>{gain(a,'debt',3);heal(a,4);},'rare','setup',['heal']);
 add('debt','借金の逆流','🔄',2,S,'敵の借金を全て自分に移し、移した量×2の固定ダメージを敵に与える（最大20）。',(a,b)=>{const m=spend(b,'debt',b.debt);gain(a,'debt',m);force(b,Math.min(20,m*2));},'rare','payoff',['force']);
 add('heat','熱の押し売り','🛒',1,S,'自分の熱を最大4消費し、同じ量の借金を敵に与える。',(a,b)=>{gain(b,'debt',spend(a,'heat',4));},'rare','payoff',['heat']);
 add('debt','利払いの剣','⚔️',3,A,'自分の借金を最大6消費し、消費量と同じ貫通ダメージを与える（最大6）。',(a,b)=>{hit(a,b,spend(a,'debt',6),true);},'rare','payoff',['pierce']);
 add('debt','借金の灯火','🕯️',0,B,'自分に借金1。力1と盾1を得る。',(a,b)=>{gain(a,'debt',1);gain(a,'power',1);gain(a,'shield',1);},'rare','setup',['power']);
 add('debt','債権の魔術','📖',2,S,'敵の借金を最大3消費し、消費量だけ自分の魔力を得る。',(a,b)=>{mana(a,spend(b,'debt',3));},'rare','payoff',['mana']);
 add('poison','毒の押し付け','🧪',2,S,'自分の毒を最大3消費し、同じ量の借金を敵に与える。',(a,b)=>{gain(b,'debt',spend(a,'poison',3));},'rare','payoff',['poison']);
 add('debt','負債の鏡写し','🪞',3,S,'自分と敵の借金を入れ替える。',(a,b)=>{const mine=spend(a,'debt',a.debt);const theirs=spend(b,'debt',b.debt);gain(a,'debt',theirs);gain(b,'debt',mine);},'rare','payoff',[]);
 add('debt','借金の閃光','⚡',2,A,'自分の借金1につき1ダメージ（最大8）。',(a,b)=>{hit(a,b,Math.min(8,a.debt));},'rare','payoff',['attack']);
 add('debt','凍った借用書','📜',2,D,'敵の凍結1につき盾2（最大12）。敵に借金2。',(a,b)=>{gain(a,'shield',Math.min(6,b.frost)*2);gain(b,'debt',2);},'rare','setup',['shield','frost']);
 add('blood','血の利子取り立て','🩸',2,S,'自分のHPを最大4支払い（1未満にはならない）。支払った量×2の借金を敵に与える（最大8）。',(a,b)=>{gain(b,'debt',payLife(a,4)*2);},'rare','payoff',['lifecost','debt']);

 // ---- epic 22 (cost 1-6) ----
 add('debt','借金の大波','🌊',4,A,'自分の借金を最大12消費し、基礎4＋消費量の攻撃（最大16）。',(a,b)=>{hit(a,b,4+spend(a,'debt',12));},'epic','payoff',['attack']);
 add('debt','負債の連鎖','⛓️',3,S,'敵の借金を最大6消費し、同じ量の毒を敵に与え、同じ量の盾を得る。',(a,b)=>{const s=spend(b,'debt',6);gain(b,'poison',s);gain(a,'shield',s);},'epic','payoff',['poison','shield']);
 add('debt','利子の大金庫','🏦',4,D,'自分の借金を最大10消費し、同じ量の盾を得る。消費量の半分（切り捨て）のHPを回復。',(a,b)=>{const s=spend(a,'debt',10);gain(a,'shield',s);heal(a,Math.floor(s/2));},'epic','payoff',['shield','heal']);
 add('blood','血の押し付け','🩸',2,S,'自分のHPを最大5支払い（1未満にはならない）。支払った量×2の借金を敵に与える（最大10）。',(a,b)=>{gain(b,'debt',payLife(a,5)*2);},'epic','setup',['lifecost','debt']);
 add('heat','熱の清算','🔥',4,S,'敵の熱を全て消費し、半分（切り捨て）を敵の借金に、残りを固定ダメージ（最大40）。',(a,b)=>{const h=spend(b,'heat',b.heat);const half=Math.floor(h/2);gain(b,'debt',half);force(b,Math.min(40,h-half));},'epic','payoff',['force']);
 add('frost','凍える督促','❄️',3,A,'敵に凍結4。敵の借金を全て消費し、消費量の貫通ダメージ（最大30）。',(a,b)=>{gain(b,'frost',4);hit(a,b,Math.min(30,spend(b,'debt',b.debt)),true);},'epic','payoff',['frost','pierce']);
 add('debt','蓄財の負債','📈',3,B,'自分に借金4。自分の力4と盾4を得る。',(a,b)=>{gain(a,'debt',4);gain(a,'power',4);gain(a,'shield',4);},'epic','setup',['power','shield']);
 add('debt','借金の鎧','🧥',4,D,'自分の借金1につき盾1（最大16）。自分の借金を半分消費（切り捨て）。',(a,b)=>{gain(a,'shield',Math.min(16,a.debt));spend(a,'debt',Math.floor(a.debt/2));},'epic','payoff',['shield']);
 add('poison','毒の借金化学','⚗️',3,S,'敵の毒を最大8消費し、同じ量の借金を敵に与える。消費量の半分のHPを回復。',(a,b)=>{const s=spend(b,'poison',8);gain(b,'debt',s);heal(a,Math.floor(s/2));},'epic','payoff',['poison','heal']);
 add('frost','凍る契約','📑',2,S,'自分の借金を全て消費し、消費量×2の凍結を敵に与える（最大30）。',(a,b)=>{gain(b,'frost',Math.min(30,spend(a,'debt',a.debt)*2));},'epic','payoff',['frost']);
 add('heat','借金の火山','🌋',5,A,'自分の借金を最大12消費し、消費量×2の熱を敵に与える。基礎4の攻撃。',(a,b)=>{const s=spend(a,'debt',12);gain(b,'heat',s*2);hit(a,b,4);},'epic','payoff',['heat','attack']);
 add('debt','負債の聖堂','⛪',4,D,'自分の借金を最大8消費し、消費量と同じHPを回復し、同じ量の盾を得る。',(a,b)=>{const s=spend(a,'debt',8);heal(a,s);gain(a,'shield',s);},'epic','payoff',['heal','shield']);
 add('debt','押し付けの連鎖','🔗',4,S,'敵に借金6。敵の借金1につき2ダメージ（最大16）。',(a,b)=>{gain(b,'debt',6);hit(a,b,Math.min(16,b.debt*2));},'epic','payoff',['attack']);
 add('debt','借用印の守護','🪪',3,D,'自分に借金3。盾6。敵の凍結を最大5消費し、同じ量の盾を得る。',(a,b)=>{gain(a,'debt',3);gain(a,'shield',6+spend(b,'frost',5));},'epic','support',['shield','frost']);
 add('blood','血の債務者','🩸',2,B,'自分のHPを最大6支払い（1未満にはならない）。支払った量と同じ力と借金を得る。',(a,b)=>{const p=payLife(a,6);gain(a,'power',p);gain(a,'debt',p);},'epic','payoff',['lifecost','power']);
 add('poison','借金の毒染め','☠️',3,S,'敵の借金1につき毒1を与え（最大10）、敵の借金を半分消費（切り捨て）。',(a,b)=>{gain(b,'poison',Math.min(10,b.debt));spend(b,'debt',Math.floor(b.debt/2));},'epic','payoff',['poison']);
 add('frost','凍結と借金の会計','📊',3,S,'敵の凍結と借金をそれぞれ最大6消費し、合計量の固定ダメージ（最大12）。',(a,b)=>{const f=spend(b,'frost',6);const d=spend(b,'debt',6);force(b,Math.min(12,f+d));},'epic','payoff',['force']);
 add('shield','盾の督促官','🏛️',3,S,'敵の盾を最大10消費し、同じ量の借金を敵に与える。自分の借金を最大10消費し、同じ量の盾を得る。',(a,b)=>{gain(b,'debt',spend(b,'shield',10));gain(a,'shield',spend(a,'debt',10));},'epic','payoff',['shield','debt']);
 add('heat','熱の血盟','♨️',2,X,'自分の熱を全て消費し、消費量の回復（最大15）と同量の借金を敵に与える（最大15）。',(a,b)=>{const s=spend(a,'heat',a.heat);heal(a,Math.min(15,s));gain(b,'debt',Math.min(15,s));},'epic','payoff',['heal','debt']);
 add('debt','借金の雪崩','🌨️',5,S,'自分の借金を最大12消費し、消費量×3の固定ダメージ（最大36）。',(a,b)=>{force(b,Math.min(36,spend(a,'debt',12)*3));},'epic','payoff',['force']);
 add('debt','借金の逆行','⏪',3,S,'自分の借金を全て消費し、その半分（切り捨て、最大10）を敵に借金として与える。',(a,b)=>{gain(b,'debt',Math.min(10,Math.floor(spend(a,'debt',a.debt)/2)));},'epic','payoff',['debt']);
 add('debt','負債者の大号令','📯',6,B,'自分に借金8。力8・盾8を得て、魔力3を得る。',(a,b)=>{gain(a,'debt',8);gain(a,'power',8);gain(a,'shield',8);mana(a,3);},'epic','setup',['power','shield','mana']);

 // ---- legend 18 (cost 3-9) ----
 add('debt','借金の大王','👑',5,A,'自分の借金を最大15消費し、基礎6＋消費量の攻撃（最大21）。',(a,b)=>{hit(a,b,6+spend(a,'debt',15));},'legend','payoff',['attack']);
 add('debt','債権者の審判','⚖️',4,S,'敵の借金と盾を全て消費し、合計量の固定ダメージ（最大60）。',(a,b)=>{force(b,Math.min(60,spend(b,'debt',b.debt)+spend(b,'shield',b.shield)));},'legend','payoff',['force','shield']);
 add('heat','燃える帳簿','📕',6,S,'自分の借金を最大20消費し、同じ量の熱を敵に与える。消費量の4分の1の魔力を得る。',(a,b)=>{const s=spend(a,'debt',20);gain(b,'heat',s);mana(a,Math.floor(s/4));},'legend','payoff',['heat','mana']);
 add('frost','凍える債権','🧊',5,S,'敵の借金を最大10消費し、消費量×2の凍結を敵に与え、同量の盾を得る。',(a,b)=>{const s=spend(b,'debt',10);gain(b,'frost',s*2);gain(a,'shield',s);},'legend','payoff',['frost','shield']);
 add('blood','血の大借金','🩸',7,S,'自分のHPを半分（切り捨て、1未満にはならない）支払い、支払った量×3の借金を敵に与える（最大60）。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));gain(b,'debt',Math.min(60,p*3));},'legend','payoff',['lifecost','debt']);
 add('debt','押し付けの大審判','⚖️',6,A,'敵に借金8。敵の借金を全て消費し、消費量の貫通ダメージ（最大40）。',(a,b)=>{gain(b,'debt',8);hit(a,b,Math.min(40,spend(b,'debt',b.debt)),true);},'legend','payoff',['pierce']);
 add('debt','負債の大城塞','🏰',5,D,'自分の借金1につき盾3（最大30）。自分の借金を半分消費（切り捨て）。装甲3。',(a,b)=>{gain(a,'shield',Math.min(30,a.debt*3));spend(a,'debt',Math.floor(a.debt/2));gain(a,'armor',3);},'legend','payoff',['shield','armor']);
 add('poison','大錬金術','⚗️',6,S,'自分の借金を最大12消費し、同じ量の毒を敵に与え、同じ量の盾を得る。',(a,b)=>{const s=spend(a,'debt',12);gain(b,'poison',s);gain(a,'shield',s);},'legend','payoff',['poison','shield']);
 add('heat','熱血の清算','🔥',7,A,'自分の熱を全て消費し、消費量×2の貫通攻撃（最大40）。',(a,b)=>{hit(a,b,Math.min(40,spend(a,'heat',a.heat)*2),true);},'legend','payoff',['heat','pierce']);
 add('frost','凍った城塞','🏯',6,D,'敵の凍結を全て消費し、消費量の盾（最大40）。消費量の半分（最大10）の借金を敵に与える。',(a,b)=>{const f=spend(b,'frost',b.frost);gain(a,'shield',Math.min(40,f));gain(b,'debt',Math.min(10,Math.floor(f/2)));},'legend','payoff',['frost','shield']);
 add('debt','負債の魔神','👹',8,A,'自分の借金を最大20消費し、基礎5＋消費量×2の攻撃（最大45）。消費量10以上なら敵に毒10。',(a,b)=>{const s=spend(a,'debt',20);if(s>=10)gain(b,'poison',10);hit(a,b,5+s*2);},'legend','payoff',['attack','poison']);
 add('poison','毒の利子','🕷️',5,S,'敵に借金5。敵の毒1につき借金1を追加（最大10）。',(a,b)=>{gain(b,'debt',5+Math.min(10,b.poison));},'legend','payoff',['poison','debt']);
 add('debt','強欲の金庫','💰',4,B,'自分の借金の半分（切り捨て、最大30）の力を得る。自分に借金5。',(a,b)=>{gain(a,'power',Math.min(30,Math.floor(a.debt/2)));gain(a,'debt',5);},'legend','payoff',['power']);
 add('debt','借金の天秤','⚖️',5,S,'自分と敵の借金をそれぞれ半分（切り捨て）消費し、合計量の盾（最大40）を得る。',(a,b)=>{const x=spend(a,'debt',Math.floor(a.debt/2));const y=spend(b,'debt',Math.floor(b.debt/2));gain(a,'shield',Math.min(40,x+y));},'legend','payoff',['shield']);
 add('frost','熱凍の両替','🧊',6,S,'敵の熱と凍結を全て消費し、合計量（最大60）だけ敵に借金を与え、同量の盾を得る。',(a,b)=>{const t=Math.min(60,spend(b,'heat',b.heat)+spend(b,'frost',b.frost));gain(b,'debt',t);gain(a,'shield',t);},'legend','payoff',['heat','frost']);
 add('debt','負債の大演説','📣',6,B,'自分に借金6。自分の借金（最大50）と同じ量の力を得る。',(a,b)=>{gain(a,'debt',6);gain(a,'power',Math.min(50,a.debt));},'legend','payoff',['power']);
 add('debt','呪縛の大取立て','📜',7,S,'敵の借金を全て消費し、消費量×3の固定ダメージ（最大90）。自分の借金を全て消費し、消費量の盾（最大30）。',(a,b)=>{force(b,Math.min(90,spend(b,'debt',b.debt)*3));gain(a,'shield',Math.min(30,spend(a,'debt',a.debt)));},'legend','payoff',['force','shield']);
 add('debt','借金の大蒸留','⚗️',8,X,'自分の借金を全て消費し、半分（切り捨て）を熱、残りを毒として敵に与える（各最大30）。',(a,b)=>{const s=spend(a,'debt',a.debt);const h=Math.floor(s/2);gain(b,'heat',Math.min(30,h));gain(b,'poison',Math.min(30,s-h));},'legend','payoff',['heat','poison']);

 // ---- mythic 5 (cost 8-11, LR) ----
 add('debt','負債王の降臨','👑',10,X,'自分の借金を全て消費し、消費量×2の固定ダメージ（最大100）。敵に消費量の半分（最大30）の借金。',(a,b)=>{const s=spend(a,'debt',a.debt);force(b,Math.min(100,s*2));gain(b,'debt',Math.min(30,Math.floor(s/2)));},'mythic','payoff',['force','debt']);
 add('debt','債務の大審判','⚖️',9,S,'敵の借金と盾を全て消費し、合計量の半分の固定ダメージ（最大80）。合計量と同じ盾（最大80）を得る。',(a,b)=>{const t=spend(b,'debt',b.debt)+spend(b,'shield',b.shield);force(b,Math.min(80,Math.floor(t/2)));gain(a,'shield',Math.min(80,t));},'mythic','payoff',['force','shield']);
 add('blood','血染めの大契約','🩸',8,S,'自分のHPを最大30支払い（1未満にはならない）。支払った量×3の借金を敵に与える（最大90）。支払った量を回復。',(a,b)=>{const p=payLife(a,30);gain(b,'debt',Math.min(90,p*3));heal(a,p);},'mythic','payoff',['lifecost','debt','heal']);
 add('heat','債務の神炉','🌋',10,X,'自分の借金を全て消費し、消費量×2の熱を敵に与える（最大120）。同量の盾（最大120）を得る。',(a,b)=>{const s=spend(a,'debt',a.debt);gain(b,'heat',Math.min(120,s*2));gain(a,'shield',Math.min(120,s));},'mythic','payoff',['heat','shield']);
 add('debt','負債の不死城','🏯',11,B,'自分の借金を全て消費し、消費量だけ最大HPを増やす（最大60、増えた分は回復）。敵に消費量の半分（最大30）の借金。',(a,b)=>{const s=Math.min(60,spend(a,'debt',a.debt));growMax(a,s);gain(b,'debt',Math.min(30,Math.floor(s/2)));},'mythic','payoff',['maxhp','debt']);

 if(cards.length-start!==100)throw Error('百花繚乱篇 debt-2 の登録数を確認してください: '+(cards.length-start));
}
