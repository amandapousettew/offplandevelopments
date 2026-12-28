import {Files,MessagesSquare,MapPin} from "lucide-react";
import {useLanguage} from "./language";
import {TeamContacts} from "./team-contacts";
import copy from "./website-copy.json";

export function BuyerGuidance(){
 const {lang}=useLanguage(),c=copy[lang],icons=[Files,MapPin,MessagesSquare];
 return <><section className="whyOffplan"><small className="eyeline">{c.whyEyebrow}</small><h2>{c.whyTitle}</h2><div className="whyGrid">{c.whyPoints.map(([title,text])=><article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div><p className="fine">{c.financeNote}</p></section>
 <section className="guidance" id="om"><div><small className="eyeline">{c.aboutEyebrow}</small><h2>{c.aboutTitle}</h2><p>{c.aboutIntro}</p><div className="guidancePoints">{c.aboutSteps.map(([title,text],i)=>{const Icon=icons[i];return <div key={title}><Icon size={21}/><div><h3>{i+1}. {title}</h3><p>{text}</p></div></div>})}</div></div>
 <aside><small>{lang==='sv'?'DINA KONTAKTER':lang==='nl'?'JE CONTACTPERSONEN':lang==='es'?'TUS CONTACTOS':lang==='fr'?'VOS CONTACTS':lang==='pt'?'OS SEUS CONTACTOS':'YOUR CONTACTS'}</small><TeamContacts/></aside></section></>;
}
