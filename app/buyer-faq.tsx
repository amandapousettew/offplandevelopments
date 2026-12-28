import {useLanguage} from "./language";
import copy from "./website-copy.json";
export function BuyerFaq(){
 const {lang,tr}=useLanguage();
 return <section id="faq" className="buyerFaq" aria-labelledby="faq-title"><h2 id="faq-title">{lang==="en"?"Frequently asked questions":lang==="sv"?"Vanliga frågor":lang==="nl"?"Veelgestelde vragen":tr("FAQ")}</h2><div>{copy[lang].faq.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>;
}
