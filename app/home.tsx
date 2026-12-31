"use client";
import {useState,useRef,useEffect} from "react";
import {MapPin, SlidersHorizontal, X, Menu, ChevronLeft, ChevronRight, Building2, Ruler, BedDouble} from "lucide-react";
import {projectCode} from "./units";
import type {Workspace} from "./crm-server";
import {SearchHelp,pauseSearchHelp} from "./search-help";
import {ProjectEnquiry,emptyPreferences,readPreferences,type ProjectPreferences} from "./project-enquiry";
import {EnquiryForm,type EnquiryKind} from "./enquiry-form";
import {SourceProjectContent} from "./source-project-content";
import {publishedUnits} from "./project-unit-data";
import {Wishlist} from "./wishlist";
import websiteCopy from "./website-copy.json";
import {BuyerFaq} from "./buyer-faq";
import {BuyerGuidance} from "./buyer-guidance";
import {BookingLink} from "./booking";
import {AreaGuide} from "./area-guide";
import {LocationMap} from "./location-map";
import {containsPoint,validBounds,type SearchBounds} from "./search-bounds";
import {areas,searchArea} from "./areas";
import {Search} from "lucide-react";
import {useLanguage} from "./language";
import {projects,amenityOptions,isResidential,priceMatches,budgetOptions,cardArea,listingPrice,listingPriceNote} from "./catalog";
import publicSite from "./public-site.json";
import {isLanguage,languageNames,type Language} from "./lang";
import {recordEnquirySource} from "./enquiry-source.mjs";
import {WhatsAppLink} from "./whatsapp";
type Project=(typeof projects)[number];
const heroIds=[7,8,9];
function projectPage(slug:string,lang:Language){
 return publicSite.projectPrefixes[lang]+slug+"/";
}
function Brand(){const {tr,basePath}=useLanguage();return <a className="brand" href="#" aria-label={tr("OffplanDevelopments, home")}><img src={basePath+"offplandevelopments-logo.svg"} width={470} height={130} alt="OffplanDevelopments"/></a>}
function LanguageSelect({className}:{className?:string}){
 const {lang,setLang,tr}=useLanguage();
 return <select className={className} aria-label={tr("Language")} value={lang} onChange={event=>{const value=event.target.value;if(isLanguage(value))setLang(value)}}>
  {Object.entries(languageNames).map(([code,label])=><option key={code} value={code} lang={code}>{label}</option>)}
 </select>;
}
export default function Home({stock,review=false}:{stock:Workspace["stock"];review?:boolean}){
 const {tr,lang,price,basePath}=useLanguage();
 const [country,setCountry]=useState("All"),[limit,setLimit]=useState(6),[slide,setSlide]=useState(0),[filters,setFilters]=useState(false),[type,setType]=useState("All"),[budget,setBudget]=useState("All"),[menu,setMenu]=useState(false),[detail,setDetail]=useState<Project|null>(null),[kind,setKind]=useState<EnquiryKind|"">(""),[tab,setTab]=useState("Overview");
 const menuButton=useRef<HTMLButtonElement>(null);
 const [amenities,setAmenities]=useState<string[]>([]);
 const [catalogue,setCatalogue]=useState<"homes"|"investments">("homes");
 const [reservationUnitId,setReservationUnitId]=useState("");
 const [wishOpen,setWishOpen]=useState(false);
 const [enquirySent,setEnquirySent]=useState(false);
 const [initialMessage,setInitialMessage]=useState("");
 const [requestedIds,setRequestedIds]=useState<number[]>([]);
 const [preferences,setPreferences]=useState<Record<number,ProjectPreferences>>({});
 const [preferencesLoaded,setPreferencesLoaded]=useState(false);
 const [query,setQuery]=useState(""),[mapOpen,setMapOpen]=useState(false);
 const [bounds,setBounds]=useState<SearchBounds|null>(null);
 const [searchLoaded,setSearchLoaded]=useState(false);
 useEffect(()=>{if(review)recordEnquirySource()},[review]);
 useEffect(()=>{
   try{
     setMapOpen(!window.matchMedia("(max-width:680px)").matches);
     const pref=JSON.parse(localStorage.getItem("offplan-search-v1")||"null");
     if(pref){
       if(Array.isArray(pref.amenities))setAmenities(pref.amenities.filter((v:unknown)=>amenityOptions.some(o=>o.id===v)));
       if(!window.matchMedia("(max-width:680px)").matches&&typeof pref.mapOpen==="boolean")setMapOpen(pref.mapOpen);
       if(pref.amenities?.length)setFilters(true);
       if(["All","Spain","Portugal",...projects.map(p=>p.country)].includes(pref.country))setCountry(pref.country);
       if(["All",...budgetOptions].includes(pref.budget))setBudget(pref.budget);
       if(["All",...projects.map(p=>p.type)].includes(pref.type)){setType(pref.type);setFilters(pref.type!=="All"||Boolean(pref.amenities?.length))}
       if(typeof pref.query==="string")setQuery(pref.query);
       if(validBounds(pref.bounds))setBounds(pref.bounds);
     }
   }catch{}
   setSearchLoaded(true);
 },[]);
 useEffect(()=>{
   if(searchLoaded)try{localStorage.setItem("offplan-search-v1",JSON.stringify({country,budget,type,query,bounds,amenities,mapOpen}))}catch{}
 },[searchLoaded,country,budget,type,query,bounds,amenities,mapOpen]);
 function resetSearch(){setAmenities([]);setCountry("All");setType("All");setBudget("All");setQuery("");setBounds(null);setLimit(6)}
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  try{
   const drafts=JSON.parse(localStorage.getItem("offplan-project-preferences")||"{}");
   if(drafts&&typeof drafts==="object"){
    setPreferences(Object.fromEntries(projects.map(project=>[project.id,readPreferences(drafts[project.id])])));
   }
  }catch{}
  setPreferencesLoaded(true);

  const reservationUnit=publishedUnits.find(unit=>unit.id===params.get("reserve"));
  const reservationProject=reservationUnit&&projects.find(project=>project.code===reservationUnit.project);
  if(reservationUnit&&reservationProject){setReservationUnitId(reservationUnit.id);setRequestedIds([reservationProject.id]);setKind("Reservation")}
  if(params.get("wishlist")==="1")setWishOpen(true);
  if(params.get("enquiry")==="developer")setKind("Developer");
  if(params.get("catalogue")==="investments"){
   setCatalogue("investments");
   
   setType("All");
  }
  const project=projects.find(item=>item.slug===(params.get("project")||params.get("save")));
  if(project){setDetail(project);setTab("Overview")}
 },[]);
 useEffect(()=>{
  if(preferencesLoaded)try{localStorage.setItem("offplan-project-preferences",JSON.stringify(preferences))}catch{}
 },[preferencesLoaded,preferences]);

 const dialog=useRef<HTMLDialogElement>(null);
 const active=Boolean(detail||kind||wishOpen);
 useEffect(()=>{if(active){dialog.current?.showModal();document.body.style.overflow="hidden"}else{dialog.current?.close();document.body.style.overflow=""}return()=>{document.body.style.overflow=""}},[active]);
 const close=()=>{setDetail(null);setKind("");setWishOpen(false)};
 const startWishlist=()=>{setDetail(null);setKind("");setMenu(false);setWishOpen(true)};
 const openForm=(kind:EnquiryKind,ids:number[]=[],message="")=>{
  setWishOpen(false);
  setInitialMessage(message);
  setMenu(false);
  setRequestedIds(ids);
  setDetail(null);
  setKind(kind);
 };
 const show=(p:Project)=>{setWishOpen(false);setKind("");setDetail(p);setTab("Overview")};const hero=projects[heroIds[slide]];
 const fromPrice=(p:Project)=>{const a=stock.filter(u=>u.project===projectCode(p.name)&&u.status==="Available");return listingPrice(p,a.length?Math.min(...a.map(u=>u.price)):p.price)};

 const collection=projects.filter(p=>isResidential(p)===(catalogue==="homes"));
 const matches=collection.filter(p=>amenities.every(id=>p.amenities.includes(id))&&(!bounds||containsPoint(bounds,areas[p.town].centre))&&searchArea(query,p.town,p.region,p.country)&&(country==="All"||p.country===country)&&(type==="All"||p.type===type)&&priceMatches(fromPrice(p),budget)).sort((a,b)=>(fromPrice(a)??Infinity)-(fromPrice(b)??Infinity));
 const requestedProjects=projects
  .map(project=>({id:project.id,code:project.code,name:project.name,preferences:preferences[project.id]||emptyPreferences}));
 const agencyPage=review?basePath+publicSite.agents[lang]:"#partner";
 const showCatalogue=(view:"homes"|"investments")=>{
  setCatalogue(view);
  
  setType("All");
  setLimit(6);
 };
 const c=websiteCopy[lang];
 return <>
 <header className="siteHeader" onKeyDown={event=>{
  if(event.key==="Escape"&&menu){
   setMenu(false);
   menuButton.current?.focus();
  }
 }}>
  <Brand/>
  <nav id="site-navigation" aria-label={tr("Main navigation")} className={menu?"open":""}>
   <a href="#projekt" onClick={()=>setMenu(false)}>{tr("Developments")}</a>
   <a href={agencyPage} onClick={()=>setMenu(false)}>{tr("For estate agents")}</a>
   <a href="#developers" onClick={()=>setMenu(false)}>{tr("For developers")}</a>
   <a href="#om" onClick={()=>setMenu(false)}>{tr("About us")}</a>
   {!review&&<a href="/partners">{tr("Partner login")}</a>}
   <div className="mobileMenuTools">
    <BookingLink className="pill dark menuBooking"/>
    <label>{tr("Language")}
     <LanguageSelect/>
    </label>
    <button type="button" className="pill dark" onClick={()=>openForm("Buyer")}>{tr("Get in touch")}</button>
   </div>
  </nav>
  <div className="actions">
   <LanguageSelect className="languageSelect"/>
   <BookingLink className="pill dark headerBooking"/>
   <button ref={menuButton} type="button" className="mobile" aria-expanded={menu} aria-controls="site-navigation" onClick={()=>setMenu(open=>!open)}>
    <span>{menu?tr("Close"):tr("Menu")}</span>{menu?<X size={20}/>:<Menu size={20}/>}
   </button>
  </div>
 </header>
 <main><section className="hero" style={{backgroundImage:"linear-gradient(90deg,rgba(23,23,23,.68),rgba(28,28,28,.17) 78%),linear-gradient(0deg,rgba(26,26,26,.43),transparent 28%),url("+basePath+"project-images/"+hero.image+".webp)"}}>
 <div className="heroText">
  <small className="heroEyebrow" lang={lang}><i aria-hidden="true"/>{tr("Off-plan developments")}</small>
  <h1 className="holidayHeading" lang={lang}>
   <span>{c.heroStrong}</span>{" "}
   <em>{c.heroLight}</em>
  </h1>
  <p className="heroSubtitle">{c.heroSubtitle}</p>
   <a className="pill light" href="#projekt" onClick={()=>{if(catalogue!=="homes")showCatalogue("homes")}}>{c.heroButton}</a>
 </div>
 <div className="heroFoot"><button className="location" onClick={()=>show(hero)}><MapPin size={16}/> {tr(hero.town)}, {tr(hero.region)}</button><div className="slideControls"><span>0{slide+1} / 03</span><button aria-label={tr("Previous image")} onClick={()=>setSlide((slide+2)%3)}><ChevronLeft/></button><button aria-label={tr("Next image")} onClick={()=>setSlide((slide+1)%3)}><ChevronRight/></button></div></div></section>
 <section id="projekt" className="collection"><small className="eyeline">{tr("THE COLLECTION")}</small>
 <div className="collectionHead"><h2>{c.collectionTitle}</h2><label className="locationSearch compactSearch"><Search size={18}/><input aria-label={tr("Search locations")} type="search" placeholder={tr("Search a town, region or country")} value={query} onChange={e=>{setQuery(e.target.value);setLimit(6)}}/></label></div>
 <p className="collectionIntro">{c.collectionIntro}</p>
 <div className="catalogueViews collectionSwitch" role="group" aria-label={tr("Catalogue view")}>{([['homes','New homes'],['investments','Investments']] as const).map(([v,label])=><button type="button" key={v} aria-pressed={catalogue===v} onClick={()=>showCatalogue(v)}>{tr(label)}</button>)}</div>
 <p className="catalogueNote">{catalogue==="homes"?tr("Homes to buy for your own use."):tr("Hotel investments, pre-launch investments and tourist apartments. Check the terms for personal use for each project.")} {catalogue==="investments"&&review&&<a className="textlink" href={basePath+publicSite.investments[lang]}>{tr("Read the guide")}</a>}</p>
 <div className="collectionTools"><label>{tr("Country")}<select value={country} onChange={e=>{setCountry(e.target.value);setLimit(6)}}>{["All",...new Set(["Spain","Portugal",...projects.map(p=>p.country)])].map(c=><option key={c} value={c}>{tr(c==="All"?"All developments":c)}</option>)}</select></label><label>{tr("Price")}<select value={budget} onChange={e=>{setBudget(e.target.value);setLimit(6)}}><option value="All">{tr("Any price")}</option>{budgetOptions.map(v=><option key={v} value={v}>{v==="over1500000"?tr("Over ")+price(1500000):tr("Up to ")+price(Number(v))}</option>)}</select></label><button className="filter" aria-expanded={filters} onClick={()=>setFilters(!filters)}><SlidersHorizontal size={16}/> {tr("Filter")}{type!=="All"||amenities.length?" •":""}</button><span className="resultCount" aria-live="polite">{matches.length} {tr("developments")}</span></div>
 {filters&&<div className="filterPanel"><label>{tr("Property type")}<select value={type} onChange={e=>setType(e.target.value)}>{["All",...new Set(collection.map(p=>p.type))].map(v=><option value={v} key={v}>{tr(v)}</option>)}</select></label><fieldset className="amenityFilters"><legend>{tr("Home features")}</legend>{amenityOptions.map(option=><label key={option.id}><input type="checkbox" checked={amenities.includes(option.id)} onChange={e=>{setAmenities(current=>e.target.checked?[...current,option.id]:current.filter(id=>id!==option.id));setLimit(6)}}/>{tr(option.en)}</label>)}</fieldset><p className="fine filterNote">{tr("Features vary by unit. Check the specification for the home you choose.")}</p></div>}
 {(amenities.length>0||bounds||country!=="All"||type!=="All"||budget!=="All"||query)&&<div className="searchReset">{bounds&&<button className="chip" onClick={()=>setBounds(null)}>{tr("Clear selected area")} ×</button>}<button className="textlink" onClick={resetSearch}>{tr("Reset search")}</button></div>}
 <div className="mapToggle"><button className="textlink" type="button" aria-expanded={mapOpen} aria-controls="catalogue-map" onClick={()=>setMapOpen(!mapOpen)}><MapPin size={16}/>{tr(mapOpen?"Minimise map":"Expand map")}</button>{bounds&&<span>{tr("Area selected")}</span>}</div>
 <div id="catalogue-map">{mapOpen&&<LocationMap onClearArea={()=>setBounds(null)} bounds={bounds} onBounds={setBounds} fromPrice={fromPrice} matches={matches} onOpen={p=>{show(p);setTab("Area guide")}}/>}</div>
 <div className="grid">{matches.slice(0,limit).map(p=><article key={p.id}><div className="photo"><button className="picture" onClick={()=>show(p)} aria-label={tr("View")+" "+p.name}><img src={basePath+"project-images/"+p.image+".webp"} loading="lazy" alt={tr("Developer image for")+" "+p.name}/></button><span className="tag">{tr(p.country)}</span></div><div className="place"><MapPin size={14}/>{tr(p.town)} · {tr(p.region)}</div><div className="projectNamePrice"><button className="projectTitle" onClick={()=>show(p)}>{p.name}</button><strong>{fromPrice(p)===null?tr("Price on request"):tr("From")+" "+price(fromPrice(p)!)}{fromPrice(p)!==null&&<span className="priceTaxNote">{tr(listingPriceNote(p))}</span>}</strong></div><div className="facts cardFacts"><span><Building2 size={18}/>{tr(p.type)}</span><span><BedDouble size={18}/>{tr(p.bedrooms)}</span><span><Ruler size={18}/>{cardArea(tr(p.area))}</span></div>{review&&<a className="textlink projectCardLink" onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.button===0){e.preventDefault();show(p)}}} href={basePath+projectPage(p.slug,lang)}>{tr("Project details")}</a>}</article>)}</div>
 {!matches.length&&<p>{tr("No developments match your selection.")} <button className="textlink" onClick={resetSearch}>{tr("View all developments")}</button></p>}
 {matches.length>limit&&<button className="pill more" onClick={()=>setLimit(current=>current+6)}>{tr("Show more developments (")}{matches.length-limit})</button>}<p className="fine">{c.availability}</p>
 <div className="wishlistEntry"><div><h3>{tr("Find a home that fits your plans.")}</h3><p>{tr("Tell us what matters to you. Explore suitable projects and let our team help you narrow down the options.")}</p></div><button type="button" className="pill dark" onClick={startWishlist}>{tr("Find my home")}</button></div>
