/* 百花繚乱篇 cards-w-heal-2: 100 cards (theme heal, 焦点: 中盤のコンボ・資源変換・他テーマ資源との橋渡し).
 * 回復を毒・熱・予兆・盾・罪・借金・召喚へ変換する。HP満タン条件、最大HP増加と回復の連動、
 * rule(a,'heal',…) による「回復するたびの効果」を中心にする。
 * 配分: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5。role は setup / payoff / support から選ぶ。
 * 可変量は必ず上限（Math.min か消費上限）を設け、説明文に書く。新ヘルパー・再帰・新フィールドは使わない。
 * 数値は神級寄り（既存の同コスト同レアリティの 1.3〜2 倍が目安）。最終調整は PM が行う。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };
 const cap=(v,m)=>Math.min(v,m);
 const half=v=>Math.floor(v/2);
 const full=a=>a.hp>=a.max;

 // ---- normal 28 (cost 0-3) ----
 add('heal','薬草の湯気','🌿',0,S,'HPを2回復する。',a=>{heal(a,2)},'normal','support',['heal']);
 add('heal','毒抜きの葉','🍃',1,S,'自分の毒を最大3消費し、消費量×2回復する。',a=>{heal(a,spend(a,'poison',3)*2)},'normal','support',['poison','heal']);
 add('heal','膿の飲み薬','💊',1,S,'自分に毒2を得て、HPを5回復する。',a=>{gain(a,'poison',2);heal(a,5)},'normal','setup',['poison','heal']);
 add('heal','熱の湯治','♨️',1,S,'自分に熱2を得て、HPを5回復する。',a=>{gain(a,'heat',2);heal(a,5)},'normal','setup',['heat','heal']);
 add('heal','予兆の香','🕯️',1,S,'予兆2を得て、HPを2回復する。',a=>{gain(a,'omen',2);heal(a,2)},'normal','setup',['omen','heal']);
 add('heal','血の縫合','🧵',1,S,'HPを2支払い（1は残る）、HPを6回復する。',a=>{payLife(a,2);heal(a,6)},'normal','support',['blood','heal']);
 add('heal','包帯の盾','🩹',2,D,'HPを3回復し、盾4を得る。',a=>{heal(a,3);gain(a,'shield',4)},'normal','support',['heal','shield']);
 add('heal','充電の水面','🌊',2,B,'充電3を得て、HPを2回復する。',a=>{gain(a,'charge',3);heal(a,2)},'normal','setup',['charge','heal']);
 add('heal','花の芽吹き','🌱',1,B,'最大HP+2（現在HPは増えない）。HPを2回復する。',a=>{growMax(a,2,false);heal(a,2)},'normal','setup',['hp','heal']);
 add('heal','祈りの一口','🙏',0,S,'HPが最大なら盾3。そうでなければHPを3回復する。',a=>{if(full(a))gain(a,'shield',3);else heal(a,3)},'normal','support',['heal','shield']);
 add('heal','瞬きの癒し','👁️',0,S,'HPを1回復し、1枚引く。',a=>{heal(a,1);draw(a,1)},'normal','support',['heal','draw']);
 add('heal','盾の糧','🥖',1,S,'盾を最大4消費し、消費量と同じだけHPを回復する。',a=>{heal(a,spend(a,'shield',4))},'normal','support',['shield','heal']);
 add('heal','逆流の香油','🧴',2,S,'HPを6回復する。回復量の半分（切り捨て）の毒を敵に与える。',(a,b)=>{const h=heal(a,6);gain(b,'poison',half(h))},'normal','setup',['heal','poison']);
 add('heal','熱の針灸','🪡',2,S,'熱を最大2消費し、消費量×3回復する（最大6）。',a=>{heal(a,spend(a,'heat',2)*3)},'normal','payoff',['heat','heal']);
 add('heal','雨音の手当て','☔',1,S,'HPを3回復し、再生1を得る。',a=>{heal(a,3);gain(a,'regen',1)},'normal','support',['heal','regen']);
 add('heal','精霊の見守り','🧚',2,S,'精霊1体を召喚し、HPを4回復する。',a=>{summon(a,'spirit',1);heal(a,4)},'normal','setup',['summon','heal']);
 add('heal','荒れた救急','🚑',0,S,'HPを2支払い（1は残る）、その後、盾3を得る。',a=>{payLife(a,2);gain(a,'shield',3)},'normal','support',['blood','shield']);
 add('heal','安らぎの灯','🏮',1,S,'HPが最大なら1枚引く。そうでなければHPを4回復する。',a=>{if(full(a))draw(a,1);else heal(a,4)},'normal','support',['draw','heal']);
 add('heal','薬の杯','🍶',3,S,'魔力1を得て、HPを5回復する。',a=>{mana(a,1);heal(a,5)},'normal','support',['energy','heal']);
 add('heal','冷却湿布','🧊',1,D,'敵に凍結2を与え、盾3を得る。',(a,b)=>{gain(b,'frost',2);gain(a,'shield',3)},'normal','setup',['frost','shield']);
 add('heal','手放しの癒し','🍂',1,S,'手札を1枚捨てる。捨てた枚数×4回復する。',a=>{heal(a,toss(a,1)*4)},'normal','payoff',['discard','heal']);
 add('heal','攻撃の鎮め','🕊️',1,S,'敵の攻撃力を最大2剥ぎ、HPを3回復する。',(a,b)=>{spend(b,'power',2);heal(a,3)},'normal','support',['power','heal']);
 add('heal','吸生の一撃','🗡️',2,A,'敵に5ダメージ。与えたダメージの半分（切り捨て）を回復する。',(a,b)=>{const d=hit(a,b,5);heal(a,half(d))},'normal','payoff',['attack','heal']);
 add('heal','血判の護符','📿',0,D,'HPを1支払い（1は残る）、盾2を得る。',a=>{payLife(a,1);gain(a,'shield',2)},'normal','setup',['blood','shield']);
 add('heal','残り香','🌫️',1,S,'予兆を1消費し、HPを3回復する。予兆がなければHPを1回復する。',a=>{heal(a,spend(a,'omen',1)?3:1)},'normal','payoff',['omen','heal']);
 add('heal','夕暮れの湯','🌇',2,S,'HPが最大の半分以下なら8回復。そうでなければ3回復する。',a=>{heal(a,a.hp<=half(a.max)?8:3)},'normal','support',['heal']);
 add('heal','泡の手当て','🫧',2,D,'盾2を得て、現在の盾の量（最大6）だけHPを回復する。',a=>{gain(a,'shield',2);heal(a,cap(a.shield,6))},'normal','support',['shield','heal']);
 add('heal','毒吸いの蜜','🍯',2,S,'敵の毒を最大3吸い、吸った量だけHPを回復する。',(a,b)=>{heal(a,spend(b,'poison',3))},'normal','payoff',['poison','heal']);

 // ---- rare 27 (cost 0-4) ----
 add('heal','反射の治癒','🪞',2,D,'以後、被ダメージのたびHPを2回復する。',a=>{rule(a,'hurt','heal',2)},'rare','setup',['heal','rule']);
 add('heal','毒の転送','🧪',2,S,'自分の毒を最大4敵へ移し、移した量だけHPを回復する。',(a,b)=>{const n=spend(a,'poison',4);gain(b,'poison',n);heal(a,n)},'rare','payoff',['poison','heal']);
 add('heal','熱湯の洗礼','♨️',2,A,'熱を最大4消費し、消費量×2の強制ダメージ（最大8）。与えた量の半分回復。',(a,b)=>{const d=force(b,spend(a,'heat',4)*2);heal(a,half(d))},'rare','payoff',['heat','force','heal']);
 add('heal','予兆の治癒','🔮',2,S,'予兆を最大4消費し、消費量×3回復する（最大12）。',a=>{heal(a,spend(a,'omen',4)*3)},'rare','payoff',['omen','heal']);
 add('heal','満ちた者の盾','🏅',2,D,'HPが最大なら盾6と1枚引く。そうでなければHPを4回復する。',a=>{if(full(a)){gain(a,'shield',6);draw(a,1)}else heal(a,4)},'rare','support',['shield','heal','draw']);
 add('heal','砂時計の治癒','⏳',1,S,'以後、ターン終了時にHPを3回復する。',a=>{rule(a,'end','heal',3)},'rare','setup',['rule','heal']);
 add('heal','血の杯・極','🩸',1,S,'HPを最大6支払い（1は残る）、支払量×2回復する（最大12）。',a=>{const paid=payLife(a,6);heal(a,paid*2)},'rare','payoff',['blood','heal']);
 add('heal','回復の予言','📖',1,B,'以後、回復するたび予兆1を得る。HPを2回復する。',a=>{rule(a,'heal','omen',1);heal(a,2)},'rare','setup',['omen','rule','heal']);
 add('heal','凍てつく祝福・改','❄️',2,S,'敵に凍結3を与え、HPを6回復する。',(a,b)=>{gain(b,'frost',3);heal(a,6)},'rare','setup',['frost','heal']);
 add('heal','精霊の泉','💧',2,S,'精霊2体を召喚し、HPを3回復する。',a=>{summon(a,'spirit',2);heal(a,3)},'rare','setup',['summon','heal']);
 add('heal','亡霊の手当て','👻',2,S,'不死者1体を召喚し、盾3を得る。HPを2回復する。',a=>{summon(a,'undead',1);gain(a,'shield',3);heal(a,2)},'rare','setup',['summon','shield','heal']);
 add('heal','生命の循環','♻️',2,S,'HPを4回復し、捨て札から1枚を手札に戻す。',a=>{heal(a,4);recover(a,1)},'rare','support',['heal','discard']);
 add('heal','生贄の糧','🕯️',2,S,'召喚体を最大3生贄にし、生贄1体につきHPを4回復する。',a=>{heal(a,spend(a,'minions',3)*4)},'rare','payoff',['minions','heal']);
 add('heal','共有の痛み','🤝',1,A,'HPを最大4支払い（1は残る）、支払量×2の強制ダメージを敵に与える。',(a,b)=>{const paid=payLife(a,4);force(b,paid*2)},'rare','payoff',['blood','force']);
 add('heal','蓄電の包帯','🔋',1,D,'充電2を得て、盾2を得る。',a=>{gain(a,'charge',2);gain(a,'shield',2)},'rare','setup',['charge','shield']);
 add('heal','充電の消火','⚡',3,S,'充電を最大5消費し、消費量×2回復する（最大10）。',a=>{heal(a,spend(a,'charge',5)*2)},'rare','payoff',['charge','heal']);
 add('heal','熱の転換','🔁',1,S,'熱を最大6消費し、消費量と同じ盾を得る。HPを消費量の半分（切り捨て）回復する。',a=>{const n=spend(a,'heat',6);gain(a,'shield',n);heal(a,half(n))},'rare','payoff',['heat','shield','heal']);
 add('heal','危機の交換','⚖️',3,S,'HPが最大の半分以下なら12回復。そうでなければHPを3支払い（1は残る）、攻撃力+3。',a=>{if(a.hp<=half(a.max))heal(a,12);else{payLife(a,3);gain(a,'power',3)}},'rare','support',['heal','power']);
 add('heal','白い毒','☠️',2,S,'敵に毒3を与え、HPを3回復する。',(a,b)=>{gain(b,'poison',3);heal(a,3)},'rare','setup',['poison','heal']);
 add('heal','過熱の救護','🚑',3,S,'熱3を得て、HPを10回復する。',a=>{gain(a,'heat',3);heal(a,10)},'rare','setup',['heat','heal']);
 add('heal','回復の残響','🔔',2,B,'以後、回復するたび敵に強制1ダメージを与える。',a=>{rule(a,'heal','force',1,'enemy')},'rare','payoff',['heal','force','rule']);
 add('heal','手札の献血','🩸',1,S,'手札を2枚捨て、捨てた枚数×5回復する。',a=>{heal(a,toss(a,2)*5)},'rare','payoff',['discard','heal']);
 add('heal','第二の心臓','💗',3,R,'以後、ターン開始時にHPを2回復する。',a=>{rule(a,'start','heal',2)},'rare','setup',['rule','heal']);
 add('heal','罪の浄化','✨',2,S,'罪を最大6消費し、消費量×2回復する（最大12）。',a=>{heal(a,spend(a,'sin',6)*2)},'rare','payoff',['sin','heal']);
 add('heal','血の結晶','🔴',2,D,'HPを3支払い（1は残る）、盾8を得る。',a=>{payLife(a,3);gain(a,'shield',8)},'rare','support',['blood','shield']);
 add('heal','静かな繭','🕸️',2,D,'HPを5回復し、軽減10%を得る。',a=>{heal(a,5);gain(a,'resist',10)},'rare','support',['heal','resist']);
 add('heal','瀕死の余熱','🌅',3,S,'HPが最大の3分の1以下なら最大HPの半分を回復し、熱2を得る。それ以外は何も起きない。',a=>{if(a.hp<=Math.floor(a.max/3)){heal(a,half(a.max));gain(a,'heat',2)}},'rare','payoff',['heal','heat']);

 // ---- epic 22 (cost 2-5) ----
 add('heal','不滅の鼓動','💓',3,R,'以後、ターン開始時にHPを3回復。回復するたび盾2を得る。',a=>{rule(a,'start','heal',3);rule(a,'heal','shield',2)},'epic','setup',['rule','heal','shield']);
 add('heal','毒の反転','🌀',3,S,'自分の毒を最大8消費し、消費量の半分（切り捨て）を敵の毒として与える。消費量と同じHPを回復する。',(a,b)=>{const n=spend(a,'poison',8);gain(b,'poison',half(n));heal(a,n)},'epic','payoff',['poison','heal']);
 add('heal','熱の大釜','🍲',3,S,'熱を最大6消費し、消費量×2の強制ダメージ（最大12）。消費量と同じHPを回復する。',(a,b)=>{const n=spend(a,'heat',6);force(b,n*2);heal(a,n)},'epic','payoff',['heat','force','heal']);
 add('heal','予兆の神託','🔮',3,S,'予兆を最大6消費し、消費量と同じHPを回復する。消費量の半分（切り捨て）だけ引く。',a=>{const n=spend(a,'omen',6);heal(a,n);draw(a,half(n))},'epic','payoff',['omen','heal','draw']);
 add('heal','最大の帰還','🏠',4,X,'最大HP+8し、HPを全回復する。',a=>{growMax(a,8,false);heal(a,a.max-a.hp)},'epic','setup',['hp','heal']);
 add('heal','満月の癒し','🌕',3,X,'HPが最大なら最大HP+10。そうでなければHPを全回復し、盾6を得る。',a=>{if(full(a))growMax(a,10,false);else{heal(a,a.max-a.hp);gain(a,'shield',6)}},'epic','setup',['hp','heal','shield']);
 add('heal','ひとしずくの流血','🩸',2,S,'HPの3分の1（最大20）を支払い、支払量×2回復する。',a=>{const paid=payLife(a,cap(Math.floor(a.hp/3),20));heal(a,paid*2)},'epic','payoff',['blood','heal']);
 add('heal','反発する血','🩸',2,R,'以後、被ダメージのたび敵に毒2を与える。HPを2回復する。',(a,b)=>{rule(a,'hurt','poison',2,'enemy');heal(a,2)},'epic','setup',['rule','poison','heal']);
 add('heal','再生の断罪','⚖️',4,A,'敵に罪2を刻み、神罰（基礎5）。神罰で与えた量の半分回復する。',(a,b)=>{gain(b,'sin',2);const d=smite(a,b,5,2);heal(a,half(d))},'epic','payoff',['sin','smite','heal']);
 add('heal','聖なる返礼','🙏',3,A,'敵の罪を最大10消費し、消費量の強制ダメージを与える。消費量と同じHPを回復する。',(a,b)=>{const n=spend(b,'sin',10);force(b,n);heal(a,n)},'epic','payoff',['sin','force','heal']);
 add('heal','熱血の流行','🔥',2,S,'熱3を得て、HPを4回復する。HPが最大なら盾3も得る。',a=>{gain(a,'heat',3);heal(a,4);if(full(a))gain(a,'shield',3)},'epic','setup',['heat','heal','shield']);
 add('heal','生贄の聖域','🕍',4,X,'召喚体を最大4生贄にし、生贄1体につきHP5回復と盾2を得る。',a=>{const n=spend(a,'minions',4);heal(a,n*5);gain(a,'shield',n*2)},'epic','payoff',['minions','heal','shield']);
 add('heal','補充の神経','🧠',3,S,'捨て札から最大2枚回収する。回収1枚につきHPを3回復する。',a=>{const n=recover(a,2);heal(a,n*3)},'epic','support',['discard','heal']);
 add('heal','借金の治癒・改','📕',2,R,'借金を3得て、HPを8回復する。',a=>{gain(a,'debt',3);heal(a,8)},'epic','setup',['debt','heal']);
 add('heal','毒と熱の混成','⚗️',3,S,'毒と熱をそれぞれ最大3消費し、合計×2回復する（最大12）。',a=>{const n=spend(a,'poison',3)+spend(a,'heat',3);heal(a,n*2)},'epic','payoff',['poison','heat','heal']);
 add('heal','熱の凍結・改','❄️',3,S,'熱を最大5消費し、消費量を敵の凍結にする。消費量×2回復する。',(a,b)=>{const n=spend(a,'heat',5);gain(b,'frost',n);heal(a,n*2)},'epic','payoff',['heat','frost','heal']);
 add('heal','回復の変換器','🔄',4,R,'以後、回復するたび敵に毒2を与える。HPを3回復する。',(a,b)=>{rule(a,'heal','poison',2,'enemy');heal(a,3)},'epic','setup',['rule','poison','heal']);
 add('heal','盾の聖域・改','🧱',4,D,'盾10を得る。以後、ターン終了時に盾2を得る。',a=>{gain(a,'shield',10);rule(a,'end','shield',2)},'epic','support',['shield','rule']);
 add('heal','最大を越えて','⏫',5,X,'最大HP+15し、HPを全回復する。最大HPの10%（切り捨て）の盾を得る。',a=>{growMax(a,15,false);heal(a,a.max-a.hp);gain(a,'shield',Math.floor(a.max/10))},'epic','setup',['hp','heal','shield']);
 add('heal','呪縛の吸収','🪝',4,S,'敵の毒を最大8吸い、吸った量×2回復する（最大16）。',(a,b)=>{heal(a,spend(b,'poison',8)*2)},'epic','payoff',['poison','heal']);
 add('heal','救護の大号令','📯',5,S,'獣2体を召喚し、HPを6回復する。',a=>{summon(a,'beast',2);heal(a,6)},'epic','setup',['summon','heal']);
 add('heal','不死の一服','🧪',5,X,'毒を最大10消費し消費量×3回復。熱を最大10消費し消費量×2回復する。',a=>{heal(a,spend(a,'poison',10)*3+spend(a,'heat',10)*2)},'epic','payoff',['poison','heat','heal']);

 // ---- legend 18 (cost 3-8) ----
 add('heal','不死の循環','♾️',6,X,'HPを全回復。以後、ターン開始時にHPを自分の毒×2回復する（1〜10）。',a=>{heal(a,a.max-a.hp);rule(a,'start','heal',Math.max(1,cap(a.poison*2,10)))},'legend','payoff',['poison','heal','rule']);
 add('heal','血と熱の錬金','⚗️',5,S,'熱を最大10消費し、消費量×2回復。毒を最大10消費し、消費量×2の強制ダメージ（最大20）。',(a,b)=>{heal(a,spend(a,'heat',10)*2);force(b,spend(a,'poison',10)*2)},'legend','payoff',['heat','poison','heal','force']);
 add('heal','盾の転写','📜',4,S,'HPを全回復。盾を最大10消費し、消費量の半分（切り捨て）を敵に強制ダメージとして与える。',(a,b)=>{heal(a,a.max-a.hp);force(b,half(spend(a,'shield',10)))},'legend','payoff',['shield','heal','force']);
 add('heal','最大HPの祝福','🎉',6,X,'最大HPを15%（切り捨て、最大30）増やし、増えた分だけ現在HPも増やす。',a=>{growMax(a,cap(Math.floor(a.max*0.15),30))},'legend','setup',['hp','heal']);
 add('heal','脈打つ呪血','🩸',4,A,'HPを最大10支払い（1は残る）、支払量×2の固定ダメージ（最大20）。支払量と同じHPを回復する。',(a,b)=>{const p=payLife(a,10);force(b,p*2);heal(a,p)},'legend','payoff',['blood','force','heal']);
 add('heal','予兆の大神殿','🏛️',7,X,'予兆を最大12消費し、消費量×4回復（最大48）。消費量と同じ盾を得る。',a=>{const n=spend(a,'omen',12);heal(a,n*4);gain(a,'shield',n)},'legend','payoff',['omen','heal','shield']);
 add('heal','熱の天火','🌋',6,A,'熱を最大12消費し、消費量×3の強制ダメージ（最大36）。消費量×2回復する。',(a,b)=>{const n=spend(a,'heat',12);force(b,n*3);heal(a,n*2)},'legend','payoff',['heat','force','heal']);
 add('heal','不滅の守護','🛡️',5,D,'盾12を得る。以後、被ダメージのたび盾2を得る。',a=>{gain(a,'shield',12);rule(a,'hurt','shield',2)},'legend','support',['shield','rule']);
 add('heal','霊獣の大群','🐾',7,S,'獣3体と精霊2体を召喚し、HPを8回復する。',a=>{summon(a,'beast',3);summon(a,'spirit',2);heal(a,8)},'legend','setup',['summon','heal']);
 add('heal','神殺しの聖水','💧',5,S,'敵の罪を最大8奪い、奪った量×3回復（最大24）。奪った量と同じ盾を得る。',(a,b)=>{const n=spend(b,'sin',8);heal(a,n*3);gain(a,'shield',n)},'legend','payoff',['sin','heal','shield']);
 add('heal','腐食の奇跡','☣️',6,S,'敵に毒10を与え、HPを10回復する。',(a,b)=>{gain(b,'poison',10);heal(a,10)},'legend','setup',['poison','heal']);
 add('heal','生命の決算','🧾',4,S,'借金を最大10返済し、返済量×2回復する（最大20）。',a=>{heal(a,spend(a,'debt',10)*2)},'legend','payoff',['debt','heal']);
 add('heal','回復の王国','👑',8,R,'以後、回復するたび敵に強制2ダメージを与え、自分に盾2を得る。',(a,b)=>{rule(a,'heal','force',2,'enemy');rule(a,'heal','shield',2)},'legend','setup',['rule','heal','force','shield']);
 add('heal','神罰の治癒','⚡',7,A,'神罰（基礎8）を与え、与えた量と同じHPを回復する（最大20）。',(a,b)=>{const d=smite(a,b,8,2);heal(a,cap(d,20))},'legend','payoff',['smite','heal']);
 add('heal','死の淵の逆転','🌅',6,S,'HPが最大の4分の1以下なら最大HP+10して全回復。そうでなければHPを4支払い、6回復する。',a=>{if(a.hp<=Math.floor(a.max/4)){growMax(a,10,false);heal(a,a.max-a.hp)}else{payLife(a,4);heal(a,6)}},'legend','payoff',['hp','heal']);
 add('heal','寿命の貸付','📑',3,S,'借金6を負う。最大HP+6（現在HPも同量増える）。',a=>{gain(a,'debt',6);growMax(a,6)},'legend','setup',['debt','hp']);
 add('heal','慈愛の反撃','🌸',5,D,'盾6を得る。以後、被ダメージのたび敵に強制3ダメージを与える。',(a,b)=>{gain(a,'shield',6);rule(a,'hurt','force',3,'enemy')},'legend','setup',['shield','rule','force']);
 add('heal','大きな手当て','🩹',4,X,'HPの差分の半分（切り捨て）を回復し、残りの差分を盾にする（盾は最大20）。',a=>{const miss=a.max-a.hp;heal(a,half(miss));gain(a,'shield',cap(miss-half(miss),20))},'legend','payoff',['heal','shield']);

 // ---- mythic 5 (cost 8-12, LR) ----
 add('heal','聖母の大治癒','🌟',10,X,'最大HP+30し、HPを全回復。盾20を得る。以後、ターン開始時にHP10回復する。',a=>{growMax(a,30,false);heal(a,a.max-a.hp);gain(a,'shield',20);rule(a,'start','heal',10)},'mythic','payoff',['hp','heal','shield','rule']);
 add('heal','不滅の大王','👑',12,X,'最大HP+40し、HPを全回復。以後、回復するたび敵に強制3ダメージを与える。',(a,b)=>{growMax(a,40,false);heal(a,a.max-a.hp);rule(a,'heal','force',3,'enemy')},'mythic','payoff',['hp','heal','force','rule']);
 add('heal','生命の大河','🌊',9,S,'毒・熱・予兆をそれぞれ最大15消費し、合計×2回復する（最大90）。',a=>{const n=spend(a,'poison',15)+spend(a,'heat',15)+spend(a,'omen',15);heal(a,n*2)},'mythic','payoff',['poison','heat','omen','heal']);
 add('heal','神殺しの癒し','⚔️',11,A,'敵の罪を最大20消費し、消費量×3の強制ダメージ（最大60）。与えた量と同じHPを回復する（最大60）。',(a,b)=>{const d=force(b,spend(b,'sin',20)*3);heal(a,cap(d,60))},'mythic','payoff',['sin','force','heal']);
 add('heal','万象の再生','🌍',8,X,'HPを全回復。以後、ターン開始時にHP6回復。熱を最大12消費し、消費量×2回復する。',a=>{heal(a,a.max-a.hp);rule(a,'start','heal',6);heal(a,spend(a,'heat',12)*2)},'mythic','payoff',['heal','heat','rule']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
