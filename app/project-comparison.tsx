import presentation from "./project-presentation.json";
import {useLanguage} from './language';
import type {wishResults} from './wishlist-model';
import publicSite from './public-site.json';
type Result=ReturnType<typeof wishResults>[number];
export function ProjectComparison({results}:{results:Result[]}){
 const {tr,price,basePath,lang}=useLanguage();if(results.length<2)return null;
 const rows=[
  {label:'Location',value:(r:Result)=>r.project.town+' · '+tr(r.project.country)},
  {label:'Starting price for your search',value:(r:Result)=>r.amount===null?tr('Price on request'):price(r.amount)},
  {label:'Bedrooms',value:(r:Result)=>tr(r.project.bedrooms)},
  {label:'Usable / built area',value:(r:Result)=>tr(r.project.area)},
  {label:'Estimated completion',value:(r:Result)=>(presentation as Record<string,{completion?:Record<string,string>}>)[r.project.code]?.completion?.[lang]||tr(r.project.completion)},
  {label:'What still needs checking',value:(r:Result)=>r.check.length?r.check.map(tr).join(', '):tr('Current availability and final terms')},
  {label:'Price and purchase costs',value:(r:Result)=>tr(r.project.tax)},
 ];
 function print(){document.body.classList.add('printingComparison');const clean=()=>document.body.classList.remove('printingComparison');window.addEventListener('afterprint',clean,{once:true});try{window.print()}catch{clean()}}
 return <section className="projectComparison"><h3>{tr('Compare your selected projects')}</h3><p className="fine">{tr('Compare published project facts. Availability and your final unit quote must be confirmed.')}</p><div className="comparisonScroll" role="region" tabIndex={0} aria-label={tr('Project comparison')}><table><thead><tr><th>{tr('Project')}</th>{results.map(r=><th key={r.project.id}><img loading="lazy" src={basePath+'project-images/'+r.project.image+'.webp'} alt=""/><strong>{r.project.name}</strong></th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.label}><th scope="row">{tr(row.label)}</th>{results.map(r=><td key={r.project.id}>{row.value(r)}</td>)}</tr>)}<tr><th>{tr('Project details')}</th>{results.map(r=><td key={r.project.id}><a href={basePath+publicSite.projectPrefixes[lang]+r.project.slug+'/'} target="_blank" rel="noreferrer">{tr('Open project')} ↗</a></td>)}</tr></tbody></table></div><button type="button" className="textlink" onClick={print}>{tr('Print / save comparison')}</button></section>;
}
