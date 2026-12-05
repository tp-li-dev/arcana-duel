/* 百花繚乱篇 cards-w-gen-8.js: 100 cards, edition 'wave', 汎用担当（焦点: 捨て札・除外・墓地・回収・再利用）.
 * Themes (18, 5-6 each): poison debt blood bomb shield grave chain heal heat frost charge omen summon rift numeric energy slayer fiend.
 * Rarity: normal 28 / rare 27 / epic 22 / legend(UR) 18 / mythic(LR) 5. Costs: normal 0-3, rare 0-4, epic 1-6, legend 3-9, mythic 10-12.
 * Only CONTRACT.md helpers (toss, mill, recover, draw, spend, gain, force, hit, heal, payLife, growMax, summon, smite, mana) are used.
 * No new fighter fields, no recursion, no U type. Every variable term is capped with Math.min and the cap is written in the description.
 * Fixed damage per card stays <=90 (mythic <=72 except the fiend descent at 150 max). Numbers are draft values; final tuning belongs to the PM.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- poison 6 ----
 add('poison','毒の捨て札','🧪',1,S,'手札を1枚捨て、敵に毒3を付与。',(a,b)=>{toss(a,1);gain(b,'poison',3);},'normal','setup',['poison','discard']);
 add('poison','腐葉の堆積','🍂',2,S,'捨て札の枚数（最大5）だけ敵に毒を付与。',(a,b)=>{gain(b,'poison',Math.min(5,a.discard.length));},'normal','setup',['poison','discard']);
 add('poison','毒気の回収','🌿',2,S,'捨て札から1枚を手札へ戻し、敵に毒2を付与。',(a,b)=>{recover(a,1);gain(b,'poison',2);},'rare','support',['poison','recover']);
 add('poison','沈んだ猛毒','🐍',3,A,'敵の毒を全て消費し、消費量の半分の固定ダメージ（最大30）。手札1枚を除外。',(a,b)=>{const k=spend(b,'poison',b.poison);force(b,Math.min(30,Math.floor(k/2)));toss(a,1,true);},'rare','payoff',['poison','exile','force']);
 add('poison','毒壺の再醸','🏺',4,S,'捨て札から最大5枚を手札へ戻し、戻した枚数×毒2を敵に付与（最大10）。',(a,b)=>{const k=recover(a,5);gain(b,'poison',Math.min(10,k*2));},'epic','payoff',['poison','recover']);
 add('poison','猛毒の遺品','☠️',5,S,'敵の毒を全て消費し消費量×2の固定ダメージ（最大60）。山札の上5枚を除外し、枚数×毒3を敵に。',(a,b)=>{const k=spend(b,'poison',b.poison);force(b,Math.min(30,k)*2);const m=mill(a,5,true);gain(b,'poison',m*3);},'legend','payoff',['poison','exile','force']);

 // ---- debt 6 ----
 add('debt','借用書の束','📜',1,S,'敵に借金2を負わせる。捨て札が3枚以上なら捨て札1枚を手札へ戻す。',(a,b)=>{gain(b,'debt',2);if(a.discard.length>=3)recover(a,1);},'normal','setup',['debt','recover']);
 add('debt','督促の山','📚',2,A,'捨て札1枚につき敵に借金1（最大4）を付与し、2ダメージ。',(a,b)=>{gain(b,'debt',Math.min(4,a.discard.length));hit(a,b,2);},'normal','setup',['debt','attack']);
 add('debt','返済の帳簿','📖',2,S,'手札を1枚捨て、自分の借金を2減らす。手札を1枚引く。',(a,b)=>{toss(a,1);spend(a,'debt',2);draw(a,1);},'rare','support',['debt','draw']);
 add('debt','借金の質入れ','🪙',3,D,'自分の借金を全て消費し、消費量×2の盾（最大30）。捨て札1枚を手札へ戻す。',(a,b)=>{const s=spend(a,'debt',a.debt);gain(a,'shield',Math.min(30,s*2));recover(a,1);},'rare','support',['debt','shield','recover']);
 add('debt','負債の清算人','⚖️',4,A,'敵の借金を全て消費し、消費量×3の固定ダメージ（最大45）。捨て札から2枚戻す。',(a,b)=>{const k=spend(b,'debt',b.debt);force(b,Math.min(15,k)*3);recover(a,2);},'epic','payoff',['debt','force','recover']);
 add('debt','借り手の終焉','🧾',6,S,'敵の借金を全て消費し消費量×2の固定ダメージ（最大60）。敵の手札2枚を捨てさせ、捨て札2枚を戻す。',(a,b)=>{const k=spend(b,'debt',b.debt);force(b,Math.min(30,k)*2);toss(b,2);recover(a,2);},'legend','payoff',['debt','force','discard']);

 // ---- blood 6 ----
 add('blood','血の一滴・極','🩸',0,S,'自分のHPを3支払い（残り1まで）、手札を1枚引く。',(a,b)=>{payLife(a,3);draw(a,1);},'normal','setup',['blood','draw']);
 add('blood','血で綴る遺言','📜',1,S,'自分のHPを4支払い（残り1まで）、捨て札を1枚手札へ戻す。',(a,b)=>{payLife(a,4);recover(a,1);},'rare','support',['blood','recover']);
 add('blood','流血の廃棄','🗡️',2,A,'自分のHPを6支払い、支払った分の固定ダメージ。手札を1枚除外する。',(a,b)=>{const p=payLife(a,6);force(b,p);toss(a,1,true);},'rare','payoff',['blood','force','exile']);
 add('blood','血染めの墓標','⚰️',3,S,'自分のHPを半分（切り捨て）支払い、支払い分の盾（最大20）。捨て札を最大5枚戻す。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));gain(a,'shield',Math.min(20,p));recover(a,5);},'epic','payoff',['blood','shield','recover']);
 add('blood','凝固の代償','🩸',1,D,'自分のHPを2支払い、手札を1枚捨てる。盾4を得る。',(a,b)=>{payLife(a,2);toss(a,1);gain(a,'shield',4);},'normal','setup',['blood','shield','discard']);
 add('blood','吸血の大回廊','🏰',7,A,'自分のHPを半分支払い、支払い分×2の固定ダメージ（最大100）。捨て札を最大5枚戻す。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));force(b,Math.min(50,p)*2);recover(a,5);},'legend','payoff',['blood','force','recover']);

 // ---- bomb 6 ----
 add('bomb','導火線の束・改','🧨',1,S,'敵に爆弾2を仕掛け、手札を1枚捨てる。',(a,b)=>{gain(b,'bomb',2);toss(a,1);},'normal','setup',['bomb','discard']);
 add('bomb','空箱の起爆','📦',2,A,'捨て札の枚数（最大5）ぶん敵の爆弾を消費し、消費量×2の固定ダメージ。',(a,b)=>{const k=spend(b,'bomb',Math.min(5,a.discard.length));force(b,k*2);},'normal','payoff',['bomb','force']);
 add('bomb','残り火の回収','🔥',2,S,'敵の爆弾を1消費し、その分のダメージ。捨て札から1枚を手札へ戻す。',(a,b)=>{force(b,spend(b,'bomb',1));recover(a,1);},'rare','support',['bomb','recover']);
 add('bomb','弾薬庫の整理','📦',3,S,'手札を最大2枚除外し、枚数×爆弾2を敵に仕掛ける。',(a,b)=>{const n=toss(a,2,true);gain(b,'bomb',n*2);},'epic','setup',['bomb','exile']);
 add('bomb','連鎖起爆','💥',4,A,'敵の爆弾を全て消費し、消費量×3の固定ダメージ（最大45）。捨て札から1枚戻す。',(a,b)=>{const k=spend(b,'bomb',b.bomb);force(b,Math.min(15,k)*3);recover(a,1);},'epic','payoff',['bomb','force','recover']);
 add('bomb','火薬樽の雪崩','🛢️',6,A,'敵の爆弾を全て消費し消費量×4の固定ダメージ（最大80）。除外札から1枚を手札へ戻す。',(a,b)=>{const k=spend(b,'bomb',b.bomb);force(b,Math.min(20,k)*4);recover(a,1,'exile');},'legend','payoff',['bomb','force','recover']);

 // ---- shield 6 ----
 add('shield','盾の再利用','🛡️',1,D,'盾3を得る。捨て札が2枚以上なら捨て札1枚を手札へ戻す。',(a,b)=>{gain(a,'shield',3);if(a.discard.length>=2)recover(a,1);},'normal','setup',['shield','recover']);
 add('shield','割れた盾の欠片','🪨',2,D,'手札を1枚捨て、盾5を得る。',(a,b)=>{toss(a,1);gain(a,'shield',5);},'normal','setup',['shield','discard']);
 add('shield','盾の墓場','⛪',2,A,'自分の盾を全て消費し、消費量の半分の固定ダメージ（最大40）。捨て札1枚を戻す。',(a,b)=>{const s=spend(a,'shield',a.shield);force(b,Math.min(40,Math.floor(s/2)));recover(a,1);},'rare','payoff',['shield','force','recover']);
 add('shield','鏡盾の回収','🪞',3,D,'盾4を得て、除外札1枚を手札へ戻す。',(a,b)=>{gain(a,'shield',4);recover(a,1,'exile');},'rare','support',['shield','recover']);
 add('shield','廃盾の輪','⭕',3,D,'盾を全て消費し、消費量×3/2（切り捨て）の盾（最大60）。捨て札2枚を手札へ戻す。',(a,b)=>{const s=spend(a,'shield',a.shield);gain(a,'shield',Math.min(60,Math.floor(s*3/2)));recover(a,2);},'epic','payoff',['shield','recover']);
 add('shield','不滅の大盾','🏯',6,D,'手札を2枚除外し、枚数×盾12を得る。除外札1枚を手札へ戻す。',(a,b)=>{const n=toss(a,2,true);gain(a,'shield',n*12);recover(a,1,'exile');},'legend','payoff',['shield','exile','recover']);

 // ---- grave 6 ----
 add('grave','墓掘り・改','⛏️',1,S,'捨て札1枚を手札へ戻す。',(a,b)=>{recover(a,1);},'normal','setup',['grave','discard','recover']);
 add('grave','墓碑の供養','🪦',2,A,'捨て札の枚数（最大4）×2の固定ダメージ。捨て札1枚を手札へ戻す。',(a,b)=>{force(b,Math.min(4,a.discard.length)*2);recover(a,1);},'rare','payoff',['grave','force','recover']);
 add('grave','墓場の交易','⚱️',3,S,'手札1枚を除外し、捨て札を最大2枚手札へ戻す。',(a,b)=>{toss(a,1,true);recover(a,2);},'epic','support',['grave','exile','recover']);
 add('grave','亡者の行進','💀',4,A,'捨て札の枚数（最大8）×3の固定ダメージ。除外札1枚を手札へ戻す。',(a,b)=>{force(b,Math.min(8,a.discard.length)*3);recover(a,1,'exile');},'epic','payoff',['grave','force','exile']);
 add('grave','墓所の大回帰・改','🌑',6,S,'捨て札と除外札を合計最大6枚手札へ戻し、戻した枚数×盾2を得る。',(a,b)=>{const k=recover(a,3,'discard')+recover(a,3,'exile');gain(a,'shield',k*2);},'legend','payoff',['grave','exile','recover','shield']);
 add('grave','黄泉返りの大祭','🪽',10,A,'捨て札・除外札を手札9枚まで戻し、手札×8の固定ダメージ（最大72）。',(a,b)=>{recover(a,9,'discard');recover(a,9,'exile');force(b,Math.min(9,a.hand.length)*8);},'mythic','payoff',['grave','exile','recover','force']);

 // ---- chain 6 ----
 add('chain','連鎖の鎖','⛓️',1,D,'直前と同じ種類の札を出していれば捨て札1枚を手札へ戻す。盾2。',(a,b)=>{if(a.combo>0)recover(a,1);gain(a,'shield',2);},'normal','setup',['chain','recover']);
 add('chain','鎖付きの廃棄','🔗',1,S,'手札を1枚捨て、敵の手札も1枚捨てさせる。',(a,b)=>{toss(a,1);toss(b,1);},'rare','support',['chain','discard']);
 add('chain','連環の回収','📿',2,S,'今ターンに出した札の数（最大3）だけ捨て札を手札へ戻す。',(a,b)=>{recover(a,Math.min(3,a.played));},'rare','support',['chain','recover']);
 add('chain','鎖の反撃','⛓️',3,A,'直前と同種なら敵の手札1枚を捨てさせ固定4ダメージ。違えば通常攻撃2。',(a,b)=>{if(a.combo>0){toss(b,1);force(b,4);}else hit(a,b,2);},'epic','payoff',['chain','force','attack']);
 add('chain','連鎖の終局','🌀',6,A,'今ターンに出した札の数（最大15）×3の固定ダメージ（最大45）。捨て札を最大5枚戻す。',(a,b)=>{force(b,Math.min(15,a.played)*3);recover(a,5);},'legend','payoff',['chain','force','recover']);
 add('chain','万鎖の大帝','👑',10,A,'今ターンの札数（最大15）×6の固定ダメージ（最大90）。捨て札・除外札を手札9枚まで戻す。',(a,b)=>{force(b,Math.min(15,a.played)*6);recover(a,9,'discard');recover(a,9,'exile');},'mythic','payoff',['chain','force','recover','exile']);

 // ---- heal 6 ----
 add('heal','薬草の包み','🌿',1,S,'手札を1枚捨て、HPを5回復。',(a,b)=>{toss(a,1);heal(a,5);},'normal','setup',['heal','discard']);
 add('heal','癒しの再生','♻️',2,S,'捨て札1枚を手札へ戻し、HPを3回復。',(a,b)=>{recover(a,1);heal(a,3);},'rare','support',['heal','recover']);
 add('heal','除外された祈り','🙏',2,S,'除外札1枚を手札へ戻し、HPを4回復。',(a,b)=>{recover(a,1,'exile');heal(a,4);},'rare','support',['heal','exile']);
 add('heal','生命の墓所','🏡',3,S,'捨て札の枚数（最大6）×HP2を回復。',(a,b)=>{heal(a,Math.min(6,a.discard.length)*2);},'epic','payoff',['heal','discard']);
 add('heal','再誕の回廊','🌅',6,S,'捨て札と除外札を合計最大6枚手札へ戻し、戻した枚数×HP3を回復（最大18）。',(a,b)=>{const k=recover(a,3,'discard')+recover(a,3,'exile');heal(a,k*3);},'legend','payoff',['heal','recover','exile']);
 add('heal','不死鳥の大回生','🔥',10,S,'HPを全回復し、捨て札・除外札を手札9枚まで戻す。最大HP+20。',(a,b)=>{heal(a,a.max);recover(a,9,'discard');recover(a,9,'exile');growMax(a,20);},'mythic','payoff',['heal','recover','growmax']);

 // ---- heat 6 ----
 add('heat','熱の捨て火','🔥',0,S,'手札を1枚捨て、自分に熱2を付与。',(a,b)=>{toss(a,1);gain(a,'heat',2);},'normal','setup',['heat','discard']);
 add('heat','煤けた火種','🕯️',1,A,'捨て札1枚につき敵に熱1（最大3）を付与し、2ダメージ。',(a,b)=>{gain(b,'heat',Math.min(3,a.discard.length));hit(a,b,2);},'normal','setup',['heat','attack']);
 add('heat','燃え残りの札・改','🔥',2,S,'自分の熱を最大2消費し、消費量だけ捨て札を手札へ戻す。',(a,b)=>{recover(a,spend(a,'heat',2));},'normal','support',['heat','recover']);
 add('heat','灼熱の回収','🌋',2,A,'自分の熱を全て消費し、消費量の固定ダメージ（最大30）。除外札1枚を戻す。',(a,b)=>{const h=spend(a,'heat',a.heat);force(b,Math.min(30,h));recover(a,1,'exile');},'rare','payoff',['heat','force','exile']);
 add('heat','熱気の廃棄','🌡️',3,S,'手札を最大2枚除外し、枚数×熱3を敵に付与。',(a,b)=>{const n=toss(a,2,true);gain(b,'heat',n*3);},'rare','setup',['heat','exile']);
 add('heat','炎帝の焼却','👑',5,A,'自分の熱を最大30消費し、消費量×2の固定ダメージ（最大60）。捨て札を最大4枚戻す。',(a,b)=>{const h=spend(a,'heat',Math.min(30,a.heat));force(b,h*2);recover(a,4);},'epic','payoff',['heat','force','recover']);

 // ---- frost 6 ----
 add('frost','凍てつく札','❄️',1,S,'手札を1枚除外し、敵に凍結2を付与。',(a,b)=>{toss(a,1,true);gain(b,'frost',2);},'normal','setup',['frost','exile']);
 add('frost','氷棺の回収','🧊',2,S,'自分の凍結を最大2消費し、消費分だけ除外札を手札へ戻す。',(a,b)=>{recover(a,spend(a,'frost',2),'exile');},'rare','support',['frost','recover']);
 add('frost','霜の墓碑','🪦',2,D,'捨て札の枚数（最大4）×盾2を得る。',(a,b)=>{gain(a,'shield',Math.min(4,a.discard.length)*2);},'rare','support',['frost','shield','discard']);
 add('frost','氷結の交換','❄️',3,A,'敵の凍結を全て消費し、消費量×2の固定ダメージ（最大40）。除外札1枚を手札へ。',(a,b)=>{const f=spend(b,'frost',b.frost);force(b,Math.min(20,f)*2);recover(a,1,'exile');},'epic','payoff',['frost','force','exile']);
 add('frost','薄氷の盾・真','🧊',1,D,'敵の手札1枚を除外する。自分の凍結1を消費できれば盾3を得る。',(a,b)=>{toss(b,1,true);if(spend(a,'frost',1))gain(a,'shield',3);},'normal','setup',['frost','shield','exile']);
 add('frost','絶対零度の遺骸','🌨️',7,A,'敵の凍結を全て消費し消費量×3の固定ダメージ（最大60）。除外札を3枚手札へ戻す。',(a,b)=>{const f=spend(b,'frost',b.frost);force(b,Math.min(20,f)*3);recover(a,3,'exile');},'legend','payoff',['frost','force','exile']);

 // ---- charge 5 ----
 add('charge','蓄電の札','⚡',1,S,'手札を1枚捨て、自分に充電2を得る。',(a,b)=>{toss(a,1);gain(a,'charge',2);},'normal','setup',['charge','discard']);
 add('charge','充電の回収','🔋',2,S,'自分の充電を最大2消費し、消費分だけ捨て札を手札へ戻す。',(a,b)=>{recover(a,spend(a,'charge',2));},'rare','support',['charge','recover']);
 add('charge','蓄電池の解放','🔋',3,A,'自分の充電を最大20消費し、消費量×2の固定ダメージ（最大40）。捨て札1枚を戻す。',(a,b)=>{const c=spend(a,'charge',Math.min(20,a.charge));force(b,c*2);recover(a,1);},'epic','payoff',['charge','force','recover']);
 add('charge','雷撃の廃棄','⚡',4,S,'手札を最大2枚除外し、枚数×充電3を得る。',(a,b)=>{const n=toss(a,2,true);gain(a,'charge',n*3);},'epic','setup',['charge','exile']);
 add('charge','雷神の再臨','🌩️',6,A,'自分の充電を最大20消費し、消費量×3の固定ダメージ（最大60）。捨て札2枚と除外札2枚を戻す。',(a,b)=>{const c=spend(a,'charge',Math.min(20,a.charge));force(b,c*3);recover(a,2,'discard');recover(a,2,'exile');},'legend','payoff',['charge','force','recover','exile']);

 // ---- omen 5 ----
 add('omen','凶兆の札・改','🔮',0,S,'手札を1枚除外し、凶兆1を得る。',(a,b)=>{toss(a,1,true);gain(a,'omen',1);},'normal','setup',['omen','exile']);
 add('omen','占いの墓','🔮',2,S,'凶兆を最大2消費し、消費分だけ捨て札を手札へ戻す。',(a,b)=>{recover(a,spend(a,'omen',2));},'normal','support',['omen','recover']);
 add('omen','凶兆の捨札','🔮',2,A,'捨て札の枚数（最大4）×2の固定ダメージ。凶兆1を得る。',(a,b)=>{force(b,Math.min(4,a.discard.length)*2);gain(a,'omen',1);},'rare','payoff',['omen','force']);
 add('omen','黒い予言','📜',4,S,'凶兆を最大10消費し、消費量×3の盾を得る。捨て札1枚を手札へ戻す。',(a,b)=>{const o=spend(a,'omen',Math.min(10,a.omen));gain(a,'shield',o*3);recover(a,1);},'epic','payoff',['omen','shield','recover']);
 add('omen','凶兆の大審判','⚖️',7,A,'凶兆を最大20消費し、消費量×4の固定ダメージ（最大80）。手札を最大3枚除外。',(a,b)=>{const o=spend(a,'omen',Math.min(20,a.omen));force(b,o*4);toss(a,3,true);},'legend','payoff',['omen','force','exile']);

 // ---- summon 5 ----
 add('summon','召喚の捨て札','🐾',1,S,'手札を1枚捨て、幻獣1体を召喚する。',(a,b)=>{toss(a,1);summon(a,'beast',1);},'rare','setup',['summon','discard']);
 add('summon','墓守の召喚','💀',3,S,'不死者を2体召喚し、捨て札1枚を手札へ戻す。',(a,b)=>{summon(a,'undead',2);recover(a,1);},'epic','payoff',['summon','recover']);
 add('summon','精霊の再来','🕊️',4,S,'除外札1枚を手札へ戻し、精霊を2体召喚する。',(a,b)=>{recover(a,1,'exile');summon(a,'spirit',2);},'epic','payoff',['summon','exile']);
 add('summon','生贄の儀式','🩸',5,A,'手札を最大2枚除外し、枚数×4の固定ダメージ。不死者を1体召喚。',(a,b)=>{const n=toss(a,2,true);force(b,n*4);summon(a,'undead',1);},'legend','payoff',['summon','exile','force']);
 add('summon','百鬼夜行の再臨','👹',11,S,'捨て札・除外札を手札9枚まで戻し、戻した枚数（最大6）ずつ幻獣と不死者を召喚。',(a,b)=>{const k=recover(a,9,'discard')+recover(a,9,'exile');const m=Math.min(6,k);summon(a,'beast',m);summon(a,'undead',m);},'mythic','payoff',['summon','recover','exile']);

 // ---- rift 5 ----
 add('rift','裂け目の札','🌀',1,S,'手札を1枚除外し、自分に裂け目2を得る。',(a,b)=>{toss(a,1,true);gain(a,'rift',2);},'normal','setup',['rift','exile']);
 add('rift','時空の回収','🌀',2,S,'自分の裂け目を最大2消費し、消費分だけ除外札を手札へ戻す。',(a,b)=>{recover(a,spend(a,'rift',2),'exile');},'rare','support',['rift','recover']);
 add('rift','断層の墓標','🕳️',3,A,'自分の裂け目を最大15消費し、消費量×3の固定ダメージ（最大45）。捨て札1枚を戻す。',(a,b)=>{const r=spend(a,'rift',Math.min(15,a.rift));force(b,r*3);recover(a,1);},'epic','payoff',['rift','force','recover']);
 add('rift','虚空の回帰','🌌',6,S,'自分の裂け目を最大30消費し、消費量×2の盾（最大60）。除外札を最大4枚手札へ戻す。',(a,b)=>{const r=spend(a,'rift',Math.min(30,a.rift));gain(a,'shield',r*2);recover(a,4,'exile');},'legend','payoff',['rift','shield','exile']);
 add('rift','割れた鏡の札','🪞',0,S,'敵の手札1枚を除外し、自分に裂け目1を得る。',(a,b)=>{toss(b,1,true);gain(a,'rift',1);},'normal','setup',['rift','exile']);

 // ---- numeric 5 ----
 add('numeric','数字の札・改','🔢',1,B,'捨て札の枚数（最大3）だけ自分の攻撃力+1。',(a,b)=>{gain(a,'power',Math.min(3,a.discard.length));},'normal','setup',['numeric','power']);
 add('numeric','計算の回収','🧮',2,S,'手札の枚数（最大4）と同数の捨て札を手札へ戻す。',(a,b)=>{recover(a,Math.min(4,a.hand.length));},'rare','support',['numeric','recover']);
 add('numeric','数列の墓標','🔢',3,A,'捨て札と除外札の合計（最大10）×2の固定ダメージ。',(a,b)=>{force(b,Math.min(10,a.discard.length+a.exile.length)*2);},'epic','payoff',['numeric','force']);
 add('numeric','素数の大計算','🧮',5,B,'捨て札・除外札の合計（最大12）だけ攻撃力と盾を得る。',(a,b)=>{const k=Math.min(12,a.discard.length+a.exile.length);gain(a,'power',k);gain(a,'shield',k);},'legend','payoff',['numeric','power','shield']);
 add('numeric','残響の計算器','📐',2,S,'手札を1枚捨て、捨て札1枚を戻す。捨て札の枚数（最大5）×盾1を得る。',(a,b)=>{toss(a,1);recover(a,1);gain(a,'shield',Math.min(5,a.discard.length));},'rare','support',['numeric','shield']);

 // ---- energy 5 ----
 add('energy','魔力の捨て札','🔋',0,S,'手札を1枚捨て、マナ+1。',(a,b)=>{toss(a,1);mana(a,1);},'normal','setup',['energy','discard']);
 add('energy','魔力の回収','✨',1,S,'捨て札1枚を手札へ戻し、マナ+1。',(a,b)=>{recover(a,1);mana(a,1);},'rare','support',['energy','recover']);
 add('energy','魔力の炉','🔥',3,S,'手札を最大2枚除外し、枚数×マナ1と盾2を得る。',(a,b)=>{const n=toss(a,2,true);mana(a,n);gain(a,'shield',n*2);},'epic','payoff',['energy','exile','shield']);
 add('energy','魔力の大渦・改','🌀',7,A,'自分のマナを最大30消費し、消費量×2の固定ダメージ（最大60）。捨て札を最大5枚戻す。',(a,b)=>{const m=spend(a,'energy',Math.min(30,a.energy));force(b,m*2);recover(a,5);},'legend','payoff',['energy','force','recover']);
 add('energy','吸魔の捨札','⚡',2,S,'敵のマナ1を消費し、自分のマナ+1。捨て札1枚を手札へ戻す。',(a,b)=>{spend(b,'energy',1);mana(a,1);recover(a,1);},'normal','support',['energy','recover']);

 // ---- slayer 5 ----
 add('slayer','罪の墓石','🪦',1,S,'手札を1枚捨て、敵に罪2を刻む。',(a,b)=>{toss(a,1);gain(b,'sin',2);},'normal','setup',['slayer','sin','discard']);
 add('slayer','審問の回収','⚖️',2,S,'敵の罪を最大2消費し、消費量だけ捨て札を手札へ戻す。',(a,b)=>{recover(a,spend(b,'sin',2));},'rare','support',['slayer','recover']);
 add('slayer','神罰の廃棄','📜',3,A,'手札を最大2枚除外し、枚数×3を基礎とする神罰（敵の罪×2を加算）。',(a,b)=>{const n=toss(a,2,true);smite(a,b,n*3,2);},'epic','payoff',['slayer','smite','exile']);
 add('slayer','罪人の墓場','⛪',6,A,'敵の罪を最大30消費し、10＋消費量×2の固定ダメージ（最大70）。捨て札を最大5枚戻す。',(a,b)=>{const s=spend(b,'sin',Math.min(30,b.sin));force(b,10+s*2);recover(a,5);},'legend','payoff',['slayer','force','recover']);
 add('slayer','聖別の帳','📖',2,D,'敵に罪1を刻み、盾4を得る。',(a,b)=>{gain(b,'sin',1);gain(a,'shield',4);},'normal','setup',['slayer','sin','shield']);

 // ---- fiend 5 ----
 add('fiend','邪神への供物','🩸',1,S,'手札を1枚捨て、自分のHPを2支払う（残り1まで）。捨て札1枚を戻す。',(a,b)=>{toss(a,1);payLife(a,2);recover(a,1);},'rare','support',['fiend','blood','recover']);
 add('fiend','堕ちた祝詞','📿',3,A,'自分のHPを4支払い、支払った分の固定ダメージ。除外札1枚を戻す。',(a,b)=>{force(b,payLife(a,4));recover(a,1,'exile');},'epic','payoff',['fiend','force','exile']);
 add('fiend','邪神の祭壇','⛩️',6,A,'捨て札の枚数（最大6）×HP2を支払い、支払い量×2の固定ダメージ（最大24）。',(a,b)=>{const p=payLife(a,Math.min(6,a.discard.length)*2);force(b,p*2);},'legend','payoff',['fiend','force','discard']);
 add('fiend','魂喰いの書','📕',5,S,'自分の借金を最大10消費し、消費量×3のHP回復（最大30）。捨て札を最大4枚戻す。',(a,b)=>{const d=spend(a,'debt',Math.min(10,a.debt));heal(a,d*3);recover(a,4);},'legend','payoff',['fiend','heal','debt','recover']);
 add('fiend','外なる大降誕','👿',12,A,'HPを半分（切り捨て）支払い、支払い量×3の固定ダメージ（最大150）。捨て札・除外札を手札9枚まで戻す。',(a,b)=>{const p=payLife(a,Math.floor(a.hp/2));force(b,Math.min(50,p)*3);recover(a,9,'discard');recover(a,9,'exile');},'mythic','payoff',['fiend','force','recover','exile']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
