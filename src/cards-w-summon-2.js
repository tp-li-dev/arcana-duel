/* 百花繚乱篇 cards-w-summon-2.js: 100 cards (召喚 focus 2: 中盤のコンボ・資源変換・他テーマ資源との橋渡し).
 * 生贄を魔力/盾/毒/熱/裂隙へ変換、種族の入れ替え、召喚数に応じた強化を中心にする。
 * Rarity: normal 28 / rare 27 / epic 22 / legend 18 / mythic 5. Roles: setup / payoff / support.
 * Only CONTRACT.md helpers and fixed integer formulas are used. No recursion, no new fighter fields, no U type.
 * Every variable term is capped in the description. Fixed damage stays <=120.
 */
{
 const start=cards.length;
 const add=(theme,name,icon,cost,type,desc,fx,rarity,role,tags=[])=>{
  N(name,icon,cost,type,desc,fx,{theme,rarity,role,tags:[theme,'wave',...tags],edition:'wave'});
 };

 // ---- normal (28) ----
 add('summon','仔獣の囁き','🐺',1,S,'幻獣を1体召喚する。',(a,b)=>{summon(a,'beast',1);},'normal','setup',['beast']);
 add('summon','霊の灯火','🧚',0,S,'精霊を1体召喚し、予兆1を得る。',(a,b)=>{summon(a,'spirit',1);gain(a,'omen',1);},'normal','setup',['spirit','omen']);
 add('summon','骨の小銭','💀',0,S,'不死者を1体召喚し、盾1を得る。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',1);},'normal','setup',['undead']);
 add('summon','錆びた番兵','⚙️',2,D,'機械兵を1体召喚し、盾2を得る。',(a,b)=>{summon(a,'machine',1);gain(a,'shield',2);},'normal','setup',['machine','shield']);
 add('summon','竜の卵殻・改','🥚',3,S,'竜を1体召喚し、自分に熱1を得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'heat',1);},'normal','setup',['dragon','heat']);
 add('summon','供物の皿','🍽️',1,S,'眷属1体を生贄にし、生贄1体につき魔力2を得る。',(a,b)=>{const s=sacrifice(a,1);mana(a,s*2);},'normal','support',['sacrifice','energy']);
 add('summon','血の代価','🩸',0,S,'眷属1体を生贄にし、生贄1体につき盾3を得る。',(a,b)=>{const s=sacrifice(a,1);gain(a,'shield',s*3);},'normal','support',['sacrifice','shield']);
 add('poison','毒の餌','🧪',1,S,'眷属1体を生贄にし、敵に生贄1体につき毒3を与える。',(a,b)=>{const s=sacrifice(a,1);gain(b,'poison',s*3);},'normal','support',['sacrifice','poison']);
 add('heat','熱の儀式','🔥',2,S,'眷属を最大2体生贄にし、敵に生贄1体につき熱2を与える。',(a,b)=>{const s=sacrifice(a,2);gain(b,'heat',s*2);},'normal','support',['sacrifice','heat']);
 add('rift','裂け目の掘削','⛏️',1,S,'裂隙3を得て、不死者を1体召喚する。',(a,b)=>{gain(a,'rift',3);summon(a,'undead',1);},'normal','setup',['rift','undead']);
 add('summon','群れの盾','🛡️',2,D,'眷属1体につき盾2を得る（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,summonCount(a)*2));},'normal','support',['shield']);
 add('summon','機械仕掛けの交換','🔩',2,S,'眷属1体を生贄にできた場合、機械兵を1体召喚する。',(a,b)=>{if(sacrifice(a,1))summon(a,'machine',1);},'normal','support',['machine','swap']);
 add('summon','精霊の水鏡','💧',2,S,'精霊を1体召喚し、HPを2回復する。',(a,b)=>{summon(a,'spirit',1);heal(a,2);},'normal','setup',['spirit','heal']);
 add('summon','幻獣の咆哮・改','🐾',2,A,'幻獣を1体召喚し、通常3ダメージを与える。',(a,b)=>{summon(a,'beast',1);hit(a,b,3);},'normal','setup',['beast','attack']);
 add('summon','群れの突進','🐺',3,A,'眷属1体につき通常2ダメージ（最大12）。',(a,b)=>{hit(a,b,Math.min(12,summonCount(a)*2));},'normal','payoff',['attack']);
 add('summon','巣穴の番','🕳️',1,D,'眷属1体につきHPを1回復する（最大3）。',(a,b)=>{heal(a,Math.min(3,summonCount(a)));},'normal','support',['heal']);
 add('poison','毒の羽虫','🦟',1,A,'通常2ダメージを与え、敵に毒2を与える。',(a,b)=>{hit(a,b,2);gain(b,'poison',2);},'normal','payoff',['poison','attack']);
 add('heat','熱の蹄','🐎',2,A,'通常4ダメージを与え、自分に熱1を得る。',(a,b)=>{hit(a,b,4);gain(a,'heat',1);},'normal','payoff',['heat','attack']);
 add('summon','冷たい寝床','❄️',2,D,'眷属を最大2体生贄にし、生贄1体につきHPを4回復する。',(a,b)=>{const s=sacrifice(a,2);heal(a,s*4);},'normal','support',['sacrifice','heal']);
 add('summon','墓守の鐘','🔔',3,D,'不死者1体につき盾2を得る（最大10）。',(a,b)=>{gain(a,'shield',Math.min(10,summonCount(a,'undead')*2));},'normal','support',['undead','shield']);
 add('summon','竜息の一閃','🐉',3,A,'竜1体を生贄にできた場合は通常8ダメージ、できなければ通常2ダメージ。',(a,b)=>{const s=sacrifice(a,1,'dragon');hit(a,b,s?8:2);},'normal','payoff',['dragon','attack']);
 add('shield','盾の供出','🛡️',1,S,'盾を最大4支払い、その半分の数の幻獣を召喚する。',(a,b)=>{const s=spend(a,'shield',4);summon(a,'beast',Math.floor(s/2));},'normal','support',['shield','beast']);
 add('summon','魔力の贄','🔮',0,S,'魔力を2支払えた場合、幻獣を1体召喚する。',(a,b)=>{if(spend(a,'energy',2)===2)summon(a,'beast',1);},'normal','setup',['energy','beast']);
 add('summon','夜明けの札','🌅',1,S,'1枚引き、幻獣を1体召喚する。',(a,b)=>{draw(a,1);summon(a,'beast',1);},'normal','setup',['draw','beast']);
 add('summon','霊体の補充','👻',1,S,'精霊を2体召喚する。',(a,b)=>{summon(a,'spirit',2);},'normal','setup',['spirit']);
 add('poison','腐葉の歌','🍂',1,S,'不死者を1体召喚し、敵に毒1を与える。',(a,b)=>{summon(a,'undead',1);gain(b,'poison',1);},'normal','setup',['undead','poison']);
 add('rift','祭壇の灰','🕯️',2,S,'眷属1体を生贄にし、生贄1体につき裂隙2と盾2を得る。',(a,b)=>{const s=sacrifice(a,1);gain(a,'rift',s*2);gain(a,'shield',s*2);},'normal','support',['sacrifice','rift']);
 add('summon','契約の証','📜',0,S,'眷属1体を生贄にし、その数だけ1枚引く。',(a,b)=>{const s=sacrifice(a,1);draw(a,s);},'normal','support',['sacrifice','draw']);

 // ---- rare (27) ----
 add('summon','竜を呼ぶ笛','🎶',3,S,'竜を1体召喚し、予兆2を得る。',(a,b)=>{summon(a,'dragon',1);gain(a,'omen',2);},'rare','setup',['dragon','omen']);
 add('summon','幻獣の大群','🐺',4,S,'幻獣を3体召喚する。',(a,b)=>{summon(a,'beast',3);},'rare','setup',['beast']);
 add('summon','精霊の大合唱・改','🎵',4,S,'精霊を3体召喚し、精霊1体につきHPを2回復する（最大12）。',(a,b)=>{summon(a,'spirit',3);heal(a,Math.min(12,summonCount(a,'spirit')*2));},'rare','payoff',['spirit','heal']);
 add('summon','霊柩の交渉','⚰️',2,S,'眷属1体を生贄にできた場合、魔力を3得る。',(a,b)=>{if(sacrifice(a,1))mana(a,3);},'rare','support',['sacrifice','energy']);
 add('summon','不死の門','🚪',3,S,'不死者を2体召喚し、盾を4得る。',(a,b)=>{summon(a,'undead',2);gain(a,'shield',4);},'rare','setup',['undead','shield']);
 add('summon','機械兵の号令・改','📯',3,S,'機械兵を2体召喚し、盾を6得る。',(a,b)=>{summon(a,'machine',2);gain(a,'shield',6);},'rare','setup',['machine','shield']);
 add('summon','血と鉄','🩸',3,A,'眷属を最大3体生贄にし、生贄1体につき通常3ダメージを与える。',(a,b)=>{const s=sacrifice(a,3);hit(a,b,s*3);},'rare','payoff',['sacrifice','attack']);
 add('poison','毒の供犠','🧪',2,S,'眷属を最大2体生贄にし、敵に生贄1体につき毒3、自分に盾2を与える。',(a,b)=>{const s=sacrifice(a,2);gain(b,'poison',s*3);gain(a,'shield',s*2);},'rare','payoff',['sacrifice','poison','shield']);
 add('heat','熱の換金・改','🔥',2,S,'自分の熱を全て消費し、消費量の半分の幻獣を召喚する（最大6体）。',(a,b)=>{const s=spend(a,'heat',a.heat);summon(a,'beast',Math.min(6,Math.floor(s/2)));},'rare','payoff',['heat','beast']);
 add('rift','裂隙の帳','🕳️',2,D,'裂隙を全て消費し、消費量だけ盾を得る（最大20）。',(a,b)=>{const s=spend(a,'rift',a.rift);gain(a,'shield',Math.min(20,s));},'rare','payoff',['rift','shield']);
 add('rift','墓場の財布','👛',1,S,'不死者を1体召喚し、盾を眷属数の半分得る（最大6）。',(a,b)=>{summon(a,'undead',1);gain(a,'shield',Math.min(6,Math.floor(a.minions/2)));},'rare','setup',['undead','shield']);
 add('summon','種族の入替','🔄',2,S,'眷属1体を生贄にし、同じ数の精霊を召喚する。',(a,b)=>{const s=sacrifice(a,1);summon(a,'spirit',s);},'rare','support',['swap','spirit']);
 add('summon','竜化','🐉',3,S,'幻獣を1体生贄にできた場合、竜を1体召喚する。',(a,b)=>{if(sacrifice(a,1,'beast'))summon(a,'dragon',1);},'rare','support',['swap','dragon']);
 add('summon','精霊から不死へ','👻',2,S,'精霊を1体生贄にできた場合、不死者を1体召喚する。',(a,b)=>{if(sacrifice(a,1,'spirit'))summon(a,'undead',1);},'rare','support',['swap','undead']);
 add('summon','機械の鋳直し','⚙️',2,S,'機械兵を1体生贄にし、盾を5得て、同数の幻獣を召喚する。',(a,b)=>{const s=sacrifice(a,1,'machine');gain(a,'shield',s*5);summon(a,'beast',s);},'rare','support',['swap','machine']);
 add('summon','眷属の魔力','🔮',1,S,'眷属数1体につき魔力1を得る（最大4）。',(a,b)=>{mana(a,Math.min(4,a.minions));},'rare','support',['energy']);
 add('summon','幻獣の爪痕','🐾',2,A,'幻獣1体につき通常3ダメージを与える（最大9）。',(a,b)=>{hit(a,b,Math.min(9,summonCount(a,'beast')*3));},'rare','payoff',['beast','attack']);
 add('summon','竜の尾撃','🐲',3,A,'竜1体につき通常5ダメージを与える（竜は最大3体まで数える）。',(a,b)=>{hit(a,b,Math.min(3,summonCount(a,'dragon'))*5);},'rare','payoff',['dragon','attack']);
 add('summon','不死の供物','💀',2,A,'不死者を全て生贄にし、生贄1体につき固定ダメージ3を与える。',(a,b)=>{const s=sacrifice(a,summonCount(a,'undead'),'undead');force(b,s*3);},'rare','payoff',['undead','force']);
 add('summon','魂の帳簿','📖',2,S,'眷属を最大10体生贄にし、生贄1体につき盾2を得る。',(a,b)=>{const s=sacrifice(a,Math.min(10,a.minions));gain(a,'shield',s*2);},'rare','payoff',['sacrifice','shield']);
 add('summon','精霊の盾','🛡️',2,D,'精霊1体につき盾2と予兆1を得る（最大5体）。',(a,b)=>{const n=Math.min(5,summonCount(a,'spirit'));gain(a,'shield',n*2);gain(a,'omen',n);},'rare','support',['spirit','shield','omen']);
 add('summon','呪われた群れ','🌑',2,S,'敵の罪1につき幻獣を1体召喚する（最大3体）。',(a,b)=>{summon(a,'beast',Math.min(3,b.sin));},'rare','payoff',['sin','beast']);
 add('summon','墓所の遺産','🪦',3,S,'裂隙を全て消費し、消費量の半分の不死者を召喚する（最大6体）。',(a,b)=>{const s=spend(a,'rift',a.rift);summon(a,'undead',Math.min(6,Math.floor(s/2)));},'rare','payoff',['rift','undead']);
 add('rift','死者の計算','🧮',1,S,'不死者1体につき裂隙1を得る（最大5）。',(a,b)=>{gain(a,'rift',Math.min(5,summonCount(a,'undead')));},'rare','setup',['undead','rift']);
 add('omen','星の見張り','✨',2,D,'予兆を最大10消費し、消費量1につき盾1とHP1を得る。',(a,b)=>{const s=spend(a,'omen',10);gain(a,'shield',s);heal(a,s);},'rare','payoff',['omen','shield','heal']);
 add('summon','竜眼の覚醒','👁️',4,S,'竜を2体召喚し、熱2を得る。',(a,b)=>{summon(a,'dragon',2);gain(a,'heat',2);},'rare','setup',['dragon','heat']);
 add('summon','召喚の裂け目','🌀',4,S,'不死者を2体と機械兵を1体召喚する。',(a,b)=>{summon(a,'undead',2);summon(a,'machine',1);},'rare','setup',['undead','machine']);

 // ---- epic (22) ----
 add('summon','眷属の大祭','🎉',4,S,'幻獣を3体召喚し、眷属の総数だけHPを回復する（最大12）。',(a,b)=>{summon(a,'beast',3);heal(a,Math.min(12,a.minions));},'epic','payoff',['beast','heal']);
 add('summon','生贄の契約','📜',3,S,'眷属を最大10体生贄にし、生贄1体につき魔力1と盾1を得る。',(a,b)=>{const s=sacrifice(a,Math.min(10,a.minions));mana(a,s);gain(a,'shield',s);},'epic','payoff',['sacrifice','energy','shield']);
 add('summon','種族の大転換','🔁',4,S,'精霊を全て幻獣に、幻獣を全て精霊に入れ替える。',(a,b)=>{const s1=sacrifice(a,summonCount(a,'spirit'),'spirit');const s2=sacrifice(a,summonCount(a,'beast'),'beast');summon(a,'beast',s1);summon(a,'spirit',s2);},'epic','payoff',['swap','spirit','beast']);
 add('summon','竜の戴冠','🐲',6,S,'竜を3体召喚し、熱3を得る。敵に罪3を刻む。',(a,b)=>{summon(a,'dragon',3);gain(a,'heat',3);gain(b,'sin',3);},'epic','payoff',['dragon','heat','sin']);
 add('summon','不死の軍団','💀',5,S,'不死者を4体召喚し、不死者1体につき盾2を得る（最大20）。',(a,b)=>{summon(a,'undead',4);gain(a,'shield',Math.min(20,summonCount(a,'undead')*2));},'epic','payoff',['undead','shield']);
 add('summon','機械仕掛けの要塞','🏰',5,D,'機械兵を3体召喚し、最大HPを4増やす。',(a,b)=>{summon(a,'machine',3);growMax(a,4);},'epic','payoff',['machine','max']);
 add('poison','毒の墓標','🪦',3,S,'不死者を最大10体生贄にし、生贄1体につき敵に毒4を与える。',(a,b)=>{const s=sacrifice(a,Math.min(10,summonCount(a,'undead')),'undead');gain(b,'poison',s*4);},'epic','payoff',['undead','poison']);
 add('heat','熱の大祭壇','🔥',4,S,'自分の熱を最大30消費し、消費量1につき敵に固定2ダメージを与える（最大60）。',(a,b)=>{const s=spend(a,'heat',30);force(b,s*2);},'epic','payoff',['heat','force']);
 add('rift','裂隙の発火','🌋',3,A,'裂隙を最大20消費し、消費量1につき通常1ダメージを与える。その後幻獣を1体召喚する。',(a,b)=>{const s=spend(a,'rift',20);hit(a,b,s);summon(a,'beast',1);},'epic','payoff',['rift','attack','beast']);
 add('energy','魔力の炉・改','⚗️',2,S,'魔力を5得る。眷属を1体生贄にできた場合、さらに魔力を3得る。',(a,b)=>{mana(a,5);if(sacrifice(a,1))mana(a,3);},'epic','support',['energy','sacrifice']);
 add('summon','召喚士の眼','👁️',3,B,'眷属1体につき攻撃力+1を得る（最大10）。',(a,b)=>{gain(a,'power',Math.min(10,a.minions));},'epic','support',['power','summon']);
 add('shield','盾の大聖堂・改','🕍',4,D,'盾を最大50消費し、消費量の半分だけHPを回復する。',(a,b)=>{const s=spend(a,'shield',50);heal(a,Math.floor(s/2));},'epic','payoff',['shield','heal']);
 add('summon','呪詛の召喚','🌑',3,S,'敵の罪を全て消費し、消費量1につき幻獣を1体召喚する（最大6体）。',(a,b)=>{const s=spend(b,'sin',b.sin);summon(a,'beast',Math.min(6,s));},'epic','payoff',['sin','beast']);
 add('summon','精霊の裁き','⚖️',4,S,'精霊を最大10体生贄にし、生贄1体につき予兆2とHP2を得る。',(a,b)=>{const s=sacrifice(a,Math.min(10,summonCount(a,'spirit')),'spirit');gain(a,'omen',s*2);heal(a,s*2);},'epic','payoff',['spirit','omen','heal']);
 add('summon','竜の贄','🐉',5,X,'竜を最大10体生贄にし、生贄1体につき固定ダメージ12を与える。',(a,b)=>{const s=sacrifice(a,Math.min(10,summonCount(a,'dragon')),'dragon');force(b,s*12);},'epic','payoff',['dragon','force']);
 add('summon','群れの解放','🌪️',3,A,'眷属1体につき通常4ダメージを与える（最大12体）。',(a,b)=>{hit(a,b,Math.min(12,a.minions)*4);},'epic','payoff',['attack']);
 add('summon','黄泉の帰還','🌘',4,S,'眷属を1体生贄にできた場合、墓地から1枚手札に戻す。',(a,b)=>{if(sacrifice(a,1))recover(a,1);},'epic','support',['sacrifice','recover']);
 add('summon','供犠の連鎖','⛓️',4,S,'眷属を最大3体生贄にし、生贄1体につき敵に毒2と熱1を与える。',(a,b)=>{const s=sacrifice(a,3);gain(b,'poison',s*2);gain(b,'heat',s);},'epic','payoff',['sacrifice','poison','heat']);
 add('summon','召喚の反射','🪞',2,D,'眷属1体につき反射1を得る（最大5）。',(a,b)=>{gain(a,'reflect',Math.min(5,a.minions));},'epic','support',['reflect']);
 add('summon','百鬼夜行・真','👹',6,S,'幻獣・不死者・機械兵を各2体召喚し、敵に罪2を刻む。',(a,b)=>{summon(a,'beast',2);summon(a,'undead',2);summon(a,'machine',2);gain(b,'sin',2);},'epic','payoff',['beast','undead','machine']);
 add('summon','墓守の王','👑',5,D,'不死者1体につき盾3と裂隙1を得る（最大8体）。',(a,b)=>{const n=Math.min(8,summonCount(a,'undead'));gain(a,'shield',n*3);gain(a,'rift',n);},'epic','payoff',['undead','shield','rift']);
 add('summon','魂の交換所','💱',2,S,'眷属を1体生贄にし、生贄1体につき魔力1と敵に罪2を与える。',(a,b)=>{const s=sacrifice(a,1);mana(a,s);gain(b,'sin',s*2);},'epic','support',['sacrifice','energy','sin']);

 // ---- legend (18) ----
 add('summon','大召喚の詠唱・改','🔮',6,S,'精霊を3体・幻獣を3体召喚し、眷属1体につきHPを1回復する（最大12）。',(a,b)=>{summon(a,'spirit',3);summon(a,'beast',3);heal(a,Math.min(12,a.minions));},'legend','payoff',['spirit','beast','heal']);
 add('summon','竜群の襲来','🐉',7,A,'竜を4体召喚し、竜1体につき通常4ダメージを与える（最大20）。',(a,b)=>{summon(a,'dragon',4);hit(a,b,Math.min(20,summonCount(a,'dragon')*4));},'legend','payoff',['dragon','attack']);
 add('summon','不死王の葬列','⚰️',6,S,'不死者を最大10体生贄にし、生贄1体につき盾4と敵に毒2を与える。',(a,b)=>{const s=sacrifice(a,Math.min(10,summonCount(a,'undead')),'undead');gain(a,'shield',s*4);gain(b,'poison',s*2);},'legend','payoff',['undead','shield','poison']);
 add('summon','生贄の大盃','🏺',5,S,'眷属を全て生贄にし、生贄1体につきHPを3回復する。',(a,b)=>{const s=sacrifice(a,a.minions);heal(a,s*3);},'legend','payoff',['sacrifice','heal']);
 add('summon','機械神の行進','⚙️',7,D,'機械兵を4体召喚し、機械兵1体につき盾5を得る（最大40）。',(a,b)=>{summon(a,'machine',4);gain(a,'shield',Math.min(40,summonCount(a,'machine')*5));},'legend','payoff',['machine','shield']);
 add('summon','精霊の王冠','👑',6,B,'精霊1体につき攻撃力2と予兆1を得る（最大10体）。',(a,b)=>{const n=Math.min(10,summonCount(a,'spirit'));gain(a,'power',n*2);gain(a,'omen',n);},'legend','payoff',['spirit','power','omen']);
 add('summon','竜の心臓・真','❤️‍🔥',8,S,'竜を全て生贄にし、生贄1体につき最大HPを5増やし自分に熱1を得る。',(a,b)=>{const s=sacrifice(a,summonCount(a,'dragon'),'dragon');growMax(a,s*5);gain(a,'heat',s);},'legend','payoff',['dragon','max','heat']);
 add('summon','祭壇の裁定','⚖️',6,A,'敵の罪を全て消費し、消費量1につき通常2ダメージを与える（最大60）。',(a,b)=>{const s=spend(b,'sin',30);hit(a,b,s*2);},'legend','payoff',['sin','attack']);
 add('summon','召喚のダブル','🪞',5,S,'幻獣を今の眷属数だけ召喚する（上限12体）。',(a,b)=>{summon(a,'beast',a.minions);},'legend','payoff',['beast','summon']);
 add('summon','黄昏の交換','🌇',5,S,'眷属を全て生贄にし、同数の不死者を召喚し、敵に生贄1体につき毒1を与える。',(a,b)=>{const s=sacrifice(a,a.minions);summon(a,'undead',s);gain(b,'poison',s);},'legend','payoff',['swap','undead','poison']);
 add('rift','裂隙の大地震','🌋',7,A,'裂隙を最大100消費し、消費量1につき固定1ダメージを与える。',(a,b)=>{const s=spend(a,'rift',100);force(b,s);},'legend','payoff',['rift','force']);
 add('summon','幻獣王の咆哮','🦁',8,A,'幻獣を全て生贄にし、生贄1体につき通常6ダメージを与える（最大12体）。',(a,b)=>{const s=sacrifice(a,summonCount(a,'beast'),'beast');hit(a,b,Math.min(12,s)*6);},'legend','payoff',['beast','attack']);
 add('summon','墓標の祈り','🙏',4,D,'不死者1体につき盾4とHP2を得る（最大8体）。',(a,b)=>{const n=Math.min(8,summonCount(a,'undead'));gain(a,'shield',n*4);heal(a,n*2);},'legend','support',['undead','shield','heal']);
 add('heat','熱の終焉・改','🔥',6,S,'自分の熱を最大60消費し、消費量1につき敵に強制1ダメージを与える。消費量10ごとに竜を1体召喚する。',(a,b)=>{const s=spend(a,'heat',60);force(b,s);summon(a,'dragon',Math.floor(s/10));},'legend','payoff',['heat','force','dragon']);
 add('summon','白骨の大聖堂','🦴',7,D,'不死者を最大10体生贄にし、生贄1体につき盾6を得る。最大HPを4増やす。',(a,b)=>{const s=sacrifice(a,Math.min(10,summonCount(a,'undead')),'undead');gain(a,'shield',s*6);growMax(a,4);},'legend','payoff',['undead','shield','max']);
 add('summon','種族の統一','🎭',4,S,'眷属を全て生贄にし、同数の精霊を召喚する。予兆を生贄1体につき1得る。',(a,b)=>{const s=sacrifice(a,a.minions);summon(a,'spirit',s);gain(a,'omen',s);},'legend','payoff',['swap','spirit','omen']);
 add('summon','供物の市場','🏪',5,S,'眷属を最大4体生贄にし、生贄1体につき魔力2・盾2を得て、敵に毒1を与える。',(a,b)=>{const s=sacrifice(a,4);mana(a,s*2);gain(a,'shield',s*2);gain(b,'poison',s);},'legend','payoff',['sacrifice','energy','shield','poison']);
 add('summon','死と再生・改','🔄',5,S,'墓地から3枚手札に戻し、不死者を2体召喚する。',(a,b)=>{recover(a,3);summon(a,'undead',2);},'legend','support',['recover','undead']);

 // ---- mythic (5, LR) ----
 add('summon','万象の召喚陣','🌌',10,S,'精霊・幻獣・不死者・機械兵・竜を各2体召喚する（上限12体）。',(a,b)=>{summon(a,'spirit',2);summon(a,'beast',2);summon(a,'undead',2);summon(a,'machine',2);summon(a,'dragon',2);},'mythic','payoff',['summon','lr']);
 add('summon','竜王の祭壇','🐲',11,X,'眷属を全て生贄にし、生贄1体につき固定ダメージ8を与える（最大12体、96）。',(a,b)=>{const s=sacrifice(a,a.minions);force(b,s*8);},'mythic','payoff',['sacrifice','force','lr']);
 add('summon','種族大交換','🔁',9,S,'眷属を全て生贄にし、同数の竜を召喚する。敵に罪4を刻む。',(a,b)=>{const s=sacrifice(a,a.minions);summon(a,'dragon',s);gain(b,'sin',4);},'mythic','payoff',['swap','dragon','lr']);
 add('summon','不死の大聖堂・真','⛪',8,D,'不死者を4体召喚し、最大HPを10増やして全回復する。',(a,b)=>{summon(a,'undead',4);growMax(a,10,true);},'mythic','payoff',['undead','max','lr']);
 add('summon','命の大循環・改','♾️',12,S,'眷属を全て生贄にし、生贄1体につきHPを5・魔力1回復し、盾を20得る。',(a,b)=>{const s=sacrifice(a,a.minions);heal(a,s*5);mana(a,s);gain(a,'shield',20);},'mythic','payoff',['sacrifice','heal','energy','lr']);

 if(cards.length-start!==100)throw Error('登録数を確認してください: '+(cards.length-start));
}
