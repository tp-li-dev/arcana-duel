/* 百花繚乱篇 cards-w-gen-9.js (汎用): 100 cards, edition 'wave'. Focus: 状態異常の押し付けと変換。
 * 敵へ毒・借金・爆弾・熱・霜・凍結・弱体・罪を同時に与え、敵の状態異常の種類数（dn）や残量を数えて強くなる。
 * 変換: 自分の資源（毒・借金・盾・充電・予兆・裂け目・マナ・HP）を消費して固定ダメージ・盾・攻撃力へ。
 * 可変値はすべて Math.min で上限を設け、説明文に上限を書く。新ヘルパー・新フィールド・再帰は使わない。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };
 // 敵の状態異常の種類数を数える（ブロック内のみ有効）。
 const DK=['poison','debt','bomb','heat','frost','weak','vuln','freeze','tax','sin'];
 const dn=f=>DK.filter(k=>f[k]>0).length;

 // ---- poison (6) ----
 add('poison','毒霧の吹付','🌫️',1,S,'敵に毒3を与え、敵の状態異常の種類1つにつき毒1を追加（最大4）。',(a,b)=>{const k=dn(b);gain(b,'poison',3+Math.min(k,4));},'normal','setup',['poison','status']);
 add('poison','腐食の爪','🦂',2,A,'敵に8ダメージ。敵の毒1につき追加2ダメージ（毒は20まで、追加は最大40）。',(a,b)=>{hit(a,b,8+Math.min(b.poison,20)*2);},'normal','payoff',['poison','attack']);
 add('poison','病毒の糸','🕸️',2,S,'敵に毒4と弱体2を与え、自分に毒1を与える。',(a,b)=>{gain(b,'poison',4);gain(b,'weak',2);gain(a,'poison',1);},'rare','setup',['poison','weak']);
 add('poison','感染連鎖','🦠',3,S,'敵の毒を倍にし（増える量は最大30）、敵に罪2を刻む。',(a,b)=>{gain(b,'poison',Math.min(b.poison,30));gain(b,'sin',2);},'epic','payoff',['poison','sin']);
 add('poison','疫病の大流行','☣️',6,S,'敵に毒6・借金4・凍結1を与え、敵の状態異常の種類×6の固定ダメージ（最大60）。',(a,b)=>{gain(b,'poison',6);gain(b,'debt',4);gain(b,'freeze',1);force(b,Math.min(dn(b),10)*6);},'legend','payoff',['poison','debt','freeze','force']);
 add('poison','毒神の終焉','🐍',9,X,'自分の毒を最大40消費し、消費量×3の固定ダメージ。敵に毒10と借金5を与える。',(a,b)=>{const s=spend(a,'poison',Math.min(a.poison,40));force(b,s*3);gain(b,'poison',10);gain(b,'debt',5);},'mythic','payoff',['poison','force']);

 // ---- debt (6) ----
 add('debt','小さな借用書','📜',1,S,'敵に借金3を与え、敵の毒1につき借金1を追加（最大5）。',(a,b)=>{gain(b,'debt',3+Math.min(b.poison,5));},'normal','setup',['debt']);
 add('debt','督促の一撃','💸',2,A,'敵に6ダメージ。敵の借金1につき追加3ダメージ（借金は20まで、追加は最大60）。',(a,b)=>{hit(a,b,6+Math.min(b.debt,20)*3);},'rare','payoff',['debt','attack']);
 add('debt','利子の契約','📝',3,S,'敵の借金を倍にする（増える量は最大20）。敵に弱体2を与える。',(a,b)=>{gain(b,'debt',Math.min(b.debt,20));gain(b,'weak',2);},'rare','engine',['debt','weak']);
 add('debt','負債の押し付け','🧾',4,X,'自分の借金を最大30まで敵へ移し、移した量×2の盾を得る。',(a,b)=>{const m=spend(a,'debt',Math.min(a.debt,30));gain(b,'debt',m);gain(a,'shield',m*2);},'epic','engine',['debt','shield']);
 add('debt','大帳簿の清算','📚',6,S,'敵の盾を全て奪って自分の盾にし、敵に借金6を与える。',(a,b)=>{const s=spend(b,'shield',b.shield);gain(a,'shield',s);gain(b,'debt',6);},'legend','payoff',['debt','shield']);
 add('debt','返済不能の審判','🧮',10,S,'敵の借金を最大40消費し、消費量×3の固定ダメージ。敵に借金10を与える。',(a,b)=>{const s=Math.min(spend(b,'debt',Math.min(b.debt,40)),40);force(b,s*3);gain(b,'debt',10);},'mythic','payoff',['debt','force']);

 // ---- blood (6) ----
 add('blood','血の盃・改','🩸',0,B,'自分のHPを2支払い、盾を4得る。',(a,b)=>{payLife(a,2);gain(a,'shield',4);},'normal','setup',['blood','shield']);
 add('blood','切り裂く流血','🗡️',2,A,'自分のHPを3支払い、敵に7＋支払い量×2の攻撃。',(a,b)=>{hit(a,b,7+payLife(a,3)*2);},'normal','payoff',['blood','attack']);
 add('blood','血の契約書・極','📄',3,S,'自分のHPを最大20支払い、支払った量と同じ毒と借金を敵に与える。',(a,b)=>{const p=payLife(a,20);gain(b,'poison',p);gain(b,'debt',p);},'rare','setup',['blood','poison','debt']);
 add('blood','流血の供物','🍷',4,B,'自分のHPを半分（切り捨て）支払い、支払った量×2の盾を得る（最大60）。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));gain(a,'shield',Math.min(p*2,60));},'epic','engine',['blood','shield']);
 add('blood','鮮血の大斬撃','🔪',5,A,'自分のHPを半分支払い、支払い量の固定ダメージ（最大80）。敵に毒と罪を支払い量の1/4ずつ（最大10）。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));force(b,Math.min(p,80));const q=Math.min(Math.floor(p/4),10);gain(b,'poison',q);gain(b,'sin',q);},'legend','payoff',['blood','force']);
 add('blood','血潮の逆流','🌊',6,S,'自分のHPを半分支払い、支払い量の固定ダメージ（最大90）。このターンの被ダメ（最大30）を回復。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));force(b,Math.min(p,90));heal(a,Math.min(a.damageTaken,30));},'legend','payoff',['blood','force','heal']);

 // ---- bomb (6) ----
 add('bomb','時限の火薬','💣',1,S,'敵に爆弾1を与え、敵の熱1につき爆弾を追加（最大3）。爆弾1つは敵の次ターン開始時に10ダメージ。',(a,b)=>{gain(b,'bomb',1+Math.min(b.heat,3));},'normal','setup',['bomb']);
 add('bomb','導火線・極','🧨',2,S,'敵に爆弾2と熱2を与え、敵の盾を最大20剥ぐ。',(a,b)=>{gain(b,'bomb',2);gain(b,'heat',2);spend(b,'shield',20);},'rare','setup',['bomb','heat','shield']);
 add('bomb','爆砕の投擲','🎯',3,A,'敵の爆弾を最大15消費し、消費量×6の固定ダメージ（最大90）。',(a,b)=>{const s=spend(b,'bomb',Math.min(b.bomb,15));force(b,s*6);},'rare','payoff',['bomb','force']);
 add('bomb','連鎖爆発','🎆',3,S,'敵の爆弾を倍にする（増える量は最大10）。敵に熱2を与える。',(a,b)=>{gain(b,'bomb',Math.min(b.bomb,10));gain(b,'heat',2);},'epic','engine',['bomb','heat']);
 add('bomb','自爆の護符','🧿',2,D,'自分の爆弾を最大10消費し、消費量×3の盾を得る。',(a,b)=>{const s=spend(a,'bomb',Math.min(a.bomb,10));gain(a,'shield',s*3);},'epic','defense',['bomb','shield']);
 add('bomb','黒煙の大爆発','💥',7,S,'敵の爆弾を最大15消費し×8、敵の熱を最大15消費し×2の固定ダメージ（合計最大150）。',(a,b)=>{const s=spend(b,'bomb',Math.min(b.bomb,15));force(b,s*8);const t=spend(b,'heat',Math.min(b.heat,15));force(b,t*2);},'legend','payoff',['bomb','heat','force']);

 // ---- shield (6) ----
 add('shield','硬化の護り','🛡️',0,D,'盾を3得る。敵の盾を1剥ぐ。',(a,b)=>{gain(a,'shield',3);spend(b,'shield',1);},'normal','setup',['shield']);
 add('shield','盾の刃','🔰',2,A,'自分の盾を最大10消費し、消費量×2の攻撃。',(a,b)=>{const s=spend(a,'shield',Math.min(a.shield,10));hit(a,b,s*2);},'normal','payoff',['shield','attack']);
 add('shield','盾の鏡写し','🪞',3,S,'自分の盾の半分（最大30）を消費し、消費量と同じ毒を敵に与える。',(a,b)=>{const s=spend(a,'shield',Math.min(Math.floor(a.shield/2),30));gain(b,'poison',s);},'rare','payoff',['shield','poison']);
 add('shield','硬い反撃','🧱',2,D,'敵の状態異常の種類×6の盾を得る（最大60）。',(a,b)=>{gain(a,'shield',Math.min(dn(b),10)*6);},'rare','defense',['shield']);
 add('shield','鉄壁の結晶','💎',4,B,'自分の盾の半分（最大40）を消費し、消費量と同じ攻撃力を得る。',(a,b)=>{const s=spend(a,'shield',Math.min(Math.floor(a.shield/2),40));gain(a,'power',s);},'epic','engine',['shield','power']);
 add('shield','不落の大城壁','🏰',6,D,'自分の盾を2倍にする（増える量は最大100）。敵の盾を全て消費し、敵に弱体3を与える。',(a,b)=>{gain(a,'shield',Math.min(a.shield,100));spend(b,'shield',b.shield);gain(b,'weak',3);},'legend','defense',['shield','weak']);

 // ---- grave (6) ----
 add('grave','墓標の囁き・改','🪦',1,S,'捨て札1枚を手札に戻す。敵に借金1を与える。',(a,b)=>{recover(a,1);gain(b,'debt',1);},'normal','setup',['discard']);
 add('grave','墓荒らし・真','⚰️',2,A,'敵の捨て札1枚につき3ダメージ（捨て札は10枚まで、最大30）。',(a,b)=>{hit(a,b,Math.min(b.discard.length,10)*3);},'rare','payoff',['discard','attack']);
 add('grave','腐葉の供養','🍂',3,S,'自分の捨て札1枚につき敵に毒1を与え（最大10）、敵の盾を最大10剥ぐ。',(a,b)=>{gain(b,'poison',Math.min(a.discard.length,10));spend(b,'shield',10);},'rare','payoff',['discard','poison']);
 add('grave','死者の書','📕',4,S,'自分と敵の捨て札の合計（最大20）だけ敵に借金を与え、1枚引く。',(a,b)=>{gain(b,'debt',Math.min(a.discard.length+b.discard.length,20));draw(a,1);},'epic','engine',['discard','draw']);
 add('grave','冥府の大行進','🌑',5,A,'自分の捨て札1枚につき固定2ダメージ（30枚まで、最大60）。',(a,b)=>{force(b,Math.min(a.discard.length,30)*2);},'legend','payoff',['discard','force']);
 add('grave','終焉の墓石','🪨',7,S,'敵の捨て札1枚につき固定5ダメージ（20枚まで、最大100）。自分の捨て札1枚につき盾3（10枚まで、最大30）。',(a,b)=>{force(b,Math.min(b.discard.length,20)*5);gain(a,'shield',Math.min(a.discard.length,10)*3);},'legend','payoff',['discard','force','shield']);

 // ---- chain (6) ----
 add('chain','連なる輪','⛓️',0,S,'今ターン使用済みのカード1枚につき敵に毒1を与える（最大5）。',(a,b)=>{gain(b,'poison',Math.min(a.played,5));},'normal','setup',['chain','poison']);
 add('chain','鎖の一撃・改','🔗',2,A,'今ターン使用済みのカード1枚につき3ダメージ（最大10枚、最大30）。',(a,b)=>{hit(a,b,Math.min(a.played,10)*3);},'rare','payoff',['chain','attack']);
 add('chain','連環の呪縛','🧷',3,S,'今ターン使用済みのカード1枚につき敵に弱体1と借金1を与える（最大6）。',(a,b)=>{const n=Math.min(a.played,6);gain(b,'weak',n);gain(b,'debt',n);},'epic','engine',['chain','weak','debt']);
 add('chain','鎖の防壁','🪢',4,D,'今ターン使用済みのカード1枚につき盾4（最大10枚、最大40）。敵の攻撃力を最大10剥ぐ。',(a,b)=>{gain(a,'shield',Math.min(a.played,10)*4);spend(b,'power',10);},'epic','defense',['chain','shield']);
 add('chain','鎖環の大爆撃','🎇',6,A,'今ターン使用済みのカード1枚につき固定5ダメージ（最大10枚、最大50）。敵に熱を同数（最大10）与える。',(a,b)=>{const n=Math.min(a.played,10);force(b,n*5);gain(b,'heat',n);},'legend','payoff',['chain','force','heat']);
 add('chain','連鎖の王冠','👑',7,S,'今ターン使用済みのカード1枚につき敵に罪2と弱体1、自分に盾3（最大10枚）。',(a,b)=>{const n=Math.min(a.played,10);gain(b,'sin',n*2);gain(b,'weak',n);gain(a,'shield',n*3);},'legend','engine',['chain','sin','shield']);

 // ---- heal (6) ----
 add('heal','慈雨の一滴','💧',1,S,'自分のHPを4回復し、敵の毒を2剥ぐ。',(a,b)=>{heal(a,4);spend(b,'poison',2);},'normal','setup',['heal']);
 add('heal','癒しの衣','👘',2,D,'自分のHPを6回復し、敵の状態異常の種類×2の盾を得る（最大20）。',(a,b)=>{heal(a,6);gain(a,'shield',Math.min(dn(b),10)*2);},'normal','defense',['heal','shield']);
 add('heal','生命の転写','🌿',3,S,'このターンの被ダメの半分（最大30）を回復し、敵に毒2を与える。',(a,b)=>{heal(a,Math.min(Math.floor(a.damageTaken/2),30));gain(b,'poison',2);},'rare','payoff',['heal','poison']);
 add('heal','過剰な治癒','🌸',3,B,'自分のHPを8回復（超過分は盾になる）。敵の盾を5剥ぐ。',(a,b)=>{heal(a,8);spend(b,'shield',5);},'rare','support',['heal','shield']);
 add('heal','生命の天秤','🪶',4,S,'自分のHPが敵より低いなら、その差（最大40）を回復し、差（最大20）の借金を敵に与える。',(a,b)=>{const d=b.hp-a.hp;if(d>0){heal(a,Math.min(d,40));gain(b,'debt',Math.min(d,20));}},'epic','engine',['heal','debt']);
 add('heal','命の大循環','💚',7,S,'自分のHPを半分支払い、その2倍（最大100）回復。敵の毒を全て消費し、消費量の固定ダメージ（最大60）。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));heal(a,Math.min(p*2,100));force(b,Math.min(spend(b,'poison',b.poison),60));},'legend','payoff',['heal','blood','force']);

 // ---- heat (6) ----
 add('heat','火種','🔥',1,S,'敵に熱2を与え、自分に熱1を与える。',(a,b)=>{gain(b,'heat',2);gain(a,'heat',1);},'normal','setup',['heat']);
 add('heat','灼熱の一撃','♨️',2,A,'敵の熱を最大20消費し、消費量×2の固定ダメージ（最大40）。',(a,b)=>{const s=spend(b,'heat',Math.min(b.heat,20));force(b,s*2);},'rare','payoff',['heat','force']);
 add('heat','炎の蓄積','🌋',3,S,'自分の熱を最大10消費し、消費量×2の罪を敵に刻む。',(a,b)=>{const s=spend(a,'heat',Math.min(a.heat,10));gain(b,'sin',s*2);},'rare','engine',['heat','sin']);
 add('heat','燃える血脈','🧬',4,B,'敵の熱と毒の合計（最大20）だけ攻撃力を得る。敵に熱2を与える。',(a,b)=>{gain(a,'power',Math.min(b.heat+b.poison,20));gain(b,'heat',2);},'epic','engine',['heat','poison','power']);
 add('heat','炎獄の連鎖','🌞',6,S,'敵の熱を最大40消費し、消費量×2の固定ダメージ。敵に熱4を与える。',(a,b)=>{const s=Math.min(spend(b,'heat',Math.min(b.heat,40)),40);force(b,s*2);gain(b,'heat',4);},'legend','payoff',['heat','force']);
 add('heat','灼陽の大審判','☀️',10,X,'自分の熱を最大50消費し、消費量×2の固定ダメージ（最大100）。敵に熱10と爆弾1を与える。',(a,b)=>{const s=spend(a,'heat',Math.min(a.heat,50));force(b,s*2);gain(b,'heat',10);gain(b,'bomb',1);},'mythic','payoff',['heat','force','bomb']);

 // ---- frost (6) ----
 add('frost','凍える息・改','❄️',1,S,'敵に霜3を与える（霜3ごとに敵の次ターンのマナ−1、最大3）。',(a,b)=>{gain(b,'frost',3);},'normal','setup',['frost']);
 add('frost','氷の護り','🧊',2,D,'敵の霜と凍結の合計（最大20）だけ盾を得る。',(a,b)=>{gain(a,'shield',Math.min(b.frost+b.freeze,20));},'rare','defense',['frost','shield']);
 add('frost','凍てつく刃','🗡️',3,A,'敵の凍結を最大10消費し、消費量×3の固定ダメージ。敵に霜2を与える。',(a,b)=>{const s=spend(b,'freeze',Math.min(b.freeze,10));force(b,s*3);gain(b,'frost',2);},'rare','payoff',['frost','freeze','force']);
 add('frost','凍結の押し付け','🥶',4,S,'敵に凍結2・霜3・弱体1を与え、敵の凍結が3以上なら敵の盾を全て消す。',(a,b)=>{gain(b,'freeze',2);gain(b,'frost',3);gain(b,'weak',1);if(b.freeze>=3)spend(b,'shield',b.shield);},'epic','setup',['frost','freeze','weak']);
 add('frost','永久凍土・極','🏔️',6,A,'敵の霜を最大30消費し、消費量×3の固定ダメージ（最大90）。敵に凍結3を与える。',(a,b)=>{const s=spend(b,'frost',Math.min(b.frost,30));force(b,s*3);gain(b,'freeze',3);},'legend','payoff',['frost','force','freeze']);
 add('frost','絶対零度の墓標','🌨️',8,S,'敵の凍結・霜・借金・毒・熱をそれぞれ半分（最大30ずつ）消費し、合計（最大60）×2の固定ダメージ。',(a,b)=>{let t=0;for(const k of ['freeze','frost','debt','poison','heat'])t+=spend(b,k,Math.min(Math.floor(b[k]/2),30));force(b,Math.min(t,60)*2);},'legend','payoff',['frost','force','debt','poison']);

 // ---- charge (5) ----
 add('charge','蓄電の火花','⚡',0,S,'自分に充電2を与え、敵の盾を1剥ぐ。',(a,b)=>{gain(a,'charge',2);spend(b,'shield',1);},'normal','setup',['charge']);
 add('charge','充電撃','🔋',2,A,'自分の充電を最大8消費し、消費量×2の攻撃。',(a,b)=>{const s=spend(a,'charge',Math.min(a.charge,8));hit(a,b,s*2);},'normal','payoff',['charge','attack']);
 add('charge','電磁の膜','🌀',3,D,'自分の充電を最大10消費し、消費量×3の盾を得る。',(a,b)=>{const s=spend(a,'charge',Math.min(a.charge,10));gain(a,'shield',s*3);},'rare','defense',['charge','shield']);
 add('charge','電流の簒奪','🔌',4,S,'敵の充電を最大20奪って自分の充電にし、敵に弱体2を与える。',(a,b)=>{const s=spend(b,'charge',Math.min(b.charge,20));gain(a,'charge',s);gain(b,'weak',2);},'epic','engine',['charge','weak']);
 add('charge','雷撃の連鎖','🌩️',5,A,'自分の充電を最大30消費し、消費量の固定ダメージ＋敵の状態異常の種類×3（最大30）。',(a,b)=>{const s=spend(a,'charge',Math.min(a.charge,30));force(b,s+Math.min(dn(b),10)*3);},'epic','payoff',['charge','force']);

 // ---- omen (5) ----
 add('omen','兆しの札','🔮',1,S,'自分に予兆1を与え、1枚引く。',(a,b)=>{gain(a,'omen',1);draw(a,1);},'normal','setup',['omen','draw']);
 add('omen','不吉な予言','🪄',2,B,'自分の予兆を最大5消費し、消費量×2の攻撃力を得る。',(a,b)=>{const s=spend(a,'omen',Math.min(a.omen,5));gain(a,'power',s*2);},'normal','engine',['omen','power']);
 add('omen','凶兆の矢','🏹',2,A,'敵の状態異常の種類1つにつき固定2ダメージ（最大20）。自分に予兆1を与える。',(a,b)=>{force(b,dn(b)*2);gain(a,'omen',1);},'rare','payoff',['omen','force']);
 add('omen','予兆の反転・改','🌓',3,S,'自分の予兆を最大10消費し、消費量と同じ毒と借金を敵に与える。',(a,b)=>{const s=spend(a,'omen',Math.min(a.omen,10));gain(b,'poison',s);gain(b,'debt',s);},'rare','engine',['omen','poison','debt']);
 add('omen','未来の裁断','⏳',5,S,'自分の予兆を最大40消費し、消費量×2の固定ダメージ。敵の盾を全て消費する。',(a,b)=>{const s=spend(a,'omen',Math.min(a.omen,40));force(b,s*2);spend(b,'shield',b.shield);},'epic','payoff',['omen','force']);

 // ---- summon (5) ----
 add('summon','小さな獣の呼び声','🐾',1,S,'獣を1体召喚し、敵の盾を2剥ぐ。',(a,b)=>{summon(a,'beast',1);spend(b,'shield',2);},'normal','setup',['summon']);
 add('summon','精霊の供物','🕊️',3,S,'精霊を2体召喚し、精霊1体につき敵に毒2を与える（精霊は5体まで）。',(a,b)=>{summon(a,'spirit',2);gain(b,'poison',Math.min(summonCount(a,'spirit'),5)*2);},'rare','payoff',['summon','poison']);
 add('summon','不死の契約','💀',4,S,'不死者を3体召喚し、敵に借金3と罪2を与える。',(a,b)=>{summon(a,'undead',3);gain(b,'debt',3);gain(b,'sin',2);},'epic','setup',['summon','debt','sin']);
 add('summon','龍の号令','🐉',6,S,'竜を2体召喚し、敵の状態異常の種類×4の固定ダメージ（最大40）。',(a,b)=>{summon(a,'dragon',2);force(b,Math.min(dn(b),10)*4);},'legend','payoff',['summon','force']);
 add('summon','万象の大行進','🌌',10,S,'5種族を各2体召喚し、場の召喚体数×5の固定ダメージ（最大60）。敵に毒5を与える。',(a,b)=>{for(const r of ['spirit','beast','undead','machine','dragon'])summon(a,r,2);force(b,Math.min(summonCount(a),12)*5);gain(b,'poison',5);},'mythic','payoff',['summon','force','poison']);

 // ---- rift (5) ----
 add('rift','小さな裂け目','🕳️',0,S,'自分に裂け目1を与え、敵の盾を1剥ぐ。',(a,b)=>{gain(a,'rift',1);spend(b,'shield',1);},'normal','setup',['rift']);
 add('rift','裂け目の刺突','🗝️',2,A,'自分の裂け目を最大5消費し、消費量×3の貫通攻撃。',(a,b)=>{const s=spend(a,'rift',Math.min(a.rift,5));hit(a,b,s*3,true);},'normal','payoff',['rift','pierce']);
 add('rift','空間の折り返し','🌐',2,D,'自分の裂け目を最大8消費し、消費量×2の盾を得る。その量の敵の盾を剥ぐ。',(a,b)=>{const s=spend(a,'rift',Math.min(a.rift,8));gain(a,'shield',s*2);spend(b,'shield',s);},'rare','defense',['rift','shield']);
 add('rift','時空の縫い目','🪡',3,S,'敵に裂け目3を与え、敵の裂け目1につき罪1を刻む（最大10）。',(a,b)=>{gain(b,'rift',3);gain(b,'sin',Math.min(b.rift,10));},'rare','engine',['rift','sin']);
 add('rift','次元断層','🪐',5,A,'敵の裂け目を最大30消費し、消費量×3の固定ダメージ（最大90）。自分に裂け目1を与える。',(a,b)=>{const s=spend(b,'rift',Math.min(b.rift,30));force(b,s*3);gain(a,'rift',1);},'epic','payoff',['rift','force']);

 // ---- numeric (5) ----
 add('numeric','偶数の献上','2️⃣',1,S,'自分のHPが偶数なら敵に毒2、奇数なら自分に盾2を与える。',(a,b)=>{if(a.hp%2===0)gain(b,'poison',2);else gain(a,'shield',2);},'normal','setup',['numeric']);
 add('numeric','端数の一撃','🔢',2,A,'自分のHPの一の位×2の固定ダメージ（最大18）。',(a,b)=>{force(b,(a.hp%10)*2);},'normal','payoff',['numeric','force']);
 add('numeric','割り算の秘儀','➗',3,S,'敵の盾を半分（切り捨て）にし、敵に毒・借金・熱を各2与える。',(a,b)=>{spend(b,'shield',Math.floor(b.shield/2));gain(b,'poison',2);gain(b,'debt',2);gain(b,'heat',2);},'rare','engine',['numeric']);
 add('numeric','素数の裁き','🎲',4,A,'手札が素数枚（2・3・5・7）なら敵に40固定ダメージ。それ以外は自分に盾20。',(a,b)=>{if([2,3,5,7].includes(a.hand.length))force(b,40);else gain(a,'shield',20);},'epic','payoff',['numeric','force','shield']);
 add('numeric','数理の大審判','📐',7,S,'敵の毒・借金・熱・罪を各最大30ずつ倍にする。自分のHPが奇数なら敵の盾を全て消費。',(a,b)=>{for(const k of ['poison','debt','heat','sin'])gain(b,k,Math.min(b[k],30));if(a.hp%2===1)spend(b,'shield',b.shield);},'legend','payoff',['numeric','shield']);

 // ---- energy (5) ----
 add('energy','小さな結晶','💠',0,S,'マナを1得て、自分に盾2を与える。',(a,b)=>{mana(a,1);gain(a,'shield',2);},'normal','support',['energy','shield']);
 add('energy','魔力の注入','🔆',1,B,'支払い後のマナを最大3消費し、消費量×3の攻撃力を得る。',(a,b)=>{const s=spend(a,'energy',Math.min(a.energy,3));gain(a,'power',s*3);},'normal','engine',['energy','power']);
 add('energy','魔力の爆砕','💫',3,A,'支払い後のマナを最大5消費し、消費量×6の固定ダメージ（最大30）。',(a,b)=>{const s=spend(a,'energy',Math.min(a.energy,5));force(b,s*6);},'rare','payoff',['energy','force']);
 add('energy','魔力の転写','🌠',3,S,'支払い後のマナを最大6消費し、その半分（切り捨て）の毒と借金を敵に与える。',(a,b)=>{const s=spend(a,'energy',Math.min(a.energy,6));gain(b,'poison',Math.floor(s/2));gain(b,'debt',Math.floor(s/2));},'epic','engine',['energy','poison','debt']);
 add('energy','魔力の障壁','🫧',4,D,'支払い後のマナを最大8消費し、消費量×3の盾を得る。',(a,b)=>{const s=spend(a,'energy',Math.min(a.energy,8));gain(a,'shield',s*3);},'epic','defense',['energy','shield']);

 // ---- slayer (5) ----
 add('slayer','断罪の烙痕','🏷️',2,S,'敵に罪4を与え、敵の盾を3剥ぐ。',(a,b)=>{gain(b,'sin',4);spend(b,'shield',3);},'normal','setup',['slayer','sin']);
 add('slayer','審判の一閃・改','⚔️',3,A,'敵の罪を最大20消費し、消費量×2の攻撃。',(a,b)=>{const s=spend(b,'sin',Math.min(b.sin,20));hit(a,b,s*2);},'rare','payoff',['slayer','sin','attack']);
 add('slayer','軽減の剥奪','🕷️',4,S,'敵の軽減を全て消費し、消費量の罪を敵に刻む（最大30）。敵に弱体1を与える。',(a,b)=>{const s=spend(b,'resist',b.resist);gain(b,'sin',Math.min(s,30));gain(b,'weak',1);},'epic','engine',['slayer','resist']);
 add('slayer','鎮魂の黒鎖','🕯️',7,X,'敵の罪を最大40消費し×3の固定ダメージ。敵の毒と借金を全て消費し、合計（最大30）の固定ダメージ。',(a,b)=>{const s=Math.min(spend(b,'sin',Math.min(b.sin,40)),40);force(b,s*3);const t=spend(b,'poison',b.poison)+spend(b,'debt',b.debt);force(b,Math.min(t,30));},'legend','payoff',['slayer','force','poison','debt']);
 add('slayer','天を穿つ審判の槍','🔱',10,S,'敵の罪を最大50消費し×2の固定ダメージ（最大100）。敵の盾を全て消費し、その量の固定ダメージ（最大50）。',(a,b)=>{const s=Math.min(spend(b,'sin',Math.min(b.sin,50)),50);force(b,s*2);const t=spend(b,'shield',b.shield);force(b,Math.min(t,50));},'mythic','payoff',['slayer','force','shield']);

 // ---- fiend (5) ----
 add('fiend','魔の取引','👿',0,S,'自分のHPを2支払い、敵に毒2を与える。',(a,b)=>{payLife(a,2);gain(b,'poison',2);},'normal','setup',['fiend','blood']);
 add('fiend','邪淵の爪','🦇',2,A,'自分の毒を最大5消費し、消費量×3の攻撃。',(a,b)=>{const s=spend(a,'poison',Math.min(a.poison,5));hit(a,b,s*3);},'normal','payoff',['fiend','poison','attack']);
 add('fiend','魂の抵当','📑',3,S,'自分の借金を最大20消費し、消費量の盾を得て、同量の罪を敵に刻む。',(a,b)=>{const s=Math.min(spend(a,'debt',Math.min(a.debt,20)),20);gain(a,'shield',s);gain(b,'sin',s);},'rare','engine',['fiend','debt','shield']);
 add('fiend','悪魔の取り立て','🧛',5,X,'自分の盾を最大60消費し、消費量の固定ダメージ。敵の罪を2剥ぐ。',(a,b)=>{const s=spend(a,'shield',Math.min(a.shield,60));force(b,s);spend(b,'sin',2);},'epic','payoff',['fiend','force','sin']);
 add('fiend','堕天の大契約','😈',8,S,'自分のHPを半分支払い、支払い量×2の固定ダメージ（最大120）。敵に毒・借金・罪を各5与える。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));force(b,Math.min(p*2,120));gain(b,'poison',5);gain(b,'debt',5);gain(b,'sin',5);},'legend','payoff',['fiend','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
