/* 百花繚乱篇 cards-w-fiend-3 (邪神 / 終盤の切り札・降臨・召喚と大技): 100 cards.
 * 構成: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5. 種別は A S D B X のみ（U は使わない）。
 * 焦点: 降臨（眷属の大量召喚と同時の追撃）、罪・負債・毒・熱・盾の全消費による強制ダメージ、
 *       最大HPを伸ばしながら殴る大技。自傷（HP支払い）と罪は燃料として攻撃・盾・成長へ変換する。
 * 使う関数は CONTRACT.md の既存ヘルパーのみ（summon / summonCount / spend / gain / payLife / growMax / hit / force / heal）。
 * 可変値はすべて Math.min で上限を設け、説明文に上限を書く。再帰・新状態フィールド・直接代入は無し。
 * 数値は下書き値（最終調整は PM）。
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave','fiend',...tags],edition:'wave'});
 };

 // ---- normal 28 (cost 0–3) ----
 add('fiend','子鬼の囁き','🧌',0,S,'不死者1体を召喚。自分に罪1。',(a,b)=>{summon(a,'undead',1);gain(a,'sin',1);},'normal','setup',['summon','sin']);
 add('fiend','灰色の供物','🪨',1,S,'自分のHPを1支払う（1は残る）。幻獣1体を召喚。',(a,b)=>{payLife(a,1);summon(a,'beast',1);},'normal','setup',['lifecost','summon']);
 add('fiend','鈍い槍の一閃','🗡️',1,A,'敵に4ダメージ。自分の罪が3以上なら+2ダメージ。',(a,b)=>{hit(a,b,4+(a.sin>=3?2:0));},'normal','setup',['sin','attack']);
 add('fiend','墓穴の掘削','⛏️',2,S,'不死者2体を召喚。敵に負債2。',(a,b)=>{summon(a,'undead',2);gain(b,'debt',2);},'normal','setup',['summon','debt']);
 add('fiend','罪の種火','🔥',1,X,'自分に罪2。敵に毒1。',(a,b)=>{gain(a,'sin',2);gain(b,'poison',1);},'normal','setup',['sin','poison']);
 add('blood','血の供え','🩸',0,S,'自分のHPを2支払う（1は残る）。払った量と同じ罪を自分に得る。',(a,b)=>{const p=payLife(a,2);gain(a,'sin',p);},'normal','setup',['lifecost','sin']);
 add('fiend','骨の盾・改','🦴',2,D,'不死者1体を召喚。自分の眷属の不死者1体につき盾3（不死者は最大3体で9）。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',Math.min(summonCount(a,'undead'),3)*3);},'normal','setup',['summon','shield']);
 add('fiend','石像の番人','🗿',2,D,'機械兵2体を召喚。盾4。',(a,b)=>{summon(a,'machine',2);gain(a,'shield',4);},'normal','setup',['summon','shield']);
 add('poison','黒い寄生','🪱',1,S,'敵に毒3。自分に罪1。',(a,b)=>{gain(b,'poison',3);gain(a,'sin',1);},'normal','setup',['poison','sin']);
 add('fiend','鎖の咆哮','⛓️',2,A,'幻獣1体を召喚。敵に脆弱1と3ダメージ。',(a,b)=>{summon(a,'beast',1);gain(b,'vuln',1);hit(a,b,3);},'normal','setup',['summon','vuln','attack']);
 add('debt','薄闇の契約','📜',3,S,'敵に負債4。自分の罪を2消費する。',(a,b)=>{gain(b,'debt',4);spend(a,'sin',2);},'normal','setup',['debt','sin']);
 add('fiend','竜の卵殻','🥚',3,D,'竜1体を召喚。装甲2。',(a,b)=>{summon(a,'dragon',1);gain(a,'armor',2);},'normal','setup',['summon','armor']);
 add('fiend','冥府の清算','⚖️',2,X,'敵の罪を全て消費し、消費量の半分（最大10）を自分の盾にする。',(a,b)=>{const s=spend(b,'sin',b.sin);gain(a,'shield',Math.min(Math.floor(s/2),10));},'normal','support',['sin','shield']);
 add('blood','血濡れの祈り','🙏',1,S,'自分のHPを3支払う（1は残る）。払った量だけ攻撃力+（最大10）。',(a,b)=>{const p=payLife(a,3);gain(a,'power',Math.min(p,10));},'normal','setup',['lifecost','power']);
 add('fiend','罪人の矢','🏹',2,A,'自分に罪2を積む。敵に自分の罪ダメージ（最大10）。',(a,b)=>{gain(a,'sin',2);hit(a,b,Math.min(a.sin,10));},'normal','setup',['sin','attack']);
 add('poison','毒の供宴','🍷',2,S,'自分の毒を全て消費し、消費量×2のHP回復（最大20）。',(a,b)=>{const p=spend(a,'poison',a.poison);heal(a,Math.min(p*2,20));},'normal','support',['poison','heal']);
 add('fiend','凍える眷属','❄️',2,S,'精霊1体を召喚。敵に凍結2。',(a,b)=>{summon(a,'spirit',1);gain(b,'frost',2);},'normal','setup',['summon','frost']);
 add('fiend','負の火花','✨',0,A,'自分の罪1につき1ダメージ（最大4）。',(a,b)=>{hit(a,b,Math.min(a.sin,4));},'normal','setup',['sin','attack']);
 add('heat','熱した鉄','♨️',1,B,'自分に熱2。攻撃力+1。',(a,b)=>{gain(a,'heat',2);gain(a,'power',1);},'normal','setup',['heat','power']);
 add('shield','祭壇の石','🪨',3,D,'自分の罪を全て消費し、消費量の半分（最大12）を盾にする。',(a,b)=>{const s=spend(a,'sin',a.sin);gain(a,'shield',Math.min(Math.floor(s/2),12));},'normal','support',['sin','shield']);
 add('fiend','幼き魔竜の呼び声','🦖',3,S,'竜1体を召喚。自分のHPを2支払う（1は残る）。敵に毒2。',(a,b)=>{summon(a,'dragon',1);payLife(a,2);gain(b,'poison',2);},'normal','setup',['summon','lifecost','poison']);
 add('fiend','呪われた大地','🌋',1,X,'敵に負債1と毒1。自分に罪1。',(a,b)=>{gain(b,'debt',1);gain(b,'poison',1);gain(a,'sin',1);},'normal','setup',['debt','poison','sin']);
 add('fiend','生贄の鐘・改','🔔',2,S,'幻獣2体を召喚。自分のHPを2支払う（1は残る）。',(a,b)=>{summon(a,'beast',2);payLife(a,2);},'normal','setup',['summon','lifecost']);
 add('fiend','亡者の手招き','🫳',1,A,'不死者1体を召喚。3ダメージ。',(a,b)=>{summon(a,'undead',1);hit(a,b,3);},'normal','setup',['summon','attack']);
 add('fiend','腐食の水','💧',2,S,'敵の盾を2消費。敵に毒2。',(a,b)=>{spend(b,'shield',2);gain(b,'poison',2);},'normal','support',['shield','poison']);
 add('fiend','罪の重石','⚓',3,D,'自分の罪×2の盾（最大12）。',(a,b)=>{gain(a,'shield',Math.min(a.sin*2,12));},'normal','support',['sin','shield']);
 add('blood','呪いの薪','🪵',0,B,'自分の罪を1消費し、攻撃力+3。',(a,b)=>{spend(a,'sin',1);gain(a,'power',3);},'normal','setup',['sin','power']);
 add('heal','墓標の献身','🪦',2,S,'不死者1体を召喚。自分のHPを1支払う（1は残る）。HP3回復。',(a,b)=>{summon(a,'undead',1);payLife(a,1);heal(a,3);},'normal','setup',['summon','heal']);

 // ---- rare 27 (cost 0–4) ----
 add('fiend','眷属の号令','📯',3,S,'精霊2体・幻獣2体を召喚。自分に罪2。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);gain(a,'sin',2);},'rare','setup',['summon','sin']);
 add('fiend','幽冥の二重召喚','👥',4,S,'不死者2体・機械兵2体を召喚。敵に負債2。',(a,b)=>{summon(a,'undead',2);summon(a,'machine',2);gain(b,'debt',2);},'rare','setup',['summon','debt']);
 add('fiend','降臨の前触れ','🌄',3,D,'竜1体を召喚。眷属の総数1体につき盾2（最大12体で24）。',(a,b)=>{summon(a,'dragon',1);gain(a,'shield',Math.min(summonCount(a),12)*2);},'rare','payoff',['summon','shield']);
 add('fiend','罪の生贄台','🩸',2,S,'自分の罪を全て消費し、消費量の半分（最大10）の固定ダメージ。',(a,b)=>{const s=spend(a,'sin',a.sin);force(b,Math.min(Math.floor(s/2),10));},'rare','payoff',['sin','force']);
 add('debt','負債の刃','💰',3,A,'自分の負債を最大10消費し、消費量×2の攻撃（最大20）。',(a,b)=>{const d=spend(a,'debt',10);hit(a,b,Math.min(d*2,20));},'rare','payoff',['debt','attack']);
 add('blood','血の杯・改','🍶',2,S,'自分のHPを最大10支払う（1は残る）。払った量だけ最大HPを増やす（回復はしない）。',(a,b)=>{const p=payLife(a,10);growMax(a,p,false);},'rare','payoff',['lifecost','maxhp']);
 add('shield','眷属の血盟','🤝',2,D,'自分のHPを最大8支払う（1は残る）。払った量×2の盾（最大16）。',(a,b)=>{const p=payLife(a,8);gain(a,'shield',Math.min(p*2,16));},'rare','setup',['lifecost','shield']);
 add('poison','毒喰らいの大釜','♨️',4,S,'敵の毒を全て消費し、消費量×2の固定ダメージ（最大30）。消費量の半分（最大10）だけ自分のHPを回復。',(a,b)=>{const p=spend(b,'poison',b.poison);force(b,Math.min(p*2,30));heal(a,Math.min(Math.floor(p/2),10));},'rare','payoff',['poison','force','heal']);
 add('fiend','不死の盟約','💀',3,D,'不死者3体を召喚。不死者1体につき盾4（最大12体で48）。',(a,b)=>{summon(a,'undead',3);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*4);},'rare','payoff',['summon','shield']);
 add('fiend','大地の咆哮','🐗',4,A,'幻獣3体を召喚。幻獣1体につき2ダメージ（最大12体で24）。',(a,b)=>{summon(a,'beast',3);hit(a,b,Math.min(summonCount(a,'beast'),12)*2);},'rare','payoff',['summon','attack']);
 add('fiend','罪重の一撃','⚒️',2,A,'自分に罪2を積む。敵に自分の罪×2ダメージ（最大24）。',(a,b)=>{gain(a,'sin',2);hit(a,b,Math.min(a.sin*2,24));},'rare','payoff',['sin','attack']);
 add('heat','熱の大鍛錬','🔥',3,B,'自分の熱を全て消費し、消費量×2の攻撃力（最大20）。',(a,b)=>{const h=spend(a,'heat',a.heat);gain(a,'power',Math.min(h*2,20));},'rare','payoff',['heat','power']);
 add('fiend','竜炎の咆哮','🐉',3,A,'竜1体を召喚。敵の盾を全て消費し、5ダメージ。',(a,b)=>{summon(a,'dragon',1);spend(b,'shield',b.shield);hit(a,b,5);},'rare','setup',['summon','shield','attack']);
 add('fiend','亡者の宴','🍖',3,S,'不死者2体を召喚。自分の罪を全て消費し、消費量だけHP回復（最大24）。',(a,b)=>{summon(a,'undead',2);const s=spend(a,'sin',a.sin);heal(a,Math.min(s,24));},'rare','payoff',['summon','sin','heal']);
 add('fiend','盟約の縛鎖','🔗',2,X,'敵の罪を最大5消費し、消費量と同じ罪を自分に得る。',(a,b)=>{const s=spend(b,'sin',5);gain(a,'sin',s);},'rare','support',['sin']);
 add('fiend','機甲の鼓動','⚙️',3,D,'機械兵3体を召喚。装甲3。',(a,b)=>{summon(a,'machine',3);gain(a,'armor',3);},'rare','setup',['summon','armor']);
 add('fiend','幻獣の大号','📣',4,S,'幻獣2体を召喚。眷属の総数1体につき固定2ダメージ（最大12体で24）。',(a,b)=>{summon(a,'beast',2);force(b,Math.min(summonCount(a),12)*2);},'rare','payoff',['summon','force']);
 add('fiend','罪喰いの蛇','🐍',2,A,'敵に毒2。自分の罪を2消費し、消費量×2の攻撃（最大8）。',(a,b)=>{gain(b,'poison',2);const s=spend(a,'sin',2);hit(a,b,Math.min(s*2,8));},'rare','setup',['poison','sin','attack']);
 add('fiend','精霊の祝福','🌟',2,D,'精霊2体を召喚。HP4回復。',(a,b)=>{summon(a,'spirit',2);heal(a,4);},'rare','setup',['summon','heal']);
 add('fiend','深淵の供犠','🕳️',3,S,'自分のHPを最大12支払う（1は残る）。払った量だけ不死者を召喚（最大12体）。',(a,b)=>{const p=payLife(a,12);summon(a,'undead',p);},'rare','payoff',['lifecost','summon']);
 add('fiend','反転の鎧','🪞',2,D,'自分に反射3。自分に罪1。',(a,b)=>{gain(a,'reflect',3);gain(a,'sin',1);},'rare','setup',['reflect','sin']);
 add('fiend','悲嘆の杭','📍',1,A,'敵に毒1と脆弱1。自分に罪1。3ダメージ。',(a,b)=>{gain(b,'poison',1);gain(b,'vuln',1);gain(a,'sin',1);hit(a,b,3);},'rare','setup',['poison','vuln','sin','attack']);
 add('blood','血煙の舞','🌫️',3,A,'自分のHPを3支払う（1は残る）。払った量×2ダメージ（最大18）。',(a,b)=>{const p=payLife(a,3);hit(a,b,Math.min(p*2,18));},'rare','payoff',['lifecost','attack']);
 add('shield','盾砕きの鉄槌','🔨',4,A,'敵の盾を全て消費し、消費量の半分（最大15）を加えた5ダメージ。',(a,b)=>{hit(a,b,5+Math.min(Math.floor(spend(b,'shield',b.shield)/2),15));},'rare','payoff',['shield','attack']);
 add('fiend','冥火の杖','🪄',1,S,'自分の罪を全て消費し、消費量の固定ダメージ（最大15）。',(a,b)=>{const s=spend(a,'sin',a.sin);force(b,Math.min(s,15));},'rare','setup',['sin','force']);
 add('fiend','不死の契り','📿',2,S,'不死者1体を召喚。敵に凍結2。自分に盾2。',(a,b)=>{summon(a,'undead',1);gain(b,'frost',2);gain(a,'shield',2);},'rare','setup',['summon','frost','shield']);
 add('fiend','呪縛の影','🌘',4,X,'敵の毒・負債・罪をそれぞれ最大5消費し、消費量の合計と同じ盾を得る。',(a,b)=>{const t=spend(b,'poison',5)+spend(b,'debt',5)+spend(b,'sin',5);gain(a,'shield',t);},'rare','support',['poison','debt','sin','shield']);

 // ---- epic 22 (cost 1–6) ----
 add('fiend','深淵の大行進','🌊',5,S,'不死者4体・幻獣4体を召喚。敵に負債5。',(a,b)=>{summon(a,'undead',4);summon(a,'beast',4);gain(b,'debt',5);},'epic','payoff',['summon','debt']);
 add('fiend','竜王の降臨・改','🐲',6,S,'竜3体を召喚。自分の罪を最大40消費し、消費量×2の固定ダメージ（最大80）。',(a,b)=>{summon(a,'dragon',3);const s=spend(a,'sin',40);force(b,Math.min(s,40)*2);},'epic','payoff',['summon','sin','force']);
 add('fiend','眷属の蹂躙','🐾',5,A,'幻獣3体を召喚。眷属の総数1体につき3ダメージ（最大12体で36）。',(a,b)=>{summon(a,'beast',3);hit(a,b,Math.min(summonCount(a),12)*3);},'epic','payoff',['summon','attack']);
 add('blood','血肉の成長','🩸',6,A,'自分のHPを最大30支払う（1は残る）。払った量だけ最大HPを増やし（回復はしない）、同じ量の固定ダメージ。',(a,b)=>{const p=payLife(a,30);growMax(a,p,false);force(b,p);},'epic','payoff',['lifecost','maxhp','force']);
 add('fiend','罪の大祭壇','🕍',4,S,'自分の罪を最大100消費し、消費量の半分（最大50）の固定ダメージと同量の盾（最大50）。',(a,b)=>{const s=spend(a,'sin',100);force(b,Math.min(Math.floor(s/2),50));gain(a,'shield',Math.min(Math.floor(s/2),50));},'epic','payoff',['sin','force','shield']);
 add('debt','負債の雪崩','🏔️',4,A,'敵の負債を全て消費し、消費量×3の攻撃（最大45）。',(a,b)=>{hit(a,b,Math.min(spend(b,'debt',b.debt)*3,45));},'epic','payoff',['debt','attack']);
 add('blood','最後の血印','🩸',3,A,'自分のHPの半分（切り捨て）を支払う（1は残る）。払った量×2の固定ダメージ（最大100）。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));force(b,Math.min(p*2,100));},'epic','payoff',['lifecost','force']);
 add('fiend','幼竜の大群','🦕',4,S,'竜3体を召喚。敵に毒4。',(a,b)=>{summon(a,'dragon',3);gain(b,'poison',4);},'epic','payoff',['summon','poison']);
 add('fiend','双頭の冥犬','🐕',3,D,'幻獣2体を召喚。幻獣1体につき盾3（最大12体で36）。',(a,b)=>{summon(a,'beast',2);gain(a,'shield',Math.min(summonCount(a,'beast'),12)*3);},'epic','payoff',['summon','shield']);
 add('fiend','罪の大洪水','🌊',5,X,'自分に罪10を積む。敵に自分の罪の半分（最大20）と同じ罪を与える。',(a,b)=>{gain(a,'sin',10);gain(b,'sin',Math.min(Math.floor(a.sin/2),20));},'epic','payoff',['sin']);
 add('fiend','鉄の堡塁','🏰',4,D,'機械兵4体を召喚。機械兵1体につき盾4（最大12体で48）。',(a,b)=>{summon(a,'machine',4);gain(a,'shield',Math.min(summonCount(a,'machine'),12)*4);},'epic','payoff',['summon','shield']);
 add('fiend','不死の宴会','🍷',3,X,'不死者3体を召喚。不死者1体につきHP2回復（最大12体で24）。自分に罪3。',(a,b)=>{summon(a,'undead',3);heal(a,Math.min(summonCount(a,'undead'),12)*2);gain(a,'sin',3);},'epic','payoff',['summon','heal','sin']);
 add('shield','精霊の降神','✨',5,S,'精霊4体を召喚。自分の盾を最大50消費し、消費量×2の固定ダメージ（最大100）。',(a,b)=>{summon(a,'spirit',4);const s=spend(a,'shield',50);force(b,Math.min(s*2,100));},'epic','payoff',['summon','shield','force']);
 add('debt','冥府の大鐘','🔔',3,B,'自分の負債を全て消費し、消費量×3の攻撃力（最大60）。',(a,b)=>{const d=spend(a,'debt',a.debt);gain(a,'power',Math.min(d*3,60));},'epic','payoff',['debt','power']);
 add('poison','腐毒の大渦','🌀',4,A,'敵の毒を全て消費し、消費量の攻撃（最大60）。',(a,b)=>{hit(a,b,Math.min(spend(b,'poison',b.poison),60));},'epic','payoff',['poison','attack']);
 add('blood','血潮の祭司','⛪',2,D,'自分のHPを最大10支払う（1は残る）。払った量×3の盾（最大30）。',(a,b)=>{const p=payLife(a,10);gain(a,'shield',Math.min(p*3,30));},'epic','setup',['lifecost','shield']);
 add('fiend','滅びの眷族','🐺',3,A,'不死者1体を召喚。不死者の総数1体につき5ダメージ（最大6体で30）。',(a,b)=>{summon(a,'undead',1);hit(a,b,Math.min(summonCount(a,'undead'),6)*5);},'epic','payoff',['summon','attack']);
 add('fiend','大魔竜の咆哮','🐉',5,A,'竜2体を召喚。竜1体につき固定4ダメージ（最大12体で48）。',(a,b)=>{summon(a,'dragon',2);force(b,Math.min(summonCount(a,'dragon'),12)*4);},'epic','payoff',['summon','force']);
 add('fiend','罪の蛇毒','☣️',4,X,'敵の罪を全て消費し、消費量の半分（最大30）を敵に毒として与える。',(a,b)=>{const s=spend(b,'sin',b.sin);gain(b,'poison',Math.min(Math.floor(s/2),30));},'epic','support',['sin','poison']);
 add('fiend','罪の灯籠','🏮',3,B,'自分の罪を最大20消費し、消費量だけ最大HPを増やす（回復はしない）。',(a,b)=>{growMax(a,spend(a,'sin',20),false);},'epic','payoff',['sin','maxhp']);
 add('heat','獄炎の大蛇','🐍',5,A,'自分の熱を全て消費し、消費量×3の攻撃（最大60）。',(a,b)=>{hit(a,b,Math.min(spend(a,'heat',a.heat)*3,60));},'epic','payoff',['heat','attack']);
 add('shield','呪われし城壁','🏯',5,D,'機械兵3体を召喚。装甲5。自分の罪×2の盾（最大20）。',(a,b)=>{summon(a,'machine',3);gain(a,'armor',5);gain(a,'shield',Math.min(a.sin*2,20));},'epic','payoff',['summon','armor','shield']);

 // ---- legend(UR) 18 (cost 3–9) ----
 add('fiend','五眷の大聖堂','⛩️',9,S,'精霊・幻獣・竜・不死者・機械兵を各2体召喚。HP8回復。自分に罪3。',(a,b)=>{for(const r of ['spirit','beast','dragon','undead','machine'])summon(a,r,2);heal(a,8);gain(a,'sin',3);},'legend','payoff',['summon','heal','sin']);
 add('shield','不死の大聖堂','⛪',7,D,'不死者5体を召喚。不死者1体につき盾6（最大12体で72）。',(a,b)=>{summon(a,'undead',5);gain(a,'shield',Math.min(summonCount(a,'undead'),12)*6);},'legend','payoff',['summon','shield']);
 add('heal','鮮血の大聖餐','🍷',6,S,'自分の盾を最大40消費し、消費量だけHP回復。その後、自分のHPを10支払う（1は残る）。',(a,b)=>{const s=spend(a,'shield',40);heal(a,s);payLife(a,10);},'legend','payoff',['shield','heal','lifecost']);
 add('fiend','眷属の大行軍','🪖',8,S,'幻獣・不死者・機械兵を各4体召喚。眷属の総数1体につき固定2ダメージ（最大12体で24）。',(a,b)=>{summon(a,'beast',4);summon(a,'undead',4);summon(a,'machine',4);force(b,Math.min(summonCount(a),12)*2);},'legend','payoff',['summon','force']);
 add('fiend','罪人の審判台','⚖️',8,A,'敵の罪を最大30消費し、消費量×3の固定ダメージ（最大90）。自分の罪を半分（端数切り捨て）にする。',(a,b)=>{const s=spend(b,'sin',30);force(b,s*3);spend(a,'sin',Math.ceil(a.sin/2));},'legend','payoff',['sin','force']);
 add('fiend','最大HPの成長','📈',7,A,'自分の最大HPを+30（回復はしない）。増えた量と同じ攻撃（最大30）。',(a,b)=>{hit(a,b,growMax(a,30,false));},'legend','payoff',['maxhp','attack']);
 add('poison','邪神の大聖餐','🍖',6,S,'自分の毒と負債を全て消費し、合計×2のHP回復（最大60）。',(a,b)=>{const t=spend(a,'poison',a.poison)+spend(a,'debt',a.debt);heal(a,Math.min(t*2,60));},'legend','payoff',['poison','debt','heal']);
 add('fiend','冥竜の大降臨','🐲',9,S,'竜4体を召喚。竜1体につき固定3ダメージ（最大12体で36）。自分の罪の半分（最大30）を毒として敵に与える。',(a,b)=>{summon(a,'dragon',4);force(b,Math.min(summonCount(a,'dragon'),12)*3);gain(b,'poison',Math.min(Math.floor(a.sin/2),30));},'legend','payoff',['summon','force','poison']);
 add('debt','負債の王座','👑',7,X,'敵の負債を全て消費し、消費量×4の固定ダメージ（最大100）。',(a,b)=>{force(b,Math.min(spend(b,'debt',b.debt)*4,100));},'legend','payoff',['debt','force']);
 add('heat','焦熱の大祭','🌋',7,S,'自分の熱を最大25消費し、消費量×4の固定ダメージ（最大100）。消費量の半分（切り捨て）だけHP回復。',(a,b)=>{const h=spend(a,'heat',25);force(b,Math.min(h*4,100));heal(a,Math.floor(h/2));},'legend','payoff',['heat','force','heal']);
 add('fiend','贄の竜王','🐉',8,S,'自分の眷属を全て生贄に捧げ、1体につき固定8ダメージ（最大12体で96）。',(a,b)=>{const n=spend(a,'minions',a.minions);force(b,Math.min(n,12)*8);},'legend','payoff',['sacrifice','force']);
 add('fiend','七つの禍','☠️',9,X,'自分の毒・負債・罪・熱・凍結を全て消費し、合計1につき固定2ダメージ（最大120）。',(a,b)=>{let t=0;for(const k of ['poison','debt','sin','heat','frost'])t+=spend(a,k,a[k]);force(b,Math.min(t*2,120));},'legend','payoff',['poison','debt','sin','heat','force']);
 add('shield','絶対者の天蓋','🛡️',7,D,'自分の眷属1体につき盾8（最大12体で96）。自分に罪4。',(a,b)=>{gain(a,'shield',Math.min(summonCount(a),12)*8);gain(a,'sin',4);},'legend','payoff',['shield','sin']);
 add('fiend','眷属の血盟陣','🩸',8,A,'自分の眷属を半数（切り上げ）生贄に捧げ、生贄1体につき固定6ダメージ（最大60）。',(a,b)=>{const r=spend(a,'minions',Math.ceil(a.minions/2));force(b,Math.min(r*6,60));},'legend','payoff',['sacrifice','force']);
 add('fiend','降臨の儀式','🕯️',8,S,'自分の罪を最大50消費し、消費量の盾（最大50）を得る。消費量の半分（最大25）だけ最大HPを増やす（回復はしない）。',(a,b)=>{const s=spend(a,'sin',50);gain(a,'shield',Math.min(s,50));growMax(a,Math.min(Math.floor(s/2),25),false);},'legend','payoff',['sin','shield','maxhp']);
 add('fiend','狂戦の大角','🦬',6,B,'幻獣を2体召喚。自分の幻獣1体につき攻撃力+3（最大12体で36）。',(a,b)=>{summon(a,'beast',2);gain(a,'power',Math.min(summonCount(a,'beast'),12)*3);},'legend','payoff',['summon','power']);
 add('poison','毒竜の大顎','🐲',5,A,'自分の毒を最大20消費し、消費量×2の攻撃（最大40）。消費量と同じ毒を敵に与える。',(a,b)=>{const p=spend(a,'poison',20);hit(a,b,Math.min(p*2,40));gain(b,'poison',p);},'legend','payoff',['poison','attack']);
 add('fiend','神を招く祭壇','🏛️',6,S,'精霊・不死者・竜を各2体召喚。眷属の総数1体につき盾2・HP2回復（最大12体で各24）。',(a,b)=>{summon(a,'spirit',2);summon(a,'undead',2);summon(a,'dragon',2);const n=Math.min(summonCount(a),12);gain(a,'shield',n*2);heal(a,n*2);},'legend','payoff',['summon','shield','heal']);

 // ---- mythic(LR) 5 (cost 7–12) ----
 add('fiend','万魔殿の開門','🏛️',10,S,'不死者4体・竜3体・幻獣3体を召喚。眷属の総数1体につき固定3ダメージ（最大12体で36）。自分の罪を最大30消費し、消費量の固定ダメージ。',(a,b)=>{summon(a,'undead',4);summon(a,'dragon',3);summon(a,'beast',3);force(b,Math.min(summonCount(a),12)*3);const s=spend(a,'sin',30);force(b,s);},'mythic','payoff',['summon','force','sin']);
 add('fiend','虚空の終焉','🌌',11,A,'自分のHPを最大50支払う（1は残る）。払った量×2の固定ダメージ（最大100）。払った量だけ最大HPを増やす（回復はしない）。',(a,b)=>{const p=payLife(a,50);force(b,Math.min(p*2,100));growMax(a,p,false);},'mythic','payoff',['lifecost','force','maxhp']);
 add('fiend','原初の眷属','🌱',9,S,'精霊と竜を各3体召喚。HP8回復。眷属の総数1体につき盾5（最大12体で60）。',(a,b)=>{summon(a,'spirit',3);summon(a,'dragon',3);heal(a,8);gain(a,'shield',Math.min(summonCount(a),12)*5);},'mythic','payoff',['summon','heal','shield']);
 add('shield','至高の肉体','👑',10,D,'最大HPを+50（回復はしない）。増えた量と同じ盾を得る。自分の罪1につき固定1ダメージ（最大30）。',(a,b)=>{const d=growMax(a,50,false);gain(a,'shield',d);force(b,Math.min(a.sin,30));},'mythic','payoff',['maxhp','shield','force']);
 add('fiend','天蓋の降臨','☀️',12,X,'自分の眷属の数（最大12）だけ、敵に毒と負債を与える。自分の罪を最大30消費し、消費量×2の固定ダメージ（最大60）。',(a,b)=>{const n=Math.min(summonCount(a),12);gain(b,'poison',n);gain(b,'debt',n);const s=spend(a,'sin',30);force(b,Math.min(s*2,60));},'mythic','payoff',['summon','poison','debt','force']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
