/* ARCANA 4000 — stable IDs 400–3999.
 * 240 authored core effects × 15 mechanical aspects. Neither names nor numbers
 * are randomized. Each aspect changes payment, sequencing, conditions or tempo.
 * Core order and aspect order are a save-file contract; append, never reorder.
 */
const EXPANSION_ASPECTS = [
 {id:'bloodseal',name:'血印',hint:'魔力を軽くする代わりに、先にHPを支払う。'},
 {id:'credit',name:'借約',hint:'魔力を軽くし、次のターンに返済する。'},
 {id:'frozen',name:'霜封',hint:'凍結を抱える代わりに今の魔力を節約。'},
 {id:'venom',name:'毒誓',hint:'自分の毒が代価にも、次のコンボの種にもなる。'},
 {id:'opening',name:'先駆',hint:'ターン最初に使うと次の札を引ける。'},
 {id:'chain',name:'連環',hint:'先に2枚使ってから発動すると魔力が戻る。'},
 {id:'laststand',name:'背水',hint:'HP半分以下を維持すると強制ダメージが追加。'},
 {id:'offering',name:'献納',hint:'左端の手札を捨て、支払い魔力を軽くする。'},
 {id:'banish',name:'追放',hint:'左端の手札を除外し、支払い魔力を軽くする。'},
 {id:'odd',name:'奇相',hint:'奇数のHPで使うと予兆を得る。'},
 {id:'echo',name:'残響',hint:'直前と同じ種類なら基本効果を2回解決する。'},
 {id:'reserve',name:'余力',hint:'魔力を2以上残して使うと蓄電を得る。'},
 {id:'renewal',name:'再生',hint:'自傷と回復を挟み、両方の法則を発動させる。'},
 {id:'fortress',name:'城塞',hint:'盾を増やし、守りを先に築くと1枚引く。'},
 {id:'mature',name:'熟成',hint:'前ターンからキープしたこの札なら追加の恩恵。'}
];
for(const aspect of EXPANSION_ASPECTS)aspect.note=aspect.hint;
const EXPANSION_PRESETS=[];
const EXPANSION_COMBOS=[];
const EXPANSION_CORES=[];
{
 const core=(theme,name,icon,cost,type,desc,fx,role='support',tags=[])=>{
  const entry={theme,name,icon,cost,type,desc,fx,role,tags};
  EXPANSION_CORES.push(entry);return entry;
 };
 const g=(a,k,n)=>gain(a,k,n);
 const take=(a,k,n)=>spend(a,k,n);
 const cap=(n,max)=>Math.min(max,Math.max(0,Math.floor(n)));
 const alive=(a,b)=>a.hp>0&&b.hp>0;
 const swap=(a,b,key)=>{const n=a[key];a[key]=b[key];b[key]=n;};
 const shift=(a,b,key,n)=>g(b,key,take(a,key,n));
 const payHP=(a,n)=>{force(a,n);return a.hp>0;};

 // 毒: 自己汚染を借金、装甲、眷属、予兆へ分岐させる。
 core('poison','胞子採掘','🍄',0,U,'自分に毒4、予兆1。',a=>{g(a,'poison',4);g(a,'omen',1)},'setup',['omen']);
 core('poison','抗体鋳造','🧬',2,B,'自分の毒を最大6消費。3点につき装甲1（切り捨て）。',a=>g(a,'armor',Math.floor(take(a,'poison',6)/3)),'payoff',['shield']);
 core('poison','神経毒の拡散','🕸️',1,S,'敵に毒4。自分に弱体1。',(a,b)=>{g(b,'poison',4);g(a,'weak',1)},'setup',['weak']);
 core('poison','培養の注ぎ足し','🧫',1,S,'自分に現在の毒+2の毒を追加（追加は最大6）。1枚引く。',a=>{g(a,'poison',cap(a.poison+2,6));draw(a,1)},'setup',['draw']);
 core('poison','毒煙幕','🌫️',1,D,'自分に盾8と毒2。敵に弱体1。',(a,b)=>{g(a,'shield',8);g(a,'poison',2);g(b,'weak',1)},'support',['shield']);
 core('poison','味覚の共有','🍵',1,S,'自分の毒を最大4敵へ移す。4移せたら1枚引く。',(a,b)=>{const n=take(a,'poison',4);g(b,'poison',n);if(n===4)draw(a,1)},'payoff',['draw','transfer']);
 core('poison','蛇毒の余韻','🐍',2,S,'敵に毒3。自分の毒が3以上なら眷属2、それ以外は眷属1。',(a,b)=>{g(b,'poison',3);g(a,'minions',a.poison>=3?2:1)},'payoff',['summon']);
 core('poison','毒素検査','🔬',1,S,'自分の毒が6以上なら2枚、それ以外は1枚引く。その後、自分に毒1。',a=>{draw(a,a.poison>=6?2:1);g(a,'poison',1)},'support',['draw']);
 core('poison','腐敗の資本金','💰',1,S,'自分の毒を最大8消費。消費量×2の借金を減らし、消費量÷2の蓄電（切り捨て）。',a=>{const n=take(a,'poison',8);take(a,'debt',n*2);g(a,'charge',Math.floor(n/2))},'payoff',['debt','charge']);
 core('poison','双蛇の投資','⚖️',1,U,'双方に毒3。自分に予兆3。',(a,b)=>{g(a,'poison',3);g(b,'poison',3);g(a,'omen',3)},'setup',['omen']);
 core('poison','感染性の帳簿','📒',2,R,'自分に毒3。以後、実際にHPが回復するたび予兆2。',a=>{g(a,'poison',3);rule(a,'heal','omen',2)},'setup',['heal','omen','rule']);
 core('poison','毒瓶の割賦','⚗️',1,S,'自分の毒を最大6消費。敵に消費量×2の借金。自分に熱3。',(a,b)=>{g(b,'debt',take(a,'poison',6)*2);g(a,'heat',3)},'payoff',['debt','heat']);
 core('poison','抗毒の刻印','💠',2,D,'盾6。自分の毒が8以上なら毒8を消費し、強制致死を一度耐える。',a=>{g(a,'shield',6);if(a.poison>=8){take(a,'poison',8);a.forceGuard=1}},'payoff',['shield','guard']);
 core('poison','致死量の寸止め','🩺',2,X,'敵の毒を最大10消費。消費量×2の強制ダメージ（敵HP1は残す）。1枚引く。',(a,b)=>{const n=take(b,'poison',10);force(b,Math.min(Math.max(0,b.hp-1),n*2));draw(a,1)},'payoff',['force','draw']);
 core('poison','生命培養槽','🌌',3,X,'以後、自分の毒ダメージを回復に変える。自分に毒6、敵に毒4。',(a,b)=>{a.antidote=1;g(a,'poison',6);g(b,'poison',4)},'setup',['heal']);

 // 借金: 金利を消すだけでなく、別の危険や遅延資源に置き換える。
 core('debt','無担保の夢','💭',0,U,'自分に借金8、予兆3。',a=>{g(a,'debt',8);g(a,'omen',3)},'setup',['omen']);
 core('debt','保険付き融資','🏦',1,D,'自分に借金6と盾12。',a=>{g(a,'debt',6);g(a,'shield',12)},'setup',['shield']);
 core('debt','利息の分解','⚙️',1,S,'自分の借金を最大8消費。同量の熱を得て、同量HP回復。',a=>{const n=take(a,'debt',8);g(a,'heat',n);heal(a,n)},'payoff',['heat','heal']);
 core('debt','与信照会','🔍',1,S,'自分の借金が8以上なら2枚、それ以外は1枚引く。自分の借金を2減らす。',a=>{draw(a,a.debt>=8?2:1);take(a,'debt',2)},'support',['draw']);
 core('debt','予算の先食い','🥄',0,U,'次の自ターン魔力+2。自分に借金5、毒1。',a=>{g(a,'boost',2);g(a,'debt',5);g(a,'poison',1)},'setup',['energy','poison']);
 core('debt','借金の仕分け','🗃️',1,S,'自分の借金の半分（切り捨て）を敵へ移す。自分の次ターン魔力-1。',(a,b)=>{shift(a,b,'debt',Math.floor(a.debt/2));g(a,'tax',1)},'payoff',['transfer','energy']);
 core('debt','抵当権の刃','🗡️',2,A,'4+自分の借金ダメージ（加算は最大16）。その後、自分の借金を4減らす。',(a,b)=>{hit(a,b,4+cap(a.debt,16));take(a,'debt',4)},'payoff',['attack']);
 core('debt','元本回収','🧾',2,D,'敵の借金を最大10消費。自分は同量HP回復と盾を得る。',(a,b)=>{const n=take(b,'debt',10);heal(a,n);g(a,'shield',n)},'payoff',['heal','shield']);
 core('debt','反射する督促','🪞',1,D,'自分に借金8と反射12。反射は次に通常攻撃を受けると発動。',a=>{g(a,'debt',8);g(a,'reflect',12)},'support',['shield']);
 core('debt','債務不履行の火花','💥',1,S,'自分の盾を最大12消費。消費量の熱を敵に与え、自分の借金を6減らす。',(a,b)=>{g(b,'heat',take(a,'shield',12));take(a,'debt',6)},'payoff',['shield','heat']);
 core('debt','通貨なき市場','🏛️',2,R,'自分に借金6。以後、自分がカードを1枚除外するたび蓄電3。',a=>{g(a,'debt',6);rule(a,'exile','charge',3)},'setup',['charge','rift','rule']);
 core('debt','死者の債権','⚰️',2,X,'山札の上1枚を除外。自分の借金を最大12消費し、3点につき裂隙1（切り捨て）。',a=>{mill(a,1,true);g(a,'rift',Math.floor(take(a,'debt',12)/3))},'payoff',['rift','grave']);
 core('debt','未払いの夜明け','🌅',2,S,'敵に借金12。次の自ターン魔力+1。',(a,b)=>{g(b,'debt',12);g(a,'boost',1)},'setup',['energy']);
 core('debt','免債の返礼','🕊️',2,D,'自分の借金を全消費。同量の盾（最大30）。消費12以上なら眷属2。',a=>{const n=take(a,'debt',a.debt);g(a,'shield',cap(n,30));if(n>=12)g(a,'minions',2)},'payoff',['shield','summon']);
 core('debt','最後の貸し手','👑',3,X,'自分の借金を最大30消費。その量で通常攻撃し、半分（切り捨て）HP回復。自分に借金5。',(a,b)=>{const n=take(a,'debt',30);hit(a,b,n);heal(a,Math.floor(n/2));g(a,'debt',5)},'payoff',['attack','heal']);

 // 血: 絶対HP、割合、当ターンの損失を違う資源として扱う。
 core('blood','血文字の設計図','📐',0,U,'強制3自傷。生存していれば予兆2と蓄電2。',a=>{if(payHP(a,3)){g(a,'omen',2);g(a,'charge',2)}},'setup',['omen','charge']);
 core('blood','拍動の槌','🔨',1,A,'自分に強制2ダメージ。生存していれば6ダメージ。敵に凍結2。',(a,b)=>{if(payHP(a,2)){hit(a,b,6);g(b,'frost',2)}},'setup',['frost']);
 core('blood','赤い避雷針','🗼',1,D,'強制4自傷。生存していれば盾9と蓄電4。',a=>{if(payHP(a,4)){g(a,'shield',9);g(a,'charge',4)}},'setup',['shield','charge']);
 core('blood','傷口の数え歌','🎵',1,S,'このターンHPを失った量が5以上なら2枚、それ以外は1枚引く。',a=>draw(a,a.damageTaken>=5?2:1),'support',['draw']);
 core('blood','脈拍の切り捨て','➗',1,S,'自分のHPを3の倍数へ切り下げる（最低1）。減ったHP×3の盾を得る。',a=>{const n=setHP(a,Math.max(1,a.hp-a.hp%3));g(a,'shield',n*3)},'setup',['numeric','shield']);
 core('blood','痛覚の電池','🔋',1,S,'このターンHPを失った量÷2の蓄電（切り捨て・最大8）を得る。',a=>g(a,'charge',cap(a.damageTaken/2,8)),'payoff',['charge']);
 core('blood','血の小舟','🛶',1,D,'HPが最大の半分以下なら盾14、それ以外は盾6。自分に予兆1。',a=>{g(a,'shield',a.hp<=a.max/2?14:6);g(a,'omen',1)},'support',['shield','omen']);
 core('blood','心拍の共有','🫀',1,U,'自分に強制5、敵に強制3ダメージ。生存していれば自分は1枚引く。',(a,b)=>{force(a,5);force(b,3);if(a.hp>0)draw(a,1)},'setup',['force','draw']);
 core('blood','傷跡の通行料','🚪',1,S,'最大HPと現在HPの差÷5だけ自分の借金を減らす（端数切り上げ）。2枚引く。',a=>{take(a,'debt',Math.ceil((a.max-a.hp)/5));draw(a,2)},'support',['debt','draw']);
 core('blood','赤脈の保険','🛡️',2,R,'以後、自分がHPを失うたび盾3。設置時、強制3自傷。',a=>{rule(a,'hurt','shield',3);force(a,3)},'setup',['shield','rule']);
 core('blood','血肉の眷属','🐣',2,S,'自分のHPを最大9減らす（最低1は残す）。減少3点につき眷属1（切り捨て）。',a=>{const n=setHP(a,Math.max(1,a.hp-9));g(a,'minions',Math.floor(n/3))},'setup',['summon','rewrite']);
 core('blood','失血の反転写本','📜',2,S,'このターンHPを失った量だけ敵へ強制ダメージ（最大20）。その半分（切り捨て）HP回復。',(a,b)=>{const n=cap(a.damageTaken,20);force(b,n);heal(a,Math.floor(n/2))},'payoff',['force','heal']);
 core('blood','瀕死の手品師','🎩',2,X,'自分のHPが10以下なら捨て札3枚を手札へ。それ以外は強制5自傷後、生存していれば2枚引く。',a=>{if(a.hp<=10)recover(a,3);else if(payHP(a,5))draw(a,2)},'support',['grave','draw']);
 core('blood','血の連帯責任','🤝',2,S,'自分の現在HPの4分の1（切り捨て）を双方へ強制ダメージ。自分に同量の集中。',(a,b)=>{const n=Math.floor(a.hp/4);force(a,n);force(b,n);if(a.hp>0)g(a,'focus',n)},'setup',['force','attack']);
 core('blood','一滴の宇宙','🌌',3,X,'自分のHPを1へ変更。今回減ったHPの半分（切り捨て）だけ敵へ強制ダメージ。強制致死を一度耐える。',(a,b)=>{const n=setHP(a,1);force(b,Math.floor(n/2));if(a.hp>0)a.forceGuard=1},'payoff',['force','guard','rewrite']);

 // 爆弾: 起爆を遅らせる代価、回収する利得を細かく選べる。
 core('bomb','火薬の種箱','🌱',0,U,'自分に爆弾1、蓄電3。',a=>{g(a,'bomb',1);g(a,'charge',3)},'setup',['charge']);
 core('bomb','黒煙の包帯','🩹',1,D,'自分の爆弾を1個消費。消費できたらHP6回復と敵の弱体1、なければ盾5。',(a,b)=>{if(take(a,'bomb',1)){heal(a,6);g(b,'weak',1)}else g(a,'shield',5)},'support',['heal','shield']);
 core('bomb','振動式点火','🔔',1,A,'5ダメージ。敵に凍結が3以上あれば、凍結3を消費して敵に爆弾1。',(a,b)=>{hit(a,b,5);if(b.frost>=3){take(b,'frost',3);g(b,'bomb',1)}},'payoff',['frost']);
 core('bomb','空砲の礼儀','🎉',1,S,'敵に爆弾1。敵のHPを4回復。',(a,b)=>{g(b,'bomb',1);heal(b,4)},'setup',['heal']);
 core('bomb','火花の袋詰め','🛍️',1,S,'自分の熱を最大6消費。消費6なら敵に爆弾1、未満なら敵に消費量の熱。',(a,b)=>{const n=take(a,'heat',6);if(n===6)g(b,'bomb',1);else g(b,'heat',n)},'payoff',['heat']);
 core('bomb','導火線の読み合わせ','📖',1,S,'双方の爆弾の合計が2以上なら3枚、それ以外は1枚引く。',(a,b)=>draw(a,a.bomb+b.bomb>=2?3:1),'support',['draw']);
 core('bomb','時限式の護符','📿',1,D,'盾10。自分に爆弾があれば予兆3、なければ予兆1。',a=>{g(a,'shield',10);g(a,'omen',a.bomb>0?3:1)},'support',['shield','omen']);
 core('bomb','黒色火薬の勘定','🧮',1,S,'自分の爆弾を最大2消費。1個につき自分の借金を8減らす。',a=>take(a,'debt',take(a,'bomb',2)*8),'payoff',['debt']);
 core('bomb','不発の祈り','🙏',2,D,'自分の爆弾を全消費。1個につき盾8（最大32）。消費が0なら1枚引く。',a=>{const n=take(a,'bomb',a.bomb);g(a,'shield',cap(n*8,32));if(!n)draw(a,1)},'support',['shield','draw']);
 core('bomb','破片回収令','🧲',2,R,'自分に爆弾1。以後、自分がHPを失うたび裂隙2。',a=>{g(a,'bomb',1);rule(a,'hurt','rift',2)},'setup',['rift','blood','rule']);
 core('bomb','爆薬の輸出制限','🚧',2,S,'敵の爆弾を1個消費。消費できたら敵の次ターン魔力-2と凍結4。',(a,b)=>{if(take(b,'bomb',1)){g(b,'tax',2);g(b,'frost',4)}},'payoff',['frost','energy']);
 core('bomb','爆音の召喚陣','🦉',2,S,'自分の爆弾を最大2消費。1個につき眷属2。自分に熱2。',a=>{g(a,'minions',take(a,'bomb',2)*2);g(a,'heat',2)},'payoff',['summon','heat']);
 core('bomb','燃え残りの伝票','🧾',2,X,'双方の爆弾を最大2個ずつ消費。合計1個につき自分に予兆3、敵に強制3。',(a,b)=>{const n=take(a,'bomb',2)+take(b,'bomb',2);g(a,'omen',n*3);force(b,n*3)},'payoff',['omen','force']);
 core('bomb','運命の時差爆破','⌛',2,S,'敵に爆弾2。自分の次ターン魔力-2。',(a,b)=>{g(b,'bomb',2);g(a,'tax',2)},'setup',['energy']);
 core('bomb','終末の不発弾','🌑',3,X,'自分の爆弾を全消費。1個につき敵へ強制12（最大60）。自分に強制5ダメージ。',(a,b)=>{const n=take(a,'bomb',a.bomb);force(b,cap(n*12,60));force(a,5)},'payoff',['force','blood']);

 // 要塞: 盾を維持する、使う、相手に渡す、という異なる選択。
 core('shield','曲がった胸当て','🥋',0,D,'盾7。自分に弱体1。',a=>{g(a,'shield',7);g(a,'weak',1)},'setup',['weak']);
 core('shield','装甲の頭金','🧱',2,B,'自分の盾が5以上なら盾5を消費し、装甲2。足りなければ盾6。',a=>{if(a.shield>=5){take(a,'shield',5);g(a,'armor',2)}else g(a,'shield',6)},'payoff',['armor']);
 core('shield','反射片の蒐集','🪞',1,D,'自分の盾を最大8消費。同量の反射と蓄電2。',a=>{g(a,'reflect',take(a,'shield',8));g(a,'charge',2)},'payoff',['charge']);
 core('shield','城壁の検算','🔢',1,S,'自分の盾が奇数なら2枚、それ以外は1枚引く。盾1を得る。',a=>{draw(a,a.shield%2?2:1);g(a,'shield',1)},'support',['numeric','draw']);
 core('shield','贈答用の要塞','🎁',1,D,'自分に盾15、敵に盾5。',(a,b)=>{g(a,'shield',15);g(b,'shield',5)},'setup',['transfer']);
 core('shield','抗毒鋼の精錬','⚒️',1,S,'自分の盾を最大10消費。消費量だけ自分の毒を減らし、消費量÷2の熱（切り捨て）。',a=>{const n=take(a,'shield',10);take(a,'poison',n);g(a,'heat',Math.floor(n/2))},'support',['poison','heat']);
 core('shield','門番の卵','🥚',1,D,'盾6。自分の盾が合計12以上になれば眷属1。',a=>{g(a,'shield',6);if(a.shield>=12)g(a,'minions',1)},'setup',['summon']);
 core('shield','防壁の利子','📈',1,S,'自分の盾を最大16消費。8点につき次の自ターン魔力+1（切り捨て）。1枚引く。',a=>{g(a,'boost',Math.floor(take(a,'shield',16)/8));draw(a,1)},'payoff',['energy','draw']);
 core('shield','氷壁の継ぎ目','🧊',1,D,'盾13。自分に凍結4。',a=>{g(a,'shield',13);g(a,'frost',4)},'setup',['frost']);
 core('shield','城門の衝突','🚪',2,A,'自分の盾を最大12消費。4+消費量のダメージ。消費12なら敵に弱体1。',(a,b)=>{const n=take(a,'shield',12);hit(a,b,4+n);if(n===12)g(b,'weak',1)},'payoff',['attack']);
 core('shield','城塞の読書室','📚',2,R,'以後、自分が1枚引くたび盾2。自分に借金4。',a=>{rule(a,'draw','shield',2);g(a,'debt',4)},'setup',['chain','debt','rule']);
 core('shield','溶ける城郭','🏰',2,S,'敵の盾を最大16削る。削った量÷2（切り捨て）の熱を自分に得て、同量HP回復。',(a,b)=>{const n=Math.floor(take(b,'shield',16)/2);g(a,'heat',n);heal(a,n)},'payoff',['heat','heal']);
 core('shield','盾の公正取引','⚖️',2,S,'双方の盾を合計し、自分に半分切り上げ、敵に残りを配る。その後、自分に盾5。',(a,b)=>{const n=a.shield+b.shield;a.shield=Math.ceil(n/2);b.shield=Math.floor(n/2);g(a,'shield',5)},'support',['numeric','transfer']);
 core('shield','背水の城門','🌊',2,D,'自分の盾が0なら盾20。それ以外は盾8と強制致死を一度耐える。',a=>{if(a.shield===0)g(a,'shield',20);else{g(a,'shield',8);a.forceGuard=1}},'support',['guard']);
 core('shield','城を売る王','👑',3,X,'自分の盾を全消費。消費量の半分（切り捨て・最大30）を敵へ強制ダメージ。同量の借金を自分に負う。',(a,b)=>{const n=cap(take(a,'shield',a.shield)/2,30);force(b,n);g(a,'debt',n)},'payoff',['force','debt']);

 // 忘却: 山札・捨て札・除外の移動そのものをコンボにする。
 function archiveExile(a,n){let count=0;while(count<n&&a.discard.length){a.exile.push(a.discard.pop());a.exiled++;count++;trigger(a,'exile');}return count;}
 core('grave','落丁した案内書','📖',0,S,'山札の上2枚を捨てる。1枚引く。',a=>{mill(a,2);draw(a,1)},'setup',['draw']);
 core('grave','冬の返却期限','📅',1,S,'捨て札の最後の2枚を手札へ。自分に凍結3。',a=>{recover(a,2);g(a,'frost',3)},'support',['frost']);
 core('grave','空白の栞','🔖',1,D,'自分の捨て札1枚につき盾2（最大14）。捨て札を消費しない。',a=>g(a,'shield',cap(a.discard.length*2,14)),'payoff',['shield']);
 core('grave','破れた頁の手紙','✉️',1,S,'左端の手札1枚を捨てる。捨てられたら敵に毒3と自分に予兆2。',(a,b)=>{if(toss(a,1)){g(b,'poison',3);g(a,'omen',2)}},'setup',['poison','omen']);
 core('grave','書庫の大掃除','🧹',1,S,'山札の上3枚を捨てる。捨てた枚数だけHP回復と蓄電。',a=>{const n=mill(a,3);heal(a,n);g(a,'charge',n)},'setup',['heal','charge']);
 core('grave','墓地の質入れ','🏷️',1,S,'捨て札の最後の2枚までを除外。1枚につき魔力1。',a=>mana(a,archiveExile(a,2)),'payoff',['rift','energy']);
 core('grave','禁書の防火壁','🧯',1,D,'左端の手札を最大2枚除外。1枚につき盾8。',a=>g(a,'shield',toss(a,2,true)*8),'setup',['rift','shield']);
 core('grave','失われた索引','🗂️',1,S,'除外が3枚以上あれば除外の最後の1枚を手札へ。なければ2枚引く。',a=>{if(a.exile.length>=3)recover(a,1,'exile');else draw(a,2)},'support',['rift','draw']);
 core('grave','死者の換金所','🪙',1,S,'捨て札の最後の3枚までを除外。1枚につき借金4を減らし、予兆1。',a=>{const n=archiveExile(a,3);take(a,'debt',n*4);g(a,'omen',n)},'payoff',['debt','omen','rift']);
 core('grave','ページ焼却命令','🔥',2,R,'以後、自分が1枚捨てるたび自分に熱2。設置時、盾8。',a=>{rule(a,'discard','heat',2);g(a,'shield',8)},'setup',['heat','rule']);
 core('grave','読み返す後悔','🫥',2,S,'捨て札の最後の3枚を手札へ。強制4自傷。',a=>{recover(a,3);force(a,4)},'support',['blood']);
 core('grave','死亡診断の改稿','📝',2,S,'捨て札と除外の合計枚数だけHP回復（最大18）。自分に毒3。',a=>{heal(a,cap(a.discard.length+a.exile.length,18));g(a,'poison',3)},'payoff',['heal','poison']);
 core('grave','空の本棚の雷','⚡',2,A,'山札が5枚以下なら18、それ以外は7ダメージ。その後、山札の上2枚を捨てる。',(a,b)=>{hit(a,b,a.deck.length<=5?18:7);mill(a,2)},'payoff',['attack']);
 core('grave','焚書の招待状','💌',2,X,'捨て札の最後の4枚までを除外。2枚につき眷属1（切り捨て）。1枚引く。',a=>{g(a,'minions',Math.floor(archiveExile(a,4)/2));draw(a,1)},'payoff',['rift','summon','draw']);
 core('grave','最後の頁を食む獣','📕',3,X,'除外枚数×3の通常攻撃（基本威力は最大36）。その後、除外の最後の2枚を手札へ。',(a,b)=>{hit(a,b,cap(a.exile.length*3,36));recover(a,2,'exile')},'payoff',['rift','attack']);

 // 連鎖: コスト、種類、順番、残り手札の条件が互いに異なる。
 core('chain','未完の導入','🎼',0,B,'集中3。このターン最初の札なら予兆1。',a=>{g(a,'focus',3);if(a.played===0)g(a,'omen',1)},'setup',['omen','attack']);
 core('chain','二拍目の短剣','🗡️',1,A,'このターン2枚目として使うなら12、それ以外は5ダメージ。',(a,b)=>hit(a,b,a.played===1?12:5),'payoff',['attack']);
 core('chain','異種連結の糸','🧵',1,S,'直前の札がスペル以外なら2枚、それ以外や未使用なら1枚引く。',a=>draw(a,a.lastType&&a.lastType!==S?2:1),'support',['draw']);
 core('chain','安い札の余韻','🪙',1,S,'直前の札の魔力コストが0なら魔力2、それ以外は魔力1。蓄電1。',a=>{mana(a,a.prevCost===0?2:1);g(a,'charge',1)},'payoff',['energy','charge']);
 core('chain','一筆書きの盾','✒️',1,D,'盾6+このターン使用済み枚数×2（加算は最大10）。',a=>g(a,'shield',6+cap(a.played*2,10)),'payoff',['shield']);
 core('chain','空手の準備運動','🤲',1,S,'この札を除く手札が1枚以下なら3枚、それ以外は1枚引く。',a=>draw(a,a.hand.length<=1?3:1),'support',['draw']);
 core('chain','三拍子の受信機','📡',1,B,'このターン使用済み枚数が3の倍数なら蓄電5、それ以外は予兆2。',a=>{if(a.played%3===0)g(a,'charge',5);else g(a,'omen',2)},'setup',['numeric','charge','omen']);
 core('chain','防御のあとさき','↩️',1,A,'直前の札が防御なら14、それ以外は6ダメージ。',(a,b)=>hit(a,b,a.lastType===D?14:6),'payoff',['shield','attack']);
 core('chain','攻勢の休符','🎶',1,D,'直前の札が攻撃ならHP6回復と盾8。それ以外は盾7。',a=>{if(a.lastType===A){heal(a,6);g(a,'shield',8)}else g(a,'shield',7)},'support',['heal','shield']);
 core('chain','句読点の契約','📜',2,R,'以後、自分がカードを使うたび予兆1。自分の次ターン魔力-1。',a=>{rule(a,'card','omen',1);g(a,'tax',1)},'setup',['omen','energy','rule']);
 core('chain','下降音階の扉','🎹',1,S,'直前の札のコストが2以上なら捨て札2枚を手札へ。それ以外は1枚引く。',a=>{if(a.prevCost>=2)recover(a,2);else draw(a,1)},'support',['grave','draw']);
 core('chain','同音反復の熱','🔥',2,S,'連続して同じ種類を使用した回数×3の熱を敵に与える（最大18）。1枚引く。',(a,b)=>{g(b,'heat',cap(a.combo*3,18));draw(a,1)},'payoff',['heat','draw']);
 core('chain','階段の踊り場','🪜',2,S,'直前の札のコストが1なら魔力3、それ以外は魔力1。自分に借金4。',a=>{mana(a,a.prevCost===1?3:1);g(a,'debt',4)},'payoff',['energy','debt']);
 core('chain','指揮者の気まぐれ','🪄',2,X,'このターン使用済み枚数が偶数なら眷属3、奇数なら敵へ強制12ダメージ。',(a,b)=>{if(a.played%2===0)g(a,'minions',3);else force(b,12)},'payoff',['numeric','summon','force']);
 core('chain','終止符のない楽譜','🎻',3,X,'このターン使用済み枚数×5の通常攻撃（基本威力は最大35）。魔力が残り0なら2枚引く。',(a,b)=>{hit(a,b,cap(a.played*5,35));if(a.energy===0)draw(a,2)},'payoff',['energy','attack','draw']);

 // 生命: 回復量、超過、他者への回復、逆転法則を組み合わせる。
 core('heal','不味い薬草','🥬',0,D,'HP5回復。自分に毒2。',a=>{heal(a,5);g(a,'poison',2)},'setup',['poison']);
 core('heal','余命の預金','🏦',1,D,'HP4回復。実際の回復量だけ次の通常攻撃の集中を得る。',a=>g(a,'focus',heal(a,4)),'setup',['attack']);
 core('heal','親切の請求書','🧾',1,S,'敵のHPを5回復し、敵に借金10。',(a,b)=>{heal(b,5);g(b,'debt',10)},'setup',['debt']);
 core('heal','無傷の着想','💡',1,S,'HPが満タンなら2枚、それ以外は1枚引きHP3回復。',a=>{if(a.hp===a.max)draw(a,2);else{draw(a,1);heal(a,3)}},'support',['draw']);
 core('heal','薬湯の発電','🛁',1,D,'HP6回復。実際に回復した量÷2の蓄電（切り捨て）。',a=>g(a,'charge',Math.floor(heal(a,6)/2)),'setup',['charge']);
 core('heal','鎮痛剤の後払い','💊',1,D,'HP10回復。実際の回復量と同量の蓄電（最大4）。自分に借金5。',a=>{const n=heal(a,10);g(a,'charge',Math.min(4,n));g(a,'debt',5)},'support',['debt','charge']);
 core('heal','成長痛の温室','🌱',1,S,'自分に強制3ダメージ。生存時：HP5回復、眷属1、蓄電1。実際に3以上回復できたら魔力1。',a=>{if(payHP(a,3)){const n=heal(a,5);g(a,'minions',1);g(a,'charge',1);if(n>=3)mana(a,1)}},'setup',['blood','summon','charge','energy']);
 core('heal','治療の連名契約','🤝',1,S,'双方のHPを6回復。自分に予兆3。',(a,b)=>{heal(a,6);heal(b,6);g(a,'omen',3)},'setup',['omen']);
 core('heal','傷のない鎧','🛡️',1,D,'HP4回復。その後、HPが最大の4分の3以上なら盾10、それ以外は盾4。',a=>{heal(a,4);g(a,'shield',a.hp>=a.max*.75?10:4)},'support',['shield']);
 core('heal','免疫の楽譜','🎼',2,R,'以後、実際にHPが回復するたび自分に蓄電3。設置時、HP3回復・盾3・蓄電2。',a=>{rule(a,'heal','charge',3);heal(a,3);g(a,'shield',3);g(a,'charge',2)},'setup',['charge','rule','shield']);
 core('heal','余剰生命の苗床','🍀',2,B,'以後、最大HPを超える回復量を盾にする。自分に毒2、再生2、HP4回復。',a=>{a.overheal=1;g(a,'poison',2);g(a,'regen',2);heal(a,4)},'setup',['shield','poison','heal']);
 core('heal','治癒の業火','🔥',2,S,'このターン実際に回復した量×2の熱を敵へ（最大24）。HP3回復。',(a,b)=>{g(b,'heat',cap(a.healed*2,24));heal(a,3)},'payoff',['heat']);
 core('heal','救命の空白','🕊️',2,X,'HPが最大の3分の1以下ならHP15回復し通常致死を一度耐える。それ以外はHP8回復。',a=>{if(a.hp<=a.max/3){heal(a,15);if(a.hp>0)a.guard=1}else heal(a,8)},'support',['guard']);
 core('heal','生き返らない葬送','🕯️',2,S,'HP8回復。捨て札の最後の1枚を手札へ。自分の次ターン魔力-1。',a=>{heal(a,8);recover(a,1);g(a,'tax',1)},'support',['grave','energy']);
 core('heal','死を癒す聖杯','🏆',2,X,'このターン実際に回復した量+12の強制ダメージ（最大36）。自分に同量の借金。回復量と同量の盾（最大8）。',(a,b)=>{const n=cap(a.healed+12,36);force(b,n);g(a,'debt',n);g(a,'shield',Math.min(8,a.healed))},'payoff',['force','debt','shield']);

 // 熱: 冷却だけが正解にならない、熱を残す報酬と交換。
 core('heat','冷たい燃料','🧊',0,U,'自分に熱5と凍結2。魔力1。',a=>{g(a,'heat',5);g(a,'frost',2);mana(a,1)},'setup',['frost','energy']);
 core('heat','残火の眼鏡','👓',1,S,'自分に熱4、予兆3。',a=>{g(a,'heat',4);g(a,'omen',3)},'setup',['omen']);
 core('heat','溶けた小銭','🪙',1,S,'自分の熱を最大9消費。3点につき蓄電2（切り捨て）。',a=>g(a,'charge',Math.floor(take(a,'heat',9)/3)*2),'payoff',['charge']);
 core('heat','焦げ付きの防具','🥘',1,D,'盾8+自分の熱÷2（切り捨て・加算は最大8）。熱は消費しない。',a=>g(a,'shield',8+cap(a.heat/2,8)),'support',['shield']);
 core('heat','換気扇の逆風','🌀',1,S,'自分の熱を最大4敵へ移す。敵の凍結を2減らす。',(a,b)=>{shift(a,b,'heat',4);take(b,'frost',2)},'support',['frost','transfer']);
 core('heat','鍛冶場の健康法','💪',1,D,'自分の熱を最大6消費。同量HP回復し、消費6なら集中4。',a=>{const n=take(a,'heat',6);heal(a,n);if(n===6)g(a,'focus',4)},'support',['heal','attack']);
 core('heat','過熱の保証書','📄',1,S,'自分に熱6。自分の借金を12減らす。',a=>{g(a,'heat',6);take(a,'debt',12)},'support',['debt']);
 core('heat','火傷の握手','🤝',1,A,'5ダメージ。自分の熱が8以上なら敵に脆弱2、それ以外は自分に熱3。',(a,b)=>{hit(a,b,5);if(a.heat>=8)g(b,'vuln',2);else g(a,'heat',3)},'setup',['vuln','attack']);
 core('heat','火種の分配','⚖️',1,S,'双方の熱を合計し、自分に半分切り捨て、敵に残りを配る。自分に蓄電2。',(a,b)=>{const n=a.heat+b.heat;a.heat=Math.floor(n/2);b.heat=Math.ceil(n/2);g(a,'charge',2)},'support',['numeric','charge']);
 core('heat','復熱の誓約','📜',2,R,'以後、自分が1枚引くたび自分に熱1。設置時、魔力2。',a=>{rule(a,'draw','heat',1);mana(a,2)},'setup',['chain','energy','rule']);
 core('heat','赤熱のしおり','🔖',2,S,'熱を最大8消費。4点につき捨て札の最後の1枚を手札へ（切り捨て）。1枚引く。',a=>{recover(a,Math.floor(take(a,'heat',8)/4));draw(a,1)},'support',['grave','draw']);
 core('heat','溶岩の貸金庫','🌋',2,D,'自分の熱を全消費。消費量×2の盾（最大36）。消費12以上なら装甲2。',a=>{const n=take(a,'heat',a.heat);g(a,'shield',cap(n*2,36));if(n>=12)g(a,'armor',2)},'payoff',['shield']);
 core('heat','焼却証明書','📑',2,X,'山札の上2枚を除外。1枚につき敵に熱5、自分に裂隙1。',(a,b)=>{const n=mill(a,2,true);g(b,'heat',n*5);g(a,'rift',n)},'setup',['rift','grave']);
 core('heat','逆噴射の演算','🚀',2,S,'自分の熱を最大12消費。消費量を敵へ強制ダメージ。自分に消費量÷3の凍結（切り上げ）。',(a,b)=>{const n=take(a,'heat',12);force(b,n);g(a,'frost',Math.ceil(n/3))},'payoff',['frost','force']);
 core('heat','燃え尽きない星屑','🌠',3,X,'自分の熱が15以上なら熱15を消費し、敵へ強制25と眷属3。足りなければ自分に熱10と盾10。',(a,b)=>{if(a.heat>=15){take(a,'heat',15);force(b,25);g(a,'minions',3)}else{g(a,'heat',10);g(a,'shield',10)}},'payoff',['force','summon','shield']);

 // 凍結: 今の加速・次ターンの制約・解凍時の利益。
 core('frost','凍える朝食','🍧',0,U,'自分に凍結4。HP5回復。',a=>{g(a,'frost',4);heal(a,5)},'setup',['heal']);
 core('frost','霜焼けの針金','🪡',1,A,'4ダメージ。自分に凍結2、敵に凍結3。',(a,b)=>{hit(a,b,4);g(a,'frost',2);g(b,'frost',3)},'setup',['attack']);
 core('frost','結晶の預言','🔮',1,S,'自分の凍結を最大6消費。2点につき予兆1（切り捨て）。1枚引く。',a=>{g(a,'omen',Math.floor(take(a,'frost',6)/2));draw(a,1)},'payoff',['omen','draw']);
 core('frost','氷上の契約印','✒️',1,D,'盾9。自分の凍結が6以上ならさらに反射6。凍結は消費しない。',a=>{g(a,'shield',9);if(a.frost>=6)g(a,'reflect',6)},'support',['shield']);
 core('frost','雪玉の引受人','⛄',1,S,'敵の凍結を最大6自分へ移す。移した量だけ自分の借金を減らす。',(a,b)=>{const n=take(b,'frost',6);g(a,'frost',n);take(a,'debt',n)},'support',['debt','transfer']);
 core('frost','冷却された毒針','💉',1,S,'自分の凍結を最大6消費。2点につき敵に毒1（切り上げ）。',(a,b)=>g(b,'poison',Math.ceil(take(a,'frost',6)/2)),'payoff',['poison']);
 core('frost','雪解けの送金','💌',1,S,'自分の凍結を3減らす。次の自ターン魔力+1。敵に凍結2。',(a,b)=>{take(a,'frost',3);g(a,'boost',1);g(b,'frost',2)},'support',['energy']);
 core('frost','凍結標本の観察','🔬',1,S,'敵の凍結が6以上なら2枚、それ以外は1枚引く。その後、敵に凍結1。',(a,b)=>{draw(a,b.frost>=6?2:1);g(b,'frost',1)},'support',['draw']);
 core('frost','氷室の小動物','🐿️',1,S,'自分に凍結5と眷属2。',a=>{g(a,'frost',5);g(a,'minions',2)},'setup',['summon']);
 core('frost','凍傷の通信網','📡',2,R,'以後、自分が通常攻撃するたび敵に凍結2。自分に凍結3。',a=>{rule(a,'attack','frost',2,'enemy');g(a,'frost',3)},'setup',['chain','rule']);
 core('frost','霜の相殺伝票','🧾',1,S,'自分の熱と敵の凍結を同量ずつ最大8消費。その量×2の盾を得る。',(a,b)=>{const n=Math.min(8,a.heat,b.frost);take(a,'heat',n);take(b,'frost',n);g(a,'shield',n*2)},'payoff',['heat','shield']);
 core('frost','氷河の延滞金','📉',2,S,'敵に凍結6。敵の凍結が合計9以上になれば借金6も与える。',(a,b)=>{g(b,'frost',6);if(b.frost>=9)g(b,'debt',6)},'setup',['debt']);
 core('frost','永久保存の断章','📜',2,X,'除外の最後の2枚を手札へ。自分に凍結6。',a=>{recover(a,2,'exile');g(a,'frost',6)},'support',['rift']);
 core('frost','絶対零度の手前','🌡️',2,A,'自分と敵の凍結の差の絶対値+6ダメージ（差は最大24）。双方の凍結を3減らす。',(a,b)=>{hit(a,b,6+cap(Math.abs(a.frost-b.frost),24));take(a,'frost',3);take(b,'frost',3)},'payoff',['numeric','attack']);
 core('frost','春を拒む天秤','⚖️',3,X,'双方の凍結を全消費。合計量だけ敵へ強制ダメージ（最大40）。自分に合計量÷4の予兆（切り捨て）。',(a,b)=>{const n=take(a,'frost',a.frost)+take(b,'frost',b.frost);force(b,cap(n,40));g(a,'omen',Math.floor(n/4))},'payoff',['force','omen']);

 // 蓄電: 蓄えてから選ぶ出口を増やし、溜め過ぎの危険も用意。
 core('charge','静電気の手袋','🧤',0,B,'蓄電2、集中2。',a=>{g(a,'charge',2);g(a,'focus',2)},'setup',['attack']);
 core('charge','湿った配電盤','💦',1,S,'蓄電6。自分に凍結2。',a=>{g(a,'charge',6);g(a,'frost',2)},'setup',['frost']);
 core('charge','電池の質屋','🏪',1,S,'蓄電を最大6消費。同量の借金を減らし、3点につき1枚引く（切り捨て）。',a=>{const n=take(a,'charge',6);take(a,'debt',n);draw(a,Math.floor(n/3))},'payoff',['debt','draw']);
 core('charge','電流の目盛り','📏',1,A,'5ダメージ。蓄電が奇数なら3追加、偶数なら蓄電2を得る。',(a,b)=>{const odd=a.charge%2===1;hit(a,b,odd?8:5);if(!odd)g(a,'charge',2)},'payoff',['numeric','attack']);
 core('charge','蓄電池の毛布','🧣',1,D,'蓄電を最大5消費。消費量×2の盾と予兆1。',a=>{g(a,'shield',take(a,'charge',5)*2);g(a,'omen',1)},'support',['shield','omen']);
 core('charge','充電の見切り品','🏷️',1,S,'蓄電3。魔力が支払い後0なら蓄電をさらに5。',a=>g(a,'charge',a.energy===0?8:3),'setup',['energy']);
 core('charge','電磁吸血','🦇',1,S,'蓄電を最大8消費。消費量÷2（切り捨て）の強制ダメージとHP回復。蓄電0なら蓄電2とHP2回復。',(a,b)=>{const n=take(a,'charge',8);if(n){force(b,Math.floor(n/2));heal(a,Math.floor(n/2));}else{g(a,'charge',2);heal(a,2)}},'payoff',['force','heal','charge']);
 core('charge','反転プラグ','🔌',1,S,'自分の熱を最大6消費し同量の蓄電。その後、自分に熱2。',a=>{g(a,'charge',take(a,'heat',6));g(a,'heat',2)},'setup',['heat']);
 core('charge','接地の儀式','🪨',1,D,'蓄電が10以上なら蓄電10を消費し、装甲3。足りなければ盾7。',a=>{if(a.charge>=10){take(a,'charge',10);g(a,'armor',3)}else g(a,'shield',7)},'payoff',['shield']);
 core('charge','余剰電力の契約','📄',2,R,'以後、自分のターン終了時に蓄電3。自分に借金4。',a=>{rule(a,'end','charge',3);g(a,'debt',4)},'setup',['debt','rule']);
 core('charge','電荷の養殖池','🐟',2,S,'蓄電を最大12消費。4点につき眷属1（切り捨て）。',a=>g(a,'minions',Math.floor(take(a,'charge',12)/4)),'payoff',['summon']);
 core('charge','通電する破片','💎',2,S,'蓄電を最大9消費。3点につき裂隙1（切り捨て）。除外が3枚以上なら1枚引く。',a=>{g(a,'rift',Math.floor(take(a,'charge',9)/3));if(a.exile.length>=3)draw(a,1)},'payoff',['rift','draw']);
 core('charge','雷鳴の相殺','🌩️',2,S,'自分の蓄電と敵の盾を同量ずつ最大18消費。同量を敵へ強制ダメージ。',(a,b)=>{const n=Math.min(18,a.charge,b.shield);take(a,'charge',n);take(b,'shield',n);force(b,n)},'payoff',['shield','force']);
 core('charge','暴走電池の配当','🎇',2,X,'自分の蓄電を全消費。消費量÷3の魔力（切り捨て・最大6）と同量の熱を得る。',a=>{const n=take(a,'charge',a.charge);mana(a,cap(n/3,6));g(a,'heat',n)},'payoff',['energy','heat']);
 core('charge','永久機関の一秒','⏱️',3,X,'蓄電を最大20消費。消費量×2の通常攻撃。消費20なら強制致死を一度耐える。',(a,b)=>{const n=take(a,'charge',20);hit(a,b,n*2);if(n===20&&a.hp>0)a.forceGuard=1},'payoff',['attack','guard']);

 // 予兆: 山札の情報、偶奇、未来の予約を実際の資源へ。
 core('omen','朝刊の誤報','📰',0,S,'予兆2。自分に弱体1。',a=>{g(a,'omen',2);g(a,'weak',1)},'setup',['weak']);
 core('omen','占い師の釣り銭','🪙',1,S,'予兆3。自分の借金を3減らす。',a=>{g(a,'omen',3);take(a,'debt',3)},'setup',['debt']);
 core('omen','未来の虫眼鏡','🔍',1,S,'山札の次の札が魔力コスト1以下なら2枚、それ以外や山札なしなら1枚引く。',a=>{const id=peekCard(a);draw(a,id!==null&&cards[id].cost<=1?2:1)},'support',['draw']);
 core('omen','予報の防寒着','🧥',1,D,'盾7。予兆が4以上なら凍結を4減らす。予兆は消費しない。',a=>{g(a,'shield',7);if(a.omen>=4)take(a,'frost',4)},'support',['shield','frost']);
 core('omen','水晶の細切れ','🔮',1,S,'予兆を最大4消費。消費量×2の蓄電。',a=>g(a,'charge',take(a,'omen',4)*2),'payoff',['charge']);
 core('omen','不吉な健康診断','🩺',1,D,'予兆を最大3消費。消費量×3のHP回復。自分に毒1。',a=>{heal(a,take(a,'omen',3)*3);g(a,'poison',1)},'support',['heal','poison']);
 core('omen','星読みの古書','📚',1,S,'予兆を2消費できたら捨て札2枚を手札へ。足りなければ1枚引く。',a=>{if(take(a,'omen',2)===2)recover(a,2);else draw(a,1)},'support',['grave','draw']);
 core('omen','偶然の確定申告','🧾',1,S,'自分のHPと敵のHPが同じ偶奇なら予兆4、それ以外は魔力1と予兆1。',(a,b)=>{if(a.hp%2===b.hp%2)g(a,'omen',4);else{mana(a,1);g(a,'omen',1)}},'setup',['numeric','energy']);
 core('omen','曇った水晶玉','☁️',1,S,'敵に凍結3。自分に予兆2。',(a,b)=>{g(b,'frost',3);g(a,'omen',2)},'setup',['frost']);
 core('omen','未来売りの契約','📃',2,R,'以後、自分が1枚捨てるたび予兆2。自分に借金5。',a=>{rule(a,'discard','omen',2);g(a,'debt',5)},'setup',['grave','debt','rule']);
 core('omen','星屑の孵化予報','🐣',2,S,'予兆を最大6消費。2点につき眷属1（切り捨て）。',a=>g(a,'minions',Math.floor(take(a,'omen',6)/2)),'payoff',['summon']);
 core('omen','大凶の割引券','🎟️',1,U,'自分に強制5ダメージ。生存していれば予兆5と魔力1。',a=>{if(payHP(a,5)){g(a,'omen',5);mana(a,1)}},'setup',['blood','energy']);
 core('omen','運命の先払い','📅',2,X,'予兆を最大8消費。消費量×2の借金を敵へ。次の自ターン魔力+1。',(a,b)=>{g(b,'debt',take(a,'omen',8)*2);g(a,'boost',1)},'payoff',['debt','energy']);
 core('omen','予言の余白','🗞️',2,S,'予兆を最大6消費。消費量の盾と裂隙を得る。山札の上1枚を除外。',a=>{const n=take(a,'omen',6);g(a,'shield',n);g(a,'rift',n);mill(a,1,true)},'payoff',['shield','rift']);
 core('omen','外れた終末予言','🌌',3,X,'予兆を最大12消費。消費量×3を敵へ強制ダメージ。自分に消費量の凍結。',(a,b)=>{const n=take(a,'omen',12);force(b,n*3);g(a,'frost',n)},'payoff',['force','frost']);

 // 召喚: 五つの種族を維持するか、固有の生贄へ変えるかを選ぶ。
 core('summon','寝坊する使い魔','🧚',0,S,'精霊1を召喚。自分の次ターン魔力-1。',a=>{summon(a,'spirit',1);g(a,'tax',1)},'setup',['spirit','energy']);
 core('summon','毒袋の雛','🐤',1,S,'幻獣2を召喚。自分に毒2。',a=>{summon(a,'beast',2);g(a,'poison',2)},'setup',['beast','poison']);
 core('summon','餌代の前借り','🥣',1,S,'幻獣3を召喚。自分に借金8。',a=>{summon(a,'beast',3);g(a,'debt',8)},'setup',['beast','debt']);
 core('summon','羽毛の避雷針','🪶',1,D,'召喚を1体生贄。できたら盾10と蓄電3、いなければ盾4。優先種族から使う。',a=>{if(sacrifice(a,1)){g(a,'shield',10);g(a,'charge',3)}else g(a,'shield',4)},'payoff',['sacrifice','shield','charge']);
 core('summon','群れの数え歌','🎵',1,S,'使用時の召喚合計が3以上なら2枚、それ以外は1枚引く。その後、精霊1を召喚。',a=>{draw(a,a.minions>=3?2:1);summon(a,'spirit',1)},'support',['spirit','draw']);
 core('summon','氷の巣箱','🤖',1,S,'自分の凍結を最大6消費。3点につき機械兵1を召喚（切り捨て）。盾4。',a=>{summon(a,'machine',Math.floor(take(a,'frost',6)/3));g(a,'shield',4)},'payoff',['machine','frost','shield']);
 core('summon','生贄の有給休暇','🌴',1,D,'精霊を最大2体生贄。1体につきHP6回復と予兆1。他の種族は使わない。',a=>{const n=sacrifice(a,Math.min(2,summonCount(a,'spirit')),'spirit');heal(a,n*6);g(a,'omen',n)},'payoff',['spirit','sacrifice','heal','omen']);
 core('summon','鳴き声の保証人','🦜',1,S,'幻獣を最大2体生贄。1体につき借金8を減らし、予兆1。他の種族は使わない。',a=>{const n=sacrifice(a,Math.min(2,summonCount(a,'beast')),'beast');take(a,'debt',n*8);g(a,'omen',n)},'payoff',['beast','sacrifice','debt','omen']);
 core('summon','迷い獣の置き手紙','💀',1,S,'自分に不死者2、敵に幻獣1を召喚。自分は1枚引く。',(a,b)=>{summon(a,'undead',2);summon(b,'beast',1);draw(a,1)},'setup',['undead','beast','draw']);
 core('summon','群れの補給路','🛤️',2,R,'以後、自分のターン開始時に幻獣1を召喚。自分に借金6。',a=>{rule(a,'start','minions',1);g(a,'debt',6)},'setup',['beast','debt','rule']);
 core('summon','獣骨の筆記具','🦴',2,S,'不死者を最大2体生贄。1体につき捨て札1枚を手札へ（固有の裂隙2・盾2も発動）。',a=>{const n=sacrifice(a,Math.min(2,summonCount(a,'undead')),'undead');recover(a,n)},'payoff',['undead','sacrifice','grave','rift','shield']);
 core('summon','牙の共同債権','🐉',2,S,'竜2を召喚。自分に借金10。竜は終了時に攻撃し、自分に熱も生む。',a=>{summon(a,'dragon',2);g(a,'debt',10)},'setup',['dragon','debt','heat']);
 core('summon','契約獣の再定義','⚙️',2,X,'機械兵を最大2体生贄。1体につき敵へ強制7、自分に蓄電4。他の種族は使わない。',(a,b)=>{const n=sacrifice(a,Math.min(2,summonCount(a,'machine')),'machine');force(b,n*7);g(a,'charge',n*4)},'payoff',['machine','sacrifice','force','charge']);
 core('summon','進化を急ぐ標本','🧬',2,S,'幻獣2を生贄にできたら竜1を召喚し装甲2。足りなければ幻獣2を召喚。',a=>{if(summonCount(a,'beast')>=2){sacrifice(a,2,'beast');summon(a,'dragon',1);g(a,'armor',2)}else summon(a,'beast',2)},'payoff',['beast','dragon','sacrifice','shield']);
 core('summon','百獣の一つの影','🌑',3,X,'自分の全種族の召喚を全て生贄。1体につき敵へ強制4、自分はHP2回復。',(a,b)=>{syncSummons(a);const n=sacrifice(a,a.minions);force(b,n*4);heal(a,n*2)},'payoff',['sacrifice','force','heal']);

 // 裂隙: 除外は消滅ではなく、戻す時機を持つ別の資源。
 core('rift','割れた方位磁針','🧭',0,S,'裂隙2。山札の上1枚を除外。',a=>{g(a,'rift',2);mill(a,1,true)},'setup',['grave']);
 core('rift','穴あきの封筒','✉️',1,S,'左端の手札1枚を除外。除外できたら2枚引き、裂隙1。',a=>{if(toss(a,1,true)){draw(a,2);g(a,'rift',1)}},'setup',['grave','draw']);
 core('rift','次元の緩衝材','📦',1,D,'裂隙を最大4消費。消費量×3の盾。',a=>g(a,'shield',take(a,'rift',4)*3),'support',['shield']);
 core('rift','虚無のつり銭','🪙',1,S,'裂隙を最大4消費。消費量÷2の魔力（切り捨て）。予兆1。',a=>{mana(a,Math.floor(take(a,'rift',4)/2));g(a,'omen',1)},'payoff',['energy','omen']);
 core('rift','傷んだ帰還符','🎫',1,S,'除外の最後の1枚を手札へ。自分に強制2ダメージ。',a=>{recover(a,1,'exile');force(a,2)},'support',['blood']);
 core('rift','隙間の冷気','💨',1,S,'裂隙を最大3消費。消費量×2の凍結を敵へ。',(a,b)=>g(b,'frost',take(a,'rift',3)*2),'payoff',['frost']);
 core('rift','開かずの書架','📚',1,S,'除外が4枚以上なら2枚、それ以外は1枚引く。裂隙1。',a=>{draw(a,a.exile.length>=4?2:1);g(a,'rift',1)},'support',['grave','draw']);
 core('rift','亀裂の縫合糸','🧵',1,D,'裂隙を最大5消費。消費量×2のHP回復。消費5なら通常致死を一度耐える。',a=>{const n=take(a,'rift',5);heal(a,n*2);if(n===5&&a.hp>0)a.guard=1},'support',['heal','guard']);
 core('rift','異界の抵当流れ','🏚️',1,S,'裂隙を最大4消費。消費量×3の借金を減らし、消費量の熱を得る。',a=>{const n=take(a,'rift',4);take(a,'debt',n*3);g(a,'heat',n)},'payoff',['debt','heat']);
 core('rift','虚空の複写契約','📄',2,R,'以後、自分がカードを1枚除外するたび予兆2。設置時、裂隙2。',a=>{rule(a,'exile','omen',2);g(a,'rift',2)},'setup',['omen','rule']);
 core('rift','裏側からの来訪者','👁️',2,S,'裂隙を最大6消費。2点につき眷属1（切り捨て）。山札の上1枚を除外。',a=>{g(a,'minions',Math.floor(take(a,'rift',6)/2));mill(a,1,true)},'payoff',['summon','grave']);
 core('rift','記憶の通関税','🛃',2,S,'除外の最後の2枚を手札へ。自分に借金6。',a=>{recover(a,2,'exile');g(a,'debt',6)},'support',['debt']);
 core('rift','隔壁の向こうの刃','🗡️',2,A,'裂隙を最大8消費。消費量×2+4の盾無視の通常攻撃。',(a,b)=>hit(a,b,4+take(a,'rift',8)*2,true),'payoff',['attack']);
 core('rift','次元差益の確定','📊',2,X,'捨て札と除外の枚数差の絶対値×2を敵へ強制ダメージ（最大24）。裂隙3。',(a,b)=>{force(b,cap(Math.abs(a.discard.length-a.exile.length)*2,24));g(a,'rift',3)},'payoff',['numeric','grave','force']);
 core('rift','世界の裏面印刷','🌌',3,X,'裂隙を最大12消費。消費量×2を敵へ強制ダメージ。消費8以上なら除外の最後の2枚を手札へ。',(a,b)=>{const n=take(a,'rift',12);force(b,n*2);if(n>=8)recover(a,2,'exile')},'payoff',['force']);

 // 数理: 切り捨て・桁・偶奇・差分は、先に調整して使う条件。
 core('numeric','端数の募金箱','🪙',0,S,'自分のHPの一の位だけ盾を得る。自分に毒1。',a=>{g(a,'shield',a.hp%10);g(a,'poison',1)},'setup',['shield','poison']);
 core('numeric','奇数の抜け道','🚪',1,A,'自分のHPが奇数なら10、それ以外は4ダメージ。自分のHPを1減らす（最低1）。',(a,b)=>{hit(a,b,a.hp%2?10:4);setHP(a,Math.max(1,a.hp-1))},'payoff',['blood','attack','rewrite']);
 core('numeric','偶数の救急箱','🧰',1,D,'自分のHPが偶数ならHP8回復、奇数なら盾9。',a=>{if(a.hp%2===0)heal(a,8);else g(a,'shield',9)},'support',['heal','shield']);
 core('numeric','桁送りの手紙','✉️',1,S,'敵のHPの一の位と同じ量の熱を敵へ。1枚引く。',(a,b)=>{g(b,'heat',b.hp%10);draw(a,1)},'setup',['heat','draw']);
 core('numeric','三分割の誓い','📐',1,S,'自分の予兆と蓄電を各3得る。自分のHPが3の倍数でなければ強制3自傷。',a=>{g(a,'omen',3);g(a,'charge',3);if(a.hp%3!==0)force(a,3)},'setup',['omen','charge','blood']);
 core('numeric','差分の包帯','🩹',1,D,'双方のHP差の絶対値÷2のHP回復（切り捨て・最大12）。',(a,b)=>heal(a,cap(Math.abs(a.hp-b.hp)/2,12)),'support',['heal']);
 core('numeric','素数の夕食','🍽️',1,S,'自分のHPが素数なら3枚、それ以外は1枚引く。',a=>draw(a,isPrimeHP(a.hp)?3:1),'support',['draw']);
 core('numeric','十進法の冷蔵庫','🧊',1,S,'自分のHPを10の倍数へ切り下げる（最低1）。減ったHPだけ敵に凍結。',(a,b)=>{const n=setHP(a,Math.max(1,a.hp-a.hp%10));g(b,'frost',n)},'setup',['blood','frost','rewrite']);
 core('numeric','小数点の立替人','🧾',1,S,'自分の借金を半分（切り捨て）へ減らす。減少値÷3の予兆（切り捨て・最大5）。',a=>{const n=take(a,'debt',Math.ceil(a.debt/2));g(a,'omen',cap(n/3,5))},'payoff',['debt','omen']);
 core('numeric','割り算の守護者','🛡️',2,R,'以後、自分のターン開始時に盾4。設置時、自分のHPの一の位だけ蓄電を得る。',a=>{rule(a,'start','shield',4);g(a,'charge',a.hp%10)},'setup',['shield','charge','rule']);
 core('numeric','剰余の請求書','📄',1,S,'敵HPを7で割った余り×2の借金を敵へ。自分に予兆2。',(a,b)=>{g(b,'debt',(b.hp%7)*2);g(a,'omen',2)},'setup',['debt','omen']);
 core('numeric','左右対称の痛み','🪞',2,S,'双方のHPの一の位が同じなら敵へ強制16、違えば強制5ダメージ。',(a,b)=>force(b,a.hp%10===b.hp%10?16:5),'payoff',['force']);
 core('numeric','ゼロ桁の戴冠','👑',2,B,'自分のHPが10の倍数なら攻撃力3と装甲2。それ以外はHPの一の位だけ盾を得る。',a=>{if(a.hp%10===0){g(a,'power',3);g(a,'armor',2)}else g(a,'shield',a.hp%10)},'payoff',['power','shield']);
 core('numeric','九捨一生','🎲',2,X,'自分のHPを9の倍数+1へ切り下げる（最低1）。減ったHP×2の盾と同量の蓄電。',a=>{const target=Math.floor((a.hp-1)/9)*9+1;const n=setHP(a,target);g(a,'shield',n*2);g(a,'charge',n)},'setup',['blood','shield','charge','rewrite']);
 core('numeric','整数だけの終末','🌑',3,X,'敵の現在HPの3分の1（切り捨て・最大40）を強制ダメージ。自分の現在HPの4分の1（切り捨て）を強制自傷。',(a,b)=>{const n=cap(b.hp/3,40),cost=Math.floor(a.hp/4);force(b,n);force(a,cost)},'payoff',['force','blood']);
 function isPrimeHP(n){return isPrimeInteger(n);}

 // 魔力: 使い切り、残余、翌ターンへの投資に別々の勝ち筋。
 core('energy','小口の星屑','✨',0,S,'魔力1。自分に熱3。',a=>{mana(a,1);g(a,'heat',3)},'setup',['heat']);
 core('energy','余剰魔力の包帯','🩹',1,D,'支払い後の魔力×2のHP回復（最大12）。魔力は追加消費しない。',a=>heal(a,cap(a.energy*2,12)),'support',['heal']);
 core('energy','空財布の祝福','👛',1,S,'支払い後の魔力が0なら2枚と予兆2、それ以外は1枚引く。',a=>{const empty=a.energy===0;draw(a,empty?2:1);if(empty)g(a,'omen',2)},'support',['draw','omen']);
 core('energy','魔力の定期積立','📅',1,S,'魔力をさらに最大2消費。追加消費量+1の次ターン魔力。',a=>{const n=take(a,'energy',2);g(a,'boost',n+1)},'setup',['boost']);
 core('energy','無利子のつけ払い','📝',0,U,'魔力2。自分の次ターン魔力-1と借金4。',a=>{mana(a,2);g(a,'tax',1);g(a,'debt',4)},'setup',['debt']);
 core('energy','余り火の壁','🔥',1,D,'盾6+支払い後の魔力×2（加算は最大12）。自分に熱2。',a=>{g(a,'shield',6+cap(a.energy*2,12));g(a,'heat',2)},'support',['shield','heat']);
 core('energy','魔力の小銭交換','🪙',1,S,'支払い後の魔力が奇数なら魔力2、偶数なら蓄電5。',a=>{if(a.energy%2)mana(a,2);else g(a,'charge',5)},'setup',['numeric','charge']);
 core('energy','使い切りの短剣','🗡️',1,A,'支払い後の魔力が0なら14、それ以外は5ダメージ。',(a,b)=>hit(a,b,a.energy===0?14:5),'payoff',['attack']);
 core('energy','魔力で編む獣','🦊',1,S,'魔力をさらに最大3消費。追加消費量だけ眷属。',a=>g(a,'minions',take(a,'energy',3)),'setup',['summon']);
 core('energy','貯蓄家の手帳','📒',2,R,'以後、自分のターン開始時に魔力1。自分に借金6。',a=>{rule(a,'start','mana',1);g(a,'debt',6)},'setup',['debt','rule']);
 core('energy','税金の冷凍保存','🧊',1,S,'自分の次ターン魔力減少を全て消す。消した量×3の凍結を自分に得る。1枚引く。',a=>{const n=take(a,'tax',a.tax);g(a,'frost',n*3);draw(a,1)},'support',['frost','draw']);
 core('energy','借りた星の返礼','🌟',2,S,'魔力をさらに最大3消費。1点につき自分の借金を5減らし、盾3。',a=>{const n=take(a,'energy',3);take(a,'debt',n*5);g(a,'shield',n*3)},'support',['debt','shield']);
 core('energy','空白予算の転生','🌀',2,X,'支払い後の魔力が0なら除外の最後の2枚を手札へ。それ以外は魔力を全消費し消費量×2の裂隙。',a=>{if(a.energy===0)recover(a,2,'exile');else g(a,'rift',take(a,'energy',a.energy)*2)},'payoff',['rift']);
 core('energy','星石の当座預金','🏦',2,B,'以後、ターン終了時の余り魔力を最大3、次ターンへ上乗せ。設置時、盾10と自分の借金4。',a=>{a.bank=1;g(a,'shield',10);g(a,'debt',4)},'setup',['shield','debt']);
 core('energy','全財産の流星雨','☄️',3,X,'残り魔力を全消費。消費量×5+8を敵へ強制ダメージ（最大48）。自分に消費量×2の借金。',(a,b)=>{const n=take(a,'energy',a.energy);force(b,cap(n*5+8,48));g(a,'debt',n*2)},'payoff',['force','debt']);

 const rarityByCore=['normal','normal','normal','normal','normal','normal','rare','rare','rare','rare','rare','epic','epic','epic','legend'];
 const themeIndex={};
 const put=(base,aspect,baseIndex)=>{
  const low=['bloodseal','credit','frozen','venom','offering','banish'].includes(aspect.id);
  const high=['echo','renewal','fortress'].includes(aspect.id);
  const cost=Math.max(0,base.cost+(low?-1:high?1:0));
  let before='',after='',aspectTags=[];
  switch(aspect.id){
   case 'bloodseal':before='先に強制3自傷。生存時：';aspectTags=['blood'];break;
   case 'credit':before='先に自分に借金6。';aspectTags=['debt'];break;
   case 'frozen':before='先に自分に凍結3。';aspectTags=['frost'];break;
   case 'venom':before='先に自分に毒2。';aspectTags=['poison'];break;
   case 'opening':after='使用前にこのターン0枚使用なら、最後に1枚引く。';aspectTags=['chain','draw'];break;
   case 'chain':after='使用前にこのターン2枚以上使用なら、最後に魔力1。';aspectTags=['chain','energy'];break;
   case 'laststand':after='使用前のHPが最大の半分以下なら、最後に敵へ強制4。';aspectTags=['blood','force'];break;
   case 'offering':before='先に左端の手札1枚を捨てる（なければ不要）。';aspectTags=['grave'];break;
   case 'banish':before='先に左端の手札1枚を除外（なければ不要）。';aspectTags=['rift'];break;
   case 'odd':after='使用前のHPが奇数なら、最後に予兆2。';aspectTags=['numeric','omen'];break;
   case 'echo':after='直前の使用札が同じ種類なら、上の基本効果をもう1回。その後1枚引く。';aspectTags=['chain','draw'];break;
   case 'reserve':after='この札の魔力支払い後に魔力2以上なら、最後に蓄電3。';aspectTags=['energy','charge'];break;
   case 'renewal':before='先に強制2自傷。生存時：';after='最後にHP4回復。';aspectTags=['blood','heal'];break;
   case 'fortress':after='最後に盾7。使用前の盾が10以上なら1枚引く。';aspectTags=['shield','draw'];break;
   case 'mature':after='この札を前ターンからキープしていたなら、最後に魔力1と盾5。';aspectTags=['retain','energy','shield'];break;
  }
  const triggerNote=after;
  const fx=(a,b)=>{
   const snapshot={played:a.played,low:a.hp<=a.max/2,odd:a.hp%2===1,echo:a.lastType===base.type,reserve:a.energy>=2,fortress:a.shield>=10,retained:typeof wasRetained==='function'&&wasRetained(a)};
   if(aspect.id==='bloodseal'&&!payHP(a,3))return;
   if(aspect.id==='renewal'&&!payHP(a,2))return;
   if(aspect.id==='credit')g(a,'debt',6);
   if(aspect.id==='frozen')g(a,'frost',3);
   if(aspect.id==='venom')g(a,'poison',2);
   if(aspect.id==='offering')toss(a,1);
   if(aspect.id==='banish')toss(a,1,true);
   if(!a.hp||!b.hp)return;
   base.fx(a,b);
   if(!a.hp)return;
   switch(aspect.id){
    case 'opening':if(snapshot.played===0)draw(a,1);break;
    case 'chain':if(snapshot.played>=2)mana(a,1);break;
    case 'laststand':if(snapshot.low)force(b,4);break;
    case 'odd':if(snapshot.odd)g(a,'omen',2);break;
    case 'echo':if(snapshot.echo&&b.hp>0)base.fx(a,b);if(a.hp>0)draw(a,1);break;
    case 'reserve':if(snapshot.reserve)g(a,'charge',3);break;
    case 'renewal':heal(a,4);break;
    case 'fortress':g(a,'shield',7);if(snapshot.fortress)draw(a,1);break;
    case 'mature':if(snapshot.retained){mana(a,1);g(a,'shield',5)}break;
   }
  };
  const rarity=aspect.id==='echo'&&rarityByCore[baseIndex]==='normal'?'rare':rarityByCore[baseIndex];
  const name=aspect.name+'・'+base.name;
  const summonRaces=base.tags.filter(tag=>['spirit','beast','undead','machine','dragon'].includes(tag));
  N(name,base.icon,cost,base.type,before+base.desc+after,fx,{theme:base.theme,rarity,role:base.role,tags:[...new Set([base.theme,...base.tags,...aspectTags])],expansion:true,aspect:aspect.id,aspectLabel:aspect.name,baseName:base.name,baseKey:base.theme+'-'+baseIndex,coreName:base.name,coreKey:base.theme+'-'+baseIndex,aspectHint:aspect.hint,comboHint:aspect.hint,baseDescription:base.desc,triggerNote,summonRaces,summonRace:summonRaces.length===1?summonRaces[0]:summonRaces.length?'mixed':null});
 };
 // The odd aspect is explicitly tagged numeric; preserve all six legacy variants.
 const legacyMathCore=(theme,name,icon,cost,type,desc,fx,role,tags)=>({theme,name,icon,cost,type,desc,fx,role,tags});
 const legacyMathCores=new Map([
  legacyMathCore('heal','鎮痛剤の後払い','💊',1,D,'HP10回復。自分に借金5。',a=>{heal(a,10);g(a,'debt',5)},'support',['debt']),
  legacyMathCore('heal','成長痛の温室','🌱',1,S,'自分に強制3ダメージ。生存していればHP5回復、眷属1。',a=>{if(payHP(a,3)){heal(a,5);g(a,'minions',1)}},'setup',['blood','summon']),
  legacyMathCore('heal','免疫の楽譜','🎼',2,R,'以後、実際にHPが回復するたび自分に蓄電3。設置時、HP3回復。',a=>{rule(a,'heal','charge',3);heal(a,3)},'setup',['charge','rule']),
  legacyMathCore('heal','余剰生命の苗床','🍀',2,B,'以後、最大HPを超える回復量を盾にする。自分に毒2、再生2。',a=>{a.overheal=1;g(a,'poison',2);g(a,'regen',2)},'setup',['shield','poison']),
  legacyMathCore('heal','死を癒す聖杯','🏆',3,X,'このターン実際に回復した量+12の強制ダメージ（最大36）。自分に同量の借金。',(a,b)=>{const n=cap(a.healed+12,36);force(b,n);g(a,'debt',n)},'payoff',['force','debt']),
  legacyMathCore('charge','電磁吸血','🦇',1,S,'蓄電を最大8消費。消費量÷2（切り捨て）の強制ダメージとHP回復。',(a,b)=>{const n=Math.floor(take(a,'charge',8)/2);force(b,n);heal(a,n)},'payoff',['force','heal'])
 ].map(base=>[base.name,base]));
 for(const base of EXPANSION_CORES){const n=themeIndex[base.theme]||0;for(const aspect of EXPANSION_ASPECTS)put(aspect.id==='odd'?(legacyMathCores.get(base.name)||base):base,aspect,n);themeIndex[base.theme]=n+1;}
 if(EXPANSION_CORES.length!==240||Object.values(themeIndex).some(n=>n!==15)||cards.length!==4000)throw Error('4,000枚のカード登録数が一致しません');

 const guide=(theme,name,names,note)=>EXPANSION_COMBOS.push({theme,name,cards:names,note});
 guide('poison','毒で返す無担保融資',['借約・胞子採掘','毒誓・腐敗の資本金'],'先に借金と毒を得る。腐敗の資本金は追加の毒も含めて借金返済と蓄電へ変えられる。');
 guide('poison','毒の予約を飲み干す',['熟成・生命培養槽','先駆・毒素検査','連環・毒瓶の割賦'],'生命培養槽をキープして毒の回復化を準備。毒を残してドローするか、借金に変えて攻めるか選ぶ。');
 guide('debt','返済は熱で受け取る',['借約・保険付き融資','先駆・利息の分解','余力・溶けた小銭'],'借金を回復と熱に変え、熱は蓄電に変換。熱を残すと次の自ターンに自傷するので出口まで準備する。');
 guide('debt','捨てた札で借金を回収',['借約・無担保の夢','追放・与信照会','連環・死者の換金所'],'借金8以上のドロー条件を先に満たす。捨て札を除外して借金を減らす札を後で使う。');
 guide('blood','痛みを小さく繰り返す',['先駆・赤脈の保険','血印・血文字の設計図','熟成・失血の反転写本'],'HP損失ごとに盾を得る法則を先に設置。自傷を重ねた同じターンに失血の反転写本で清算する。');
 guide('blood','キープした一滴の逆襲',['熟成・一滴の宇宙','背水・血の小舟'],'一滴の宇宙でHPを1へ変え、強制致死への保険を作る。続ける札も用意し、低HP条件と盾を使う。');
 guide('bomb','火薬を返済に変える',['先駆・火薬の種箱','借約・黒色火薬の勘定'],'借約で生まれた借金を、自分の爆弾を消費して返済。爆弾を残すと次の自ターンに起爆する。');
 guide('bomb','凍らせてから時限爆破',['先駆・曇った水晶玉','連環・振動式点火','熟成・燃え残りの伝票'],'敵の凍結3を爆弾へ変換。燃え残りの伝票で爆弾を即座に消費するか、次ターンの起爆を待つ。');
 guide('shield','城壁の利子を再投資',['先駆・贈答用の要塞','城塞・装甲の頭金','熟成・城を売る王'],'盾を積み、装甲へ投資する。現在の盾を売る強制ダメージは借金も生むため返済札を併用。');
 guide('shield','城を溶かして蓄電する',['先駆・贈答用の要塞','余力・溶ける城郭','連環・溶けた小銭'],'相手に渡した盾も溶ける城郭で回収できる。熱を蓄電へ逃がせば熱の自傷を抑えられる。');
 guide('grave','捨てる、除外、帰還の三段階',['先駆・落丁した案内書','連環・墓地の質入れ','熟成・最後の頁を食む獣'],'山札を捨ててから捨て札を魔力に換え、除外枚数で攻撃する。除外から戻すと次回の威力は下がる。');
 guide('grave','捨て札が発電所になる',['先駆・通貨なき市場','追放・墓地の質入れ','余力・電磁吸血'],'除外時の蓄電法則を先に設置。捨て札の除外で得た蓄電を吸血へ変える。');
 guide('chain','防御と攻撃の往復',['先駆・一筆書きの盾','連環・防御のあとさき','残響・攻勢の休符'],'防御の直後に攻撃、攻撃の直後に防御を使う。残響は直前も防御のときだけ基本効果が2回になる。');
 guide('chain','0から始める魔力階段',['先駆・未完の導入','連環・安い札の余韻','熟成・階段の踊り場'],'コスト0の札の次に安い札の余韻を使い、コスト1の札の次に階段の踊り場を使う。順番を崩すと還元量が減る。');
 guide('heal','自傷と回復の二重発電',['先駆・免疫の楽譜','再生・成長痛の温室','余力・電磁吸血'],'法則を設置したあと、自傷してから回復する。実際に回復できたときだけ蓄電が増える。');
 guide('heal','満タンの命を城に変える',['熟成・余剰生命の苗床','城塞・鎮痛剤の後払い','背水・死を癒す聖杯'],'超過回復は盾になるが、聖杯が参照するのは実際のHP回復量。減ったHPを回復した同じターンに使う。');
 guide('heat','冷たい燃料の循環',['先駆・冷たい燃料','霜封・鍛冶場の健康法','熟成・霜の相殺伝票'],'熱は回復や盾へ、凍結は別の変換札へ回す。次ターン前にどちらを残すか決める。');
 guide('heat','札を引くほど炉が育つ',['先駆・復熱の誓約','連環・赤熱のしおり','熟成・燃え尽きない星屑'],'引くたびに熱が増える法則を設置。熱15以上の切り札は、キープして条件が揃うまで待てる。');
 guide('frost','凍結を群れに変える',['霜封・氷室の小動物','先駆・氷の巣箱','熟成・百獣の一つの影'],'凍結を機械兵へ変え、終了時の盾で守る。最後は幻獣も機械兵もまとめて生贄にして強制ダメージへ。');
 guide('frost','氷を借金へ変える',['先駆・曇った水晶玉','連環・氷河の延滞金','熟成・元本回収'],'敵の凍結を9以上にして借金を作る。その借金を回収して耐えるか、返済ダメージを待って攻める。');
 guide('charge','借金発電と強制突破',['借約・湿った配電盤','連環・電池の質屋','熟成・雷鳴の相殺'],'蓄電は返済・ドロー・盾突破のどれにも使える。敵の盾が多いなら相殺をキープして待つ。');
 guide('charge','余力を残す電池工房',['余力・小口の星屑','余力・静電気の手袋','熟成・永久機関の一秒'],'余力の追加蓄電は、その札のコスト支払い直後に魔力2以上あるかで決まる。蓄電20を目指す。');
 guide('omen','予言が除外を循環させる',['先駆・虚空の複写契約','追放・予言の余白','熟成・世界の裏面印刷'],'除外時に予兆を得る法則を先に設置。予兆を裂隙に変えてから、除外帰還の切り札へ。');
 guide('omen','回復を未来の通貨へ',['毒誓・感染性の帳簿','再生・不吉な健康診断','熟成・外れた終末予言'],'回復時の予兆法則は実回復が必要。予兆を攻撃へ使った後には凍結が残るので、解凍札も組む。');
 guide('summon','群れの借金を群れで返す',['先駆・餌代の前借り','連環・鳴き声の保証人','熟成・群れの補給路'],'眷属を買った借金を眷属で返済。補給路を設置すると毎ターンの群れを補充できる。');
 guide('summon','骨から裂隙を開く',['先駆・迷い獣の置き手紙','連環・獣骨の筆記具','熟成・隔壁の向こうの刃'],'不死者を生贄にすると固有効果で裂隙と盾が増え、捨て札も回収できる。相手に与えた幻獣の攻撃には注意。');
 guide('rift','除外の税金を払い戻す',['先駆・割れた方位磁針','借約・記憶の通関税','連環・異界の抵当流れ'],'帰還で生まれた借金を裂隙で返す。裂隙は攻撃にも必要なので、返済に使う量を選ぶ。');
 guide('rift','二つの山の差分砲',['先駆・書庫の大掃除','追放・墓地の質入れ','熟成・次元差益の確定'],'捨て札と除外を移動させて枚数差を作る。大きい方がどちらでも差分の強制ダメージになる。');
 guide('numeric','HPの一の位を揃える',['先駆・十進法の冷蔵庫','熟成・左右対称の痛み'],'自分のHPを10の倍数に調整する。敵HPの一の位も0になるよう他の攻撃を挟むと強制16が狙える。');
 guide('numeric','小さな損失を予兆に変える',['奇相・血文字の設計図','熟成・小数点の立替人','連環・予言の余白'],'奇相は自傷する前のHPの偶奇を判定。借金を半減して得た予兆は裂隙へ変換できる。');
 guide('energy','空財布からの逆転',['先駆・無利子のつけ払い','熟成・使い切りの短剣','連環・空財布の祝福'],'コストの支払い後に魔力0になる順番を計算する。熟成や連環の追加魔力は基本効果の後に入る。');
 guide('energy','税金を凍結して機械兵へ',['借約・無利子のつけ払い','先駆・税金の冷凍保存','連環・氷の巣箱'],'次ターン魔力減少を凍結に変え、さらに機械兵へ変換。機械兵は終了時に盾を作る。借金は別に残る。');
 guide('summon','精霊の癒しと生贄',['先駆・寝坊する使い魔','再生・群れの数え歌','熟成・生贄の有給休暇'],'精霊は終了時に回復と予兆を得る。今すぐ大きく回復したいときは、2体まで生贄に変える。');
 guide('summon','幻獣を竜へ進化',['先駆・餌代の前借り','熟成・進化を急ぐ標本','連環・鳴き声の保証人'],'幻獣2体を竜と装甲へ変え、残った幻獣で借金を返す。竜の熱は後のターンの自傷にもなる。');
 guide('summon','不死者の二重払い戻し',['先駆・迷い獣の置き手紙','熟成・獣骨の筆記具','熟成・世界の裏面印刷'],'不死者を生贄にして、捨て札回収に加えて裂隙2と盾2を1体ごとに獲得。裂隙を切り札へ集める。');
 guide('summon','機械兵の防壁と自爆',['霜封・氷の巣箱','城塞・装甲の頭金','熟成・契約獣の再定義'],'機械兵の盾で守り、不要になった2体を強制14と蓄電8へ変える。生贄は精霊や竜を巻き込まない。');
 guide('summon','竜の熱で借金を返す',['先駆・牙の共同債権','連環・利息の分解','熟成・燃え尽きない星屑'],'竜の借金を熱と回復へ変換し、終了時にも増える熱を切り札へ蓄える。熱15未満ならキープも選択肢。');

 const presets=[
  ['poison','毒と借約の循環',['借約・胞子採掘','毒誓・腐敗の資本金','熟成・生命培養槽','先駆・毒素検査','連環・毒瓶の割賦','城塞・抗毒の刻印'],'毒を引き受け、返済・蓄電・回復へ。'],
  ['debt','熱で返す禁断融資',['借約・保険付き融資','先駆・利息の分解','余力・溶けた小銭','熟成・最後の貸し手','城塞・反射する督促','連環・免債の返礼'],'借金の処理先を熱・盾・攻撃から選ぶ。'],
  ['blood','一滴の保険契約',['先駆・赤脈の保険','血印・血文字の設計図','熟成・失血の反転写本','熟成・一滴の宇宙','背水・血の小舟','再生・傷口の数え歌'],'自傷を小分けにし、損失の記録を清算。'],
  ['bomb','火薬の在庫整理',['先駆・火薬の種箱','借約・黒色火薬の勘定','先駆・曇った水晶玉','連環・振動式点火','熟成・燃え残りの伝票','熟成・終末の不発弾'],'爆弾を即消費するか起爆を待つか選ぶ。'],
  ['shield','融ける城塞銀行',['先駆・贈答用の要塞','城塞・装甲の頭金','熟成・城を売る王','余力・溶ける城郭','連環・溶けた小銭','熟成・背水の城門'],'防御を装甲・蓄電・強制攻撃へ投資。'],
  ['grave','忘却の三段書庫',['先駆・落丁した案内書','連環・墓地の質入れ','熟成・最後の頁を食む獣','先駆・通貨なき市場','追放・死者の換金所','熟成・失われた索引'],'山札から捨て札、除外、帰還へ巡らせる。'],
  ['chain','順番で踊る魔術師',['先駆・未完の導入','連環・安い札の余韻','熟成・階段の踊り場','先駆・一筆書きの盾','連環・防御のあとさき','残響・攻勢の休符'],'コストと種類の並びをキープで整える。'],
  ['heal','過剰治療の発電所',['先駆・免疫の楽譜','再生・成長痛の温室','余力・電磁吸血','熟成・余剰生命の苗床','城塞・鎮痛剤の後払い','背水・死を癒す聖杯'],'回復で蓄電し、満タン後は盾を育てる。'],
  ['heat','熱を飼う読書家',['先駆・復熱の誓約','連環・赤熱のしおり','熟成・燃え尽きない星屑','先駆・冷たい燃料','霜封・鍛冶場の健康法','熟成・溶岩の貸金庫'],'引くたびに増える熱を、最適な出口へ。'],
  ['frost','冬眠する借金獣',['霜封・氷室の小動物','先駆・氷の巣箱','熟成・百獣の一つの影','先駆・曇った水晶玉','連環・氷河の延滞金','熟成・元本回収'],'凍結から群れを作り、相手の借金も回収。'],
  ['charge','余力の雷鳴工房',['余力・小口の星屑','余力・静電気の手袋','熟成・永久機関の一秒','借約・湿った配電盤','連環・電池の質屋','熟成・雷鳴の相殺'],'魔力を残して充電し、盾の厚い敵を貫く。'],
  ['omen','予言と除外の二重帳簿',['先駆・虚空の複写契約','追放・予言の余白','熟成・世界の裏面印刷','毒誓・感染性の帳簿','再生・不吉な健康診断','熟成・外れた終末予言'],'予兆を回復・裂隙・終末の火力に振り分ける。'],
  ['summon','借金まみれの幻獣園',['先駆・餌代の前借り','連環・鳴き声の保証人','熟成・群れの補給路','先駆・迷い獣の置き手紙','連環・獣骨の筆記具','熟成・百獣の一つの影'],'幻獣で返済し、不死者で捨て札を回収。'],
  ['rift','裏面からの差分砲',['先駆・割れた方位磁針','借約・記憶の通関税','連環・異界の抵当流れ','先駆・書庫の大掃除','追放・墓地の質入れ','熟成・次元差益の確定'],'除外と捨て札を動かし、差分で強制突破。'],
  ['numeric','一桁を支配する学者',['先駆・十進法の冷蔵庫','熟成・左右対称の痛み','奇相・血文字の設計図','熟成・小数点の立替人','連環・予言の余白','熟成・整数だけの終末'],'偶奇と一の位を調整し、切り捨てを武器に。'],
  ['energy','空財布の逆転劇',['先駆・無利子のつけ払い','熟成・使い切りの短剣','連環・空財布の祝福','先駆・税金の冷凍保存','連環・氷の巣箱','熟成・全財産の流星雨'],'使い切りと温存を切り替え、次ターンへ布石。']
 ];
 for(const [theme,name,coreNames,note] of presets)EXPANSION_PRESETS.push({theme,name,core:coreNames,note});
 const racePresets=[
  ['spirit','精霊の回復庭園',['先駆・寝坊する使い魔','熟成・寝坊する使い魔','再生・群れの数え歌','熟成・生贄の有給休暇','連環・生贄の有給休暇','先駆・免疫の楽譜'],'精霊を残して回復するか、生贄にして回復と予兆を一気に得る。'],
  ['beast','幻獣の進化契約',['先駆・毒袋の雛','毒誓・毒袋の雛','先駆・餌代の前借り','連環・鳴き声の保証人','熟成・進化を急ぐ標本','熟成・百獣の一つの影'],'幻獣の数で攻め、借金返済や竜への進化に使う。'],
  ['undead','不死者の返還書庫',['先駆・迷い獣の置き手紙','借約・迷い獣の置き手紙','熟成・獣骨の筆記具','連環・獣骨の筆記具','熟成・世界の裏面印刷','借約・異界の抵当流れ'],'不死者の生贄から裂隙・盾・捨て札回収を同時に得る。'],
  ['machine','機械兵の自爆要塞',['霜封・氷の巣箱','熟成・氷の巣箱','先駆・氷室の小動物','城塞・装甲の頭金','熟成・契約獣の再定義','余力・雷鳴の相殺'],'機械兵の盾を維持し、仕留める瞬間に生贄と蓄電へ。'],
  ['dragon','竜の借金炉心',['先駆・牙の共同債権','熟成・牙の共同債権','余力・進化を急ぐ標本','借約・利息の分解','熟成・燃え尽きない星屑','連環・溶けた小銭'],'竜の高火力と熱を使い、借金を冷却と返済で処理する。']
 ];
 for(const [race,name,coreNames,note] of racePresets)EXPANSION_PRESETS.push({id:'summon-'+race,theme:'summon',race,name,core:coreNames,note});
 for(const preset of EXPANSION_PRESETS)for(const name of preset.core)if(!cards.some(c=>c.name===name))throw Error('プリセットに不明なカード: '+name);
 for(const combo of EXPANSION_COMBOS)for(const name of combo.cards)if(!cards.some(c=>c.name===name))throw Error('コンボに不明なカード: '+name);
}
