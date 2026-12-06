/* Pile viewer: deck composition (order hidden), discard and exile (ordered), and hand.
   Read-only. The deck is shown as per-card counts because draw order is hidden information. */
const PILE_PAGE_SIZE=20;
const PILE_TABS=[['deck','山札'],['discard','捨て札'],['exile','除外'],['hand','手札']];
let pileTab='deck',pilePage=0;

function pileCardIds(tab){
 if(!p)return[];
 return Array.isArray(p[tab])?p[tab]:[];
}
// Deck: [{id,count}] sorted by cost, then name. Discard/exile: newest first. Hand: left to right.
function pileEntries(tab){
 const ids=pileCardIds(tab);
 if(tab==='deck'){
  const counts=new Map();for(const id of ids)counts.set(id,(counts.get(id)||0)+1);
  return [...counts].map(([id,count])=>({id,count})).sort((a,b)=>(cards[a.id]?.cost??0)-(cards[b.id]?.cost??0)||String(cards[a.id]?.name).localeCompare(String(cards[b.id]?.name),'ja')||a.id-b.id);
 }
 const list=ids.map((id,order)=>({id,count:1,order:order+1}));
 return tab==='discard'||tab==='exile'?list.reverse():list;
}
function pileRowHTML(entry,tab){
 const c=cards[entry.id];if(!c)return '<li class="pile-row"><span class="pile-name">不明なカード '+esc(entry.id)+'</span></li>';
 const lead=tab==='deck'?'×'+entry.count:'#'+entry.order;
 return '<li class="pile-row rarity-'+esc(c.rarity)+'"><span class="pile-lead">'+lead+'</span><span class="pile-icon" aria-hidden="true">'+esc(c.icon)+'</span><span class="pile-name">'+esc(c.name)+'</span><span class="pile-meta">'+esc(c.type)+' · 魔力 '+esc(c.cost)+'</span><button type="button" class="pile-inspect" data-inspect="'+esc(entry.id)+'" aria-label="'+esc(c.name)+'の効果を見る">詳細</button></li>';
}
function pilesHTML(){
 const tab=PILE_TABS.some(t=>t[0]===pileTab)?pileTab:'deck';
 const entries=pileEntries(tab),pages=Math.max(1,Math.ceil(entries.length/PILE_PAGE_SIZE));
 pilePage=Number.isFinite(pilePage)?Math.max(0,Math.min(pages-1,Math.floor(pilePage))):0;
 const shown=entries.slice(pilePage*PILE_PAGE_SIZE,(pilePage+1)*PILE_PAGE_SIZE);
 const total=pileCardIds(tab).length;
 const tabs=PILE_TABS.map(([key,label])=>'<button type="button" role="tab" class="pile-tab'+(key===tab?' is-active':'')+'" aria-selected="'+(key===tab)+'" data-pile-tab="'+key+'">'+label+' <b>'+pileCardIds(key).length+'</b></button>').join('');
 const note={deck:'引く順番は公開されません。内訳（カード別の残り枚数）のみ表示します。',discard:'新しく捨てた札が上に並びます。',exile:'除外された札は戻りません（回収効果を除く）。',hand:'左から順の手札です。'}[tab];
 const pager=pages>1?'<div class="pile-pager"><button type="button" class="btn-secondary" data-pile-page="-1" '+(pilePage===0?'disabled':'')+'>前へ</button><span>'+(pilePage+1)+' / '+pages+'</span><button type="button" class="btn-secondary" data-pile-page="1" '+(pilePage>=pages-1?'disabled':'')+'>次へ</button></div>':'';
 return '<div class="piles-view" data-piles-root="1"><div class="pile-tabs" role="tablist" aria-label="カードの置き場">'+tabs+'</div><p class="pile-note">'+note+(tab==='deck'?' 残り '+total+' 枚 / '+entries.length+' 種類':'')+'</p><ul class="pile-list">'+(shown.map(e=>pileRowHTML(e,tab)).join('')||'<li class="pile-empty">カードはありません</li>')+'</ul>'+pager+'</div>';
}
function showPiles(tab){
 if(!p)return;if(tab)pileTab=tab;pilePage=0;renderPiles();
}
function renderPiles(){
 modal('カードの置き場',pilesHTML(),[{label:'閉じる'}]);
 const m=$('modal');if(m)m.scrollTop=0;
}
function pilesClick(el){
 if(el.dataset.pileTab!==undefined){pileTab=el.dataset.pileTab;pilePage=0;renderPiles();return true;}
 if(el.dataset.pilePage!==undefined){const d=Number(el.dataset.pilePage);if(!el.disabled&&[-1,1].includes(d)){pilePage+=d;renderPiles();}return true;}
 if(el.id==='pile-counts'){showPiles();return true;}
 return false;
}
