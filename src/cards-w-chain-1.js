/* 百花繚乱篇 cards-w-chain-1: 100 cards (theme chain: 連鎖 = 今ターン既使用の枚数 a.played を使う)。
 * 焦点: 序盤〜中盤を回す軽量カード（0〜2コスト）と一体型。ドロー・連鎖の延長・その場の攻撃で完結する。
 * 資源は a.played（use() で加算される今ターン既使用枚数）のみ。新フィールド・再帰・新ヘルパーなし。
 * 可変値は必ず Math.min で上限を設け、説明文に上限を書く。数値は草案（PM が調整）。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0-3) ----
 add('chain','連なる刃','⚔️',0,A,'2ダメージ。今ターン既使用1枚につき+1（最大+4）。',(a,b)=>{hit(a,b,2+Math.min(a.played,4));},'normal','payoff',['attack']);
 add('chain','小さな連打','👊',0,A,'1ダメージを2回。2回目は今ターン既使用が2枚以上なら+2。',(a,b)=>{hit(a,b,1);hit(a,b,1+(a.played>=2?2:0));},'normal','payoff',['attack']);
 add('chain','指先の呼び声','🫴',0,S,'カードを1枚引く。今ターン既使用が3枚以上なら魔力1を得る。',(a)=>{draw(a,1);if(a.played>=3)mana(a,1);},'normal','setup',['draw','energy']);
 add('chain','手繰りの糸','🧶',0,S,'カードを1枚引き、盾2を得る。',(a)=>{draw(a,1);gain(a,'shield',2);},'normal','support',['draw','shield']);
 add('chain','余白の盾','🛡️',1,D,'盾3。今ターン既使用が1枚以上なら盾をさらに2得る。',(a)=>{gain(a,'shield',3+(a.played>=1?2:0));},'normal','defense',['shield']);
 add('chain','呼吸の魔導','🌬️',0,S,'魔力1を得る。今ターン既使用が2枚以上なら、さらに魔力1を得てカードを1枚引く。',(a)=>{mana(a,1);if(a.played>=2){mana(a,1);draw(a,1);}},'normal','setup',['energy','draw']);
 add('chain','火種の囁き','🔥',1,A,'3ダメージ。今ターン既使用が1枚以上なら敵に熱1を刻む。',(a,b)=>{hit(a,b,3);if(a.played>=1)gain(b,'heat',1);},'normal','payoff',['attack','heat']);
 add('chain','二拍目','🥁',1,A,'今ターン既使用が1枚以上なら4ダメージ。なければ1ダメージ。',(a,b)=>{hit(a,b,a.played>=1?4:1);},'normal','payoff',['attack']);
 add('chain','薄紙の影','📄',0,D,'盾1を得る。今ターン既使用が2枚以上なら敵に毒1を与える。',(a,b)=>{gain(a,'shield',1);if(a.played>=2)gain(b,'poison',1);},'normal','defense',['shield','poison']);
 add('chain','小さな毒針','🪡',0,A,'1ダメージ。敵に毒1を与える。',(a,b)=>{hit(a,b,1);gain(b,'poison',1);},'normal','payoff',['attack','poison']);
 add('chain','連鎖の糸口','🧵',2,S,'カードを2枚引く。今ターン既使用が4枚以上なら魔力1を得る。',(a)=>{draw(a,2);if(a.played>=4)mana(a,1);},'normal','setup',['draw','energy']);
 add('chain','石火の連続','🪨',1,A,'1ダメージ。今ターン既使用が3枚以上なら敵の盾を2消費する。',(a,b)=>{hit(a,b,1);if(a.played>=3)spend(b,'shield',2);},'normal','payoff',['attack','shield']);
 add('chain','鏡の盾','🪞',2,D,'盾4を得る。今ターン既使用が2枚以上なら反射2を得る。',(a)=>{gain(a,'shield',4);if(a.played>=2)gain(a,'reflect',2);},'normal','defense',['shield','reflect']);
 add('chain','一本の糸','🎋',1,S,'HPを1支払い、カードを2枚引く。',(a)=>{payLife(a,1);draw(a,2);},'normal','setup',['draw','life']);
 add('chain','軽い踏み込み','🦶',0,A,'2ダメージ。今ターン既使用が偶数枚（0を含む）なら+2。',(a,b)=>{hit(a,b,2+(a.played%2===0?2:0));},'normal','payoff',['attack']);
 add('chain','小さな祝詞','📜',1,S,'HPを2回復。今ターン既使用1枚につきHP1追加（最大3）。',(a)=>{heal(a,2+Math.min(a.played,3));},'normal','support',['heal']);
 add('chain','手鏡の舞','🪭',2,B,'攻撃力+1。今ターン既使用が3枚以上ならさらに+1（戦闘中）。',(a)=>{gain(a,'power',1+(a.played>=3?1:0));},'normal','support',['power']);
 add('chain','精霊の呼び声','🕊️',2,S,'精霊を1体召喚し、カードを1枚引く。',(a)=>{summon(a,'spirit',1);draw(a,1);},'normal','setup',['summon','draw']);
 add('chain','重ねの砂','⏳',3,A,'4ダメージ。今ターン既使用1枚につき+2（最大+6）。',(a,b)=>{hit(a,b,4+Math.min(a.played,3)*2);},'normal','payoff',['attack']);
 add('chain','凍る一音','🧊',2,A,'2ダメージ。敵に凍結2を与える。',(a,b)=>{hit(a,b,2);gain(b,'frost',2);},'normal','payoff',['attack','frost']);
 add('chain','寄せ集め','🧺',1,S,'魔力1を得て、カードを1枚引く。',(a)=>{mana(a,1);draw(a,1);},'normal','setup',['energy','draw']);
 add('chain','逆順の礼','🔁',2,S,'今ターン既使用が2枚以上なら敵に強制2。そうでなければ盾2を得る。',(a,b)=>{if(a.played>=2)force(b,2);else gain(a,'shield',2);},'normal','support',['force','shield']);
 add('chain','砂時計','⌛',0,S,'魔力2を得る。今ターン既使用が1枚以下ならカードを1枚引く。',(a)=>{mana(a,2);if(a.played<=1)draw(a,1);},'normal','setup',['energy','draw']);
 add('chain','小さな連弾','🎶',3,A,'2ダメージを3回。',(a,b)=>{hit(a,b,2);hit(a,b,2);hit(a,b,2);},'normal','payoff',['attack']);
 add('chain','盾砕きの一閃','🗡️',0,A,'1ダメージ。自分の盾を最大4消費し、消費量だけ追加ダメージ。',(a,b)=>{hit(a,b,1+spend(a,'shield',4));},'normal','payoff',['attack','shield']);
 add('chain','穏やかな誘い','🌿',1,S,'カードを1枚引き、HPを1回復する。',(a)=>{draw(a,1);heal(a,1);},'normal','support',['draw','heal']);
 add('chain','赤子の火花','✨',1,A,'1ダメージ。今ターン既使用1枚につき熱1を自分に与える（最大2）。',(a,b)=>{hit(a,b,1);gain(a,'heat',Math.min(a.played,2));},'normal','payoff',['attack','heat']);
 add('chain','小休止の杯','🍵',2,S,'HPを3回復。今ターン既使用が1枚以下なら魔力1を得る。',(a)=>{heal(a,3);if(a.played<=1)mana(a,1);},'normal','support',['heal','energy']);

 // ---- rare 27 (cost 0-4) ----
 add('chain','追い風の連打','🌬️',0,A,'今ターン既使用1枚につき2ダメージ（最大5枚で10）。',(a,b)=>{hit(a,b,Math.min(a.played,5)*2);},'rare','payoff',['attack']);
 add('chain','三段の詠唱','📿',1,S,'カードを2枚引き、魔力1を得る。今ターン既使用が3枚以上なら敵に強制3。',(a,b)=>{draw(a,2);mana(a,1);if(a.played>=3)force(b,3);},'rare','setup',['draw','force']);
 add('chain','指揮棒','🎼',2,A,'今ターン既使用1枚につき2ダメージ（最大6枚で12）。魔力1を得る。',(a,b)=>{hit(a,b,Math.min(a.played,6)*2);mana(a,1);},'rare','payoff',['attack','energy']);
 add('chain','凍える盾','❄️',1,D,'盾3を得る。今ターン既使用が2枚以上なら敵に凍結1を与える。',(a,b)=>{gain(a,'shield',3);if(a.played>=2)gain(b,'frost',1);},'rare','defense',['shield','frost']);
 add('chain','連なる祈り','🙏',1,S,'HPを今ターン既使用1枚につき2回復（最大8）。カードを1枚引く。',(a)=>{heal(a,Math.min(a.played,4)*2);draw(a,1);},'rare','support',['heal','draw']);
 add('chain','瞬き','👁️',0,S,'カードを1枚引く。今ターン既使用が1枚以上なら魔力1を得る。',(a)=>{draw(a,1);if(a.played>=1)mana(a,1);},'rare','setup',['draw','energy']);
 add('chain','墨の歩み','🖋️',2,A,'3ダメージ。今ターン既使用が3枚以上なら敵の盾を3消費する。',(a,b)=>{hit(a,b,3);if(a.played>=3)spend(b,'shield',3);},'rare','payoff',['attack','shield']);
 add('chain','ひと筆の毒','🧪',1,S,'敵に毒を与える。量は今ターン既使用＋1（最大4）。',(a,b)=>{gain(b,'poison',Math.min(a.played+1,4));},'rare','payoff',['poison']);
 add('chain','緋の糸車','🧶',3,A,'今ターン既使用1枚につき2ダメージ（最大8枚で16）。自分に熱1を与える。',(a,b)=>{hit(a,b,Math.min(a.played,8)*2);gain(a,'heat',1);},'rare','payoff',['attack','heat']);
 add('chain','無音の鐘','🔔',2,S,'敵の盾を全て消費し、消費量の半分（切り捨て、最大30）の固定ダメージ。',(a,b)=>{const s=spend(b,'shield',b.shield);force(b,Math.min(Math.floor(s/2),30));},'rare','payoff',['shield','force']);
 add('chain','階段の一段','🪜',0,A,'1ダメージ。今ターン既使用が2枚以上なら敵に熱1を与える。',(a,b)=>{hit(a,b,1);if(a.played>=2)gain(b,'heat',1);},'rare','payoff',['attack','heat']);
 add('chain','反射の舞','🪞',2,D,'反射3を得る。今ターン既使用が2枚以上ならカードを1枚引く。',(a)=>{gain(a,'reflect',3);if(a.played>=2)draw(a,1);},'rare','defense',['reflect','draw']);
 add('chain','朱色の契り','🏮',2,S,'HPを3支払い、カードを3枚引く。',(a)=>{payLife(a,3);draw(a,3);},'rare','setup',['life','draw']);
 add('chain','数珠つなぎ','📿',3,A,'敵に罪1を刻む。今ターン既使用1枚につき2ダメージ（最大6枚）と敵の罪を加算。',(a,b)=>{gain(b,'sin',1);hit(a,b,Math.min(a.played,6)*2+Math.min(b.sin,20));},'rare','payoff',['attack','sin']);
 add('chain','焼き直しの札','🔄',1,S,'今ターン既使用が2枚以上なら魔力2を得て、カードを1枚引く。',(a)=>{if(a.played>=2){mana(a,2);draw(a,1);}},'rare','setup',['energy','draw']);
 add('chain','岩の鼓動','🪨',1,D,'盾2を得る。今ターン既使用が1枚以上ならHPを2回復。',(a)=>{gain(a,'shield',2);if(a.played>=1)heal(a,2);},'rare','defense',['shield','heal']);
 add('chain','吸い上げ','🩸',1,A,'3ダメージ。今ターン既使用が1枚以上なら与えたダメージの半分をHP回復。',(a,b)=>{const d=hit(a,b,3);if(a.played>=1)heal(a,Math.floor(d/2));},'rare','payoff',['attack','heal']);
 add('chain','輪唱','🎵',2,A,'1ダメージを今ターン既使用の数だけ繰り返す（最大6回）。',(a,b)=>{const n=Math.min(a.played,6);for(let i=0;i<n;i++)hit(a,b,1);},'rare','payoff',['attack']);
 add('chain','眠れる炎','🌋',2,S,'自分に熱3を与え、敵に熱を今ターン既使用の数（最大3）だけ与える。',(a,b)=>{gain(a,'heat',3);gain(b,'heat',Math.min(a.played,3));},'rare','payoff',['heat']);
 add('chain','月明かりの呼気','🌙',1,B,'攻撃力+2。今ターン既使用が3枚以上なら魔力1を得る（戦闘中）。',(a)=>{gain(a,'power',2);if(a.played>=3)mana(a,1);},'rare','support',['power','energy']);
 add('chain','千年の軌跡','🪶',3,S,'カードを1枚引く。今ターン既使用の数（最大5）だけ敵に強制ダメージ。',(a,b)=>{draw(a,1);force(b,Math.min(a.played,5));},'rare','payoff',['draw','force']);
 add('chain','氷柱の連なり','🧊',2,A,'3ダメージ。敵に凍結1を与える。今ターン既使用が2枚以上なら凍結さらに1。',(a,b)=>{hit(a,b,3);gain(b,'frost',1+(a.played>=2?1:0));},'rare','payoff',['attack','frost']);
 add('chain','二重の供物','🕯️',0,S,'HPを2支払い、魔力2を得る。',(a)=>{payLife(a,2);mana(a,2);},'rare','setup',['life','energy']);
 add('chain','小さな兆し','🔮',1,S,'オーメン1を得る。今ターン既使用1枚につきオーメン1追加（最大3）。',(a)=>{gain(a,'omen',1+Math.min(a.played,3));},'rare','setup',['omen']);
 add('chain','連鎖の調律','🎚️',4,B,'今ターン既使用1枚につき攻撃力+1（最大+6）。カードを1枚引く（戦闘中）。',(a)=>{gain(a,'power',Math.min(a.played,6));draw(a,1);},'rare','support',['power','draw']);
 add('chain','残響の踏切','🌅',0,A,'2ダメージ。今ターン既使用が1枚以上ならカードを1枚引く。',(a,b)=>{hit(a,b,2);if(a.played>=1)draw(a,1);},'rare','payoff',['attack','draw']);
 add('chain','逆行する針','🪡',2,A,'今ターン既使用1枚につき1ダメージ（最大6）。敵の毒1につき1ダメージ追加（最大5）。',(a,b)=>{hit(a,b,Math.min(a.played,6)+Math.min(b.poison,5));},'rare','payoff',['attack','poison']);

 // ---- epic 22 (cost 1-6) ----
 add('chain','連打の舞踏','💃',2,A,'今ターン既使用1枚につき3ダメージ（最大3枚で9）。',(a,b)=>{hit(a,b,Math.min(a.played,3)*3);},'epic','payoff',['attack']);
 add('chain','紡がれた十二','🧵',4,S,'カードを3枚引き、魔力2を得る。今ターン既使用が4枚以上なら敵に強制4。',(a,b)=>{draw(a,3);mana(a,2);if(a.played>=4)force(b,4);},'epic','setup',['draw','force']);
 add('chain','盾の連鎖','⛓️',3,D,'今ターン既使用1枚につき盾3（最大4枚で12）。',(a)=>{gain(a,'shield',Math.min(a.played,4)*3);},'epic','defense',['shield']);
 add('chain','三度の詠唱','🎶',2,A,'3ダメージを2回。今ターン既使用が2枚以上なら既使用1枚につき2ダメージ追加（最大16）。',(a,b)=>{hit(a,b,3);hit(a,b,3);if(a.played>=2)hit(a,b,Math.min(a.played,8)*2);},'epic','payoff',['attack']);
 add('chain','毒の連なり','🧪',3,S,'敵に毒を今ターン既使用1枚につき2（最大12）。敵の毒が5以上ならカードを1枚引く。',(a,b)=>{gain(b,'poison',Math.min(a.played,6)*2);if(b.poison>=5)draw(a,1);},'epic','payoff',['poison','draw']);
 add('chain','熱の鼓動','💓',2,A,'今ターン既使用1枚につき2ダメージ（最大5枚で10）。自分に熱1を与える。',(a,b)=>{hit(a,b,Math.min(a.played,5)*2);gain(a,'heat',1);},'epic','payoff',['attack','heat']);
 add('chain','氷の階段','🪜',3,A,'敵に凍結2を与える。今ターン既使用1枚につき2ダメージ（最大4枚で8）。',(a,b)=>{gain(b,'frost',2);hit(a,b,Math.min(a.played,4)*2);},'epic','payoff',['attack','frost']);
 add('chain','聖歌の列','🎶',4,S,'HPを5回復。今ターン既使用1枚につき追加HP2回復（最大4枚で8）。カードを1枚引く。',(a)=>{heal(a,5+Math.min(a.played,4)*2);draw(a,1);},'epic','support',['heal','draw']);
 add('chain','闇の供給','🌑',3,S,'HPを3支払い、魔力3を得る。今ターン既使用が3枚以上ならカードを2枚引く。',(a)=>{payLife(a,3);mana(a,3);if(a.played>=3)draw(a,2);},'epic','setup',['life','energy','draw']);
 add('chain','罪の篝火','🔥',3,S,'自分の罪を今ターン既使用の数（最大5）まで消費し、消費量×3の固定ダメージ（最大15）。',(a,b)=>{const s=spend(a,'sin',Math.min(a.played,5));force(b,Math.min(s,5)*3);},'epic','payoff',['sin','force']);
 add('chain','召喚の譜面','🎼',4,S,'精霊を今ターン既使用の数（最大3）体召喚し、召喚数×2ダメージ。',(a,b)=>{const n=summon(a,'spirit',Math.min(a.played,3));hit(a,b,(n||0)*2);},'epic','payoff',['summon','attack']);
 add('chain','凍る連鎖','❄️',5,A,'敵に凍結を今ターン既使用の数（最大5）与える。敵の凍結が3以上なら8ダメージ。',(a,b)=>{gain(b,'frost',Math.min(a.played,5));if(b.frost>=3)hit(a,b,8);},'epic','payoff',['attack','frost']);
 add('chain','盾の逆流','🔁',2,D,'盾を全て消費し、消費量の半分（最大20）の固定ダメージを敵に与える。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(Math.floor(s/2),20));},'epic','defense',['shield','force']);
 add('chain','軽やかな総括','🧭',3,S,'カードを2枚引く。今ターン既使用1枚につき盾2を得る（最大4枚で8）。',(a)=>{draw(a,2);gain(a,'shield',Math.min(a.played,4)*2);},'epic','support',['draw','shield']);
 add('chain','絡み合う糸','🕸️',4,A,'3ダメージを今ターン既使用の数（0なら1回、最大5回）繰り返す。',(a,b)=>{const n=Math.max(1,Math.min(a.played,5));for(let i=0;i<n;i++)hit(a,b,3);},'epic','payoff',['attack']);
 add('chain','白き号令','🕊️',5,S,'精霊を2体召喚し、今ターン既使用1枚につき精霊1体追加（最大3）。',(a)=>{summon(a,'spirit',2+Math.min(a.played,3));},'epic','support',['summon']);
 add('chain','熱雲の連続','☁️',4,S,'今ターン既使用の数（最大5）だけ、自分と敵に熱を与える。',(a,b)=>{const k=Math.min(a.played,5);gain(a,'heat',k);gain(b,'heat',k);},'epic','support',['heat']);
 add('chain','砂嵐の余力','🏜️',2,S,'敵の盾を2消費し、今ターン既使用1枚につき追加で1消費（最大4）。',(a,b)=>{spend(b,'shield',2+Math.min(a.played,4));},'epic','payoff',['shield']);
 add('chain','逆巻きの時計','⏪',5,X,'今ターン既使用1枚につき魔力1を得る（最大4）。使用後にこのカードは消滅する。',(a)=>{mana(a,Math.min(a.played,4));},'epic','engine',['energy']);
 add('chain','紋章の連打','🪬',6,A,'今ターン既使用1枚につき4ダメージ（最大3枚で12）。',(a,b)=>{hit(a,b,Math.min(a.played,3)*4);},'epic','payoff',['attack']);
 add('chain','暁の共鳴','✨',3,A,'敵に強制ダメージを今ターン既使用の数（最大5）だけ与える。自分に盾2を得る。',(a,b)=>{force(b,Math.min(a.played,5));gain(a,'shield',2);},'epic','payoff',['force','shield']);
 add('chain','限界の香','🌫️',1,S,'HPを1支払い、今ターン既使用1枚につき魔力1と盾1を得る（最大3枚）。',(a)=>{payLife(a,1);const k=Math.min(a.played,3);mana(a,k);gain(a,'shield',k);},'epic','setup',['life','energy','shield']);

 // ---- legend 18 (cost 3-9) ----
 add('chain','七重の連鎖','🌈',7,A,'今ターン既使用1枚につき6ダメージ（最大8枚で48）。',(a,b)=>{hit(a,b,Math.min(a.played,8)*6);},'legend','payoff',['attack']);
 add('chain','神楽の序曲','🎶',5,S,'カードを3枚引き、魔力2を得る。今ターン既使用が3枚以上なら精霊を2体召喚。',(a)=>{draw(a,3);mana(a,2);if(a.played>=3)summon(a,'spirit',2);},'legend','setup',['draw','summon']);
 add('chain','回転する剣群','⚔️',6,A,'3ダメージを今ターン既使用の数（最大6回）繰り返す。',(a,b)=>{const n=Math.min(a.played,6);for(let i=0;i<n;i++)hit(a,b,3);},'legend','payoff',['attack']);
 add('chain','神殿の鐘','🛎️',4,D,'盾を今ターン既使用1枚につき4（最大6枚で24）得る。',(a)=>{gain(a,'shield',Math.min(a.played,6)*4);},'legend','defense',['shield']);
 add('chain','毒海の潮流','🌊',5,S,'敵に毒を今ターン既使用1枚につき3（最大6枚で18）与え、敵の毒1につき1の固定ダメージ（最大20）。',(a,b)=>{gain(b,'poison',Math.min(a.played,6)*3);force(b,Math.min(b.poison,20));},'legend','payoff',['poison','force']);
 add('chain','太陽の再誕','☀️',8,S,'HPを今ターン既使用1枚につき5回復（最大4枚で20）。魔力3を得る。',(a)=>{heal(a,Math.min(a.played,4)*5);mana(a,3);},'legend','support',['heal','energy']);
 add('chain','灼熱の回廊','🏛️',6,A,'敵に熱を今ターン既使用の数（最大6）与え、敵の熱1につき1の固定ダメージ（最大12）。',(a,b)=>{gain(b,'heat',Math.min(a.played,6));force(b,Math.min(b.heat,12));},'legend','payoff',['heat','force']);
 add('chain','凍てつく終章','🌨️',6,A,'敵に凍結3を与える。今ターン既使用1枚につき5ダメージ（最大6枚で30）。',(a,b)=>{gain(b,'frost',3);hit(a,b,Math.min(a.played,6)*5);},'legend','payoff',['attack','frost']);
 add('chain','守護の連環','🛡️',4,D,'魔力を今ターン既使用の数（最大6）まで消費し、消費量×4の盾を得る。',(a)=>{const m=Math.min(a.played,6,a.energy);mana(a,-m);gain(a,'shield',m*4);},'legend','defense',['energy','shield']);
 add('chain','召喚の大行列','🐎',7,S,'精霊・獣・不死者を各1体召喚し、今ターン既使用1枚につき3ダメージ（最大5枚で15）。',(a,b)=>{summon(a,'spirit',1);summon(a,'beast',1);summon(a,'undead',1);hit(a,b,Math.min(a.played,5)*3);},'legend','payoff',['summon','attack']);
 add('chain','罪の大祭','⛩️',6,S,'敵に罪6を刻む。自分の罪を全て消費し、消費量×2の固定ダメージ（最大30の消費まで）。',(a,b)=>{gain(b,'sin',6);const s=spend(a,'sin',a.sin);force(b,Math.min(s,30)*2);},'legend','payoff',['sin','force']);
 add('chain','精神の連続','🧠',3,S,'魔力を今ターン既使用の数（最大4）得る。カードを今ターン既使用の数（最大3）引く。',(a)=>{mana(a,Math.min(a.played,4));draw(a,Math.min(a.played,3));},'legend','setup',['energy','draw']);
 add('chain','幻影舞踏','🎭',5,A,'今ターン既使用1枚につき2ダメージ（最大8枚で16）。敵の盾を半分（切り捨て）消費する。',(a,b)=>{hit(a,b,Math.min(a.played,8)*2);spend(b,'shield',Math.floor(b.shield/2));},'legend','payoff',['attack','shield']);
 add('chain','深淵の脈動','🕳️',8,A,'HPを半分（切り捨て）支払い、支払い量と今ターン既使用×10（最大60）の小さい方の固定ダメージ。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));force(b,Math.min(paid,Math.min(a.played,6)*10));},'legend','payoff',['life','force']);
 add('chain','連鎖の刻印','🖊️',4,R,'以後、自分がカードを使うたび敵に熱1を与える。',(a)=>{rule(a,'card','heat',1,'enemy');},'legend','support',['rule','heat']);
 add('chain','一斉号令','📯',6,S,'精霊を今ターン既使用の数（最大4）体召喚し、召喚数×3の盾を得る。',(a)=>{const n=summon(a,'spirit',Math.min(a.played,4));gain(a,'shield',(n||0)*3);},'legend','defense',['summon','shield']);
 add('chain','嵐の響き','🌪️',5,A,'敵の盾・反射を全て消費し、今ターン既使用1枚につき4ダメージ（最大6枚で24）。',(a,b)=>{spend(b,'shield',b.shield);spend(b,'reflect',b.reflect);hit(a,b,Math.min(a.played,6)*4);},'legend','payoff',['attack','shield']);
 add('chain','陽気な大連弾','🎺',9,A,'今ターン既使用1枚につき5ダメージを2回（最大10枚で各50）。',(a,b)=>{const n=Math.min(a.played,10);hit(a,b,n*5);hit(a,b,n*5);},'legend','payoff',['attack']);

 // ---- mythic 5 (cost 7-12): 神級の切り札 ----
 add('chain','百花繚乱の終連','🌸',10,A,'今ターン既使用1枚につき8ダメージ（最大12枚で96）。盾で防がれる通常攻撃。',(a,b)=>{hit(a,b,Math.min(a.played,12)*8);},'mythic','payoff',['attack']);
 add('chain','花嵐の大号','🌺',9,S,'精霊・獣・不死者を各2体召喚する。今ターン既使用1枚につき2ダメージ（最大10枚で20）。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);hit(a,b,Math.min(a.played,10)*2);},'mythic','payoff',['summon','attack']);
 add('chain','千の紅葉','🍁',12,X,'今ターン既使用1枚につき魔力1・盾2・HP2を得る（各最大10枚）。使用後に消滅。',(a)=>{const k=Math.min(a.played,10);mana(a,k);gain(a,'shield',k*2);heal(a,k*2);},'mythic','engine',['energy','shield','heal']);
 add('chain','連綿の大聖杯','🏆',11,A,'HPを半分（切り捨て）支払い、支払い量×今ターン既使用（最大8）の半分（最大120）の固定ダメージ。',(a,b)=>{const paid=payLife(a,Math.floor(a.hp/2));force(b,Math.min(Math.floor(paid*Math.min(a.played,8)/2),120));},'mythic','payoff',['life','force']);
 add('chain','百花の総決算','🌷',8,S,'今ターン既使用の数（最大6）だけカードを引き、その3倍（最大18）だけ最大HPを増やす。',(a)=>{const k=Math.min(a.played,6);draw(a,k);growMax(a,k*3);},'mythic','setup',['draw','growMax']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
