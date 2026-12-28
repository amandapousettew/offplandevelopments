import presentation from "./project-presentation.json";
import websiteCopy from "./website-copy.json";
import {Building2,CalendarDays,Euro,KeyRound,TrendingUp} from "lucide-react";
import {useLanguage} from "./language";
import {listingPrice,listingPriceNote,type projects} from "./catalog";
import {ProjectGallery} from "./project-gallery";
import {ProjectUnitCards} from "./project-unit-cards";
import {AreaGuide} from "./area-guide";

export function SourceProjectContent({project:p,tab,openAreaGuide,onUnitInterest,onUnitReserve}:{project:(typeof projects)[number];tab:string;openAreaGuide:()=>void;onUnitInterest?:(id:string)=>void;onUnitReserve?:(id:string)=>void}){
 const {lang,tr,price,basePath}=useLanguage();
 const display=(presentation as Record<string,{completion?:Record<string,string>;note?:Record<string,string>}>)[p.code];
 const note=display?.note?.[lang]||tr(p.note);
 const amount=listingPrice(p,p.price);
 const shown=amount===null?tr("Price on request"):tr("From ")+price(amount)+" · "+tr(listingPriceNote(p));
 const reviewed=new Intl.DateTimeFormat(lang==="en"?"en-GB":lang,{dateStyle:"long",timeZone:"UTC"}).format(new Date(p.reviewed));
 if(tab==="Area guide")return <><p><a className="textlink" href={p.locationUrl} target="_blank" rel="noreferrer">{tr("Open the developer’s project location")}</a></p><AreaGuide town={p.town}/></>;
 if(tab==="Floor plan")return p.plan?<section><h3>{tr("Floor plan from the project pack")}</h3><a href={basePath+"project-plans/"+p.plan+".png"} target="_blank" rel="noreferrer"><img className="sourcePlan" src={basePath+"project-plans/"+p.plan+".png"} alt={tr("Floor plan")+" · "+p.name}/></a><p className="fine">{tr("Open to enlarge. Confirm the exact layout and area against the contractual drawings.")}</p></section>:<p>{tr("Request the current unit floor plan from our team.")}</p>;
 if(tab==="Price list")return <section><h3>{tr("Price and payment schedule")}</h3><p>{shown}</p><p>{tr(p.tax)}</p><ProjectUnitCards code={p.code} onInterest={onUnitInterest} onReserve={onUnitReserve}/><p>{tr(p.payment)}</p><p className="fine">{tr(p.source)} · {tr("Reviewed")} {reviewed}. {websiteCopy[lang].availability}</p></section>;
 const fields=[{icon:Building2,label:tr("Property type"),value:tr(p.category)},{icon:Euro,label:tr("Price"),value:shown},{icon:CalendarDays,label:tr("Completion"),value:display?.completion?.[lang]||tr(p.completion)},{icon:KeyRound,label:tr("Ownership"),value:tr(p.tenure)}];
 return <div className="projectOverview"><section><h3>{tr("About this project")}</h3><p>{tr(p.description)}</p></section><ProjectGallery name={p.name} images={[p.image,...p.gallery]}/><details className="investmentPanel" open><summary><TrendingUp size={19}/>{tr("Project and investment details")}</summary><div className="investmentBody"><dl>{fields.map(({icon:Icon,label,value})=><div key={label}><Icon size={16}/><dt>{label}</dt><dd>{value}</dd></div>)}</dl><section><h3>{tr("Why")} {p.town}?</h3><p>{tr(p.town==="Valencia"||p.town==="Xirivella"?"Explore a city location with transport links and everyday services. Check the route from the specific development to the airport and the coast.":"Check the routes from this development to the beach, local services and the airport in the area guide.")}</p><button className="textlink" onClick={openAreaGuide}>{tr("Explore transport and beach access")}</button></section></div></details><ProjectUnitCards code={p.code} onInterest={onUnitInterest} onReserve={onUnitReserve}/><h3>{tr("Before you decide")}</h3><p>{note}</p><p>{tr(p.tax)}</p><p className="fine">{tr(p.source)} · {tr("Reviewed")} {reviewed}. {websiteCopy[lang].availability}</p></div>;
}
