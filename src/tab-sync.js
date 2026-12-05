/* Keep several tabs on one save. saveProfile() refuses to overwrite a save another tab has written;
 * this module makes the quiet tab follow that save instead of staying on an older copy. */
function adoptProfileFromStorage(text){
 if(typeof validateProfile!=='function'||typeof text!=='string')return false;
 let next;try{next=validateProfile(JSON.parse(text));}catch{return false;}
 profile=next;lastSavedProfileText=text;storageOK=true;storageMessage='別の画面の更新を反映しました';
 if(typeof applyTheme==='function')applyTheme();
 if(typeof refreshAll==='function')refreshAll();
 return true;
}
function initTabSync(){
 if(typeof window==='undefined'||typeof window.addEventListener!=='function')return;
 window.addEventListener('storage',event=>{
  if(event.key!==SAVE_KEY||typeof event.newValue!=='string'||event.newValue===lastSavedProfileText)return;
  adoptProfileFromStorage(event.newValue);
 });
}
initTabSync();
