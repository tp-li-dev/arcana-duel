/* 邪神篇B (theme fiend, 50 cards). See docs/factions.md.
 * Sin (罪) is fuel: attacks, shields and mana-free bursts grow with the user's own sin.
 * 17 damage cards, 15 sin/curse manipulation cards (setup), 10 payoff cards (conversion and burst),
 * 8 rules and support cards. Only CONTRACT.md helpers are used. Every sin-scaled bonus has a cap that
 * is written in the description, so huge sin values stay finite. No recursion: rules fire once per event.
 * Numbers are draft values; final tuning belongs to the PM.
 */
const FIEND_B_COUNT=50;
{
 const start=cards.length;
 const add=(name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme:'fiend',rarity,role,tags:['fiend','fiendB',...tags],edition:'fiend',summonRaces:[],summonRace:null});
 };
 // Own sin up to cap (non-negative integer). Sin is clamped to 0..999 by gain(); this keeps any direct write safe too.
 const sinAt=(a,cap)=>clamp(a.sin,0,cap);

 // ---- ダメージ 17 (role support) ----
 add('罪縛りの鞭','🪢',1,A,'敵に5ダメージ。自分の罪1につき+1（最大+10）。',(a,b)=>hit(a,b,5+sinAt(a,10)),'normal','support',['sin','attack']);
 add('堕ちた爪','🦂',0,A,'敵に3ダメージ。自分の罪1につき+1（最大+4）。',(a,b)=>hit(a,b,3+sinAt(a,4)),'normal','support',['sin','attack']);
 add('影の重打','🔨',2,A,'敵に6ダメージ。自分の罪1につき+2（最大+10）。',(a,b)=>hit(a,b,6+sinAt(a,5)*2),'rare','support',['sin','attack']);
 add('咎人の拳','🥊',1,A,'敵に4ダメージ。自分に罪1。',(a,b)=>{hit(a,b,4);gain(a,'sin',1);},'normal','support',['sin','attack']);
 add('堕天の光矢','🏹',3,A,'敵に7ダメージ。自分の罪が5以上なら、さらに7ダメージ。',(a,b)=>{hit(a,b,7);if(a.sin>=5)hit(a,b,7);},'rare','support',['sin','attack']);
 add('邪神の呼び声','📣',1,S,'敵に自分の罪1につき1ダメージ（最大8）。盾を貫く。',(a,b)=>{force(b,sinAt(a,8));},'normal','support',['sin','pierce']);
 add('深淵の一撃','🌑',4,A,'敵に14ダメージ。自分の罪1につき+2（最大+20）。罪5以上ならHP6回復。',(a,b)=>{hit(a,b,14+sinAt(a,10)*2);if(a.sin>=5)heal(a,6);},'epic','support',['sin','attack','heal']);
 add('背信の刃','🗡️',2,A,'敵に9ダメージ。自分のHPが半分以下なら+4。',(a,b)=>hit(a,b,9+(a.hp<=a.max/2?4:0)),'rare','support',['attack','lowhp']);
 add('貪る闇','🦇',3,A,'敵に7ダメージ。与えた分だけ自分のHPを回復。自分に罪1。',(a,b)=>{const d=hit(a,b,7);heal(a,d);gain(a,'sin',1);},'rare','support',['sin','heal']);
 add('飢えの牙','🦷',1,A,'敵に5ダメージ。与えた分の半分（切り捨て）を回復。',(a,b)=>{const d=hit(a,b,5);heal(a,Math.floor(d/2));},'normal','support',['heal','attack']);
 add('罪人の断罪','⚖️',3,A,'敵に罪×3ダメージ（最大45、罪0なら4）。自分の罪を半減し、失った罪と同量の毒を敵へ（最大6）。',(a,b)=>{hit(a,b,a.sin?sinAt(a,15)*3:4);const s=sinAt(a,999),n=s-Math.floor(s/2);spend(a,'sin',n);gain(b,'poison',Math.min(6,n));},'legend','support',['sin','attack','poison']);
 add('闇の雷','⚡',5,A,'敵に12ダメージ。自分の罪1につき+1（最大+20）。',(a,b)=>hit(a,b,12+sinAt(a,20)),'epic','support',['sin','attack']);
 add('虚無の穿孔','🕳️',4,A,'敵に10ダメージ（盾を貫く）。自分の罪1につき+1（最大+8）。',(a,b)=>hit(a,b,10+sinAt(a,8),true),'epic','support',['sin','pierce']);
 add('血と罪の契約','🩸',3,A,'自分のHPを3支払う（1未満にはならない）。敵に6ダメージ。自分の罪1につき+1（最大+10）。',(a,b)=>{payLife(a,3);hit(a,b,6+sinAt(a,10));},'epic','support',['sin','lifecost']);
 add('獄炎の一閃','🔥',2,A,'敵に7ダメージ。自分の罪が10以上なら盾を貫く。',(a,b)=>hit(a,b,7,a.sin>=10),'rare','support',['sin','pierce']);
 add('堕ちた神の裁き','🌩️',6,S,'敵に自分の罪×3ダメージ（最大45）。敵の盾を0にする。',(a,b)=>{force(b,sinAt(a,15)*3);spend(b,'shield',b.shield);},'legend','support',['sin','force']);
 add('冥府の大鎌','☠️',8,A,'敵に12＋自分の罪1につき+2（最大+60）。自分のHPを5支払う（1未満にはならない）。',(a,b)=>{hit(a,b,12+sinAt(a,30)*2);payLife(a,5);},'legend','support',['sin','lifecost']);

 // ---- 罪・呪いの操作 15 (role setup) ----
 add('囁きの呪詛','🤫',0,U,'敵に毒2。自分に罪1。',(a,b)=>{gain(b,'poison',2);gain(a,'sin',1);},'normal','setup',['poison','sin']);
 add('腐れた杯','🍷',1,S,'敵に衰弱2・毒2。自分に罪2。',(a,b)=>{gain(b,'weak',2);gain(b,'poison',2);gain(a,'sin',2);},'normal','setup',['weak','sin','poison']);
 add('脆弱の印','🎯',1,U,'敵に脆弱2。自分に罪1。',(a,b)=>{gain(b,'vuln',2);gain(a,'sin',1);},'normal','setup',['vuln','sin']);
 add('負債の証文','📜',2,U,'敵に負債4。敵の次のターン開始時に4の強制ダメージ。自分に罪2。',(a,b)=>{gain(b,'debt',4);gain(a,'sin',2);},'rare','setup',['debt','sin']);
 add('凍てつく呪い','❄️',1,U,'敵に凍結3（次のターンの魔力-1）。自分に罪1。',(a,b)=>{gain(b,'frost',3);gain(a,'sin',1);},'normal','setup',['frost','sin']);
 add('罪の刻印','🖋️',0,S,'自分に罪2。1枚引く。',(a,b)=>{gain(a,'sin',2);draw(a,1);},'normal','setup',['sin','draw']);
 add('深く刻む罪','📕',2,S,'自分に罪4。自分に盾2。',(a,b)=>{gain(a,'sin',4);gain(a,'shield',2);},'rare','setup',['sin','shield']);
 add('悔悟の祈り','🙏',1,S,'自分の罪を3減らす。HP2回復。',(a,b)=>{spend(a,'sin',3);heal(a,2);},'normal','setup',['sin','heal']);
 add('懺悔の灰','🪦',2,S,'自分の罪を半分（端数切り捨て）にする。自分に軽減20%。',(a,b)=>{const s=sinAt(a,999);spend(a,'sin',s-Math.floor(s/2));gain(a,'resist',20);},'rare','setup',['sin','resist']);
 add('罪の簒奪','🪝',2,S,'敵の罪を最大4奪い、自分の罪にする。',(a,b)=>{gain(a,'sin',spend(b,'sin',4));},'epic','setup',['sin']);
 add('氷柱の鎖','⛓️',3,U,'敵に凍結3と脆弱2。自分に罪2。',(a,b)=>{gain(b,'frost',3);gain(b,'vuln',2);gain(a,'sin',2);},'rare','setup',['frost','vuln','sin']);
 add('腐蝕の霧','🌫️',3,U,'敵に毒3。敵の盾を3減らす。自分に罪2。',(a,b)=>{gain(b,'poison',3);spend(b,'shield',3);gain(a,'sin',2);},'rare','setup',['poison','shield','sin']);
 add('呪詛の転写','🪞',1,U,'敵の毒を奪い自分へ。奪った量×2の強制ダメージ（最大12）と盾（最大8）、蓄電（最大6）。敵の毒0なら敵に毒2。自分に罪3。',(a,b)=>{const n=spend(b,'poison',b.poison);if(n){gain(a,'poison',n);force(b,Math.min(12,n*2));gain(a,'shield',Math.min(8,n*2));gain(a,'charge',Math.min(6,n));}else gain(b,'poison',2);gain(a,'sin',3);},'epic','setup',['poison','sin','charge','force','shield']);
 add('呪詛の共鳴','🧿',2,U,'敵に毒2・衰弱2・脆弱2。自分に罪3。',(a,b)=>{gain(b,'poison',2);gain(b,'weak',2);gain(b,'vuln',2);gain(a,'sin',3);},'epic','setup',['poison','weak','vuln','sin']);
 add('深き悪意','🕷️',4,U,'自分の罪1につき敵に負債1（最大6）。自分に罪2。',(a,b)=>{gain(b,'debt',sinAt(a,6));gain(a,'sin',2);},'legend','setup',['debt','sin']);

 // ---- 決め手 10 (role payoff): 罪の変換・暴発 ----
 add('罪の錬成','🔮',1,B,'自分の罪2を消費できれば攻撃力+3、蓄電2。足りなければ罪2と盾3。',(a,b)=>{if(a.sin>=2){spend(a,'sin',2);gain(a,'power',3);gain(a,'charge',2);}else{gain(a,'sin',2);gain(a,'shield',3);}},'normal','payoff',['sin','power','charge','shield']);
 add('軽減への変換','🛡️',1,B,'自分の罪1につき軽減5%（最大30%）。盾3+罪（加算最大6）。',(a,b)=>{gain(a,'resist',sinAt(a,6)*5);gain(a,'shield',3+sinAt(a,6));},'rare','payoff',['sin','resist','shield']);
 add('罪の盾','🧱',3,D,'自分の罪1につき盾3（最大15）。',(a,b)=>{gain(a,'shield',sinAt(a,5)*3);},'epic','payoff',['sin','shield']);
 add('悪性の攻勢','👿',3,B,'罪の半分（最大10）を消費し、消費した数だけ攻撃力+1。',(a,b)=>{const k=Math.min(10,Math.floor(sinAt(a,999)/2));spend(a,'sin',k);gain(a,'power',k);},'epic','payoff',['sin','power']);
 add('暴発の儀式','💥',2,S,'自分の罪×3の強制ダメージ（最大24）を敵に与え、自分の罪を全て失う。',(a,b)=>{force(b,Math.min(24,sinAt(a,999)*3));a.sin=0;},'epic','payoff',['sin','force']);
 add('罪の回帰','🔁',3,B,'自分の罪を全て失い、失った数だけ攻撃力と盾（各最大30）。罪4以上を失ったら1枚引く。',(a,b)=>{const k=Math.min(30,sinAt(a,999));a.sin=0;gain(a,'power',k);gain(a,'shield',k);if(k>=4)draw(a,1);},'legend','payoff',['sin','power','shield','draw']);
 add('罪の天秤','🧮',3,S,'自分の罪が敵より多い分だけ敵に強制ダメージ（最大20）。',(a,b)=>{force(b,clamp(a.sin-b.sin,0,20));},'epic','payoff',['sin','force']);
 add('罪の崩壁','🪨',2,S,'自分の罪1につき敵の盾を2減らす（最大20）。',(a,b)=>{spend(b,'shield',sinAt(a,10)*2);},'rare','payoff',['sin','shield']);
 add('罪の饗宴','🍖',4,B,'自分の罪1につきHP2回復（最大20）。',(a,b)=>{heal(a,sinAt(a,10)*2);},'epic','payoff',['sin','heal']);
 add('終焉の奈落','🌌',7,A,'自分の罪1につき敵に4ダメージ（最大60）。自分の罪を全て失う。',(a,b)=>{hit(a,b,sinAt(a,15)*4);a.sin=0;},'legend','payoff',['sin','attack']);

 // ---- ルール・補助 8 (role support) ----
 add('罪の胎動','📿',2,R,'以後、自分のターン開始時に罪1。',(a,b)=>{rule(a,'start','sin',1);},'rare','support',['sin','rule']);
 add('毒の残響','☣️',3,R,'以後、自分のターン終了時に敵に毒2。',(a,b)=>{rule(a,'end','poison',2,'enemy');},'rare','support',['poison','rule']);
 add('腐食の誓い','🕯️',2,R,'以後、自分が攻撃するたび敵に負債1。',(a,b)=>{rule(a,'attack','debt',1,'enemy');},'normal','support',['debt','rule']);
 add('堕落の循環','🌀',1,R,'以後、自分が1枚引くたび罪1。',(a,b)=>{rule(a,'draw','sin',1);},'normal','support',['sin','rule']);
 add('悪意の贈り物','🎁',1,R,'以後、自分がダメージを受けるたび罪1。',(a,b)=>{rule(a,'hurt','sin',1);},'normal','support',['sin','rule']);
 add('悪心の再生','🌱',2,R,'以後、自分のターン開始時にHP2回復。',(a,b)=>{rule(a,'start','heal',2);},'rare','support',['heal','rule']);
 add('冥界の刻','⏳',3,R,'以後、自分のターン開始時に敵に凍結3。',(a,b)=>{rule(a,'start','frost',3,'enemy');},'epic','support',['frost','rule']);
 add('罪の鉄槌','🪓',4,R,'以後、自分がカードを使うたび敵に毒1。',(a,b)=>{rule(a,'card','poison',1,'enemy');},'legend','support',['poison','rule']);
}
