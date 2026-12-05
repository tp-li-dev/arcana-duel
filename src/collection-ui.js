function renderCollectionLayout(){
 const compact=profile.settings.collectionLayout==='compact';
 $('collection-grid').classList.toggle('compact-catalog',compact);
 $('collection-tools').innerHTML=`<span class="muted">効果の全文はカードをタップ</span><div role="group" aria-label="表示形式">${[['cards','カード'],['compact','一覧']].map(([id,label])=>`<button type="button" class="btn-secondary" data-collection-layout="${id}" aria-pressed="${profile.settings.collectionLayout===id}">${label}</button>`).join('')}</div>`;
}
function toggleFavorite(id){
 if(!cards[id])return;
 try{const added=profileTransaction(()=>{const index=profile.favorites.indexOf(id);if(index>=0){profile.favorites.splice(index,1);return false;}profile.favorites.push(id);return true;});if(currentView==='collection')renderCollection();if(currentView==='decks')renderDecks();cardDetail(id);toast(added?'お気に入りに登録しました':'お気に入りを解除しました');}
 catch(err){cardDetail(id,err.message);}
}
function collectionClick(el){
 const layout=el.dataset.collectionLayout;if(layout===undefined)return false;
 if(!['cards','compact'].includes(layout))return true;
 try{profileTransaction(()=>{profile.settings.collectionLayout=layout;});renderCollection();}catch(err){toast(err.message);}return true;
}
