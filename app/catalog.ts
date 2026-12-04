import data from "./project-data.json";
export const projects=data.map(p=>({...p,amenities:p.amenities as string[]}));
export const money=(n:number)=>"€"+new Intl.NumberFormat("en-IE").format(n);
export const amenityOptions=[
 {id:"seaView",en:"Sea view"},
 {id:"balcony",en:"Balcony or terrace"},
 {id:"garden",en:"Garden"},
 {id:"pool",en:"Swimming pool"}
] as const;
export const rentalStatus=(project:(typeof projects)[number])=>project.rental;
export const isResidential=(project:(typeof projects)[number])=>project.category==="Residential development";

export const budgetOptions=["350000","500000","750000","1500000","over1500000"];
export const priceMatches=(amount:number|null,tier:string)=>tier==="All"||(amount!==null&&(tier==="over1500000"?amount>1500000:amount<=Number(tier)));
export const cardArea=(label:string)=>/\d+[.,]\d+/.test(label)?"≈ "+label.replace(/\d+[.,]\d+/g,n=>String(Math.round(Number(n.replace(",","."))))):label;
// Only these developer documents explicitly state the applicable rate. Other prices keep their source basis.
export const listingPrice=(p:{priceNote:string},net:number|null)=>net!==null&&p.priceNote==="Excl. 10% VAT"?Math.round(net*110)/100:net;
export const listingPriceNote=(p:{priceNote:string})=>p.priceNote==="Excl. 10% VAT"?"Incl. 10% VAT":p.priceNote;
