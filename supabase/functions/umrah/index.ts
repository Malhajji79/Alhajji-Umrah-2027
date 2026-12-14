import {createClient} from 'npm:@supabase/supabase-js@2.49.4';
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const cors={'Access-Control-Allow-Origin':'https://malhajji79.github.io','Access-Control-Allow-Headers':'content-type,x-admin-session','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store'};
const json=(v:any,status=200)=>new Response(JSON.stringify(v),{status,headers:{...cors,'Content-Type':'application/json'}});
const error=(message:string,status:number)=>json({error:message},status);
const hash=async(v:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),b=>b.toString(16).padStart(2,'0')).join('');
const guard=async(req:Request)=>{const token=req.headers.get('x-admin-session');if(!token||token.length!==64)return false;const {data}=await db.from('admin_sessions').select('expires_at').eq('token_hash',await hash(token)).gt('expires_at',new Date().toISOString()).maybeSingle();return !!data;};
const storage={list:async()=>{const {data,error:e}=await db.storage.from('gallery').list('gallery',{limit:100});if(e)throw e;return {paths:data.map(x=>'gallery/'+x.name)};},url:async(paths:string[])=>Promise.all(paths.map(async path=>{const {data,error:e}=await db.storage.from('gallery').createSignedUrl(path,3600);if(e)throw e;return {path,url:data.signedUrl};})),write:async(items:any[])=>Promise.all(items.map(async x=>{const {error:e}=await db.storage.from('gallery').upload(x.path,Uint8Array.from(atob(x.content),c=>c.charCodeAt(0)),{contentType:x.contentType});return !e;})),delete:async(paths:string[])=>{const {error:e}=await db.storage.from('gallery').remove(paths);return [!e];}};
type Person = { id: string; name: string; phone: string; nationalId?: string; paid: boolean; confirmed?: boolean };
type State = { rev: number; people: Person[]; fee: number; closed: boolean };
const deadline = Date.parse('2026-12-21T23:59:59+03:00');
async function load():Promise<State>{const {data,error:e}=await db.from('trip').select('*').eq('id','main').single();if(e)throw e;return data;}
const open = (s: State) =>
  !s.closed && Date.now() <= deadline && s.people.length < 40;
const valid = (n: string) =>
  n.trim().split(/\s+/).length === 4 && n.length <= 100 && /^[\p{Script=Arabic}\s]+$/u.test(n);
