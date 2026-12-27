const endpoint='https://gbtsxescrxryptgndeco.supabase.co/functions/v1/umrah';
let token=sessionStorage.getItem('umrah_session')||'';
async function request(path,body){const r=await fetch(endpoint+path.replace('/api',''),{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(token?{'X-Admin-Session':token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});const data=await r.json();if(!r.ok)throw {response:{data}};return {data};}
const api={get:p=>request(p),post:(p,b)=>request(p,b)};
const auth={getUser:async()=>token,signOut:async()=>{try{await api.post('/api/logout',{});}finally{sessionStorage.removeItem('umrah_session');token='';}},signInWithRedirect:async()=>{const d=document.createElement('dialog');d.innerHTML='<form method="dialog"><label>الرقم السري<input type="password" required autocomplete="current-password"></label><button value="ok">دخول</button><button value="cancel" formnovalidate>إلغاء</button></form>';document.body.append(d);d.showModal();await new Promise(resolve=>d.addEventListener('close',resolve,{once:true}));const password=d.querySelector('input').value;const ok=d.returnValue==='ok';d.remove();if(!ok)return;const {data}=await api.post('/api/login',{password});token=data.token;sessionStorage.setItem('umrah_session',token);await adminPanel();}};
const el = (id) => document.getElementById(id);
const input = (id) => el(id);
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]
  );
