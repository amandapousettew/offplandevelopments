import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import {roleOf,inventory} from "../../crm-server";
import {projects} from "../../catalog";
import {units} from "../../units";
import {importRowSchema} from "../../stock-import";
import {z} from "zod";
const payload=z.object({project:z.string().refine(p=>units.some(u=>u.project===p)||projects.some(project=>project.code===p)),file:z.string().min(1).max(255),rows:z.array(importRowSchema).min(1).max(200)});
export async function POST(request:Request){
 if(new URL(request.url).origin!==request.headers.get("origin"))return new Response(null,{status:403});
 const user=await getChatGPTUser();if(!user||await roleOf(user)!=="admin")return new Response(null,{status:403});
 const parsed=payload.safeParse(await request.json().catch(()=>null));if(!parsed.success)return new Response(null,{status:400});
 const {project,file,rows}=parsed.data;if(new Set(rows.map(r=>r.ref)).size!==rows.length)return new Response(null,{status:400});
 const current=await inventory();
 // Reject stale previews before the transaction; event versions also enforce this inside the batch.
 if(rows.some(r=>{const old=current.find(u=>u.project===project&&u.code===project+"-"+r.ref);return (old?.version??0)!==r.version}))return new Response(null,{status:409});
 const now=new Date().toISOString(),db=env.DB!;
 const statements=rows.flatMap(r=>{
 const code=project+"-"+r.ref;
 return [db.prepare("INSERT INTO imported_units(code,project,price,source,updated) VALUES(?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET price=excluded.price,source=excluded.source,updated=excluded.updated").bind(code,project,r.price,file,now),
 db.prepare("INSERT INTO crm_unit_events(id,unit,version,status,actor,created) SELECT ?,?,CASE WHEN coalesce(max(version),0)=? THEN coalesce(max(version),0)+1 ELSE NULL END,?,?,? FROM crm_unit_events WHERE unit=?").bind(crypto.randomUUID(),code,r.version,r.status,user.email,now,code)];
 });
 const changes=rows.map(r=>{const before=current.find(u=>u.project===project&&u.code===project+"-"+r.ref);return {unit:project+"-"+r.ref,before:before&&!before.illustrative?{price:before.price,status:before.status,version:before.version}:null,after:{price:r.price,status:r.status,version:r.version+1}}});
 statements.push(db.prepare("INSERT INTO inventory_imports(id,project,file,actor,created,row_count,changes) VALUES(?,?,?,?,?,?,?)").bind(crypto.randomUUID(),project,file,user.email,now,rows.length,JSON.stringify(changes)));
 try{await db.batch(statements)}catch{return new Response(null,{status:409})}
 return Response.json({updated:rows.length});
}
