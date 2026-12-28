import {projects,isResidential,listingPrice} from './catalog';
import {publishedUnits} from './project-unit-data';
export const wishFeatures=[
 {id:'seaView',label:'Sea view',image:'wishes/sea.jpg'},
 {id:'balcony',label:'Balcony or terrace',image:'images/4.jpg'},
 {id:'garden',label:'Garden',image:'images/2.jpg'},
 {id:'beach',label:'Near the beach',image:'wishes/beach.jpg'},
 {id:'pool',label:'Swimming pool',image:'images/1.jpg'},
 {id:'parking',label:'Parking',image:''},
] as const;
export const purposeOptions=['Holiday home','Longer stays','Personal use and rental','Rental investment','Not sure yet'] as const;
export type WishBrief={role:'buyer'|'agent';timing:string;purpose:string;countries:string[];towns:string[];budget:string;bedrooms:number;features:Record<string,'nice'|'must'>};
export const initialWish:WishBrief={role:'buyer',timing:'Not sure yet',purpose:'Not sure yet',countries:[],towns:[],budget:'',bedrooms:0,features:{}};
export const wishKey='offplan-wishlist-v2';
export function readWish(value:unknown):WishBrief{
 if(!value||typeof value!=='object')return {...initialWish,features:{}};
 const v=value as Partial<WishBrief>;
 const list=(items:unknown,allowed:string[])=>Array.isArray(items)?[...new Set(allowed)].filter(x=>items.includes(x)):[];
 return {timing:['Not sure yet','Within 3 months','Within 6 months','Within 12 months','Just exploring'].includes(v.timing||'')?v.timing!:'Not sure yet',role:v.role==='agent'?'agent':'buyer',purpose:purposeOptions.includes(v.purpose as typeof purposeOptions[number])?v.purpose!:'Not sure yet',countries:list(v.countries,['Spain','Portugal']),towns:list(v.towns,projects.map(p=>p.town)),budget:['','250000','350000','500000','750000','1000000','1500000'].includes(v.budget||'')?v.budget||'':'',bedrooms:[0,1,2,3].includes(v.bedrooms||0)?v.bedrooms||0:0,features:Object.fromEntries(wishFeatures.filter(f=>v.features?.[f.id]==='nice'||v.features?.[f.id]==='must').map(f=>[f.id,v.features![f.id]]))};
}
export function wishResults(brief:WishBrief){
 return projects.filter(p=>isResidential(p)||(brief.purpose==='Rental investment'&&p.category==='Tourist apartments')).flatMap(project=>{
  if(brief.countries.length&&!brief.countries.includes(project.country)||brief.towns.length&&!brief.towns.includes(project.town))return [];
  const budget=brief.budget?Number(brief.budget):null;
  const homes=publishedUnits.filter(u=>u.project===project.code);
  const eligibleHomes=homes.filter(u=>(!budget||u.price<=budget)&&u.bedrooms>=brief.bedrooms);
  if(homes.length&&!eligibleHomes.length)return [];
  const amount=homes.length?Math.min(...eligibleHomes.map(u=>u.price)):listingPrice(project,project.price);
  if(budget&&amount!==null&&amount>budget)return [];
  const check:string[]=[];
  if(budget&&amount===null)check.push('Price');
  if(!homes.length&&brief.bedrooms){
   const bed=project.bedrooms.toLowerCase();
   const nums=bed.match(/\d+/g)?.map(Number)||[];
   if(!nums.length)check.push('Bedrooms');
   else if(Math.max(...nums)<brief.bedrooms)return [];
   else if(budget)check.push('Price for the selected layout');
  }
  const known=(id:string)=>project.amenities.includes(id)||(id==='parking'&&homes.length>0&&homes.every(u=>u.parking));
  for(const f of wishFeatures)if(brief.features[f.id]==='must'&&!known(f.id))check.push(f.label);
  if(['Personal use and rental','Rental investment'].includes(brief.purpose)&&project.rental!=='confirmed')check.push('Rental permission');
  const score=wishFeatures.filter(f=>brief.features[f.id]&&known(f.id)).length;
  return [{project,amount,check,score}];
 }).sort((a,b)=>a.check.length-b.check.length||b.score-a.score||(a.amount??Infinity)-(b.amount??Infinity));
}
