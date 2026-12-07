import {z} from "zod";
export const inventoryStatuses=["Available","Reserved","Sold"] as const;
export type InventoryStatus=typeof inventoryStatuses[number];
export type CurrentStock={code:string;project:string|undefined;price:number;status:string;version:number;illustrative?:boolean};
const aliases:Record<string,InventoryStatus>={available:"Available",libre:"Available",livre:"Available",ledig:"Available",beschikbaar:"Available",disponible:"Available",disponivel:"Available",reserved:"Reserved",reservado:"Reserved",gereserveerd:"Reserved",reserverad:"Reserved",reserve:"Reserved",sold:"Sold",vendido:"Sold",verkocht:"Sold",sald:"Sold",vendu:"Sold"};
export const importRowSchema=z.object({ref:z.string().regex(/^[A-Z0-9][A-Z0-9 ._/-]{0,59}$/),price:z.number().finite().positive().max(999999999).refine(n=>Math.abs(n*100-Math.round(n*100))<0.0001,"Use no more than two decimal places"),status:z.enum(inventoryStatuses),version:z.number().int().min(0)});
export type ImportChange=z.infer<typeof importRowSchema>;
export function planStockImport(project:string,input:{ref:string;price:string;status:string}[],stock:CurrentStock[]){
 const counts=new Map<string,number>();
 const rows=input.map((raw,index)=>{
  const ref=raw.ref.trim().toUpperCase(),amount=raw.price.trim(),label=raw.status.trim();counts.set(ref,(counts.get(ref)||0)+1);
  const previous=stock.find(u=>u.project===project&&u.code===project+"-"+ref),confirmed=previous&&!previous.illustrative;
  const price=!amount&&confirmed?previous.price:/^\d+(?:[.,]\d{1,2})?$/.test(amount)?Number(amount.replace(",",".")):NaN;
  const status=!label&&confirmed?previous.status as InventoryStatus:aliases[label.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()];
  const row={ref,price,status,version:previous?.version??0};const validation=importRowSchema.safeParse(row);
  const issues:string[]=[];if(!/^[A-Z0-9][A-Z0-9 ._/-]{0,59}$/.test(ref))issues.push("Invalid or missing unit reference");if(!Number.isFinite(price)||price<=0||price>999999999)issues.push("Enter a numeric EUR price with up to two decimals; new units require a price");if(!status)issues.push("Unknown status; new units require Available, Reserved or Sold");if(!validation.success&&!issues.length)issues.push("Check price precision and version");
  return {...row,rowNumber:index+1,previous,issues,changed:!previous||Boolean(previous.illustrative)||previous.price!==price||previous.status!==status};
 });
 rows.forEach(r=>{if((counts.get(r.ref)||0)>1)r.issues.push("Duplicate unit reference")});
 const valid=rows.length>0&&rows.length<=200&&rows.every(r=>!r.issues.length);
 return {rows,valid,changes:valid?rows.filter(r=>r.changed).map(({ref,price,status,version})=>({ref,price,status,version})):[]};
}

// Keep numeric source values for prices, but preserve explicit zero-padded identifiers.
export function excelCellText(cell:{value:unknown;text:string;numFmt?:string}){
 let value=cell.value;
 if(value&&typeof value==='object'&&('formula' in value||'sharedFormula' in value)){if(!('result' in value)||value.result===undefined||value.result===null)return '#UNRESOLVED_FORMULA';value=value.result}
 if(typeof value==='number'){if(Number.isInteger(value)&&/^0+$/.test(cell.numFmt||''))return String(value).padStart(cell.numFmt!.length,'0');return String(value)}
 if(value&&typeof value==='object'&&'error' in value)return String(value.error);
 if(typeof value==='string')return value;return cell.text||'';
}
