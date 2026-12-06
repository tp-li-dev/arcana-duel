/* 神殺し篇 B (theme slayer): 50 authored cards.
 * Damage 17 (payoff), sin marks and守りの剥奪 15 (setup), 神罰 smite and conditional payoffs 10 (payoff),
 * rules and support 8. The axis is 刻印 (gain sin on the foe) and 剥奪 (strip the foe's shield,
 * resist and power directly), then 神罰 (smite consumes the sin; force ignores shield and resist).
 * Uses only engine helpers: hit, force, smite, gain, spend, draw, rule. Mutations of b.shield /
 * b.resist / b.power / b.sin are direct and clamped at 0 (never negative).
 * Descriptions state the exact numbers so the deck analyzer and the player see the same thing.
 */
const SLAYER_B_COUNT=50;
{
 const add=(name,icon,cost,type,desc,fx,role,rarity,tags)=>{
  N(name,icon,cost,type,desc,fx,{theme:'slayer',rarity,role,tags:['slayer',...tags],edition:'slayer'});
 };

 // ---- ダメージ 17 (role payoff) ----
 add('陰を穿つ針','🪡',0,A,'貫通2ダメージ。',(a,b)=>hit(a,b,2,true),'payoff','normal',['pierce','attack']);
 add('砕けた護符','📿',0,A,'敵の盾を消し、3ダメージ。',(a,b)=>{b.shield=0;hit(a,b,3)},'payoff','normal',['shield','attack']);
 add('罪裂きの鉤','🪝',0,A,'2+敵の罪（加算上限3）ダメージ。',(a,b)=>hit(a,b,2+Math.min(3,b.sin)),'payoff','normal',['sin','attack']);
 add('断神の刃','🗡️',1,A,'貫通4ダメージ。',(a,b)=>hit(a,b,4,true),'payoff','normal',['pierce','attack']);
 add('罪割りの斧','🪓',1,A,'3+敵の罪（加算上限5）ダメージ。',(a,b)=>hit(a,b,3+Math.min(5,b.sin)),'payoff','normal',['sin','attack']);
 add('白炎の矢','🏹',1,A,'敵の盾を消し、5ダメージ。',(a,b)=>{b.shield=0;hit(a,b,5)},'payoff','rare',['shield','attack']);
 add('神殺しの投石','🪨',1,S,'敵に3ダメージ。1枚引く。',(a,b)=>{hit(a,b,3);draw(a,1)},'payoff','normal',['attack','draw']);
 add('聖印の槍','🔱',2,A,'貫通7ダメージ。敵に罪1。敵の罪が3以上なら盾3。',(a,b)=>{hit(a,b,7,true);gain(b,'sin',1);if(b.sin>=3)gain(a,'shield',3);},'payoff','rare',['pierce','attack','sin','shield']);
 add('軽減砕き','💥',2,A,'敵の軽減を0にし、4+（砕いた軽減÷10の切り捨て）ダメージ。貫通。',(a,b)=>{const r=Math.max(0,b.resist);b.resist=0;hit(a,b,4+Math.floor(r/10),true)},'payoff','rare',['resist','pierce','attack']);
 add('天蓋破りの矢','🎯',2,S,'敵に貫通5ダメージ。自分の攻撃力+1。',(a,b)=>{hit(a,b,5,true);gain(a,'power',1)},'payoff','rare',['pierce','attack','power']);
 add('神喰いの一撃','⚔️',1,A,'敵の盾を最大3剥ぎ、6ダメージ。敵に罪1+剥いだ盾の量。盾を剥げたらHP3回復。',(a,b)=>{const n=spend(b,'shield',3);hit(a,b,6);gain(b,'sin',1+n);if(n)heal(a,3);},'payoff','rare',['shield','attack','sin','heal']);
 add('神威断ち','🌑',2,A,'敵の攻撃力を全て剥ぎ、8ダメージ。敵に罪2。剥いだ攻撃力と同量の盾（最大8）。',(a,b)=>{const n=spend(b,'power',b.power);hit(a,b,8);gain(b,'sin',2);gain(a,'shield',Math.min(8,n));},'payoff','rare',['power','attack','sin','shield']);
 add('罪深き鎖','⛓️',3,A,'4+敵の罪×2（加算上限8）ダメージ。',(a,b)=>hit(a,b,4+Math.min(8,b.sin*2)),'payoff','epic',['sin','attack']);
 add('竜殺しの穂先','🐉',4,S,'敵に9ダメージ。敵に罪2。',(a,b)=>{hit(a,b,9);gain(b,'sin',2)},'payoff','epic',['attack','sin']);
 add('天討の矢','🌠',3,A,'敵の盾が5以上なら1枚引く。貫通12ダメージ。敵に罪1。',(a,b)=>{if(b.shield>=5)draw(a,1);hit(a,b,12,true);gain(b,'sin',1);},'payoff','legend',['pierce','attack','sin','draw']);
 add('神殺しの戦鎚','⚒️',4,A,'敵の盾を消し、12ダメージ。',(a,b)=>{b.shield=0;hit(a,b,12)},'payoff','epic',['shield','attack']);
 add('神殺しの大剣','🗡',5,A,'貫通12+敵の罪×2（加算上限12）ダメージ。',(a,b)=>hit(a,b,12+Math.min(12,b.sin*2),true),'payoff','epic',['pierce','sin','attack']);

 // ---- 刻印・剥奪 15 (role setup) ----
 add('罪の印','🩸',0,S,'敵に罪1。1枚引く。',(a,b)=>{gain(b,'sin',1);draw(a,1)},'setup','normal',['sin','draw']);
 add('護符剥がし','🧷',0,S,'敵の盾を2剥ぐ。',(a,b)=>{b.shield=Math.max(0,b.shield-2)},'setup','normal',['shield']);
 add('罪の烙印','🔖',1,S,'敵に罪2。',(a,b)=>gain(b,'sin',2),'setup','normal',['sin']);
 add('力の封じ','🔗',1,S,'敵の攻撃力を2剥ぐ。敵に罪1。',(a,b)=>{b.power=Math.max(0,b.power-2);gain(b,'sin',1)},'setup','normal',['power','sin']);
 add('盾の瓦解','🏚️',1,S,'敵の盾を全て剥ぐ。敵に罪1。',(a,b)=>{b.shield=0;gain(b,'sin',1)},'setup','normal',['shield','sin']);
 add('軽減の亀裂','🌫️',1,S,'敵の軽減を全て剥ぐ。敵に罪2。剥いだ軽減10％につき盾2（最大18）。',(a,b)=>{const n=spend(b,'resist',b.resist);gain(b,'sin',2);gain(a,'shield',Math.min(18,Math.floor(n/10)*2));},'setup','rare',['resist','sin','shield']);
 add('神の名札','🏷️',2,S,'敵に罪3。1枚引く。',(a,b)=>{gain(b,'sin',3);draw(a,1)},'setup','normal',['sin','draw']);
 add('軽減の半減','⚖️',3,S,'敵の軽減を半分にし、敵に罪3。',(a,b)=>{b.resist=Math.floor(Math.max(0,b.resist)/2);gain(b,'sin',3)},'setup','epic',['resist','sin']);
 add('聖痕の刻み','🩹',2,S,'敵の盾と攻撃力を半分にし、敵に罪2。',(a,b)=>{b.shield=Math.floor(Math.max(0,b.shield)/2);b.power=Math.floor(Math.max(0,b.power)/2);gain(b,'sin',2)},'setup','rare',['shield','power','sin']);
 add('神殺しの誓い','🕯️',2,S,'敵に罪2。自分の攻撃力+1。',(a,b)=>{gain(b,'sin',2);gain(a,'power',1)},'setup','normal',['sin','power']);
 add('力の簒奪','🥀',2,S,'敵の攻撃力を全て剥ぐ。敵に罪1。',(a,b)=>{b.power=0;gain(b,'sin',1)},'setup','normal',['power','sin']);
 add('堕神の傷跡','🕳️',4,S,'敵に罪4。敵の軽減を全て剥ぐ。',(a,b)=>{gain(b,'sin',4);b.resist=0},'setup','legend',['sin','resist']);
 add('神威を剥ぐ','🌓',3,S,'敵の軽減と攻撃力を全て剥ぎ、敵に罪3。',(a,b)=>{b.resist=0;b.power=0;gain(b,'sin',3)},'setup','rare',['resist','power','sin']);
 add('神罰の準備','⏳',4,S,'敵に罪6。敵の盾と攻撃力を全て剥ぐ。',(a,b)=>{gain(b,'sin',6);b.shield=0;b.power=0},'setup','epic',['sin','shield','power']);
 add('神を裸にする','🪞',5,S,'敵に罪8。敵の軽減・盾・攻撃力を全て剥ぐ。',(a,b)=>{gain(b,'sin',8);b.resist=0;b.shield=0;b.power=0},'setup','epic',['sin','resist','shield','power']);

 // ---- 神罰 10 (role payoff). smite consumes the foe's sin; force ignores shield and resist. ----
 add('神罰の鐘','🔔',1,A,'敵の罪を全て消費し、2+消費した罪×2の固定ダメージ。盾・軽減を無視。',(a,b)=>smite(a,b,2),'payoff','normal',['smite','sin']);
 add('罪の審判','⚖️',3,A,'敵の罪を全て消費し、3+消費した罪の固定ダメージ。盾・軽減を無視。',(a,b)=>smite(a,b,3,1),'payoff','epic',['smite','sin']);
 add('天罰の雷','⚡',4,S,'敵の罪を全て消費し、2+消費した罪×3の固定ダメージ。盾・軽減を無視。',(a,b)=>smite(a,b,2,3),'payoff','epic',['smite','sin']);
 add('慈悲なき神罰','🌩️',4,A,'敵の罪は消費せず、4+敵の罪×2の固定ダメージ。盾・軽減を無視。',(a,b)=>smite(a,b,4,2,true),'payoff','legend',['smite','sin']);
 add('罪の鋳造','🔥',3,S,'敵に罪2を刻み、敵の罪を全て消費して2+消費した罪×2の固定ダメージ。盾・軽減を無視。',(a,b)=>{gain(b,'sin',2);smite(a,b,2,2)},'payoff','rare',['smite','sin']);
 add('神殺しの業火','🌋',5,A,'敵の罪を全て消費し、6+消費した罪×3の固定ダメージ。盾・軽減を無視。',(a,b)=>smite(a,b,6,3),'payoff','epic',['smite','sin']);
 add('断罪の鐘楼','🕍',4,A,'敵の盾と軽減を消し、敵の罪を全て消費して5+消費した罪×2の固定ダメージ。',(a,b)=>{b.shield=0;b.resist=0;smite(a,b,5,2)},'payoff','legend',['smite','shield','resist']);
 add('神殺しの審判','🏛️',5,A,'敵の罪を全て消費し、8+消費した罪×3の固定ダメージ。盾・軽減を無視。',(a,b)=>smite(a,b,8,3),'payoff','legend',['smite','sin']);
 add('終末の神罰','☄️',6,A,'敵の罪を全て消費し、10+消費した罪×4の固定ダメージ。盾・軽減を無視。',(a,b)=>smite(a,b,10,4),'payoff','legend',['smite','sin']);
 add('神殺しの終幕','🌅',8,S,'敵の盾・軽減・攻撃力を全て消し、敵の罪を全て消費して12+消費した罪×5の固定ダメージ。',(a,b)=>{b.shield=0;b.resist=0;b.power=0;smite(a,b,12,5)},'payoff','legend',['smite','shield','resist','power']);

 // ---- ルール・補助 8 (role support) ----
 add('罪の寄生','📿',1,R,'以後、自分のターン終了時に敵へ罪1。',(a)=>rule(a,'end','sin',1,'enemy'),'support','rare',['rule','sin']);
 add('穢れた刃','🩸',2,R,'以後、自分が攻撃するたび敵へ罪1。',(a)=>rule(a,'attack','sin',1,'enemy'),'support','rare',['rule','sin','attack']);
 add('夜明けの鐘','🔔',2,R,'以後、自分のターン開始時に攻撃力+2。',(a)=>rule(a,'start','power',2),'support','rare',['rule','power']);
 add('罪の換金','💱',2,S,'敵の罪を最大4消費し、消費量の半分（切り捨て）の魔力を得る。',(a,b)=>gain(a,'energy',Math.floor(spend(b,'sin',4)/2)),'support','rare',['sin','energy']);
 add('神域の偵察','🔍',0,S,'敵の罪が3以上なら1枚引く。',(a,b)=>{if(b.sin>=3)draw(a,1)},'support','rare',['sin','draw']);
 add('神殺しの号令','📯',3,S,'敵に罪2。自分の攻撃力+2。1枚引く。',(a,b)=>{gain(b,'sin',2);gain(a,'power',2);draw(a,1)},'support','epic',['sin','power','draw']);
 add('神罰の予告','📜',3,R,'以後、自分のターン開始時に敵へ罪1。自分のターン終了時に攻撃力+1。',(a)=>{rule(a,'start','sin',1,'enemy');rule(a,'end','power',1)},'support','epic',['rule','sin','power']);
 add('報復の刻印','🪞',4,R,'以後、自分がダメージを受けるたび敵へ罪2。',(a)=>rule(a,'hurt','sin',2,'enemy'),'support','epic',['rule','sin']);
}
