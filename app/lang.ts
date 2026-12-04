export const languageNames={"en": "English", "nl": "Nederlands", "sv": "Svenska", "es": "Español", "fr": "Français", "pt": "Português"} as const;
export type Language=keyof typeof languageNames;
export function isLanguage(value:unknown):value is Language {
 return typeof value==="string"&&Object.hasOwn(languageNames,value);
}
export const pageTitles={
 "en": "Off-plan holiday homes and new developments",
 "nl": "Vakantiehuizen en nieuwbouwprojecten",
 "sv": "Semesterbostäder och nyproduktion",
 "es": "Casas de vacaciones y proyectos sobre plano",
 "fr": "Résidences de vacances et programmes sur plan",
 "pt": "Casas de férias e empreendimentos em planta"
};
export const descriptions={
 "en": "Looking for a holiday home in Spain or Portugal? Explore off-plan projects, compare prices and floor plans, or work with our team as an estate agent.",
 "nl": "Een vakantiehuis in Spanje of Portugal kopen? Bekijk nieuwbouwprojecten, vergelijk prijzen en plattegronden of werk als makelaar samen met ons team.",
 "sv": "Letar du efter en semesterbostad i Spanien eller Portugal? Jämför nyproduktion, priser och planritningar eller samarbeta med oss som mäklare.",
 "es": "¿Buscas una casa de vacaciones en España o Portugal? Compara proyectos sobre plano, precios y planos, o colabora con nuestro equipo como agente inmobiliario.",
 "fr": "Vous cherchez une résidence de vacances en Espagne ou au Portugal ? Comparez les programmes sur plan, les prix et les plans, ou rejoignez notre réseau d’agences.",
 "pt": "Procura uma casa de férias em Espanha ou Portugal? Compare empreendimentos em planta, preços e plantas, ou trabalhe com a nossa equipa como mediador."
};
export function preferredLanguage(header:string, saved?:string):Language {
 if(isLanguage(saved))return saved;
 const preferences=header.split(",").map(item=>{
  const [tag,...params]=item.trim().toLowerCase().split(";");
  const quality=params.find(p=>p.trim().startsWith("q="));
  return {code:tag.split("-")[0],quality:quality?Number(quality.trim().slice(2)):1};
 }).filter(x=>x.quality>0).sort((a,b)=>b.quality-a.quality);
 for(const {code,quality} of preferences)if(quality>0&&isLanguage(code))return code;
 return "en";
}