</section>
 <section id="partner" className="partner">
  <div><small>{tr("FOR ESTATE AGENTS")}</small><h2>{c.agentsHeading}</h2></div>
  <div><p>{c.agentsBody}</p>
   {review?<a className="pill light" href={agencyPage}>{c.agentsButton}</a>:<button className="pill light" onClick={()=>openForm("Agency partner")}>{c.agentsButton}</button>}
  </div>
 </section>
 <BuyerGuidance/>
 <section className="developerSection" id="developers"><small className="eyeline">{tr("For developers")}</small><h2>{c.developersTitle}</h2><p>{c.developersIntro}</p><div className="whyGrid">{c.developersPoints.map(([title,text])=><article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div><a className="pill dark" href={basePath+publicSite.developers[lang]}>{c.developersButton}</a></section>
 <BuyerFaq/>
 <section className="about updates"><div><small>{tr("PROJECT UPDATES")}</small><h2>{c.updatesTitle}</h2><p>{c.updatesBody}</p><button className="textlink" onClick={()=>openForm("Project updates")}>{tr("Sign up for updates")}</button></div></section></main>
 <footer><Brand/><a href={basePath+publicSite.guides.sv} lang="sv">Köparguide på svenska</a><a href={basePath+publicSite.guides.nl} lang="nl">Koopgids in het Nederlands</a>{review&&<a href={agencyPage}>{tr("For estate agents")}</a>}<a href="#faq">{tr("FAQ")}</a><a href={basePath+publicSite.developers[lang]}>{tr("For developers")}</a><span>© OffplanDevelopments</span></footer>
 <dialog className={detail?"caseDialog":wishOpen?"wishlistDialog":undefined} ref={dialog} onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}} aria-label={detail?.name} aria-labelledby={wishOpen?"wishlist-heading":kind?"enquiry-title":undefined}><div className="modal"><button onClick={close} className="dismiss" aria-label={tr("Close")}><X/></button>{wishOpen?<Wishlist review={review} projectChoices={requestedProjects} onSuccess={()=>{setEnquirySent(true);pauseSearchHelp(90)}}/>:detail?<div className="caseScroll" key={detail.id} role="region" aria-label={detail.name} tabIndex={0}><img className="detailPhoto" src={basePath+"project-images/"+detail.image+".webp"} alt={tr("Developer supplied image")}/><div className="inside"><small>{tr("DEVELOPMENT ·")} {tr(detail.country).toUpperCase()}</small><h2>{detail.name}</h2><a className="textlink projectPageLink" href={basePath+projectPage(detail.slug,lang)}>{tr("Shareable project details")}</a><p><MapPin size={15}/> {tr(detail.town)} · {tr(detail.region)}</p><div className="facts"><span><Building2/>{tr(detail.type)}</span><span><BedDouble/>{tr(detail.bedrooms)}</span><span><Ruler/>{tr(detail.area)}</span></div><div className="tabs">{["Overview","Price list","Floor plan","Area guide"].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{tr(t)}</button>)}</div><SourceProjectContent project={detail} tab={tab} openAreaGuide={()=>setTab("Area guide")} onUnitReserve={unitId=>{setReservationUnitId(unitId);openForm("Reservation",[detail.id])}} onUnitInterest={unitId=>{setPreferences(current=>{const previous=current[detail.id]||emptyPreferences;return {...current,[detail.id]:{...previous,units:[...new Set([...(previous.units||[]),unitId])]}}});openForm("Buyer",[detail.id])}}/><ProjectEnquiry
    projectName={detail.name}
    projectCode={detail.code}
    preferences={preferences[detail.id]||emptyPreferences}
    onChange={value=>setPreferences(current=>({...current,[detail.id]:value}))}
    onContinue={()=>openForm("Buyer",[detail.id])}
   /></div></div>:kind&&<div className="inside formInside"><EnquiryForm review={review} key={kind+requestedIds.join(",")+(kind==="Reservation"?reservationUnitId:"")} kind={kind} projects={kind==="Buyer"||kind==="Reservation"?requestedProjects:[]} reservationUnitId={kind==="Reservation"?reservationUnitId:undefined} initialIds={requestedIds} initialMessage={initialMessage} onSuccess={()=>{setEnquirySent(true);pauseSearchHelp(90)}}/></div>}</div></dialog><WhatsAppLink/><SearchHelp projectOpen={Boolean(detail)} formOpen={Boolean(kind||menu||wishOpen)} completed={enquirySent||catalogue==="investments"} onStart={startWishlist}/></>
}
