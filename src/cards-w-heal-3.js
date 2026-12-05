/* 百花繚乱篇 cards-w-heal-3: 100 cards, theme heal (回復), edition 'wave'.
 * 焦点: 終盤の切り札・降臨・召喚と大技（精霊の大量召喚、回復を総攻撃に変える、全回復して巨大化）。
 * 構成: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5。
 * 使用するのは CONTRACT のヘルパーと既存の状態のみ。再帰・新フィールド・U 種別は使わない。
 * 変数項はすべて Math.min で上限を設け、説明文に上限を書く。固定ダメージは 1 枚あたり最大 120。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('heal','癒やしの滴','🌧️',0,S,'HPを2回復する。',(a,b)=>{heal(a,2);},'normal','setup',['heal']);
 add('heal','小さな祈り・極','🙏',0,S,'HPを1回復し、盾1を得る。',(a,b)=>{heal(a,1);gain(a,'shield',1);},'normal','support',['heal','shield']);
 add('heal','応急の包帯','🩹',1,D,'HPが最大HPの半分以下なら4回復。それ以外は盾3。',(a,b)=>{if(a.hp<=a.max/2)heal(a,4);else gain(a,'shield',3);},'normal','setup',['heal','shield']);
 add('heal','薬草の束・改','🌿',1,S,'HPを3回復し、今ターンの回復量（最大4）と同じ盾を得る。',(a,b)=>{heal(a,3);gain(a,'shield',Math.min(4,a.healed));},'normal','support',['heal','shield']);
 add('heal','白湯の一杯・改','🍵',0,B,'最大HPを+2し、増えた分だけ回復する。',(a,b)=>{growMax(a,2);},'normal','setup',['heal','maxhp']);
 add('heal','生命の種','🌰',1,S,'精霊1体を召喚し、HPを2回復する。',(a,b)=>{summon(a,'spirit',1);heal(a,2);},'normal','setup',['heal','summon']);
 add('heal','応急縫合','🪡',1,A,'敵に2ダメージを与え、自分はHPを2回復する。',(a,b)=>{hit(a,b,2);heal(a,2);},'normal','support',['heal','attack']);
 add('heal','清めの盾','🪞',2,D,'盾4を得る。今ターンの回復量（最大4）と同じ盾をさらに得る。',(a,b)=>{gain(a,'shield',4+Math.min(4,a.healed));},'normal','support',['heal','shield']);
 add('heal','癒しの呼び声','📯',2,S,'幻獣1体を召喚し、HPを4回復する。',(a,b)=>{summon(a,'beast',1);heal(a,4);},'normal','setup',['heal','summon']);
 add('heal','祝福の杯','🍷',2,S,'最大HPを+4し、その後HPを4回復する。',(a,b)=>{growMax(a,4,false);heal(a,4);},'normal','setup',['heal','maxhp']);
 add('heal','回復の連鎖','🔗',2,S,'今ターンの回復量（最大10）と同じ盾を得る。',(a,b)=>{gain(a,'shield',Math.min(10,a.healed));},'normal','payoff',['heal','shield']);
 add('heal','痛みの仕返し','💢',1,A,'今ターン受けたダメージの1/4（最大5）を敵に固定ダメージし、同量回復する。',(a,b)=>{const q=Math.min(5,Math.floor(a.damageTaken/4));force(b,q);heal(a,q);},'normal','payoff',['heal','force']);
 add('heal','受け流し薬','💊',1,D,'今ターン受けたダメージの1/4（最大5）を回復する。',(a,b)=>{heal(a,Math.min(5,Math.floor(a.damageTaken/4)));},'normal','support',['heal']);
 add('heal','聖なる手当て','🧤',2,S,'最大HPの10%（切り捨て）を回復する。上限30。',(a,b)=>{heal(a,Math.min(30,Math.floor(a.max/10)));},'normal','setup',['heal']);
 add('heal','余り薬','🧴',0,S,'手札を1枚捨てると、HPを5回復する。',(a,b)=>{if(toss(a,1))heal(a,5);},'normal','setup',['heal','discard']);
 add('heal','身代わりの花','🌸',2,D,'精霊1体を召喚し、盾3を得る。',(a,b)=>{summon(a,'spirit',1);gain(a,'shield',3);},'normal','support',['heal','summon','shield']);
 add('heal','小屋の休息','🛖',3,D,'HPを6回復し、盾2を得る。',(a,b)=>{heal(a,6);gain(a,'shield',2);},'normal','setup',['heal','shield']);
 add('heal','癒やしの連打','🥁',2,S,'HPを2回復する処理を3回行う。',(a,b)=>{heal(a,2);heal(a,2);heal(a,2);},'normal','support',['heal']);
 add('heal','温かいスープ','🍲',1,S,'HPを3回復する。精霊がいるならさらに1回復。',(a,b)=>{heal(a,3+(summonCount(a,'spirit')>0?1:0));},'normal','setup',['heal']);
 add('blood','血の杯・轟','🩸',1,S,'HPを最大3払い（1残す）、払った量の2倍回復する。',(a,b)=>{const p=payLife(a,3);heal(a,p*2);},'normal','payoff',['heal','lifecost']);
 add('heal','救護の詠唱','📜',3,S,'HPを5回復する。手札が5枚以下なら1枚引く。',(a,b)=>{heal(a,5);if(a.hand.length<=5)draw(a,1);},'normal','support',['heal','draw']);
 add('heal','泉の守り','⛲',3,D,'盾4を得る。HPが最大HPの半分以下なら、さらに盾4。',(a,b)=>{gain(a,'shield',4+(a.hp<=a.max/2?4:0));},'normal','support',['heal','shield']);
 add('heal','浄化の露','💧',2,S,'自分の毒を最大2消費し、HPを3回復する。',(a,b)=>{spend(a,'poison',2);heal(a,3);},'normal','support',['heal','poison']);
 add('heal','芽吹き','🌱',0,B,'最大HPを+1し、増えた分だけ回復する。',(a,b)=>{growMax(a,1);},'normal','setup',['heal','maxhp']);
 add('heal','安息の香','🕯️',2,S,'HPが最大HPの80%以上なら盾6。それ以外はHPを5回復する。',(a,b)=>{if(a.hp>=a.max*0.8)gain(a,'shield',6);else heal(a,5);},'normal','support',['heal','shield']);
 add('heal','命の糸','🧵',1,S,'HPを2回復する。今ターン回復していれば盾3を得る。',(a,b)=>{heal(a,2);if(a.healed)gain(a,'shield',3);},'normal','payoff',['heal','shield']);
 add('heal','慈雨','☔',3,S,'HPを4回復し、敵の盾を2剥ぐ。',(a,b)=>{heal(a,4);spend(b,'shield',2);},'normal','support',['heal','shield']);
 add('heal','精霊の祝福・改','🧚',3,S,'精霊を2体召喚し、精霊1体につきHPを1回復（最大6）。',(a,b)=>{summon(a,'spirit',2);heal(a,Math.min(6,summonCount(a,'spirit')));},'normal','setup',['heal','summon']);

 // ---- rare 27 (cost 0-4) ----
 add('heal','聖水の瓶・改','💉',2,S,'HPを6回復し、盾2を得る。',(a,b)=>{heal(a,6);gain(a,'shield',2);},'rare','setup',['heal','shield']);
 add('heal','治癒の術式','🔮',2,S,'今ターンの回復量と同じHPを回復する（最大12）。',(a,b)=>{heal(a,Math.min(12,a.healed));},'rare','payoff',['heal']);
 add('heal','癒しの陣','🌀',3,S,'最大HPの20%（切り捨て、最大25）を回復し、精霊1体を召喚する。',(a,b)=>{heal(a,Math.min(25,Math.floor(a.max/5)));summon(a,'spirit',1);},'rare','setup',['heal','summon']);
 add('heal','大地の抱擁','🌍',3,D,'最大HPの10%（最大20）の盾を得て、HPを3回復する。',(a,b)=>{gain(a,'shield',Math.min(20,Math.floor(a.max/10)));heal(a,3);},'rare','support',['heal','shield']);
 add('heal','吸命の神殿','🏛️',2,A,'敵に4ダメージを与え、その分だけ回復する。',(a,b)=>{const d=hit(a,b,4);heal(a,d);},'rare','payoff',['heal','attack']);
 add('blood','命の清算','🧾',1,S,'HPを最大4払い（1残す）、払った量×2の盾を得る（最大40）。',(a,b)=>{const p=payLife(a,4);gain(a,'shield',Math.min(40,p*2));},'rare','payoff',['shield','lifecost']);
 add('heal','再生の宴','🍽️',3,S,'HPを4回復し、手札を1枚引く。',(a,b)=>{heal(a,4);draw(a,1);},'rare','support',['heal','draw']);
 add('heal','骸骨の護衛','💀',2,S,'不死者1体を召喚し、盾4を得る。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',4);},'rare','setup',['heal','summon','shield']);
 add('heal','太陽の癒し','☀️',3,S,'HPを2回復する。今ターンに使用済みのカード1枚につき2回復（最大8）を加える。',(a,b)=>{heal(a,2+Math.min(8,a.played*2));},'rare','payoff',['heal']);
 add('heal','浄化の炎','🔥',2,A,'敵の毒を最大3消費し、消費量と同じ固定ダメージ。同量回復する。',(a,b)=>{const k=spend(b,'poison',3);force(b,k);heal(a,k);},'rare','payoff',['heal','poison','force']);
 add('heal','不屈の盾','🛡️',2,D,'現在HPが最大HPの半分以下なら盾8。それ以外は盾3を得る。',(a,b)=>{gain(a,'shield',a.hp<=a.max/2?8:3);},'rare','defense',['heal','shield']);
 add('heal','余生の果実','🍎',1,S,'手札を1枚捨てると、HPを6回復する。',(a,b)=>{if(toss(a,1))heal(a,6);},'rare','setup',['heal','discard']);
 add('heal','神殿の水盤','⚱️',2,B,'最大HPを+3し、増えた分と同じ盾を得る。',(a,b)=>{const d=growMax(a,3,false);gain(a,'shield',d);},'rare','setup',['heal','maxhp','shield']);
 add('summon','精霊の寝所','🛏️',3,S,'精霊を2体召喚し、精霊1体につき盾2を得る（最大8）。',(a,b)=>{summon(a,'spirit',2);gain(a,'shield',Math.min(8,2*summonCount(a,'spirit')));},'rare','setup',['summon','shield']);
 add('summon','機械の修理工','🔧',2,S,'機械兵を2体召喚し、HPを2回復する。',(a,b)=>{summon(a,'machine',2);heal(a,2);},'rare','setup',['summon','heal']);
 add('heal','暁告げの鐘','🔔',1,S,'HPを2回復し、敵に罪1を刻む。',(a,b)=>{heal(a,2);gain(b,'sin',1);},'rare','setup',['heal','sin']);
 add('poison','苦い薬','🫙',1,S,'自分に毒2を与え、HPを8回復する。',(a,b)=>{gain(a,'poison',2);heal(a,8);},'rare','setup',['heal','poison']);
 add('frost','凍える癒し','🧊',2,S,'敵に凍結1を与え、HPを4回復する。',(a,b)=>{gain(b,'frost',1);heal(a,4);},'rare','setup',['heal','frost']);
 add('heat','熱湯の治療','♨️',2,S,'自分に熱2を与え、HPを6回復する。',(a,b)=>{gain(a,'heat',2);heal(a,6);},'rare','setup',['heal','heat']);
 add('energy','魔力の薬草','🌾',2,S,'魔力1を得て、HPを4回復する。',(a,b)=>{gain(a,'energy',1);heal(a,4);},'rare','support',['heal','energy']);
 add('heal','共鳴の雫','💧',3,S,'HPを3回復する。今ターン回復していれば、さらに2回復。',(a,b)=>{heal(a,3);if(a.healed)heal(a,2);},'rare','payoff',['heal']);
 add('heal','防腐の樹脂','🪵',3,D,'盾6を得て、自分の毒を1消費する。',(a,b)=>{gain(a,'shield',6);spend(a,'poison',1);},'rare','defense',['heal','shield','poison']);
 add('heal','鼓動の鎧','💗',4,D,'最大HPの半分（切り捨て、最大40）の盾を得る。',(a,b)=>{gain(a,'shield',Math.min(40,Math.floor(a.max/2)));},'rare','defense',['heal','shield']);
 add('heal','祝いの花束','💐',3,B,'最大HPを+6し、HPを6回復する。',(a,b)=>{growMax(a,6,false);heal(a,6);},'rare','setup',['heal','maxhp']);
 add('heal','逆流の水','🌊',3,A,'敵に3ダメージを与え、HPを3回復する。自分の盾があれば敵の盾を2剥ぐ。',(a,b)=>{hit(a,b,3);heal(a,3);if(a.shield>0)spend(b,'shield',2);},'rare','payoff',['heal','attack','shield']);
 add('heal','祈りの矢','🏹',2,A,'HPを3回復し、敵に固定2ダメージを与える。',(a,b)=>{heal(a,3);force(b,2);},'rare','support',['heal','force']);
 add('summon','祝祭の大樹','🌳',4,S,'精霊を2体召喚し、HPを8回復して盾4を得る。',(a,b)=>{summon(a,'spirit',2);heal(a,8);gain(a,'shield',4);},'rare','setup',['heal','summon','shield']);

 // ---- epic 22 (cost 1-6) ----
 add('heal','命の奔流','🌊',3,S,'HPを10回復する。今ターンの回復量（最大15）と同じ盾を得る。',(a,b)=>{heal(a,10);gain(a,'shield',Math.min(15,a.healed));},'epic','payoff',['heal','shield']);
 add('heal','残光の聖域','✨',4,D,'最大HPの1/4（最大30）を回復し、同量の盾を得る。',(a,b)=>{const q=Math.min(30,Math.floor(a.max/4));heal(a,q);gain(a,'shield',q);},'epic','defense',['heal','shield']);
 add('heal','泉の大聖堂','⛪',4,S,'最大HPを+6し、HPを全回復する。',(a,b)=>{growMax(a,6,false);heal(a,a.max-a.hp);},'epic','setup',['heal','maxhp']);
 add('summon','精霊の寄り添い','👻',3,S,'精霊を3体召喚。精霊の数×2回復（最大12）。',(a,b)=>{summon(a,'spirit',3);heal(a,Math.min(12,summonCount(a,'spirit')*2));},'epic','setup',['heal','summon']);
 add('heal','回復反転の詠唱','🔄',2,S,'今ターンの回復量と同じ固定ダメージを敵に与える（最大30）。',(a,b)=>{force(b,Math.min(30,a.healed));},'epic','payoff',['heal','force']);
 add('blood','命の交換所','💱',3,S,'HPを最大5払い（1残す）、払った量×2回復する（最大20）。',(a,b)=>{const p=payLife(a,5);heal(a,Math.min(20,p*2));},'epic','payoff',['heal','lifecost']);
 add('blood','献身の守護','🙇',3,D,'HPを最大6払い（1残す）、払った量×3の盾を得る（最大54）。',(a,b)=>{const p=payLife(a,6);gain(a,'shield',Math.min(54,p*3));},'epic','defense',['shield','lifecost']);
 add('blood','血の癒し','🩸',2,S,'今ターン受けたダメージの半分（最大12）を回復する。',(a,b)=>{heal(a,Math.min(12,Math.floor(a.damageTaken/2)));},'epic','payoff',['heal']);
 add('shield','盾の聖歌','🎶',3,D,'最大HPの10%（最大40）の盾を得る。今ターン盾を得ていれば4回復。',(a,b)=>{const q=Math.min(40,Math.floor(a.max/10));gain(a,'shield',q);if(a.shield>q)heal(a,4);},'epic','defense',['shield','heal']);
 add('summon','幻獣の癒し手','🦊',4,S,'幻獣を2体召喚し、幻獣1体につき3回復（最大18）。',(a,b)=>{summon(a,'beast',2);heal(a,Math.min(6,summonCount(a,'beast'))*3);},'epic','setup',['heal','summon']);
 add('numeric','夜の再生','🌙',4,S,'精霊1体につきHP2回復（最大12体）。自分の熱を全て消費し、消費量を回復する。',(a,b)=>{heal(a,Math.min(12,summonCount(a,'spirit'))*2);heal(a,spend(a,'heat',a.heat));},'epic','engine',['heal','heat']);
 add('heal','聖域の結界','🏰',5,D,'HPを全回復し、最大HPの20%（最大60）の盾を得る。',(a,b)=>{heal(a,a.max-a.hp);gain(a,'shield',Math.min(60,Math.floor(a.max/5)));},'epic','defense',['heal','shield']);
 add('heal','命の換金','💰',2,S,'盾を全て消費し、消費量と同じHPを回復する（最大30）。',(a,b)=>{heal(a,Math.min(30,spend(a,'shield',a.shield)));},'epic','payoff',['heal','shield']);
 add('numeric','半減の羽','🪶',2,S,'HPが奇数なら5回復。偶数なら盾5を得る。',(a,b)=>{if(a.hp%2===1)heal(a,5);else gain(a,'shield',5);},'epic','setup',['heal','numeric']);
 add('energy','魔力の治癒','⚡',2,S,'魔力を全て消費し、魔力1につきHP2回復（魔力20まで、最大40）。',(a,b)=>{const k=spend(a,'energy',a.energy);heal(a,Math.min(k,20)*2);},'epic','payoff',['heal','energy']);
 add('heat','灰からの再生','🔥',4,S,'今ターン受けたダメージと同量を回復（最大40）。熱を2得る。',(a,b)=>{heal(a,Math.min(40,a.damageTaken));gain(a,'heat',2);},'epic','payoff',['heal','heat']);
 add('heal','神殿の再誕','♾️',6,S,'最大HPを+12し、HPを全回復する。盾12を得る。',(a,b)=>{growMax(a,12,false);heal(a,a.max-a.hp);gain(a,'shield',12);},'epic','setup',['heal','maxhp','shield']);
 add('summon','竜の炉端','🐲',5,S,'竜1体を召喚し、竜1体につき4回復（最大16）。',(a,b)=>{summon(a,'dragon',1);heal(a,Math.min(4,summonCount(a,'dragon'))*4);},'epic','setup',['heal','summon']);
 add('blood','生贄の聖水','🏺',3,S,'HPを最大4払い（1残す）、払った量×2の盾を得る。敵に毒1を与える。',(a,b)=>{const p=payLife(a,4);gain(a,'shield',p*2);gain(b,'poison',1);},'epic','payoff',['shield','lifecost','poison']);
 add('heal','癒しの大鎌','🌾',3,A,'敵に固定3ダメージを与え、HPを3回復する。',(a,b)=>{force(b,3);heal(a,3);},'epic','payoff',['heal','force']);
 add('heal','慈愛の天秤','⚖️',4,S,'自分と敵のHPの差の半分（最大30）を自分が回復する。',(a,b)=>{heal(a,Math.min(30,Math.max(0,Math.floor((b.hp-a.hp)/2))));},'epic','support',['heal']);
 add('heal','眠れる巨人','🗿',6,D,'最大HPを+20し、増えた分と同じ盾を得る（最大40）。',(a,b)=>{const d=growMax(a,20,false);gain(a,'shield',Math.min(40,d));},'epic','defense',['heal','maxhp','shield']);

 // ---- legend 18 (cost 3-9) ----
 add('heal','聖者の抱擁','👼',4,S,'HPを12回復し、盾6を得る。',(a,b)=>{heal(a,12);gain(a,'shield',6);},'legend','setup',['heal','shield']);
 add('heal','不死鳥の羽・改','🪶',5,S,'最大HPを+10し、HPを全回復する。今ターンの回復量（最大20）と同じ盾を得る。',(a,b)=>{growMax(a,10,false);heal(a,a.max-a.hp);gain(a,'shield',Math.min(20,a.healed));},'legend','payoff',['heal','maxhp','shield']);
 add('summon','精霊の聖域','🏯',6,S,'精霊を5体召喚。精霊1体につきHPを2回復（最大12体で24）。',(a,b)=>{summon(a,'spirit',5);heal(a,Math.min(12,summonCount(a,'spirit'))*2);},'legend','setup',['heal','summon']);
 add('heal','過剰治癒の柱','🗼',5,D,'盾を全て消費し、消費量と同じHPを回復する（最大40）。',(a,b)=>{heal(a,Math.min(40,spend(a,'shield',a.shield)));},'legend','defense',['heal','shield']);
 add('heal','癒しの大洪水','🌊',6,A,'今ターンの回復量（最大60）と同量の固定ダメージ。盾を3得る。',(a,b)=>{force(b,Math.min(60,a.healed));gain(a,'shield',3);},'legend','payoff',['heal','force','shield']);
 add('heal','白銀の聖域','🛡️',7,D,'最大HPを+15し、増えた分と同じ盾を得る（最大45）。',(a,b)=>{const d=growMax(a,15,false);gain(a,'shield',Math.min(45,d));},'legend','defense',['heal','maxhp','shield']);
 add('blood','命の大爆発','💥',7,A,'HPを最大30払い（1残す）、払った量×2の固定ダメージ（最大60）。払った量の半分を回復。',(a,b)=>{const p=payLife(a,30);force(b,Math.min(60,p*2));heal(a,Math.floor(p/2));},'legend','payoff',['heal','lifecost','force']);
 add('heal','聖霊の饗宴','🍾',5,S,'精霊を3体召喚しHPを8回復。今ターン回復量1につき盾1（最大16）。',(a,b)=>{summon(a,'spirit',3);heal(a,8);gain(a,'shield',Math.min(16,a.healed));},'legend','setup',['heal','summon','shield']);
 add('heat','太陽の癒着','☀️',6,S,'熱を全て消費し、消費量×2回復（熱20まで、最大40）。同量の盾を得る（最大20）。',(a,b)=>{const k=spend(a,'heat',a.heat);const c=Math.min(20,k);heal(a,c*2);gain(a,'shield',c);},'legend','payoff',['heal','heat','shield']);
 add('summon','幻獣の大号令治癒','🦄',7,S,'幻獣を4体召喚し、HPを全回復する。最大HPを+10する。',(a,b)=>{summon(a,'beast',4);growMax(a,10,false);heal(a,a.max-a.hp);},'legend','setup',['heal','summon','maxhp']);
 add('heal','再誕の行列','🎊',8,S,'HPを全回復する。手札を3枚まで引き、回復量（最大40）と同じ盾を得る。',(a,b)=>{const before=a.hp;heal(a,a.max-a.hp);draw(a,3);gain(a,'shield',Math.min(40,a.max-before));},'legend','payoff',['heal','draw','shield']);
 add('energy','魔力の大泉','🧙',4,S,'魔力を全て消費し、魔力1につきHP3回復（最大60）。',(a,b)=>{const k=spend(a,'energy',a.energy);heal(a,Math.min(60,k*3));},'legend','payoff',['heal','energy']);
 add('numeric','命数の逆転','🔢',3,S,'HPが最大の1/3以下なら全回復。それ以外は最大HPの10%を回復する。',(a,b)=>{if(a.hp<=a.max/3)heal(a,a.max-a.hp);else heal(a,Math.floor(a.max/10));},'legend','engine',['heal','numeric']);
 add('heal','祝祭の鐘音','🎐',5,S,'敵の盾と軽減を全て剥ぎ、剥いだ量（最大40）と同量回復する。',(a,b)=>{const s=spend(b,'shield',b.shield);const r=spend(b,'resist',b.resist);heal(a,Math.min(40,s+r));},'legend','payoff',['heal','shield','resist']);
 add('shield','鉄壁の聖櫃','🏺',6,D,'最大HPの30%（最大80）の盾を得る。盾量の半分を回復する。',(a,b)=>{const q=Math.min(80,Math.floor(a.max*0.3));gain(a,'shield',q);heal(a,Math.floor(q/2));},'legend','defense',['shield','heal']);
 add('heal','蘇生の詠唱','📿',9,S,'最大HPを+20し、HPを全回復する。精霊を2体召喚する。',(a,b)=>{growMax(a,20,false);heal(a,a.max-a.hp);summon(a,'spirit',2);},'legend','setup',['heal','maxhp','summon']);
 add('heal','慈悲の天使','🪽',6,S,'敵のHPの1/4（最大40）を固定ダメージし、同量を回復する。',(a,b)=>{const q=Math.min(40,Math.floor(b.hp/4));force(b,q);heal(a,q);},'legend','payoff',['heal','force']);
 add('heal','聖なる償還','✝️',9,S,'今ターン受けた全ダメージを回復する（最大80）。精霊を2体召喚する。',(a,b)=>{heal(a,Math.min(80,a.damageTaken));summon(a,'spirit',2);},'legend','payoff',['heal','summon']);

 // ---- mythic 5 (cost 7-12): 切り札・降臨 ----
 add('summon','精霊の大祝祭','🎆',10,S,'精霊を5体召喚。精霊1体につきHPを3回復（最大15体で45）。今ターン回復量1につき盾1（最大30）。',(a,b)=>{summon(a,'spirit',5);heal(a,Math.min(15,summonCount(a,'spirit'))*3);gain(a,'shield',Math.min(30,a.healed));},'mythic','payoff',['heal','summon','shield']);
 add('heal','癒しの総攻撃','⚔️',11,A,'今ターンの回復量（最大120）と同量の固定ダメージ。さらに回復量の半分（最大60）の盾を得る。',(a,b)=>{force(b,Math.min(120,a.healed));gain(a,'shield',Math.min(60,Math.floor(a.healed/2)));},'mythic','payoff',['heal','force','shield']);
 add('heal','不死鳥の再誕','🔥',9,S,'最大HPを+30し、HPを全回復する。増えた最大HPと同じ盾を得る（最大60）。',(a,b)=>{const d=growMax(a,30,false);heal(a,a.max-a.hp);gain(a,'shield',Math.min(60,d));},'mythic','setup',['heal','maxhp','shield']);
 add('heal','全能の聖戦','🌅',12,S,'盾を全て消費し、HPを全回復する。最大HPを+20。消費量の半分（最大50）の固定ダメージ。',(a,b)=>{const s=spend(a,'shield',a.shield);growMax(a,20,false);heal(a,a.max-a.hp);force(b,Math.min(50,Math.floor(s/2)));},'mythic','payoff',['heal','shield','maxhp','force']);
 add('summon','創世の大聖堂','🏛️',12,S,'最大HPを+40し、HPを全回復する。精霊を3体・機械兵を3体召喚する。',(a,b)=>{growMax(a,40,false);heal(a,a.max-a.hp);summon(a,'spirit',3);summon(a,'machine',3);},'mythic','setup',['heal','maxhp','summon']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
