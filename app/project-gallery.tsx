import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Images,X} from 'lucide-react';
import {useLanguage} from './language';
export function ProjectGallery({name,images}:{name:string;images:string[]}){
 const {tr,basePath}=useLanguage();const [open,setOpen]=useState(false);const dialog=useRef<HTMLDialogElement>(null);const figures=useRef<(HTMLElement|null)[]>([]);
 useEffect(()=>{
  if(!open)return;const previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow;dialog.current?.showModal();document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=overflow;previous?.focus()};
 },[open]);
 if(!images.length)return null;
 return <><button type="button" className="galleryTrigger" onClick={()=>setOpen(true)}><Images size={19}/>{tr('More project images')} ({images.length})</button>{open&&createPortal(<dialog className="imageGalleryDialog" ref={dialog} aria-label={name+' · '+tr('Project gallery')} onCancel={e=>{e.preventDefault();e.stopPropagation();setOpen(false)}} onClick={e=>{if(e.target===dialog.current)setOpen(false)}}><div className="imageGalleryHeader"><div><strong>{name}</strong><span>{images.length} {tr('project images')}</span></div><button type="button" onClick={()=>setOpen(false)} aria-label={tr('Close gallery')}><X size={23}/></button></div><div className="imageGalleryScroll" role="region" tabIndex={0} aria-label={tr('Project gallery')}><p className="fine">{tr('Images from the project material. Layouts and finishes may vary by home.')}</p><div className="galleryThumbnails">{images.map((image,i)=><button type="button" key={image} aria-label={tr('View image')+' '+(i+1)} onClick={()=>figures.current[i]?.scrollIntoView({behavior:'smooth',block:'start'})}><img loading="lazy" src={basePath+'project-images/'+image+'.webp'} alt=""/></button>)}</div>{images.map((image,i)=><figure key={image} ref={element=>{figures.current[i]=element}}><img loading={i?'lazy':'eager'} src={basePath+'project-images/'+image+'.webp'} alt={name+' · '+tr('Project image')+' '+(i+1)}/><figcaption>{tr('Project image')} {i+1} / {images.length}</figcaption></figure>)}</div></dialog>,document.body)}</>;
}