const norm = (n: string) =>
  n
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[\u064b-\u065f]/g, '');
async function save(s:State,next:State){const {data,error:e}=await db.from('trip').update({...next,rev:s.rev+1}).eq('id','main').eq('rev',s.rev).select('id');if(e)throw e;return data.length?json({ok:true}):error('تغيرت القائمة، حاول مرة أخرى',409);}
const routes = {
  'GET /api/gallery': [async () => {
    const {paths} = await storage.list({prefix:'gallery/',limit:100});
    return json(await storage.url(paths));
  }],
  'POST /api/gallery': [guard,async ({body}) => {
    const x = body as {content:string;kind?:string};
    const video = x.kind === 'video';
    if(typeof x.content !== 'string' || (video ? (x.content.length > 4000000 || !/^[A-Za-z0-9+/=]+$/.test(x.content) || atob(x.content.slice(0,24)).slice(4,8) !== 'ftyp') : (x.content.length > 1800000 || !/^\/9j\/[A-Za-z0-9+/=]+$/.test(x.content)))) return error('ملف غير صالح أو كبير',400);
    const {paths} = await storage.list({prefix:'gallery/',limit:100});
    if(paths.length >= 100) return error('المعرض ممتلئ',400);
    const path = 'gallery/'+Date.now()+'-'+Math.random().toString(36).slice(2)+(video?'.mp4':'.jpg');
    const [ok] = await storage.write([{path,content:x.content,contentType:video?'video/mp4':'image/jpeg'}]);
    return ok?json({ok:true}):error('تعذر رفع الصورة',500);
  }],
  'POST /api/gallery/delete': [guard,async ({body}) => {
    const x = body as {path:string};
    if(typeof x.path !== 'string' || !/^gallery\/[a-z0-9-]+\.(jpg|mp4)$/.test(x.path)) return error('طلب غير صحيح',400);
    const [ok] = await storage.delete([x.path]);
    return ok?json({ok:true}):error('تعذر حذف الصورة',500);
  }],
  'GET /api/list': [
    async () => {
      const s = await load();
      return json({
        fee: s.fee,
        open: open(s),
        people: s.people.map(({ id, name, paid, confirmed }) => ({ id, name, paid, confirmed: !!confirmed })),
      });
    },
  ],
  'POST /api/register': [
    async ({ body }) => {
      const s = await load();
      if (!open(s)) return error('التسجيل مغلق', 400);
      const b = body as { names?: string[]; nationalIds?: string[]; phone?: string };
      if (
        !Array.isArray(b.names) ||
        !b.names.length ||
        b.names.length > 40 ||
        b.names.some(n => typeof n !== 'string' || !valid(n.trim())) ||
        typeof b.phone !== 'string' ||
        !/^05\d{8}$/.test(b.phone)
      )
        return error('تحقق من الأسماء ورقم الجوال', 400);
      if (!Array.isArray(b.nationalIds) || b.nationalIds.length !== b.names.length || b.nationalIds.some(n => typeof n !== 'string' || !/^\d{10}$/.test(n))) return error('رقم الهوية لكل معتمر مطلوب ويتكون من 10 أرقام', 400);
      if (new Set(b.nationalIds).size !== b.nationalIds.length || s.people.some(p => p.nationalId && b.nationalIds!.includes(p.nationalId))) return error('رقم الهوية مسجل مسبقاً', 400);
      if (s.people.length + b.names.length > 40)
        return error('المقاعد المتبقية غير كافية', 400);
      const names = b.names.map(norm);
      if (
        new Set([...s.people.map(p => norm(p.name)), ...names]).size !==
        s.people.length + names.length
      )
        return error('الاسم مسجل مسبقاً', 400);
      const people = [
        ...s.people,
        ...b.names.map((name, i) => ({
          id: String(s.rev) + '-' + i,
          name: name.trim(),
          phone: b.phone!,
          nationalId: b.nationalIds![i],
          paid: false,
        })),
      ];
      return save(s, { ...s, people });
    },
  ],
  'GET /api/admin': [
    guard,
    async () => json(await load()),
  ],
  'POST /api/admin': [
    guard,
    async ({ body }) => {
      const s = await load();
      const b = body as {
        action: string;
        id: string;
        name: string;
        phone: string;
        nationalId: string;
        paid: boolean;
        confirmed?: boolean;
        fee: number;
        closed: boolean;
      };
      let next = { ...s, people: [...s.people] };
      if (b.action === 'settings') {
        if (
          !Number.isInteger(b.fee) ||
          b.fee < 0 ||
          b.fee > 100000 ||
          typeof b.closed !== 'boolean'
        )
          return error('بيانات غير صحيحة', 400);
        next.fee = b.fee;
        next.closed = b.closed;
      } else if (b.action === 'confirm') {
        if (typeof b.confirmed !== 'boolean' || !next.people.some(p => p.id === b.id)) return error('طلب غير صحيح', 400);
        next.people = next.people.map(p => p.id === b.id ? {...p, confirmed: b.confirmed} : p);
      } else if (b.action === 'delete') {
        next.people = next.people.filter(p => p.id !== b.id);
      } else if (b.action === 'edit' || b.action === 'add') {
        if (
          typeof b.name !== 'string' ||
          !valid(b.name.trim()) ||
          typeof b.phone !== 'string' ||
          !/^05\d{8}$/.test(b.phone) ||
          typeof b.paid !== 'boolean'
        )
          return error('بيانات غير صحيحة', 400);
        if (
          next.people.some(p => p.id !== b.id && norm(p.name) === norm(b.name))
        )
          return error('اسم مكرر', 400);
        if (typeof b.nationalId !== 'string' || !/^\d{10}$/.test(b.nationalId)) return error('رقم الهوية مطلوب ويتكون من 10 أرقام', 400);
        if (next.people.some(p => p.id !== b.id && p.nationalId === b.nationalId)) return error('رقم الهوية مكرر', 400);
        if (b.action === 'add') {
          if (next.people.length >= 40) return error('القائمة ممتلئة', 400);
          next.people.push({
            id: String(s.rev) + '-admin',
            name: b.name.trim(),
            phone: b.phone,
            nationalId: b.nationalId,
            paid: next.people.length < 35 && b.paid,
          });
        } else {
          next.people = next.people.map((p, i) =>
            p.id === b.id
              ? {
                  ...p,
                  name: b.name.trim(),
                  phone: b.phone,
            nationalId: b.nationalId,
                  paid: i < 35 && b.paid,
                }
              : p
          );
        }
      } else return error('طلب غير صحيح', 400);
      return save(s, next);
    },
  ],
};
Deno.serve(async(req)=>{
if(req.method==='OPTIONS')return new Response(null,{headers:cors});
try{
const path=new URL(req.url).pathname.replace(/^.*\/umrah(?=\/|$)/,'');
const body=req.method==='POST'?await req.json():undefined;
if(path==='/login'&&req.method==='POST'){
const secret=Deno.env.get('UMRAH_ADMIN_PASSWORD');if(!secret||secret.length<8)return error('لم يتم إعداد الرقم السري',503);
const {data:allowed,error:e}=await db.rpc('umrah_login_attempt');if(e||!allowed)return error('حاول بعد 15 دقيقة',429);
if(typeof body?.password!=='string'||await hash(body.password)!==await hash(secret))return error('الرقم السري غير صحيح',401);
const token=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const {error:se}=await db.from('admin_sessions').insert({token_hash:await hash(token),expires_at:new Date(Date.now()+3600000).toISOString()});if(se)throw se;
await db.from('admin_attempts').delete().eq('id','global');return json({token});
}
if(path==='/logout'&&req.method==='POST'){const t=req.headers.get('x-admin-session');if(t)await db.from('admin_sessions').delete().eq('token_hash',await hash(t));return json({ok:true});}
const handlers=(routes as any)[req.method+' /api'+path];if(!handlers)return error('غير موجود',404);
if(handlers[0]===guard&&!await guard(req))return error('غير مصرح',401);
return await handlers[handlers.length-1]({body});
}catch{return error('تعذر تنفيذ الطلب',500);}
});
