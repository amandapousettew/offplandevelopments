import {z} from 'zod';
import portal from './portal.html';
import buyer from './buyer.html';
import {handleSales,proposalAccess} from './sales';
import catalog from '../app/project-data.json';
import {importRowSchema} from '../app/stock-import';
type Env={DB:D1Database;ADMIN_EMAIL:string;COMPANY_ID:string;COMPANY_NAME:string;BOOTSTRAP_TOKEN?:string;LOCAL_DEVELOPMENT?:string;OPENAI_API_KEY?:string;AI_MODEL?:string};
type Identity={id:string;email:string;name:string;company:string;role:'admin'|'agent';session:string};
const email=z.string().trim().email().max(254).transform(s=>s.toLowerCase()),projectCode=z.string().min(1).max(85),role=z.enum(['admin','agent']);
const epoch=()=>Math.floor(Date.now()/1000),token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
async function hash(value:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('')}
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(status:number,error:string)=>json({error},status);
async function body(request:Request){const reader=request.body?.getReader();if(!reader)return {};const decoder=new TextDecoder();let text='',bytes=0;while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>100000){await reader.cancel();throw Error('Request too large')}text+=decoder.decode(value,{stream:true})}text+=decoder.decode();return JSON.parse(text)}
const local=(r:Request,e:Env)=>e.LOCAL_DEVELOPMENT==='true'&&['127.0.0.1','localhost','[::1]'].includes(new URL(r.url).hostname);
function cookie(r:Request,e:Env,value:string,expire=false){return `${local(r,e)?'offplan_session':'__Host-offplan_session'}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${expire?0:604800}${local(r,e)?'':'; Secure'}`}
async function identity(r:Request,e:Env):Promise<Identity|null>{
 const key=local(r,e)?'offplan_session':'__Host-offplan_session',value=(r.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='))?.slice(key.length+1);
 if(!value||!/^[a-f0-9]{64}$/.test(value))return null;
 const session=await hash(value);
 const found=await e.DB.prepare('SELECT u.id,u.email,u.name,m.company_id company,m.role FROM portal_sessions s JOIN portal_users u ON u.id=s.user_id JOIN portal_members m ON m.user_id=s.user_id AND m.company_id=s.company_id WHERE s.hash=? AND s.expires>? AND m.active=1').bind(session,epoch()).first<Omit<Identity,'session'>>();return found?{...found,session}:null;
}
async function projectAllowed(e:Env,u:Identity,code:string){return Boolean(await e.DB.prepare(u.role==='admin'?'SELECT code FROM portal_projects WHERE company_id=? AND code=?':'SELECT p.code FROM portal_projects p JOIN portal_grants g ON g.company_id=p.company_id AND g.project=p.code WHERE p.company_id=? AND p.code=? AND g.user_id=?').bind(...(u.role==='admin'?[u.company,code]:[u.company,code,u.id])).first())}
function audit(e:Env,u:Identity,action:string,subject:string,details:unknown={}){return e.DB.prepare('INSERT INTO portal_audit(id,company_id,actor,action,subject,details,created) VALUES(?,?,?,?,?,?,?)').bind(crypto.randomUUID(),u.company,u.email,action,subject,JSON.stringify(details),epoch())}
async function sessionResponse(r:Request,e:Env,userId:string,company:string){const secret=token();await e.DB.prepare('INSERT INTO portal_sessions(hash,user_id,company_id,expires,created) VALUES(?,?,?,?,?)').bind(await hash(secret),userId,company,epoch()+604800,epoch()).run();const response=json({ok:true});response.headers.set('Set-Cookie',cookie(r,e,secret));return response}
async function bootstrap(r:Request,e:Env){
 const supplied=r.headers.get('Authorization')?.replace(/^Bearer /,'')||'';
 if(!e.BOOTSTRAP_TOKEN||supplied.length<32||(await hash(supplied))!==(await hash(e.BOOTSTRAP_TOKEN)))return fail(403,'Setup key required');
 if(await e.DB.prepare('SELECT id FROM portal_companies WHERE id=?').bind(e.COMPANY_ID).first())return fail(409,'Already initialised');
 const existing=await e.DB.prepare('SELECT id FROM portal_users WHERE email=?').bind(e.ADMIN_EMAIL.toLowerCase()).first<{id:string}>(),id=existing?.id||crypto.randomUUID(),secret=token(),created=epoch();
 const statements=[e.DB.prepare('INSERT INTO portal_companies(id,name) VALUES(?,?)').bind(e.COMPANY_ID,e.COMPANY_NAME),e.DB.prepare('INSERT INTO portal_users(id,email,name) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING').bind(id,e.ADMIN_EMAIL.toLowerCase(),'Amanda'),e.DB.prepare("INSERT INTO portal_members(company_id,user_id,role,active) VALUES(?,?,'admin',1)").bind(e.COMPANY_ID,id),...catalog.map(p=>e.DB.prepare('INSERT INTO portal_projects(company_id,code,name,price_basis,vat_rate) VALUES(?,?,?,?,?)').bind(e.COMPANY_ID,p.code,p.name,p.vatBasis,p.vatRate)),e.DB.prepare('INSERT INTO portal_sessions(hash,user_id,company_id,expires,created) VALUES(?,?,?,?,?)').bind(await hash(secret),id,e.COMPANY_ID,created+604800,created)];
 try{await e.DB.batch(statements)}catch{return fail(409,'Setup conflict')}
 const response=json({ok:true});response.headers.set('Set-Cookie',cookie(r,e,secret));return response;
}
async function exchange(r:Request,e:Env){
 const parsed=z.object({token:z.string().regex(/^[a-f0-9]{64}$/),name:z.string().trim().min(1).max(150)}).safeParse(await body(r));if(!parsed.success)return fail(400,'Invitation and name required');
 const digest=await hash(parsed.data.token),invite=await e.DB.prepare('SELECT * FROM portal_invites WHERE hash=? AND used IS NULL AND revoked IS NULL AND expires>?').bind(digest,epoch()).first<{hash:string;company_id:string;email:string;role:string;projects:string}>();if(!invite)return fail(403,'Invitation expired, revoked or already used');
 const existing=await e.DB.prepare('SELECT id FROM portal_users WHERE email=?').bind(invite.email).first<{id:string}>(),id=existing?.id||crypto.randomUUID();
 const membership=await e.DB.prepare('SELECT active FROM portal_members WHERE company_id=? AND user_id=?').bind(invite.company_id,id).first<{active:number}>();if(membership?.active===0)return fail(403,'Account is disabled; ask an administrator to reactivate it');
 // Session and consumption commit together; the single-use invite is guarded inside the transaction.
 const secret=token(),session=await hash(secret),created=epoch();
 const statements=[e.DB.prepare('INSERT INTO portal_users(id,email,name) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING').bind(id,invite.email,parsed.data.name),e.DB.prepare('INSERT INTO portal_members(company_id,user_id,role,active) VALUES(?,?,?,1) ON CONFLICT(company_id,user_id) DO NOTHING').bind(invite.company_id,id,invite.role),e.DB.prepare('DELETE FROM portal_grants WHERE company_id=? AND user_id=?').bind(invite.company_id,id),e.DB.prepare('DELETE FROM portal_sessions WHERE company_id=? AND user_id=?').bind(invite.company_id,id),...JSON.parse(invite.projects).map((code:string)=>e.DB.prepare('INSERT INTO portal_grants(company_id,user_id,project) VALUES(?,?,?) ON CONFLICT DO NOTHING').bind(invite.company_id,id,code)),e.DB.prepare('UPDATE portal_invites SET used=? WHERE hash=? AND used IS NULL AND revoked IS NULL AND expires>?').bind(created,digest,created),
 // A concurrent exchange must fail the NOT NULL session insert if it did not consume this invite.
 e.DB.prepare('INSERT INTO portal_sessions(hash,user_id,company_id,expires,created) SELECT CASE WHEN changes()=1 THEN ? ELSE NULL END,?,?,?,?').bind(session,id,invite.company_id,created+604800,created)];
 try{await e.DB.batch(statements)}catch{return fail(409,'Invitation no longer valid')}
 const response=json({ok:true});response.headers.set('Set-Cookie',cookie(r,e,secret));return response;
}
async function workspace(e:Env,u:Identity){
 const admin=u.role==='admin',projects=(await e.DB.prepare(admin?'SELECT * FROM portal_projects WHERE company_id=? ORDER BY name':'SELECT p.* FROM portal_projects p JOIN portal_grants g ON g.company_id=p.company_id AND g.project=p.code WHERE p.company_id=? AND g.user_id=? ORDER BY p.name').bind(...(admin?[u.company]:[u.company,u.id])).all()).results;
 const units=(await e.DB.prepare(admin?'SELECT * FROM portal_units WHERE company_id=? ORDER BY project,ref':'SELECT s.* FROM portal_units s JOIN portal_grants g ON g.company_id=s.company_id AND g.project=s.project WHERE s.company_id=? AND g.user_id=? ORDER BY s.project,s.ref').bind(...(admin?[u.company]:[u.company,u.id])).all()).results;
 const leads=(await e.DB.prepare(admin?'SELECT l.*,a.name agent_name,a.email agent_email,o.name owner_name FROM portal_leads l JOIN portal_users a ON a.id=l.agent_id JOIN portal_users o ON o.id=l.assigned_to WHERE l.company_id=? ORDER BY l.updated DESC':'SELECT l.*,a.name agent_name,a.email agent_email,o.name owner_name FROM portal_leads l JOIN portal_grants g ON g.company_id=l.company_id AND g.project=l.project AND g.user_id=? JOIN portal_users a ON a.id=l.agent_id JOIN portal_users o ON o.id=l.assigned_to WHERE l.company_id=? AND (l.agent_id=? OR l.assigned_to=?) ORDER BY l.updated DESC').bind(...(admin?[u.company]:[u.id,u.company,u.id,u.id])).all()).results;
 const members=admin?(await e.DB.prepare('SELECT m.*,u.name,u.email FROM portal_members m JOIN portal_users u ON u.id=m.user_id WHERE m.company_id=? ORDER BY u.email').bind(u.company).all()).results:[];
 const grants=admin?(await e.DB.prepare('SELECT * FROM portal_grants WHERE company_id=?').bind(u.company).all()).results:[];
 const invites=admin?(await e.DB.prepare('SELECT hash,email,role,projects,expires,used,revoked FROM portal_invites WHERE company_id=? ORDER BY created DESC LIMIT 100').bind(u.company).all()).results:[];
 const imports=admin?(await e.DB.prepare('SELECT * FROM portal_imports WHERE company_id=? ORDER BY created DESC LIMIT 100').bind(u.company).all()).results:[];
 const auditRows=admin?(await e.DB.prepare('SELECT * FROM portal_audit WHERE company_id=? ORDER BY created DESC LIMIT 100').bind(u.company).all()).results:[];return json({identity:{name:u.name,email:u.email,role:u.role,company:u.company},projects,units,leads,members,grants,invites,imports,audit:auditRows});
}
async function createInvite(r:Request,e:Env,u:Identity){
 const parsed=z.object({email,role,projects:z.array(projectCode).max(20)}).safeParse(await body(r));if(!parsed.success)return fail(400,'Check email, role and projects');const v=parsed.data;
 if(v.role==='agent'&&!v.projects.length)return fail(400,'Assign at least one project');for(const code of v.projects)if(!await projectAllowed(e,u,code))return fail(400,'Unknown project');
 const member=await e.DB.prepare('SELECT m.role,m.active FROM portal_members m JOIN portal_users u ON u.id=m.user_id WHERE m.company_id=? AND u.email=?').bind(u.company,v.email).first<{role:string;active:number}>();
 if(member&&(!member.active||member.role!==v.role))return fail(400,'Change the existing member first; an invitation cannot change its role or reactivate it');
 const secret=token(),digest=await hash(secret),expires=epoch()+172800;
 await e.DB.batch([e.DB.prepare('UPDATE portal_invites SET revoked=? WHERE company_id=? AND email=? AND used IS NULL AND revoked IS NULL').bind(epoch(),u.company,v.email),e.DB.prepare('INSERT INTO portal_invites(hash,company_id,email,role,projects,expires,created_by,created) VALUES(?,?,?,?,?,?,?,?)').bind(digest,u.company,v.email,v.role,JSON.stringify([...new Set(v.projects)]),expires,u.email,epoch()),audit(e,u,'invite',v.email)]);
 return json({url:new URL('/#invite='+secret,r.url).href,expires,email:v.email},201);
}
async function updateMember(r:Request,e:Env,u:Identity){
 const parsed=z.object({userId:z.string().uuid(),active:z.boolean(),role,projects:z.array(projectCode).max(20)}).safeParse(await body(r));if(!parsed.success)return fail(400,'Check member settings');const v=parsed.data;if(v.userId===u.id)return fail(400,'You cannot change your own administrator account');
 const member=await e.DB.prepare('SELECT user_id FROM portal_members WHERE company_id=? AND user_id=?').bind(u.company,v.userId).first();if(!member)return fail(404,'Member not found');for(const code of v.projects)if(!await projectAllowed(e,u,code))return fail(400,'Unknown project');if(v.active&&v.role==='agent'&&!v.projects.length)return fail(400,'Assign a project or deactivate the account');
 const statements=[e.DB.prepare('UPDATE portal_members SET active=?,role=? WHERE company_id=? AND user_id=?').bind(v.active?1:0,v.role,u.company,v.userId),e.DB.prepare('DELETE FROM portal_grants WHERE company_id=? AND user_id=?').bind(u.company,v.userId),...v.projects.map(code=>e.DB.prepare('INSERT INTO portal_grants(company_id,user_id,project) VALUES(?,?,?)').bind(u.company,v.userId,code)),e.DB.prepare('DELETE FROM portal_sessions WHERE company_id=? AND user_id=?').bind(u.company,v.userId),e.DB.prepare('UPDATE portal_invites SET revoked=? WHERE company_id=? AND email=(SELECT email FROM portal_users WHERE id=?) AND used IS NULL AND revoked IS NULL').bind(epoch(),u.company,v.userId),audit(e,u,'member-update',v.userId)];await e.DB.batch(statements);return json({ok:true});
}
async function createLead(r:Request,e:Env,u:Identity){
 const parsed=z.object({project:projectCode,unit:z.string().max(60).optional().default(''),buyer:z.string().trim().min(1).max(150),email,language:z.enum(['English','Svenska','Nederlands']).default('English')}).safeParse(await body(r));if(!parsed.success)return fail(400,'Check buyer details');const v=parsed.data;if(!await projectAllowed(e,u,v.project))return fail(403,'Project access required');if(v.unit&&!await e.DB.prepare('SELECT ref FROM portal_units WHERE company_id=? AND project=? AND ref=?').bind(u.company,v.project,v.unit).first())return fail(400,'Unknown unit');
 const id=crypto.randomUUID(),now=epoch();await e.DB.batch([e.DB.prepare("INSERT INTO portal_leads(id,company_id,project,unit,buyer,email,language,agent_id,assigned_to,stage,created,updated) VALUES(?,?,?,?,?,?,?,?,?,'Submitted',?,?)").bind(id,u.company,v.project,v.unit||null,v.buyer,v.email,v.language,u.id,u.id,now,now),audit(e,u,'lead-create',id,{project:v.project,unit:v.unit||null,agentId:u.id})]);return json({id},201);
}
async function updateLead(r:Request,e:Env,u:Identity,id:string){
 const parsed=z.object({stage:z.enum(['Submitted','Approved','Declined','Closed']),assignedTo:z.string().uuid(),nextActivity:z.string().trim().max(1000),unit:z.string().max(60).nullable().optional(),due:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{const date=new Date(s+'T00:00:00Z');return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===s}).nullable()}).safeParse(await body(r));if(!parsed.success)return fail(400,'Check follow-up details');const v=parsed.data;
 const lead=await e.DB.prepare('SELECT * FROM portal_leads WHERE company_id=? AND id=?').bind(u.company,id).first<{project:string;agent_id:string;assigned_to:string;stage:string;unit:string|null;next_activity:string;due:string|null}>();if(!lead||!await projectAllowed(e,u,lead.project))return fail(404,'Lead not found');if(u.role!=='admin'&&(lead.agent_id!==u.id&&lead.assigned_to!==u.id))return fail(404,'Lead not found');if(u.role!=='admin'&&(v.stage!==lead.stage||v.assignedTo!==lead.assigned_to||(v.unit!==undefined&&(v.unit||null)!==lead.unit)))return fail(403,'Only administrators can change stage or assignee');
 const selectedUnit=v.unit===undefined?lead.unit:v.unit||null;if(selectedUnit&&!await e.DB.prepare('SELECT ref FROM portal_units WHERE company_id=? AND project=? AND ref=?').bind(u.company,lead.project,selectedUnit).first())return fail(400,'Unknown unit for this project');
 const assignee=await e.DB.prepare('SELECT role FROM portal_members WHERE company_id=? AND user_id=? AND active=1').bind(u.company,v.assignedTo).first<{role:string}>();if(!assignee)return fail(400,'Choose an active team member');if(assignee.role!=='admin'&&!await e.DB.prepare('SELECT project FROM portal_grants WHERE company_id=? AND user_id=? AND project=?').bind(u.company,v.assignedTo,lead.project).first())return fail(400,'Assignee needs project access');
 await e.DB.batch([e.DB.prepare('UPDATE portal_leads SET stage=?,assigned_to=?,unit=?,next_activity=?,due=?,updated=? WHERE company_id=? AND id=?').bind(v.stage,v.assignedTo,selectedUnit,v.nextActivity,v.due,epoch(),u.company,id),audit(e,u,'lead-update',id,{before:{stage:lead.stage,assignedTo:lead.assigned_to,nextActivity:lead.next_activity,due:lead.due,unit:lead.unit},after:{...v,unit:selectedUnit}})]);return json({ok:true});
}
async function importStock(r:Request,e:Env,u:Identity){
 const parsed=z.object({project:projectCode,file:z.string().min(1).max(255),priceBasis:z.enum(['net','gross','unconfirmed','advertised']),rows:z.array(importRowSchema).min(1).max(20)}).safeParse(await body(r));if(!parsed.success)return fail(400,'Check project, price basis and rows (up to 20 changes per batch)');const v=parsed.data;if(new Set(v.rows.map(x=>x.ref)).size!==v.rows.length)return fail(400,'Duplicate unit reference');
 const project=await e.DB.prepare('SELECT price_basis FROM portal_projects WHERE company_id=? AND code=?').bind(u.company,v.project).first<{price_basis:string}>();if(!project)return fail(404,'Project not found');if(project.price_basis!==v.priceBasis)return fail(400,'Price basis differs from project source');
 const current=(await e.DB.prepare('SELECT * FROM portal_units WHERE company_id=? AND project=?').bind(u.company,v.project).all<{ref:string;price:number;status:string;version:number}>()).results;
 if(v.rows.some(row=>(current.find(old=>old.ref===row.ref)?.version||0)!==row.version))return fail(409,'Inventory changed; refresh the preview');
 const rows=v.rows.filter(row=>{const before=current.find(old=>old.ref===row.ref);return !before||before.price!==row.price||before.status!==row.status});if(!rows.length)return json({updated:0});
 const now=epoch(),changes=rows.map(row=>({ref:row.ref,before:current.find(old=>old.ref===row.ref)||null,after:{price:row.price,status:row.status,version:row.version+1}}));
 const statements=rows.flatMap(row=>[e.DB.prepare('INSERT INTO portal_events(company_id,project,ref,version,price,status,actor,source,created) VALUES(?,?,?,CASE WHEN coalesce((SELECT version FROM portal_units WHERE company_id=? AND project=? AND ref=?),0)=? THEN ? ELSE NULL END,?,?,?,?,?)').bind(u.company,v.project,row.ref,u.company,v.project,row.ref,row.version,row.version+1,row.price,row.status,u.email,v.file,now),e.DB.prepare('INSERT INTO portal_units(company_id,project,ref,price,status,version,source,updated) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(company_id,project,ref) DO UPDATE SET price=excluded.price,status=excluded.status,version=excluded.version,source=excluded.source,updated=excluded.updated').bind(u.company,v.project,row.ref,row.price,row.status,row.version+1,v.file,now)]);
 statements.push(e.DB.prepare('INSERT INTO portal_imports(id,company_id,project,file,actor,created,count,changes) VALUES(?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),u.company,v.project,v.file,u.email,now,rows.length,JSON.stringify(changes)));
 try{await e.DB.batch(statements)}catch{return fail(409,'Import conflict; no rows were applied')}
 return json({updated:rows.length});
}
async function handle(r:Request,e:Env):Promise<Response>{
 const url=new URL(r.url),path=url.pathname;
 if(path==='/'&&r.method==='GET')return new Response(portal,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
 if(path==='/buyer'&&r.method==='GET')return new Response(buyer,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
 if(path==='/health'&&r.method==='GET')return json({ok:true,mode:local(r,e)?'local':'server'});
 if(!path.startsWith('/api/'))return fail(404,'Not found');
 if(!['GET','POST'].includes(r.method))return fail(405,'Method not allowed');
 if(r.method==='POST'&&r.headers.get('Origin')!==url.origin)return fail(403,'Origin mismatch');
 if(r.method==='POST'&&!(r.headers.get('Content-Type')||'').startsWith('application/json'))return fail(415,'Use application/json');
 if(path==='/api/dev-admin'&&r.method==='POST'){
  if(!local(r,e))return fail(404,'Not found');
  const admin=await e.DB.prepare("SELECT u.id FROM portal_users u JOIN portal_members m ON m.user_id=u.id WHERE m.company_id=? AND u.email=? AND m.role='admin' AND m.active=1").bind(e.COMPANY_ID,e.ADMIN_EMAIL.toLowerCase()).first<{id:string}>();
  if(admin)return sessionResponse(r,e,admin.id,e.COMPANY_ID);
  if(!e.BOOTSTRAP_TOKEN)return fail(503,'Local setup key missing');
  const headers=new Headers(r.headers);headers.set('Authorization','Bearer '+e.BOOTSTRAP_TOKEN);return bootstrap(new Request(r.url,{method:'POST',headers,body:'{}'}),e);
 }
 if(path==='/api/proposal-access'&&r.method==='POST')return proposalAccess(r,e);
 if(path==='/api/bootstrap'&&r.method==='POST')return bootstrap(r,e);
 if(path==='/api/session'&&r.method==='POST')return exchange(r,e);
 const u=await identity(r,e);if(!u)return fail(401,'Sign in with an invitation link');
 const sales=await handleSales(r,e,u,{allowed:code=>projectAllowed(e,u,code)});if(sales)return sales;
 if(path==='/api/workspace'&&r.method==='GET')return workspace(e,u);
 if(path==='/api/logout'&&r.method==='POST'){await e.DB.prepare('DELETE FROM portal_sessions WHERE hash=?').bind(u.session).run();const response=json({ok:true});response.headers.set('Set-Cookie',cookie(r,e,'',true));return response}
 if(path==='/api/leads'&&r.method==='POST')return createLead(r,e,u);
 if(/^\/api\/leads\/[a-f0-9-]+$/.test(path)&&r.method==='POST')return updateLead(r,e,u,path.split('/').pop()!);
 if(u.role!=='admin')return fail(403,'Administrator access required');
 if(path==='/api/invites'&&r.method==='POST')return createInvite(r,e,u);
 if(path==='/api/members'&&r.method==='POST')return updateMember(r,e,u);
 if(path==='/api/invites/revoke'&&r.method==='POST'){const v=z.object({hash:z.string().regex(/^[a-f0-9]{64}$/)}).safeParse(await body(r));if(!v.success)return fail(400,'Invalid invitation');await e.DB.batch([e.DB.prepare('UPDATE portal_invites SET revoked=? WHERE company_id=? AND hash=? AND used IS NULL').bind(epoch(),u.company,v.data.hash),audit(e,u,'invite-revoke',v.data.hash)]);return json({ok:true})}
 if(path==='/api/import'&&r.method==='POST')return importStock(r,e,u);
 return fail(404,'Not found');
}
export default{async fetch(r:Request,e:Env){let response:Response;try{response=await handle(r,e)}catch{response=fail(400,'Request could not be completed')}
 response.headers.set('X-Content-Type-Options','nosniff');response.headers.set('Referrer-Policy','no-referrer');response.headers.set('X-Frame-Options','DENY');response.headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: https://amandapousettew.github.io; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");return response}};
