/* 百花繚乱篇 cards-w-summon-1: 100 cards (summon theme, five races evenly split).
 * Lightweight early/mid cards and one-body cards that summon while attacking, shielding, healing or drawing.
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Only CONTRACT helpers and existing summon.js functions.
 * Every resource-scaled value is capped in the description. No new top-level identifiers, no recursion.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- 精霊 spirit (21) ----
 add('summon','夜明けの灯火','🕯️',1,S,'精霊1体を召喚。HPを2回復。',a=>{summon(a,'spirit',1);heal(a,2);},'normal','setup',['spirit','heal']);
 add('summon','小さな守り石','🪨',0,B,'精霊1体を召喚。1枚引く。',a=>{summon(a,'spirit',1);draw(a,1);},'normal','setup',['spirit','draw']);
 add('summon','草露の妖精','🌿',2,A,'精霊1体を召喚。敵に2ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'spirit',1);hit(a,b,2);},'normal','setup',['spirit','attack']);
 add('summon','祈る小枝','🌱',2,D,'精霊2体を召喚。盾2。',a=>{summon(a,'spirit',2);gain(a,'shield',2);},'normal','defense',['spirit','shield']);
 add('summon','星屑の灯り','✨',3,S,'精霊2体を召喚。予兆2。',a=>{summon(a,'spirit',2);gain(a,'omen',2);},'normal','setup',['spirit','omen']);
 add('summon','水鏡のしずく','💧',1,S,'精霊1体を召喚。精霊の数だけHPを回復（最大8）。',a=>{summon(a,'spirit',1);heal(a,Math.min(summonCount(a,'spirit'),8));},'normal','support',['spirit','heal']);
 add('summon','灯火の舞手','🪔',3,B,'精霊2体を召喚。攻撃力+精霊の数（最大+5）。',a=>{summon(a,'spirit',2);gain(a,'power',Math.min(summonCount(a,'spirit'),5));},'rare','payoff',['spirit','power']);
 add('summon','聖域の結界・改','⛩️',3,D,'精霊3体を召喚。盾6。',a=>{summon(a,'spirit',3);gain(a,'shield',6);},'rare','defense',['spirit','shield']);
 add('summon','夢見の巫女','🌙',2,S,'精霊1体を召喚。1枚引き、HPを3回復。',a=>{summon(a,'spirit',1);draw(a,1);heal(a,3);},'rare','setup',['spirit','draw','heal']);
 add('summon','月下の祝福','🌕',4,S,'精霊3体を召喚。HPを精霊の数×2回復（最大12）。',a=>{summon(a,'spirit',3);heal(a,Math.min(summonCount(a,'spirit')*2,12));},'rare','support',['spirit','heal']);
 add('summon','風の共鳴','🍃',1,A,'精霊1体を召喚。敵に精霊の数のダメージ（最大6）。攻撃として盾に防がれる。',(a,b)=>{summon(a,'spirit',1);hit(a,b,Math.min(summonCount(a,'spirit'),6));},'rare','setup',['spirit','attack']);
 add('summon','光輪の貸与','🪽',3,B,'予兆を全て消費し、消費量と同数の精霊を召喚（最大4体）。',a=>{const k=spend(a,'omen',a.omen);summon(a,'spirit',Math.min(k,4));},'rare','engine',['spirit','omen']);
 add('summon','精霊王の帰還','👑',5,S,'精霊3体を召喚。HPを精霊の数×3回復（最大18）。1枚引く。',a=>{summon(a,'spirit',3);heal(a,Math.min(summonCount(a,'spirit')*3,18));draw(a,1);},'epic','payoff',['spirit','heal','draw']);
 add('summon','光の大聖域','🏯',4,D,'精霊4体を召喚。盾を精霊の数×3得る（最大30）。',a=>{summon(a,'spirit',4);gain(a,'shield',Math.min(summonCount(a,'spirit')*3,30));},'epic','payoff',['spirit','shield']);
 add('summon','予言する群霊','👁️',3,S,'精霊2体を召喚。予兆を3得る。予兆が5以上なら1枚引く。',a=>{summon(a,'spirit',2);gain(a,'omen',3);if(a.omen>=5)draw(a,1);},'epic','engine',['spirit','omen','draw']);
 add('summon','鏡花の供物','🪞',6,A,'精霊を最大3体生贄にし、生贄1体につき敵に8の固定ダメージ（最大24）。',(a,b)=>{const k=sacrifice(a,Math.min(summonCount(a,'spirit'),3),'spirit');force(b,k*8);},'epic','payoff',['spirit','force']);
 add('summon','祝福の大精霊','🌟',7,B,'精霊4体を召喚。最大HPを+10し、HPを全回復する。',a=>{summon(a,'spirit',4);growMax(a,10,true);},'legend','payoff',['spirit','maxhp']);
 add('summon','精霊の大合唱','🎶',6,S,'精霊5体を召喚。予兆を5得る。HPを精霊の数だけ回復（最大12）。',a=>{summon(a,'spirit',5);gain(a,'omen',5);heal(a,Math.min(summonCount(a,'spirit'),12));},'legend','payoff',['spirit','omen','heal']);
 add('summon','天還の舞','🌠',9,X,'精霊を全て生贄にし、1体につき敵に10の固定ダメージ（最大100）。生贄1体ごとにHP3回復。',(a,b)=>{const k=sacrifice(a,summonCount(a,'spirit'),'spirit');force(b,Math.min(k,10)*10);heal(a,k*3);},'legend','payoff',['spirit','force','heal']);
 add('summon','光明の継承者','🌞',8,B,'精霊5体を召喚。攻撃力+精霊の数×2（最大+20）。1枚引く。',a=>{summon(a,'spirit',5);gain(a,'power',Math.min(summonCount(a,'spirit')*2,20));draw(a,1);},'legend','payoff',['spirit','power','draw']);
 add('summon','百花の夜明け','🌸',10,S,'精霊8体を召喚。最大HPを+15し、最大HPの半分を回復する。',a=>{summon(a,'spirit',8);growMax(a,15,false);heal(a,Math.floor(a.max/2));},'mythic','payoff',['spirit','heal','maxhp']);

 // ---- 幻獣 beast (21) ----
 add('summon','小狼の遠吠え','🐺',1,A,'幻獣1体を召喚。敵に3ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'beast',1);hit(a,b,3);},'normal','setup',['beast','attack']);
 add('summon','子ウサギの跳躍','🐇',0,S,'幻獣1体を召喚。1枚引く。',a=>{summon(a,'beast',1);draw(a,1);},'normal','setup',['beast','draw']);
 add('summon','獣道の番人','🦌',2,D,'幻獣1体を召喚。盾4。',a=>{summon(a,'beast',1);gain(a,'shield',4);},'normal','defense',['beast','shield']);
 add('summon','角笛の呼び声','📯',2,B,'幻獣2体を召喚。攻撃力+1。',a=>{summon(a,'beast',2);gain(a,'power',1);},'normal','setup',['beast','power']);
 add('summon','野火の狐','🦊',3,A,'幻獣2体を召喚。敵に5ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'beast',2);hit(a,b,5);},'normal','setup',['beast','attack']);
 add('summon','森の癒し獣','🦬',3,S,'幻獣2体を召喚。HPを4回復。',a=>{summon(a,'beast',2);heal(a,4);},'normal','support',['beast','heal']);
 add('summon','群狼の跳躍','🐾',2,A,'幻獣2体を召喚。敵に幻獣の数×2ダメージ（最大12）。攻撃として盾に防がれる。',(a,b)=>{summon(a,'beast',2);hit(a,b,Math.min(summonCount(a,'beast'),6)*2);},'rare','payoff',['beast','attack']);
 add('summon','青角の突進','🦄',3,A,'幻獣1体を召喚。攻撃力+2を得てから敵に5ダメージ。',(a,b)=>{summon(a,'beast',1);gain(a,'power',2);hit(a,b,5);},'rare','setup',['beast','attack','power']);
 add('summon','獣の連携','🐗',3,B,'幻獣3体を召喚。攻撃力+幻獣の数の半分（最大+4）。',a=>{summon(a,'beast',3);gain(a,'power',Math.min(Math.floor(summonCount(a,'beast')/2),4));},'rare','support',['beast','power']);
 add('summon','荒野の疾走','🏇',4,A,'幻獣2体を召喚。攻撃力+3。敵に6ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'beast',2);gain(a,'power',3);hit(a,b,6);},'rare','payoff',['beast','attack','power']);
 add('summon','夜行の獣','🌑',1,S,'幻獣1体を召喚。盾が0なら盾3を得る。',a=>{summon(a,'beast',1);if(a.shield<=0)gain(a,'shield',3);},'rare','setup',['beast','shield']);
 add('summon','大猪の突撃','🦏',4,A,'幻獣3体を召喚。敵に12ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'beast',3);hit(a,b,12);},'epic','payoff',['beast','attack']);
 add('summon','獣王の咆哮','🦁',5,B,'幻獣4体を召喚。攻撃力+幻獣の数（最大+8）。1枚引く。',a=>{summon(a,'beast',4);gain(a,'power',Math.min(summonCount(a,'beast'),8));draw(a,1);},'epic','payoff',['beast','power','draw']);
 add('summon','大地の踏破者','🌍',3,S,'幻獣2体を召喚。盾を全て消費し、消費量の半分（最大20）の固定ダメージ。',(a,b)=>{summon(a,'beast',2);const k=spend(a,'shield',a.shield);force(b,Math.min(Math.floor(k/2),20));},'epic','engine',['beast','shield','force']);
 add('summon','追放の狼王','🐕',6,S,'幻獣を全て生贄にし、1体につき敵に5ダメージ（最大60）。生贄1体ごとにHP2回復。',(a,b)=>{const k=sacrifice(a,summonCount(a,'beast'),'beast');force(b,Math.min(k,12)*5);heal(a,k*2);},'epic','payoff',['beast','force','heal']);
 add('summon','紅蓮の使者','🔥',2,A,'幻獣1体を召喚。自分の眷属が12体なら敵に20ダメージ、それ以外は4ダメージ。',(a,b)=>{summon(a,'beast',1);hit(a,b,a.minions>=12?20:4);},'epic','setup',['beast','attack']);
 add('summon','幻獣の大行進','🐾',8,S,'幻獣6体を召喚。攻撃力+幻獣の数（最大+12）。1枚引く。',a=>{summon(a,'beast',6);gain(a,'power',Math.min(summonCount(a,'beast'),12));draw(a,1);},'legend','payoff',['beast','power','draw']);
 add('summon','神狼の遠吠え','🐺',5,A,'幻獣4体を召喚。敵に幻獣の数×5ダメージ（最大40）。攻撃として盾に防がれる。',(a,b)=>{summon(a,'beast',4);hit(a,b,Math.min(summonCount(a,'beast'),8)*5);},'legend','payoff',['beast','attack']);
 add('summon','星喰らいの猛獣','🦖',9,X,'幻獣を全て生贄にし、1体につき敵に8ダメージ（最大96）。生贄2体ごとに盾を1得る（最大24）。',(a,b)=>{const k=sacrifice(a,summonCount(a,'beast'),'beast');force(b,Math.min(k,12)*8);gain(a,'shield',Math.min(k*2,24));},'legend','payoff',['beast','force','shield']);
 add('summon','千里の獣使い','🧭',3,B,'幻獣2体を召喚。1枚引き、攻撃力+2。',a=>{summon(a,'beast',2);draw(a,1);gain(a,'power',2);},'legend','setup',['beast','draw','power']);
 add('summon','大神獣顕現','🌌',10,S,'幻獣10体を召喚。攻撃力+10。敵に幻獣の数×3の固定ダメージ（最大60）。',(a,b)=>{summon(a,'beast',10);gain(a,'power',10);force(b,Math.min(summonCount(a,'beast'),20)*3);},'mythic','payoff',['beast','force','power']);

 // ---- 不死者 undead (20) ----
 add('summon','骨拾いの少年','🦴',1,S,'不死者1体を召喚。盾2。',a=>{summon(a,'undead',1);gain(a,'shield',2);},'normal','setup',['undead','shield']);
 add('summon','腐葉の亡霊','🍂',0,S,'不死者1体を召喚。1枚引く。',a=>{summon(a,'undead',1);draw(a,1);},'normal','setup',['undead','draw']);
 add('summon','朽ちた従者','🧟',2,A,'不死者2体を召喚。敵に2ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'undead',2);hit(a,b,2);},'normal','setup',['undead','attack']);
 add('summon','墓石の影','🪦',2,D,'不死者2体を召喚。盾3。',a=>{summon(a,'undead',2);gain(a,'shield',3);},'normal','defense',['undead','shield']);
 add('summon','呪いの灯','🕯️',1,S,'不死者2体を召喚し、不死者1体を生贄にする（裂隙2・盾2を得る）。',a=>{summon(a,'undead',2);sacrifice(a,1,'undead');},'normal','engine',['undead','rift','shield']);
 add('summon','墓場の鴉・改','🐦‍⬛',3,S,'不死者2体を召喚。捨て札1枚を手札に戻す。',a=>{summon(a,'undead',2);recover(a,1);},'normal','support',['undead','recover']);
 add('summon','亡骸の契約','📜',2,S,'不死者2体を召喚。裂隙を3得る。',a=>{summon(a,'undead',2);gain(a,'rift',3);},'rare','setup',['undead','rift']);
 add('summon','白骨の召集','💀',3,S,'不死者3体を召喚。盾3。HPを2回復。',a=>{summon(a,'undead',3);gain(a,'shield',3);heal(a,2);},'rare','support',['undead','shield','heal']);
 add('summon','呪縛の亡者','👻',2,A,'不死者1体を召喚。敵に不死者の数のダメージ（最大8）。攻撃として盾に防がれる。',(a,b)=>{summon(a,'undead',1);hit(a,b,Math.min(summonCount(a,'undead'),8));},'rare','setup',['undead','attack']);
 add('summon','墓標の守り手','🪧',4,D,'不死者2体を召喚。不死者1体を生贄にし、盾8を得る。',a=>{summon(a,'undead',2);sacrifice(a,1,'undead');gain(a,'shield',8);},'rare','defense',['undead','shield']);
 add('summon','腐臭の霧','🌫️',1,S,'不死者1体を召喚。HPを不死者の数だけ回復（最大4）。',a=>{summon(a,'undead',1);heal(a,Math.min(summonCount(a,'undead'),4));},'rare','support',['undead','heal']);
 add('summon','亡者の大行進・改','🧟‍♂️',5,D,'不死者4体を召喚。盾を不死者の数×2得る（最大24）。',a=>{summon(a,'undead',4);gain(a,'shield',Math.min(summonCount(a,'undead')*2,24));},'epic','defense',['undead','shield']);
 add('summon','裂け目の墓掘り','🕳️',3,S,'不死者2体を召喚。裂隙を全て消費し、消費量の半分（最大20）の固定ダメージ。',(a,b)=>{summon(a,'undead',2);const k=spend(a,'rift',a.rift);force(b,Math.min(Math.floor(k/2),20));},'epic','engine',['undead','rift','force']);
 add('summon','死者の帰還・改','⚰️',4,S,'不死者を全て生贄にし、生贄1体につき捨て札1枚を手札に戻す（最大3）。',a=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');recover(a,Math.min(k,3));},'epic','engine',['undead','recover']);
 add('summon','永劫の屍王','☠️',6,A,'不死者を全て生贄にし、1体につき敵に8の固定ダメージ（最大96）。',(a,b)=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');force(b,Math.min(k,12)*8);},'epic','payoff',['undead','force']);
 add('summon','黄泉の大門','🚪',7,S,'不死者6体を召喚。裂隙を10得る。',a=>{summon(a,'undead',6);gain(a,'rift',10);},'legend','payoff',['undead','rift']);
 add('summon','屍の大聖堂','⛪',5,D,'不死者4体を召喚。HPを4支払い（1残る）、支払った量×4の盾を得る。',a=>{summon(a,'undead',4);const paid=payLife(a,4);gain(a,'shield',paid*4);},'legend','payoff',['undead','shield','lifecost']);
 add('summon','不死の王の儀式','🥀',8,X,'不死者を全て生贄にし、1体につき最大HPを+2（最大+24）してHPを全回復する。',a=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');growMax(a,Math.min(k,12)*2,true);},'legend','payoff',['undead','maxhp']);
 add('summon','亡霊の大逆流','🌊',4,S,'不死者3体を召喚。裂隙を全て消費し、消費量と同じ盾を得る（最大40）。',a=>{summon(a,'undead',3);const k=spend(a,'rift',a.rift);gain(a,'shield',Math.min(k,40));},'legend','engine',['undead','rift','shield']);
 add('summon','亡国の大帝','👑',11,S,'不死者を全て生贄にし、1体につき敵に12の固定ダメージ（最大120）。その後、不死者を10体召喚。',(a,b)=>{const k=sacrifice(a,summonCount(a,'undead'),'undead');force(b,Math.min(k,10)*12);summon(a,'undead',10);},'mythic','payoff',['undead','force']);

 // ---- 機械兵 machine (19) ----
 add('summon','螺子巻き人形','🤖',1,D,'機械兵1体を召喚。盾4。',a=>{summon(a,'machine',1);gain(a,'shield',4);},'normal','defense',['machine','shield']);
 add('summon','油差しの助手','🔧',0,S,'機械兵1体を召喚。1枚引く。',a=>{summon(a,'machine',1);draw(a,1);},'normal','setup',['machine','draw']);
 add('summon','鉄の見張り番','🗼',2,D,'機械兵2体を召喚。盾5。',a=>{summon(a,'machine',2);gain(a,'shield',5);},'normal','defense',['machine','shield']);
 add('summon','蒸気の拳','🥊',2,A,'機械兵1体を召喚。敵に4ダメージ。自分の盾を2得る。攻撃として盾に防がれる。',(a,b)=>{summon(a,'machine',1);hit(a,b,4);gain(a,'shield',2);},'normal','setup',['machine','attack','shield']);
 add('summon','回路の補給','🔌',3,S,'機械兵2体を召喚。HPを3回復。',a=>{summon(a,'machine',2);heal(a,3);},'normal','support',['machine','heal']);
 add('summon','錆びた工房','🛠️',3,S,'機械兵2体を召喚。盾を機械兵の数だけ得る（最大8）。',a=>{summon(a,'machine',2);gain(a,'shield',Math.min(summonCount(a,'machine'),8));},'rare','defense',['machine','shield']);
 add('summon','精密射撃の砲台','🎯',3,A,'機械兵2体を召喚。敵に機械兵の数×2ダメージ（最大12）。攻撃として盾に防がれる。',(a,b)=>{summon(a,'machine',2);hit(a,b,Math.min(summonCount(a,'machine'),6)*2);},'rare','payoff',['machine','attack']);
 add('summon','鋼の螺旋','🌀',2,D,'機械兵1体を召喚。盾2を得る。盾が10以上なら1枚引く。',a=>{summon(a,'machine',1);gain(a,'shield',2);if(a.shield>=10)draw(a,1);},'rare','setup',['machine','shield','draw']);
 add('summon','試作の蒸気炉','♨️',4,S,'機械兵2体を召喚。熱を全て消費し、消費量と同じ盾を得る（最大30）。',a=>{summon(a,'machine',2);const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(k,30));},'rare','engine',['machine','heat','shield']);
 add('summon','整備班の休憩','🧰',1,S,'機械兵1体を召喚。HPを2回復し、盾を機械兵の数だけ得る（最大5）。',a=>{summon(a,'machine',1);heal(a,2);gain(a,'shield',Math.min(summonCount(a,'machine'),5));},'rare','support',['machine','heal','shield']);
 add('summon','歯車の回転','⚙️',2,S,'機械兵2体を召喚。手札を1枚捨ててから2枚引く。',a=>{summon(a,'machine',2);toss(a,1);draw(a,2);},'rare','engine',['machine','draw','discard']);
 add('summon','無限の歯車','🔩',4,S,'機械兵3体を召喚。1枚引く。盾を機械兵の数×2得る（最大24）。',a=>{summon(a,'machine',3);draw(a,1);gain(a,'shield',Math.min(summonCount(a,'machine')*2,24));},'epic','payoff',['machine','draw','shield']);
 add('summon','装甲列車','🚂',5,D,'機械兵を全て生贄にし、生贄1体につき盾6を得る（最大60）。',a=>{const k=sacrifice(a,summonCount(a,'machine'),'machine');gain(a,'shield',Math.min(k,10)*6);},'epic','defense',['machine','shield']);
 add('summon','大工房の監督','🏗️',4,B,'機械兵4体を召喚。攻撃力+機械兵の数（最大+6）。',a=>{summon(a,'machine',4);gain(a,'power',Math.min(summonCount(a,'machine'),6));},'epic','payoff',['machine','power']);
 add('summon','機甲の一斉射撃','🚀',5,A,'機械兵3体を召喚。自分の盾の半分（最大30）を敵に与える。攻撃として盾に防がれる。',(a,b)=>{summon(a,'machine',3);hit(a,b,Math.min(Math.floor(a.shield/2),30));},'epic','payoff',['machine','attack','shield']);
 add('summon','鋼鉄の大聖堂・改','🕍',6,D,'機械兵6体を召喚。盾を機械兵の数×3得る（最大36）。',a=>{summon(a,'machine',6);gain(a,'shield',Math.min(summonCount(a,'machine')*3,36));},'legend','defense',['machine','shield']);
 add('summon','歯車仕掛けの王','🎩',7,B,'機械兵5体を召喚。最大HPを+12し、HPを全回復する。',a=>{summon(a,'machine',5);growMax(a,12,true);},'legend','payoff',['machine','maxhp']);
 add('summon','自律の工廠','🏗️',4,S,'機械兵2体を召喚。戦闘中、ターン終了時に盾2を得る（最大2）。',a=>{summon(a,'machine',2);rule(a,'end','shield',2);},'legend','engine',['machine','shield']);
 add('summon','鉄城の鍛造','🔩',10,S,'機械兵8体を召喚。盾を機械兵の数×6得る（最大72）。最大HPを+8。',a=>{summon(a,'machine',8);gain(a,'shield',Math.min(summonCount(a,'machine')*6,72));growMax(a,8,false);},'mythic','payoff',['machine','shield','maxhp']);

 // ---- 竜 dragon (19) ----
 add('summon','小竜の卵・改','🥚',1,S,'竜1体を召喚。熱を1得る。',a=>{summon(a,'dragon',1);gain(a,'heat',1);},'normal','setup',['dragon','heat']);
 add('summon','火花の幼竜','🔥',0,A,'竜1体を召喚。敵に2ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'dragon',1);hit(a,b,2);},'normal','setup',['dragon','attack']);
 add('summon','炎の吐息','🐲',2,A,'竜1体を召喚。敵に3ダメージ。熱を2得る。攻撃として盾に防がれる。',(a,b)=>{summon(a,'dragon',1);hit(a,b,3);gain(a,'heat',2);},'normal','setup',['dragon','attack','heat']);
 add('summon','硬鱗の竜','🛡️',2,D,'竜1体を召喚。盾5。',a=>{summon(a,'dragon',1);gain(a,'shield',5);},'normal','defense',['dragon','shield']);
 add('summon','翼竜の帰還','🦅',3,S,'竜2体を召喚。1枚引く。',a=>{summon(a,'dragon',2);draw(a,1);},'normal','setup',['dragon','draw']);
 add('summon','熱砂の竜騎士','🏜️',3,A,'竜2体を召喚。敵に自分の熱の数のダメージ（最大10）。攻撃として盾に防がれる。',(a,b)=>{summon(a,'dragon',2);hit(a,b,Math.min(a.heat,10));},'rare','payoff',['dragon','attack','heat']);
 add('summon','紅蓮の卵','🌅',2,S,'竜1体を召喚。熱を4得る。',a=>{summon(a,'dragon',1);gain(a,'heat',4);},'rare','setup',['dragon','heat']);
 add('summon','竜の威圧','👿',3,B,'竜2体を召喚。攻撃力+竜の数（最大+6）。',a=>{summon(a,'dragon',2);gain(a,'power',Math.min(summonCount(a,'dragon'),6));},'rare','support',['dragon','power']);
 add('summon','灼熱の鱗盾','🌋',4,D,'竜1体を召喚。熱を全て消費し、消費量と同じ盾を得る（最大30）。',a=>{summon(a,'dragon',1);const k=spend(a,'heat',a.heat);gain(a,'shield',Math.min(k,30));},'rare','defense',['dragon','heat','shield']);
 add('summon','火竜の寝床','🛏️',1,S,'竜1体を召喚。熱を全て消費し、消費量分HPを回復（最大6）。',a=>{summon(a,'dragon',1);const k=spend(a,'heat',a.heat);heal(a,Math.min(k,6));},'rare','support',['dragon','heat','heal']);
 add('summon','双竜の襲来','🐉',4,A,'竜2体を召喚。敵に12ダメージ。攻撃として盾に防がれる。',(a,b)=>{summon(a,'dragon',2);hit(a,b,12);},'epic','payoff',['dragon','attack']);
 add('summon','炎竜の咆哮','📣',4,S,'竜3体を召喚。熱を竜の数×2得る（最大12）。',a=>{summon(a,'dragon',3);gain(a,'heat',Math.min(summonCount(a,'dragon')*2,12));},'epic','engine',['dragon','heat']);
 add('summon','竜血の契約','🩸',3,S,'HPを4支払い（1残る）、支払った量×2の熱を得る（最大20）。竜1体を召喚。',a=>{const paid=payLife(a,4);gain(a,'heat',Math.min(paid*2,20));summon(a,'dragon',1);},'epic','setup',['dragon','heat','lifecost']);
 add('summon','業火の儀式','🔥',5,A,'竜を全て生贄にし、1体につき敵に7ダメージ（最大70）。熱を生贄2体ごとに1得る（最大10）。',(a,b)=>{const k=sacrifice(a,summonCount(a,'dragon'),'dragon');force(b,Math.min(k,10)*7);gain(a,'heat',Math.min(Math.floor(k/2),10));},'epic','payoff',['dragon','force','heat']);
 add('summon','天翔ける竜王','🌪️',6,D,'竜4体を召喚。盾を竜の数×3得る（最大36）。',a=>{summon(a,'dragon',4);gain(a,'shield',Math.min(summonCount(a,'dragon')*3,36));},'epic','defense',['dragon','shield']);
 add('summon','竜の大聖祭','🎆',7,S,'竜6体を召喚。敵に竜の数×4ダメージ（最大40）。攻撃として盾に防がれる。',(a,b)=>{summon(a,'dragon',6);hit(a,b,Math.min(summonCount(a,'dragon'),10)*4);},'legend','payoff',['dragon','attack']);
 add('summon','炎獄の大竜','☄️',8,X,'竜を全て生贄にし、1体につき敵に10ダメージ（最大100）。熱を全て消費し、消費量と同じ盾（最大60）。',(a,b)=>{const k=sacrifice(a,summonCount(a,'dragon'),'dragon');force(b,Math.min(k,10)*10);const h=spend(a,'heat',a.heat);gain(a,'shield',Math.min(h,60));},'legend','payoff',['dragon','force','heat']);
 add('summon','鱗の王冠','💎',5,B,'竜3体を召喚。最大HPを+8。盾を竜の数×2得る（最大16）。',a=>{summon(a,'dragon',3);growMax(a,8,false);gain(a,'shield',Math.min(summonCount(a,'dragon')*2,16));},'legend','payoff',['dragon','maxhp','shield']);
 add('summon','終焉の竜帝','🐲',12,S,'竜8体を召喚。熱を全て消費し、消費量×2の固定ダメージ（最大120）。',(a,b)=>{summon(a,'dragon',8);const k=spend(a,'heat',a.heat);force(b,Math.min(k,60)*2);},'mythic','payoff',['dragon','force','heat']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
