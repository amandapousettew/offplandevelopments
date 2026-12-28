import {useEffect,useRef,useState} from 'react';
import {Check,ChevronLeft,CarFront} from 'lucide-react';
import {useLanguage} from './language';
import {projects} from './catalog';
import {ProjectComparison} from './project-comparison';
import {emptyPreferences} from './project-enquiry';
import {EnquiryForm,type ListedProject} from './enquiry-form';
import publicSite from './public-site.json';
import {purposeOptions,readWish,wishFeatures,wishKey,wishResults,type WishBrief} from './wishlist-model';
export function Wishlist({review,projectChoices,onSuccess}:{review:boolean;projectChoices:ListedProject[];onSuccess:()=>void}){
 const {tr,price,lang,basePath}=useLanguage();
 const [saved]=useState(()=>{
  try{const value=JSON.parse(localStorage.getItem(wishKey)||'null');return {brief:readWish(value?.brief),selected:Array.isArray(value?.selected)?[...new Set(value.selected.filter((id:unknown)=>projects.some(p=>p.id===id)))] as number[]:[]}}catch{return {brief:readWish(null),selected:[] as number[]}}
 });
 const [brief,setBrief]=useState<WishBrief>(saved.brief),[step,setStep]=useState(1),[selected,setSelected]=useState<number[]>(saved.selected),[contact,setContact]=useState(false),[all,setAll]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{try{localStorage.setItem(wishKey,JSON.stringify({brief,selected}))}catch{}},[brief,selected]);
 useEffect(()=>{heading.current?.focus()},[step,contact]);
 function update(change:Partial<WishBrief>){setBrief(current=>({...current,...change}));setContact(false);setAll(false)}
 const results=wishResults(brief),eligibleIds=results.map(r=>r.project.id),picked=selected.filter(id=>eligibleIds.includes(id));
 const towns=[...new Set(projects.filter(p=>!brief.countries.length||brief.countries.includes(p.country)).map(p=>p.town))];
 const titles=['How will you use your home?','Where would you like to buy?','What matters most to you?','Your project shortlist'];
 const toggle=(values:string[],v:string)=>values.includes(v)?values.filter(x=>x!==v):[...values,v];
 const summary=[tr('My home search'),tr(brief.role==='agent'?'I’m searching for a client':'I’m searching for myself'),tr('How will you use it?')+': '+tr(brief.purpose),tr('Buying timeline')+': '+tr(brief.timing),tr('Country')+': '+(brief.countries.map(tr).join(', ')||tr('Open to suggestions')),tr('Area')+': '+(brief.towns.join(', ')||tr('Open to suggestions')),tr('Budget')+': '+(brief.budget?tr('Up to ')+price(Number(brief.budget)):tr('Any price')),tr('Bedrooms')+': '+(brief.bedrooms?brief.bedrooms+'+':tr('Any')),tr('Must have')+': '+wishFeatures.filter(f=>brief.features[f.id]==='must').map(f=>tr(f.label)).join(', '),tr('Nice to have')+': '+wishFeatures.filter(f=>brief.features[f.id]==='nice').map(f=>tr(f.label)).join(', ')].join('\n');
 return <div className="wishlistFlow">
  <p className="eyeline">{tr('FIND YOUR HOME')}</p>
  <div className="wishProgress" aria-label={tr('Search progress')}>{titles.map((title,i)=><span key={title} aria-current={step===i+1?'step':undefined} className={step>=i+1?'reached':''}><b>{i+1}</b><span>{tr(['Your plans','Location','Priorities','Shortlist'][i])}</span></span>)}</div>
  <h2 id="wishlist-heading" ref={heading} tabIndex={-1}>{tr(contact?'Send your shortlist':titles[step-1])}</h2>
  {step===1&&<>
   <div className="wishRole" role="group" aria-label={tr('Who are you searching for?')}>{(['buyer','agent'] as const).map(role=><button type="button" key={role} aria-pressed={brief.role===role} onClick={()=>update({role})}>{tr(role==='agent'?'I’m searching for a client':'I’m searching for myself')}</button>)}</div>
   <p>{tr('Choose the option closest to your plans. You can change it later.')}</p>
   <div className="wishOptions">{purposeOptions.map(purpose=><button type="button" key={purpose} aria-pressed={brief.purpose===purpose} onClick={()=>update({purpose})}>{tr(purpose)}{brief.purpose===purpose&&<Check size={18}/>}</button>)}</div>
   <label className="wishTiming">{tr('Buying timeline')}<select value={brief.timing} onChange={event=>update({timing:event.target.value})}>{['Not sure yet','Within 3 months','Within 6 months','Within 12 months','Just exploring'].map(timing=><option key={timing} value={timing}>{tr(timing)}</option>)}</select></label>
  </>}
  {step===2&&<>
   <p>{tr('Choose either country, both, or leave your options open.')}</p>
   <div className="wishOptions countries">{['Spain','Portugal'].map(country=><button type="button" key={country} aria-pressed={brief.countries.includes(country)} onClick={()=>{const countries=toggle(brief.countries,country);update({countries,towns:brief.towns.filter(t=>projects.some(p=>p.town===t&&(!countries.length||countries.includes(p.country))))})}}>{tr(country)}{brief.countries.includes(country)&&<Check size={18}/>}</button>)}</div>
   <fieldset className="wishTownChoices"><legend>{tr('Any preferred areas?')}</legend>{towns.map(town=><label key={town}><input type="checkbox" checked={brief.towns.includes(town)} onChange={()=>update({towns:toggle(brief.towns,town)})}/>{town}</label>)}</fieldset>
   <p className="fine">{tr('No area selected means you’re open to suggestions.')}</p>
  </>}
  {step===3&&<>
   <div className="wishBasics"><label>{tr('Maximum starting price')}<select aria-label={tr("Maximum starting price")} value={brief.budget} onChange={e=>update({budget:e.target.value})}><option value="">{tr('Any price')}</option>{['250000','350000','500000','750000','1000000','1500000'].map(n=><option key={n} value={n}>{price(Number(n))}</option>)}</select></label><label>{tr('Minimum bedrooms')}<select aria-label={tr("Minimum bedrooms")} value={brief.bedrooms} onChange={e=>update({bedrooms:Number(e.target.value)})}><option value="0">{tr('Any')}</option>{[1,2,3].map(n=><option key={n} value={n}>{n}+</option>)}</select></label></div>
   <p>{tr('Tap the features you like. Mark your essentials as “Must have”.')}</p>
   <div className="wishFeatureGrid">{wishFeatures.map(f=>{const picked=brief.features[f.id];return <article key={f.id} className={picked?'chosen':''}><button className="wishImageChoice" type="button" aria-pressed={Boolean(picked)} onClick={()=>{const features={...brief.features};if(picked)delete features[f.id];else features[f.id]='nice';update({features})}}>{f.image?<img src={basePath+f.image} alt=""/>:<div className="wishIconChoice"><CarFront size={42}/></div>}<span>{tr(f.label)}</span>{picked&&<i><Check size={16}/></i>}</button>{picked&&<label className="wishEssential"><input type="checkbox" checked={picked==='must'} onChange={e=>update({features:{...brief.features,[f.id]:e.target.checked?'must':'nice'}})}/>{tr('Must have')}</label>}</article>})}</div>
   <p className="fine">{tr('These images illustrate your preferences. Each project’s actual features are checked separately.')}</p>
  </>}
  {step===4&&!contact&&<>
   <p>{tr('Explore the published options below. Select the projects you want our team to check.')}</p>
   <details className="wishSummary"><summary>{tr('Review your preferences')}</summary><p>{summary}</p></details>
   <p className="fine">{tr('Starting prices are not quotes for every layout. Availability, final prices and unconfirmed features need a team check.')}</p>
   {results.length? <div className="wishResults">{(all?results:results.slice(0,3)).map(({project,amount,check})=><article key={project.id}><img loading="lazy" src={basePath+'project-images/'+project.image+'.webp'} alt={project.name}/><div><p className="fine">{project.town} · {tr(project.country)}</p><h3>{project.name}</h3><strong>{amount===null?tr('Price on request'):tr('From ')+price(amount)}</strong><p className="wishCheck">{check.length?tr('To confirm: ')+check.map(tr).join(', '):tr('Fits your selected filters')}</p><div className="wishResultActions"><label><input type="checkbox" checked={picked.includes(project.id)} onChange={e=>setSelected(current=>e.target.checked?[...new Set([...current,project.id])]:current.filter(id=>id!==project.id))}/>{tr('Add to my shortlist')}</label><a href={basePath+publicSite.projectPrefixes[lang]+project.slug+'/'} target="_blank" rel="noopener noreferrer">{tr('Project details')} ↗</a></div></div></article>)}</div>:<div className="notice"><h3>{tr('No published options fit these filters yet.')}</h3><p>{tr('Adjust your preferences or send us your brief. We can check further options with the developers.')}</p></div>}
   {results.length>3&&<button type="button" className="textlink" onClick={()=>setAll(!all)}>{tr(all?'Show fewer':'Show all suggestions')} ({results.length})</button>}
   {picked.length>1&&<ProjectComparison results={results.filter(r=>picked.includes(r.project.id))}/>}
   <div className="wishContactPrompt"><h3>{tr('Let’s check the details together.')}</h3><p>{tr('Send your shortlist and preferences. Our team will check current availability and help you compare your options.')}</p><button className="pill dark" type="button" onClick={()=>setContact(true)}>{tr(picked.length?'Send my shortlist':'Send my search brief')}{picked.length>0&&' ('+picked.length+')'}</button><p className="fine">{tr('Your preferences are saved on this device. Contact details are only requested when you send.')}</p></div>
  </>}
  {step===4&&contact&&<EnquiryForm key={picked.join(',')} kind="Buyer" review={review} projects={projectChoices.filter(p=>eligibleIds.includes(p.id)).map(p=>({...p,preferences:emptyPreferences}))} initialIds={picked} initialMessage="" searchBrief={{text:summary,role:brief.role}} onSuccess={onSuccess}/>}
  <div className="wishNavigation">{step>1&&<button type="button" className="textlink" onClick={()=>contact?setContact(false):setStep(step-1)}><ChevronLeft size={16}/>{tr('Back')}</button>}{step<4&&<button type="button" className="pill dark" onClick={()=>setStep(step+1)}>{tr(step===3?'See suggested projects':'Continue')}</button>}</div>
 </div>
}
