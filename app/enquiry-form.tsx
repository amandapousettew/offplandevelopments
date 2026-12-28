import websiteCopy from "./website-copy.json";
import {useState,type FormEvent} from "react";
import {languageNames} from "./lang";
import {useLanguage} from "./language";
import {preferenceLines,type ProjectPreferences} from "./project-enquiry";
import {publishedUnits} from "./project-unit-data";
import {recordEnquirySource} from "./enquiry-source.mjs";
import publicSite from "./public-site.json";

const languages=["English","Svenska","Nederlands"];
const titles={
 Buyer:"Talk to our team",
 Reservation:"Request a reservation",
 "Agency partner":"Work with our partner team",
 Developer:"Introduce a development",
 "Project updates":"Receive project updates",
} as const;

export type EnquiryKind=keyof typeof titles;

export type ListedProject={id:number;code:string;name:string;preferences:ProjectPreferences};
type Props={
 kind:EnquiryKind;
 projects:ListedProject[];
 initialIds?:number[];
 initialMessage:string;
 onSuccess:()=>void;
 review:boolean;
 reservationUnitId?:string;
 searchBrief?:{text:string;role:"buyer"|"agent"};
};

export function EnquiryForm({kind,projects,initialIds=[],initialMessage,onSuccess,review,searchBrief,reservationUnitId}:Props){
 const {lang,tr,price,basePath}=useLanguage();
 const [state,setState]=useState<"idle"|"sending"|"ok"|"error">("idle");
 const [selected,setSelected]=useState(initialIds);
 const chosen=projects.filter(project=>selected.includes(project.id));
 const c=websiteCopy[lang],agency=kind==="Agency partner";
 const reservation=kind==="Reservation";
 const home=reservation?publishedUnits.find(unit=>unit.id===reservationUnitId&&chosen.some(p=>p.code===unit.project)):undefined;
 const hasProject=initialIds.length>0;
 const description={
  Reservation:tr("Send a reservation request for your selected home."),
  Buyer:tr("Tell us what you’re looking for and how we can help."),
  "Agency partner":tr("Tell us about your agency and your buyer. We will check the brief with the developer and coordinate the next steps with you."),
  Developer:tr("Tell us about your development, its location and your sales timeline."),
  "Project updates":tr("Register to hear about new releases and changes to our collection."),
 }[kind];

 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(state==="sending"||(hasProject&&!chosen.length)||(reservation&&!home))return;
  const values=new FormData(event.currentTarget);
  const project=chosen.map(item=>item.name).join(", ");
  const unitReferences=home?chosen[0].name+" / "+home.reference+" / "+home.id:chosen.flatMap(item=>publishedUnits.filter(unit=>unit.project===item.code&&item.preferences.units?.includes(unit.id)).map(unit=>item.name+" / "+unit.reference+" / "+unit.id)).join("\n");
  const registration=agency?[c.buyerName+": "+values.get("buyer_name"),c.nationality+": "+values.get("buyer_nationality"),c.phoneDigits+": "+values.get("buyer_phone_digits"),c.emailCharacters+": "+values.get("buyer_email_characters")].join("\n"):"";
  const projectDetails=[registration,home&&"Reservation request: "+tr(home.name)+" / EUR "+home.price,searchBrief?.text,chosen.map(item=>[item.name,...preferenceLines(reservation?{units:[],documents:[],rooms:[],features:[],note:""}:item.preferences,lang)].join("\n")).join("\n\n"),unitReferences].filter(Boolean).join("\n\n");
  const payload={
   name:values.get("name"),
   email:values.get("email"),
   language:values.get("language"),
   company:values.get("company")||"",
   phone:values.get("phone")||"",
   message:values.get("message")||"",
   project,
   project_details:projectDetails,
   unit_references:unitReferences,
   search_brief:searchBrief?.text||"",
   buyer_type:searchBrief?.role||"",
   reservation_request:reservation,
   kind,
   ...(agency?{buyer_name:values.get("buyer_name"),buyer_nationality:values.get("buyer_nationality"),buyer_phone_digits:values.get("buyer_phone_digits"),buyer_email_characters:values.get("buyer_email_characters")} : {}),
   updates:values.has("updates"),
  };
  setState("sending");
  try{
   const response=await fetch(review?"https://formsubmit.co/ajax/"+publicSite.enquiryRecipient:"/api/inquiries",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify(review?{
     ...payload,_subject:"OffplanDevelopments — "+(reservation?"Reservation request — "+project:searchBrief?"Wish list / project enquiry":project?"Project enquiry":initialMessage?"Wish list / project enquiry":kind),
     _template:"table",source:recordEnquirySource(),source_page:location.pathname,
    }:payload),
   });
   const result=await response.json() as {success?:boolean|string;received?:boolean};
   const received=response.ok&&(review?result.success===true||result.success==="true":result.received===true);
   if(received)onSuccess();
   setState(received?"ok":"error");
  }catch{setState("error")}
 }

 const title=reservation?tr("Request a reservation"):hasProject&&chosen.length===1?tr("Information about ")+chosen[0].name:hasProject?tr("Request project information"):tr(titles[kind]);

 return <>
  <small>{tr("GET IN TOUCH")}</small>
  <h2 id="enquiry-title">{searchBrief?tr("Your contact details"):title}</h2>
  {!hasProject&&!searchBrief&&<p>{description}</p>}
  {searchBrief&&<details className="wishSummary"><summary>{tr("Your search brief")}</summary><p>{searchBrief.text}</p></details>}
  {home&&<div className="reservationHome"><img src={basePath+"project-images/"+home.image+".webp"} alt={tr(home.name)}/><div><strong>{chosen[0].name}</strong><p>{tr(home.name)}</p><strong>{price(home.price)}</strong><p className="fine">{home.bedrooms} {tr("Bedrooms")} · {home.usableArea.toLocaleString(lang)} m²</p></div></div>}
  {reservation&&<p className="reservationNote">{tr("No payment is taken. Your reservation is subject to developer confirmation.")}</p>}
  {state==="ok"
   ?<p role="status" className="notice">{tr(reservation?"Reservation request received. We’ll confirm availability and the reservation terms with you.":kind==="Project updates"?"Thank you. Your subscription has been received.":initialMessage?"Thank you. We’ll use your wish list to suggest suitable properties.":"Thank you. Your enquiry has been received.")}</p>
   :<form onSubmit={submit}>
    {!reservation&&projects.length>0&&<fieldset className="enquirySelection">
     <legend>{tr("Projects in your enquiry")}</legend>
     {chosen.map(item=><div key={item.id} className="enquirySelectionItem"><strong>{item.name}</strong>{preferenceLines(item.preferences,lang).map((line,i)=><div className="fine" key={i}>{line}</div>)}</div>)}
     <details><summary>{tr("Choose projects for this enquiry")}</summary>{projects.map(item=><label className="check" key={item.id}><input type="checkbox" checked={selected.includes(item.id)} disabled={state==="sending"} onChange={e=>setSelected(e.target.checked?[...selected,item.id]:selected.filter(id=>id!==item.id))}/>{item.name}</label>)}</details>
    </fieldset>}
    <label>{tr("Name")}<input name="name" autoComplete="name" required maxLength={150}/></label>
    <label>{tr("Email")}<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>{tr("Phone (optional)")}<input name="phone" type="tel" autoComplete="tel" maxLength={40}/></label>
    {(["Agency partner","Developer"].includes(kind)||searchBrief?.role==="agent")&&<label>{tr("Company")}<input required={!searchBrief} name="company" maxLength={200}/></label>}
    {agency&&<fieldset className="agentRegistration"><legend>{c.registerBuyer}</legend><label>{c.buyerName}<input name="buyer_name" required maxLength={150}/></label><label>{c.nationality}<input name="buyer_nationality" required maxLength={100}/></label><label>{c.phoneDigits}<input name="buyer_phone_digits" inputMode="numeric" pattern="[0-9]{5}" required minLength={5} maxLength={5}/></label><label>{c.emailCharacters}<input name="buyer_email_characters" required minLength={5} maxLength={5}/></label><p className="fine">{c.registrationNote}</p></fieldset>}
    <label>{tr("Preferred contact language")}
     <select name="language" defaultValue={languages.includes(languageNames[lang])?languageNames[lang]:"English"}>{languages.map(language=><option key={language}>{language}</option>)}</select>
    </label>
    {kind!=="Project updates"&&<>
     <label>{tr("Message")}<textarea name="message" defaultValue={initialMessage} rows={3} maxLength={2000}/></label>
     <label className="check"><input type="checkbox" name="updates"/>{tr("I would also like to receive project updates by email.")}</label>
    </>}
    <p className="fine">{tr(kind==="Project updates"?"OffplanDevelopments will use these details to handle your subscription.":"OffplanDevelopments will use these details to handle your enquiry.")}</p>
    {state==="error"&&<p role="alert">{tr("We couldn’t save your enquiry. Please try again.")}</p>}
    <button disabled={state==="sending"||(hasProject&&!chosen.length)||(reservation&&!home)} className="pill dark">
     {tr(state==="sending"?"Sending…":reservation?"Send reservation request":kind==="Project updates"?"Subscribe":"Send enquiry")}
    </button>
   </form>}
 </>;
}
