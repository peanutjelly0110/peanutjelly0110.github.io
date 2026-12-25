(() => {
 const dlg=document.getElementById('full-image');
 if(!dlg || typeof dlg.showModal!=='function') return;
 const big=dlg.querySelector('img');
 const gallery=[...document.querySelectorAll('.plot a[data-open]')];
 gallery.forEach(link=>link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   const preview=link.querySelector('img');
   big.src=preview.currentSrc||preview.src;
   big.alt=link.dataset.open;
   dlg.showModal();
 }));
 dlg.querySelector('button').addEventListener('click',()=>dlg.close());
 dlg.addEventListener('click',e=>{ if(e.target===dlg)dlg.close() });
 dlg.addEventListener('close',()=>big.removeAttribute('src'));
})();
