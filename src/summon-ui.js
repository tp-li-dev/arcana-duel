// Summoning is one saved transaction. Large batches use a bounded, filterable
// result list rather than mounting a hundred full cards on a phone.
const PULL_PAGE_SIZE=20;
let pullResultPage=0,pullResultFilter='all';
function pullSummary(results){
 const rarity={normal:0,rare:0,epic:0,legend:0,mythic:0};let fresh=0,dust=0;
 for(const result of results){if(result.isNew)fresh++;dust+=result.dust||0;if(result.rarity in rarity)rarity[result.rarity]++;}
 return {count:results.length,fresh,duplicates:results.length-fresh,dust,rarity};
}
function renderPullResults(){
 const summary=pullSummary(lastPulls),large=lastPulls.length>20;
 const summaryEl=$('gacha-summary'),tools=$('gacha-result-tools'),pagerEl=$('gacha-result-pager');
 summaryEl.hidden=!summary.count;tools.hidden=!summary.count;
 summaryEl.innerHTML=summary.count?`<div class="pull-summary-lead"><strong>${summary.count}<small>枚の召喚結果</small></strong><span>新規 <b>${summary.fresh}</b> · 重複 ${summary.duplicates}<br>欠片 <b>+${summary.dust.toLocaleString()}</b></span></div><div class="pull-rarity-counts">${Object.entries(summary.rarity).reverse().map(([rarity,n])=>`<span class="rarity-${rarity}">${RARITIES[rarity].name} <b>${n}</b></span>`).join('')}</div>`:'';
 tools.innerHTML=[['all','すべて',summary.count],['new','新規',summary.fresh],['mythic','LR',summary.rarity.mythic],['legend','UR',summary.rarity.legend],['epic','SR',summary.rarity.epic],['duplicate','重複',summary.duplicates]].map(([id,label,n])=>`<button type="button" class="btn-secondary" data-pull-filter="${id}" aria-pressed="${pullResultFilter===id}">${label} <span>${n}</span></button>`).join('');
 const filtered=lastPulls.filter(result=>pullResultFilter==='all'||pullResultFilter==='new'&&result.isNew||pullResultFilter==='duplicate'&&!result.isNew||result.rarity===pullResultFilter);
 const pages=Math.max(1,Math.ceil(filtered.length/PULL_PAGE_SIZE));pullResultPage=clamp(pullResultPage,0,pages-1);
 const host=$('gacha-results');host.classList.toggle('pull-list',large);
 host.innerHTML=filtered.slice(pullResultPage*PULL_PAGE_SIZE,(pullResultPage+1)*PULL_PAGE_SIZE).map(result=>{
  const c=cards[result.id],tag=result.isNew?'NEW':'+'+result.dust+' 欠片';
  return large?`<button type="button" class="pull-result pull-row rarity-${result.rarity}" data-inspect="${c.id}" aria-label="${esc(c.name)}、${RARITIES[result.rarity].name}、${result.isNew?'新規獲得':'重複'}。効果を見る"><span class="pull-row-icon" aria-hidden="true">${c.icon}</span><span class="pull-row-copy"><strong>${esc(c.name)}</strong><small>${RARITIES[result.rarity].name} · ${esc(c.type)} · 魔力 ${c.cost}</small></span><span class="pull-row-tag ${result.isNew?'is-new':''}">${tag}</span></button>`:`<div class="pull-result rarity-${result.rarity}"><span class="pull-tag">${tag}</span>${cardHTML(c,'collection')}</div>`;
 }).join('')||(summary.count?'<p class="empty-state">この条件のカードはありません。</p>':`<div class="summon-empty"><span>✦</span><p>次のコンボを、ここから。</p><small>${(cards.length-112).toLocaleString()}種類から召喚。系統と収録セットを絞れます</small></div>`);
 pagerEl.hidden=pages<=1;pagerEl.innerHTML=pages>1?`<button type="button" class="btn-secondary" data-pull-page="-1" ${pullResultPage===0?'disabled':''} aria-label="召喚結果の前のページ">←</button><span>${pullResultPage+1} / ${pages} <small>(${filtered.length}枚)</small></span><button type="button" class="btn-secondary" data-pull-page="1" ${pullResultPage>=pages-1?'disabled':''} aria-label="召喚結果の次のページ">→</button>`:'';
}
function renderGacha(){
 renderHeader();renderConstructionKits();$('claim-reward').hidden=!getPendingReward();
 refreshSummonThemes();
 $('gacha-pity').innerHTML=`<span>UR保証まで <strong>${ECONOMY.urPity-profile.pity}</strong> 回</span>${cards.some(c=>c.rarity==='mythic')?`<span>LR保証まで <strong>${ECONOMY.lrPity-(profile.lrPity||0)}</strong> 回</span>`:''}<span>所持 <strong>${profile.owned.length.toLocaleString()}</strong> / ${cards.length.toLocaleString()}</span>`;
 for(const [key,count] of [['one',1],['ten',10],['hundred',100]]){const price=gachaPrice(count);$('pull-'+key).disabled=pullBusy||profile.gems<price;$('pull-'+key).setAttribute('aria-busy',String(pullBusy));$('gacha-cost-'+key).textContent=price.toLocaleString()+' 星石'+(count===10?' · SR以上保証':count===100?' · 10枚ごとにSR以上':'');}
 {const input=$('pull-count'),want=pullCountInput(),all=gachaMaxAffordable(profile.gems);
  const set=(id,count,label)=>{const btn=$(id),cost=$('gacha-cost-'+id.slice(5));if(!btn||!cost)return;const ok=count>=1&&count<=GACHA_MAX_COUNT,price=ok?gachaPrice(count):0;btn.disabled=pullBusy||!ok||profile.gems<price;cost.textContent=ok?count.toLocaleString()+'回 · '+price.toLocaleString()+' 星石':label;};
  set('pull-custom',want,'1〜'+GACHA_MAX_COUNT.toLocaleString()+'回');set('pull-thousand',1000,'');
  const allBtn=$('pull-all');if(allBtn){allBtn.disabled=pullBusy||all<1;$('gacha-cost-all').textContent=all<1?'星石が足りません':all.toLocaleString()+'回 · '+gachaPrice(all).toLocaleString()+' 星石'+(all>=GACHA_MAX_COUNT?'（上限）':'');}
  if(input&&input.max!==String(GACHA_MAX_COUNT))input.max=String(GACHA_MAX_COUNT);}
 if(!lastPulls.length)lastPulls=profile.history.slice(-(profile.latestPullCount||10));
 renderPullResults();
}
function pullCountInput(){const n=Number($('pull-count')?.value);return Number.isSafeInteger(n)?n:0;}
function requestPull(count){
 if(pullBusy)return;
 if(!Number.isSafeInteger(count)||count<1||count>GACHA_MAX_COUNT){toast('回数は1〜'+GACHA_MAX_COUNT.toLocaleString()+'回で指定してください');return;}
 if(count<=10){pull(count);return;}
 const price=gachaPrice(count);if(profile.gems<price){toast('星石が足りません');return;}
 const theme=$('gacha-banner').value,set=$('gacha-set').value,themeName=THEMES[theme]?.name||'全系統',setName=gachaSetOptions().find(option=>option.id===set)?.name||'すべて';
 modal(count.toLocaleString()+'回まとめて召喚',`<div class="pull-confirm"><p><strong>${count.toLocaleString()}回 · ${price.toLocaleString()} 星石</strong>を使います。</p><p class="muted">${esc(themeName)} · ${esc(setName)}</p><p>所持 ${profile.gems.toLocaleString()} → <strong>${(profile.gems-price).toLocaleString()} 星石</strong></p><p class="muted">10枚ごとにSR以上1枚。UR・LR保証のカウントも通して引き継ぎます。${count>100?'大量召喚は演出なしで、結果は一覧と要約で確認できます。':''}</p></div>`,[{label:'戻る'},{label:count.toLocaleString()+'回召喚する',primary:true,run:()=>{if(price!==gachaPrice(count)||theme!==$('gacha-banner').value||set!==$('gacha-set').value){toast('召喚条件が更新されました。内容を確認してください');requestPull(count);return;}pull(count);}}]);
}
async function pull(count){
 if(pullBusy)return;pullBusy=true;renderGacha();
 try{const results=gachaDraw(count,$('gacha-banner').value,secureRandom,$('gacha-set').value||'all');lastPulls=results;pullResultFilter='all';pullResultPage=0;renderPullResults();renderHeader();const summary=pullSummary(results);typeof fxPullReveal==='function'&&fxPullReveal(results,count);toast(`${count}回召喚 · 新規 ${summary.fresh}枚 · 欠片 +${summary.dust.toLocaleString()}`);await new Promise(resolve=>setTimeout(resolve,220));}
 catch(err){toast(err.message);}finally{pullBusy=false;renderGacha();if(currentView==='collection')renderCollection();}
}
function summonClick(el){
 if(el.dataset.pullFilter!==undefined){pullResultFilter=el.dataset.pullFilter;pullResultPage=0;renderPullResults();return true;}
 if(el.dataset.pullPage!==undefined){pullResultPage+=Number(el.dataset.pullPage);renderPullResults();$('gacha-summary').scrollIntoView({block:'start',behavior:'smooth'});return true;}
 return false;
}
function refreshSummonThemes(notifyChange=false){
 const selector=$('gacha-banner'),previous=selector.value||'all',set=$('gacha-set').value||'all',present=new Set(cards.filter(card=>gachaSetIncludes(card,set)).map(card=>card.theme));
 selector.innerHTML='<option value="all">全系統</option>'+Object.entries(THEMES).map(([id,theme])=>`<option value="${id}" ${present.has(id)?'':'disabled'}>${theme.icon} ${esc(theme.name)}${present.has(id)?'':'（対象なし）'}</option>`).join('');
 selector.value=previous==='all'||present.has(previous)?previous:'all';
 if(notifyChange&&previous!==selector.value)toast('この収録セットの全系統に切り替えました');
}
function bindSummonUI(){for(const [key,count] of [['one',1],['ten',10],['hundred',100]])$('pull-'+key).addEventListener('click',()=>requestPull(count));$('pull-thousand')?.addEventListener('click',()=>requestPull(1000));$('pull-custom')?.addEventListener('click',()=>requestPull(pullCountInput()));$('pull-all')?.addEventListener('click',()=>requestPull(gachaMaxAffordable(profile.gems)));$('pull-count')?.addEventListener('input',()=>renderGacha());$('gacha-set').addEventListener('change',()=>refreshSummonThemes(true));}
