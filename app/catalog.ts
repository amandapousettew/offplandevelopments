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
// Keep source amounts untouched. Public prices are gross; unconfirmed investment totals stay on request.
type PriceBasis={vatBasis:string;vatRate:number|null};
export const listingPrice=(p:PriceBasis,amount:number|null)=>amount===null?null:["gross","advertised"].includes(p.vatBasis)?amount:p.vatBasis==="net"&&p.vatRate!==null?Math.round(amount*(1+p.vatRate)*100)/100:null;
export const listingPriceNote=(p:PriceBasis)=>p.vatBasis==="advertised"?"Advertised price":"Incl. VAT";
