import {Files,MessagesSquare,MapPin} from "lucide-react";
import {useLanguage} from "./language";
import {TeamContacts} from "./team-contacts";

export function BuyerGuidance(){
 const {tr}=useLanguage();
 const points=[
  {icon:Files,title:tr("Compare the homes that fit your brief"),text:tr("Tell us where you want to buy, how you plan to use the home and your budget. We narrow the search and flag any limits on personal or rental use.")},
  {icon:MapPin,title:tr("Get the figures for a specific unit"),text:tr("Give us the project and layout. We ask the developer to confirm availability, the price including applicable VAT, payment dates and what the price covers.")},
  {icon:MessagesSquare,title:tr("Know who is following up"),text:tr("We collect the floor plan and specification and come back to you or your agent with the answers. If a date or figure is unconfirmed, we say so.")}
 ];
 return <section className="guidance" id="om"><div><small className="eyeline">{tr("HOW WE HELP BUYERS")}</small><h2>{tr("Buying off-plan in Spain or Portugal?")}</h2><div className="guidancePoints">{points.map(({icon:Icon,title,text})=><div key={title}><Icon size={21}/><div><h3>{title}</h3><p>{text}</p></div></div>)}</div></div>
 <aside><small>{tr("YOUR CONTACTS")}</small><h3>{tr("Speak to us directly.")}</h3><TeamContacts/></aside></section>
}
