for(const trigger of document.querySelectorAll('[data-gallery-open]')){
 const dialog=document.getElementById(trigger.dataset.galleryOpen);if(!dialog)continue;let overflow='';
 trigger.addEventListener('click',()=>{overflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden'});
 dialog.querySelector('[data-gallery-close]')?.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{document.body.style.overflow=overflow;trigger.focus()});
 for(const button of dialog.querySelectorAll('[data-gallery-index]'))button.addEventListener('click',()=>dialog.querySelectorAll('figure')[Number(button.dataset.galleryIndex)]?.scrollIntoView({behavior:'smooth',block:'start'}));
}
