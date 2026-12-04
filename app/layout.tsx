import "leaflet/dist/leaflet.css";
import "./globals.css";
import {requestLanguage} from "./request-language";
import {pageTitles,descriptions} from "./lang";
export const dynamic="force-dynamic";
export async function generateMetadata(){
 const lang=await requestLanguage();
 return {title:"OffplanDevelopments | "+pageTitles[lang],description:descriptions[lang]};
}
export default async function Layout({children}:{children:React.ReactNode}){return <html lang={await requestLanguage()}><body>{children}</body></html>}