let fee = 500;
let admin = false;
const msg = (s) => (el('msg').textContent = s);
const money = (n) => n.toLocaleString('ar-SA') + ' ريال';
function total() {
  el('total').textContent =
    'إجمالي الاشتراك عند تأكيد المقاعد: ' +
    money(
      fee *
        Array.from(el('names').querySelectorAll('.person-name')).filter(x =>
          x.value.trim()
        ).length
    );
}
function table(people, offset) {
  return people.length
    ? '<table><thead><tr><th>م</th><th>الاسم</th><th>حالة الدفع</th><th>تم تأكيد الحجز</th></tr></thead><tbody>' +
        people
          .map(
            (p, i) =>
              '<tr><td>' +
              (i + offset + 1) +
              '</td><td>' +
              esc(p.name) +
              '</td><td>' +
              '' +
              '<span class="' +
              (p.paid ? 'paid' : 'unpaid') +
              '">' +
              (p.paid ? '<span aria-label="تم الدفع" style="font-size:22px;font-weight:800">✓</span>' : 'رسوم الرحلة') +
              '</span></td><td class="booking-status">' + (p.confirmed ? '<span class="paid" aria-label="تم تأكيد الحجز">✓</span>' : '<span aria-label="لم يؤكد">—</span>') + '</td></tr>'
          )
          .join('') +
        '</tbody></table>'
    : '<p>لا توجد أسماء مسجلة</p>';
}
async function refresh() {
  const { data: s } = await api.get('/api/list');
  fee = s.fee;
  el('fee').textContent = money(fee);
  el('count').textContent = Math.min(35, s.people.length) + ' / 35';
  el('wait').textContent = Math.max(0, s.people.length - 35) + ' / 5';
  el('status').textContent = s.open ? 'التسجيل مفتوح' : 'التسجيل مغلق';
  el('reg').hidden = !s.open;
  el('mainlist').innerHTML = table(s.people.slice(0, 35), 0);
  el('waiting').innerHTML = table(s.people.slice(35), 35);
  total();
}
const roomFields="<select class=\"room-type\" required aria-label=\"نوع الغرفة\"><option value=\"\">نوع الغرفة</option><option value=\"3\">ثلاثية</option><option value=\"4\">رباعية</option></select><select class=\"room-bed\" required aria-label=\"رقم السرير\"><option value=\"\">رقم السرير</option></select>";function bindRoom(d){d.insertAdjacentHTML('beforeend',roomFields);const t=d.querySelector('.room-type'),b=d.querySelector('.room-bed');t.onchange=()=>{b.innerHTML='<option value="">رقم السرير</option>'+Array.from({length:Number(t.value)},(_,i)=>'<option>'+ (i+1)+'</option>').join('');};}bindRoom(el('names').firstElementChild);
el('names').addEventListener('input', total);
el('more').onclick = () => {
  if (el('names').children.length >= 40) return;
  const d = document.createElement('div');
  d.innerHTML =
    '<input class="person-name" required maxlength="100" placeholder="الاسم الرباعي كما في بطاقة الأحوال"><input class="national-id" required inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="رقم بطاقة الأحوال (10 أرقام)"><select class="person-gender" required aria-label="الجنس"><option value="">اختر الجنس</option><option value="male">ذكر</option><option value="female">أنثى</option></select><button type="button" class="outline">حذف الحقل</button>';
  d.querySelector('button').onclick = () => {
    d.remove();
    total();
  };
  bindRoom(d);el('names').append(d);
};
function failure(e) {
  msg(
    e?.response?.data?.error ||
      e?.response?.data?.message ||
      'تعذر تنفيذ الطلب، حاول مرة أخرى'
  );
}
el('reg').onsubmit = async e => {
  e.preventDefault();
  const b = el('submit');
  b.disabled = true;
  try {
    const codes=Array.from(el('names').children,()=>crypto.randomUUID().replaceAll('-','')); const registeredNames=Array.from(el('names').querySelectorAll('.person-name'),x=>x.value);
    await api.post('/api/register', { roomTypes:Array.from(el('names').querySelectorAll('.room-type'),x=>Number(x.value)),beds:Array.from(el('names').querySelectorAll('.room-bed'),x=>Number(x.value)),codes,
      names: Array.from(el('names').querySelectorAll('.person-name')).map(
        x => x.value
      ),
      nationalIds: Array.from(el('names').querySelectorAll('.national-id')).map(x => x.value),
      genders: Array.from(el('names').querySelectorAll('.person-gender')).map(x=>x.value),
      phone: input('phone').value,
    });
    msg('تم التسجيل بنجاح');showCodes(registeredNames.map((name,i)=>({name,code:codes[i]})));
    (el('reg')).reset();
    while (el('names').children.length > 1)
      el('names').lastElementChild.remove();
    await refresh();
  } catch (e) {
    failure(e);
  } finally {
    b.disabled = false;
  }
};
el('login').onclick = async () => {
  try {
    await auth.signInWithRedirect();
  } catch (e) {
    failure(e);
    alert(e?.response?.data?.error || 'تعذر الاتصال بخدمة الإدارة');
  }
};
el('logout').onclick = async () => {
  if(dirty&&!confirm('توجد تغييرات غير محفوظة. خروج؟'))return;dirty=false;await auth.signOut();
  location.reload();
};
let draft=null,dirty=false,saving=false;
const genderOptions='<option value="">غير محدد</option><option value="male">ذكر</option><option value="female">أنثى</option>';
const typeOptions='<option value="">غير محدد</option><option value="3">ثلاثية</option><option value="4">رباعية</option>';
function showCodes(rows){const d=document.createElement('dialog');d.innerHTML='<h3>رموز الاستعلام الخاصة — احتفظ بها</h3>'+rows.map(p=>'<p>'+esc(p.name)+'<br><code style="overflow-wrap:anywhere">'+esc(p.code)+'</code></p>').join('')+'<button>إغلاق</button>';d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
function changed(){dirty=true;el('save-status').textContent='تغييرات غير محفوظة';el('save-all').disabled=false;}
function moveRow(from,to){if(from===to||to<0||to>=draft.people.length)return;draft.people.splice(to,0,draft.people.splice(from,1)[0]);changed();renderRows();}
function renderRows(){const root=el('editlist');root.replaceChildren();const t=document.createElement('table');t.innerHTML='<thead><tr>'+['الترتيب','الاسم','الهوية','الجوال','الجنس','الغرفة المطلوبة','السرير المطلوب','الغرفة المخصصة','السرير','الدفع','التأكيد','رمز الاستعلام','حذف'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody></tbody>';root.append(t);let source=-1;
draft.people.forEach((p,i)=>{const tr=t.tBodies[0].insertRow();tr.style.background=i<35?'#f0f7eb':'#fff0d0';function cell(){return tr.insertCell();}const order=cell();order.textContent=(i+1)+' '+(i<35?'أساسي':'احتياط');const handle=document.createElement('button');handle.textContent='↕';handle.draggable=true;handle.style.touchAction='none';handle.ondragstart=e=>{source=i;e.dataTransfer.setData('text/plain',String(i));};handle.onpointerdown=e=>{if(e.pointerType==='mouse')return;handle.setPointerCapture(e.pointerId);};handle.onpointerup=e=>{if(e.pointerType==='mouse')return;const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('tr');if(row&&row.parentElement===t.tBodies[0])moveRow(i,row.sectionRowIndex);};order.append(handle);for(const [delta,label] of [[-1,'↑'],[1,'↓']]){const q=document.createElement('button');q.textContent=label;q.disabled=i+delta<0||i+delta>=draft.people.length;q.onclick=()=>moveRow(i,i+delta);order.append(q);}tr.ondragover=e=>e.preventDefault();tr.ondrop=e=>{e.preventDefault();if(source>=0)moveRow(source,i);source=-1;};
function field(key,opts=null,convert=v=>v){const x=document.createElement(opts===null?'input':'select');if(opts!==null)x.innerHTML=opts;x.value=p[key]??'';x.setAttribute('aria-label',key);x.style.minWidth=key==='name'?'190px':'100px';x.oninput=()=>{p[key]=convert(x.value);changed();};cell().append(x);return x;}
field('name');field('nationalId');field('phone');const g=field('gender',genderOptions);g.onchange=()=>{p.roomNumber=null;p.bed=null;renderRows();};const pref=field('preferenceType',typeOptions,v=>Number(v)||null);pref.onchange=()=>{p.preferenceBed=null;renderRows();};const bedOpts=n=>'<option value="">—</option>'+Array.from({length:n||0},(_,j)=>'<option>'+ (j+1)+'</option>').join('');field('preferenceBed',bedOpts(p.preferenceType),v=>Number(v)||null);
const room=field('roomNumber','<option value="">غير مخصص</option>'+draft.rooms.filter(r=>r.gender===p.gender).map(r=>'<option value="'+esc(r.number)+'">'+esc(r.number)+' ('+r.type+')</option>').join(''),v=>v||null);room.onchange=()=>{p.bed=null;renderRows();};field('bed',bedOpts(draft.rooms.find(r=>r.number===p.roomNumber)?.type),v=>Number(v)||null);
for(const k of ['paid','confirmed']){const x=document.createElement('input');x.type='checkbox';x.checked=!!p[k];x.onchange=()=>{p[k]=x.checked;changed();};cell().append(x);}
const code=document.createElement('button');code.textContent='إصدار رمز';code.onclick=()=>{if(!confirm('إصدار رمز خاص لهذا المعتمر؟'))return;p.lookupCode=crypto.randomUUID().replaceAll('-','');changed();code.textContent='رمز جاهز للحفظ';};cell().append(code);const del=document.createElement('button');del.textContent='حذف';del.onclick=()=>{if(confirm('حذف المعتمر عند الحفظ؟')){draft.people.splice(i,1);changed();renderRows();}};cell().append(del);});renderRooms();}
function renderRooms(){const root=el('room-list');root.replaceChildren();for(const r of draft.rooms){const d=document.createElement('div');d.style.cssText='border:1px solid #b7c8a8;border-radius:10px;padding:8px;margin:8px 0';d.innerHTML='<b>غرفة '+esc(r.number)+' — '+r.type+' أسرّة — '+(r.gender==='male'?'رجال':'نساء')+'</b><p>'+Array.from({length:r.type},(_,i)=>'سرير '+(i+1)+': '+esc(draft.people.find(p=>p.roomNumber===r.number&&p.bed===i+1)?.name||'شاغر')).join(' | ')+'</p><button>حذف الغرفة</button>';d.querySelector('button').onclick=()=>{if(draft.people.some(p=>p.roomNumber===r.number)){alert('انقل المعتمرين أولاً');return;}draft.rooms=draft.rooms.filter(x=>x!==r);changed();renderRows();};root.append(d);}}
async function adminPanel(){const {data:s}=await api.get('/api/admin');draft=structuredClone(s);draft.rooms??=[];draft.people.forEach(p=>p.confirmed=!!p.confirmed);dirty=false;admin=true;el('admin').hidden=false;el('login').hidden=true;el('logout').hidden=false;el('admin').innerHTML='<h2>لوحة الإدارة</h2><label>رسوم الفرد<input id="newfee" type="number" min="0"></label><label><input id="closed" type="checkbox"> إغلاق التسجيل</label><button id="add-person">إضافة معتمر</button><button id="export">تصدير CSV</button><h3>المعتمرون — اسحب المقبض ↕ لتغيير الترتيب</h3><div id="editlist" style="overflow:auto"></div><h3>توزيع الغرف</h3><input id="room-number" placeholder="رقم الغرفة"><select id="room-kind"><option value="3">ثلاثية</option><option value="4">رباعية</option></select><select id="room-gender"><option value="male">رجال</option><option value="female">نساء</option></select><button id="add-room">إضافة غرفة</button><div id="room-list"></div><div style="position:sticky;bottom:0;background:#fff8df;border:1px solid #bba75c;padding:12px;z-index:10"><p id="save-status" role="status">لا توجد تغييرات</p><button id="save-all" disabled>حفظ جميع التغييرات</button><button id="cancel-all" class="outline">إلغاء التغييرات</button></div>';
el('newfee').value=draft.fee;el('closed').checked=draft.closed;el('newfee').oninput=()=>{draft.fee=Number(el('newfee').value);changed();};el('closed').onchange=()=>{draft.closed=el('closed').checked;changed();};el('add-person').onclick=()=>{if(draft.people.length>=40)return alert('القائمة ممتلئة');draft.people.push({id:'new-'+crypto.randomUUID(),name:'',phone:'',nationalId:'',gender:'',paid:false,confirmed:false});changed();renderRows();};el('add-room').onclick=()=>{const number=el('room-number').value.trim();if(!number||draft.rooms.some(r=>r.number===number))return alert('رقم الغرفة مطلوب وغير مكرر');draft.rooms.push({number,type:Number(el('room-kind').value),gender:el('room-gender').value});changed();renderRows();};el('cancel-all').onclick=()=>{if(!dirty||confirm('إلغاء جميع التغييرات؟'))adminPanel().catch(failure);};el('save-all').onclick=async()=>{if(saving)return;saving=true;const panel=el('admin');panel.inert=true;try{const codes=draft.people.filter(p=>p.lookupCode).map(p=>({name:p.name,code:p.lookupCode}));await api.post('/api/batch',draft);dirty=false;await adminPanel();await refresh();el('save-status').textContent='تم حفظ جميع التغييرات';if(codes.length)showCodes(codes);}catch(e){el('save-status').textContent=e?.response?.data?.error||'تعذر الحفظ؛ التغييرات محفوظة مؤقتاً';}finally{panel.inert=false;saving=false;}};el('export').onclick=()=>{const rows=[['الاسم','الجنس','الهوية','الجوال','القائمة','الدفع','التأكيد','نوع الغرفة المطلوبة','السرير المطلوب','رقم الغرفة','السرير'],...draft.people.map((p,i)=>[p.name,p.gender,p.nationalId,p.phone,i<35?'أساسية':'احتياط',p.paid,p.confirmed,p.preferenceType,p.preferenceBed,p.roomNumber,p.bed])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='umrah.csv';a.click();URL.revokeObjectURL(u);};renderRows();await galleryRefresh().catch(()=>{});}
const lookup=document.createElement('section');lookup.innerHTML='<h2>الاستعلام عن الغرفة</h2><input id="lookup-code" placeholder="رمز الحجز الخاص" autocomplete="off"><button id="lookup-btn">استعلام</button><p id="lookup-result" role="status"></p>';el('waiting').closest('section').after(lookup);el('lookup-btn').onclick=async()=>{try{const {data:p}=await api.post('/api/lookup',{code:el('lookup-code').value.trim()});el('lookup-result').textContent=p.name+' — '+(p.roomNumber?'غرفة '+p.roomNumber+' ('+p.roomType+' أسرّة)، سرير '+p.bed:'لم يتم تخصيص الغرفة بعد');}catch(e){el('lookup-result').textContent=e?.response?.data?.error||'تعذر الاستعلام';}};
function tick() {
  const t = Math.max(0, Math.ceil((Date.parse('2026-12-21T23:59:59+03:00') - Date.now()) / 1000));
  const units = [[Math.floor(t / 86400), 'يوم'], [Math.floor(t / 3600) % 24, 'ساعة'], [Math.floor(t / 60) % 60, 'دقيقة'], [t % 60, 'ثانية']];
  el('timer').innerHTML = t ? units.map(([n,label]) => '<div class="timer-unit"><b>' + String(n).padStart(2,'0') + '</b><span>' + label + '</span></div>').join('') : '<span class="timer-ended">انتهى موعد التسجيل</span>';
}
tick();
setInterval(tick, 1000);
async function start() {
  try {
    const u = await auth.getUser();
    await refresh();
    if (u) {
      el('logout').hidden = false;
      try {
        await adminPanel();
      } catch {
        msg('حسابك لا يملك صلاحية الإدارة');
      }
    }
  } catch (e) {
    failure(e);
  }
}
start();
setInterval(() => {
  if (!admin) refresh().catch(() => {});
}, 30000);

let galleryItems = [];
async function galleryRefresh(){
 const {data}=await api.get('/api/gallery'); galleryItems=data;
 el('gallery').hidden=!galleryItems.length;
 const track=el('gallery-track'); track.replaceChildren();
 for(const item of galleryItems){track.append(galleryMedia(item));}
 slideIndex=0; randomQueue=[]; galleryStep(0,false); if(admin) galleryAdmin();
}
const track=el('gallery-track');
let lastGalleryAction=0, drag=null, suppressClick=0;
let slideIndex=0;
let randomQueue=[];
function galleryStep(delta,manual=true){if(manual)lastGalleryAction=Date.now();const n=track.children.length;if(!n)return;const previous=slideIndex;if(!manual&&delta!==0&&n>1){randomQueue=randomQueue.filter(i=>i<n&&i!==slideIndex);if(!randomQueue.length){randomQueue=Array.from({length:n},(_,i)=>i).filter(i=>i!==slideIndex);for(let i=randomQueue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[randomQueue[i],randomQueue[j]]=[randomQueue[j],randomQueue[i]];}}slideIndex=randomQueue.pop();}else{slideIndex=(slideIndex+delta+n)%n;}Array.from(track.children).forEach((node,i)=>{node.style.display=i===slideIndex?'block':'none';if(i!==slideIndex&&node.tagName==='VIDEO')node.pause();if(i===slideIndex&&previous!==slideIndex&&!matchMedia('(prefers-reduced-motion: reduce)').matches)node.animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-in-out'});});}
el('gallery-prev').onclick=()=>galleryStep(-1);
el('gallery-next').onclick=()=>galleryStep(1);
track.style.cursor='grab';track.style.display='block';track.style.overflow='hidden';track.style.touchAction='pan-y';
track.addEventListener('dragstart',e=>e.preventDefault());
track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('video'))return;drag={x:e.clientX,left:track.scrollLeft,moved:false};});
window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.dx=dx;if(Math.abs(dx)>6)drag.moved=true;if(drag.moved){track.style.scrollSnapType='none';lastGalleryAction=Date.now();}});
window.addEventListener('pointerup',()=>{if(!drag)return;if(drag.moved){suppressClick=Date.now()+400;track.style.scrollSnapType='';galleryStep(drag.dx>0?1:-1);}drag=null;});
let touchX=0;track.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;lastGalleryAction=Date.now();},{passive:true});track.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>35){suppressClick=Date.now()+400;galleryStep(dx>0?1:-1);}},{passive:true});
track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>0||e.shiftKey){lastGalleryAction=Date.now();}},{passive:true});
track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();galleryStep(e.key==='ArrowLeft'?1:-1);}});
const viewer=document.createElement('dialog');
viewer.style.cssText='max-width:96vw;max-height:96vh;width:fit-content;background:#111;color:white;border:0;border-radius:12px;padding:12px;';
viewer.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px"><button type="button" data-close>إغلاق ×</button><button type="button" data-zoom>تكبير +</button></div><div style="overflow:auto;max-width:90vw;max-height:78vh"><img alt="صورة مكبرة" style="display:block;max-width:90vw;max-height:78vh;object-fit:contain;margin:auto"></div>';
document.body.append(viewer);
const big=viewer.querySelector('img');let zoom=1;
function applyZoom(value){zoom=Math.max(1,Math.min(5,value));big.style.maxWidth=zoom===1?'90vw':'none';big.style.maxHeight=zoom===1?'78vh':'none';big.style.width=zoom===1?'auto':Math.min(big.naturalWidth||innerWidth,innerWidth*.9,innerHeight*.78*(big.naturalWidth||1)/(big.naturalHeight||1))*zoom+'px';viewer.querySelector('[data-zoom]').textContent='تكبير +';}
viewer.querySelector('[data-close]').onclick=()=>viewer.close();
viewer.querySelector('[data-zoom]').onclick=()=>applyZoom(zoom+.25);
const minus=document.createElement('button');minus.type='button';minus.textContent='تصغير −';minus.onclick=()=>applyZoom(zoom-.25);viewer.querySelector('[data-zoom]').after(minus);
viewer.addEventListener('wheel',e=>{e.preventDefault();applyZoom(zoom+(e.deltaY<0?.15:-.15));},{passive:false});
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
viewer.addEventListener('close',()=>{lastGalleryAction=Date.now();});
track.addEventListener('click',e=>{if(e.target.tagName!=='IMG'||Date.now()<suppressClick)return;big.src=e.target.src;applyZoom(1);viewer.showModal();});
setInterval(()=>{if(document.hidden||viewer.open||drag||Date.now()-lastGalleryAction<6000||Array.from(track.querySelectorAll('video')).some(v=>!v.paused&&!v.ended))return;galleryStep(1,false);},4000);
async function compressPhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20000000)throw Error('اختر صورة JPG أو PNG أو WebP أقل من 20 MB');
 const bitmap=await createImageBitmap(file);const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();return canvas.toDataURL('image/jpeg',0.78).split(',')[1];
}
function galleryMedia(item){
 if(item.path.endsWith('.mp4')){const v=document.createElement('video');v.src=item.url;v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label','فيديو من رحلات العمرة');v.onplay=()=>document.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause();});return v;}
 const img=document.createElement('img');img.src=item.url;img.alt='صورة من رحلات العمرة';img.loading='lazy';return img;
}
async function videoData(f){
 if(f.size>3000000)throw Error('الحد الأقصى للفيديو 3 ميجابايت');
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(f);});
}
function galleryAdmin(){
 let panel=document.getElementById('gallery-admin');if(!panel){panel=document.createElement('div');panel.id='gallery-admin';el('admin').prepend(panel);}
 panel.innerHTML='<h2>إدارة معرض الصور والفيديو</h2><p>الفيديو MP4 حتى 3 ميجابايت لكل ملف.</p><input id="gallery-files" type="file" accept="image/jpeg,image/png,image/webp,video/mp4" multiple><button id="gallery-upload">رفع الصور والفيديو</button><p id="gallery-message" role="status"></p><div id="gallery-edit"></div>';
 el('gallery-upload').onclick=async()=>{const files=Array.from(input('gallery-files').files||[]);if(!files.length)return;const button=el('gallery-upload');button.disabled=true;let count=0;try{for(const f of files){await api.post('/api/gallery',{kind:f.type==='video/mp4'?'video':'image',content:f.type==='video/mp4'?await videoData(f):await compressPhoto(f)});count++;}await galleryRefresh();el('gallery-message').textContent='تم رفع '+count+' ملف';}catch(e){await galleryRefresh().catch(()=>{});el('gallery-message').textContent='تم رفع '+count+' ملف؛ تعذر إكمال الرفع: '+(e instanceof Error?e.message:'تحقق من حجم الملف وصيغته');}finally{button.disabled=false;}};
 for(const item of galleryItems){const d=document.createElement('div');const img=galleryMedia(item);const button=document.createElement('button');button.textContent='حذف الملف';button.onclick=async()=>{if(!confirm('حذف الصورة؟'))return;try{await api.post('/api/gallery/delete',{path:item.path});await galleryRefresh();}catch(e){failure(e);}};d.append(img,button);el('gallery-edit').append(d);}
}
galleryRefresh().catch(()=>{});
setInterval(()=>{if(!admin)galleryRefresh().catch(()=>{});},600000);
