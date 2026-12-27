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
let fee = 500; let config={main:35,reserve:0,deadline:'2026-12-21T23:59:59+03:00',tripDate:'2027-01-07',speed:4,random:true};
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
let publicSort={key:'position',dir:1};
function sortHeader(key,label){const active=publicSort.key===key;return '<th aria-sort="'+(active?(publicSort.dir===1?'ascending':'descending'):'none')+'"><button type="button" class="public-sort" data-sort="'+key+'">'+label+' <span aria-hidden="true">'+(active?(publicSort.dir===1?'↑':'↓'):'↕')+'</span></button></th>';}
const publicFilters={paid:'',confirmed:'',floor:'',roomNumber:''};
function renderPublicMain(people){const all=[...people];const rows=all.filter(p=>Object.entries(publicFilters).every(([k,v])=>!v||(v==='__none'?p[k]==null||p[k]==='':String(p[k])===v))).sort((a,b)=>{const k=publicSort.key,x=a[k],y=b[k];if(x==null||x==='')return y==null||y===''?a.position-b.position:1;if(y==null||y==='')return -1;const c=typeof x==='boolean'?Number(x)-Number(y):String(x).localeCompare(String(y),'ar',{numeric:true});return c*publicSort.dir||a.position-b.position;});const root=el('mainlist');root.innerHTML='';const bar=document.createElement('div');bar.className='public-filters';for(const [k,label,opts] of [['paid','الدفع',[['true','مسدد'],['false','غير مسدد بالكامل']]],['confirmed','تأكيد الحجز',[['true','مؤكد'],['false','غير مؤكد']]],...['floor','roomNumber'].map(k=>[k,k==='floor'?'الدور':'الغرفة',[...Array.from(new Set(all.map(p=>p[k]).filter(v=>v!=null&&v!==''))).sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true})).map(v=>[String(v),String(v)]),['__none','غير مخصص']]])]){const l=document.createElement('label');l.textContent=label;const sel=document.createElement('select');sel.add(new Option('الكل',''));for(const [v,t] of opts)sel.add(new Option(t,v));sel.value=publicFilters[k];sel.onchange=()=>{publicFilters[k]=sel.value;renderPublicMain(people);};l.append(sel);bar.append(l);}const reset=document.createElement('button');reset.type='button';reset.textContent='عرض الجميع';reset.onclick=()=>{Object.keys(publicFilters).forEach(k=>publicFilters[k]='');publicSort={key:'position',dir:1};renderPublicMain(people);};bar.append(reset);const count=document.createElement('p');count.className='public-filter-count';count.textContent='عرض '+rows.length+' من '+all.length+' معتمر';root.append(bar,count);const body=document.createElement('div');body.innerHTML=rows.length?table(rows,0,true):'<p>لا توجد نتائج مطابقة للاختيارات</p>';root.append(body);root.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{const key=b.dataset.sort;publicSort={key,dir:publicSort.key===key?-publicSort.dir:1};renderPublicMain(people);});root.querySelectorAll('.choose-bed').forEach(b=>b.onclick=()=>chooseBed(people.find(p=>p.id===b.dataset.id)));}
function table(people, offset, main=false) {
  return people.length
    ? '<table><thead><tr>'+(main?sortHeader('position','م'):'<th>م</th>')+'<th>الاسم</th>'+(main?sortHeader('paid','الدفع')+sortHeader('confirmed','تأكيد الحجز')+sortHeader('floor','الدور')+sortHeader('roomNumber','الغرفة')+'<th>السرير</th>':'<th>الدفع</th><th>تأكيد الحجز</th>')+'</tr></thead><tbody>' +
        people
          .map(
            (p, i) =>
              '<tr><td>' +
              ((p.position??(i+offset))+1) +
              '</td><td>' +
              esc(p.name) +
              '</td><td>' +
              '' +
              '<span class="' +
              (p.paid ? 'paid' : 'unpaid') +
              '">' +
              (p.paid ? '<span aria-label="تم الدفع" style="font-size:22px;font-weight:800">✓</span>' : 'رسوم الرحلة') +
              '</span></td><td class="booking-status">' + (p.confirmed ? '<span class="paid" aria-label="تم تأكيد الحجز">✓</span>' : '<span aria-label="لم يؤكد">—</span>') + '</td>'+ (main?'<td>'+esc(p.floor??'—')+'</td><td>'+esc(p.roomNumber??'—')+'</td><td>'+(p.bed!=null?esc(p.bed):p.availableBeds?.length?'<button class="choose-bed" data-id="'+esc(p.id)+'">اختيار السرير</button>':'—')+'</td>':'')+'</tr>'
          )
          .join('') +
        '</tbody></table>'
    : '<p>لا توجد أسماء مسجلة</p>';
}
async function refresh() {
  const { data: s } = await api.get('/api/list');
  fee = s.fee;config={...config,...s.config};document.querySelector('.facts > div:first-child strong').textContent=shortDate(config.tripDate);document.querySelector('.facts > div:first-child strong').dir='ltr';document.querySelector('.deadline-date').textContent=shortDate(config.deadline)+' | '+config.deadline.slice(11,16);document.querySelector('.deadline-date').dir='ltr';
  el('fee').textContent = money(fee);
  el('count').textContent = Math.min(config.main,s.count??s.people.length)+' / '+config.main;

  el('status').textContent = s.open ? 'التسجيل مفتوح' : 'التسجيل مغلق';
  el('reg').hidden = !s.open;
  renderPublicMain(s.people);

  const banner=el('announcement-banner');banner.hidden=!config.banner?.enabled;if(!banner.hidden)banner.querySelector('img').src=config.banner.image;else banner.querySelector('img').removeAttribute('src');
  total();
}
const roomFields='<select class="room-type" required aria-label="نوع الغرفة"><option value="">نوع الغرفة</option><option value="3">ثلاثية</option><option value="4">رباعية</option></select>';function bindRoom(d){d.insertAdjacentHTML('beforeend',roomFields);}bindRoom(el('names').firstElementChild);
el('names').addEventListener('input', total);
el('more').onclick = () => {
  if (el('names').children.length >= config.main) return;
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
    await api.post('/api/register', { roomTypes:Array.from(el('names').querySelectorAll('.room-type'),x=>Number(x.value)),codes,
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
function showCodes(rows){const d=document.createElement('dialog');d.innerHTML='<h3>رموز اختيار السرير الخاصة — احتفظ بها</h3>'+rows.map(p=>'<p>'+esc(p.name)+'<br><code style="overflow-wrap:anywhere">'+esc(p.code)+'</code></p>').join('')+'<button>إغلاق</button>';d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
function changed(){dirty=true;el('save-status').textContent='تغييرات غير محفوظة';el('save-all').disabled=false;}
function moveRow(from,to){if(from===to||to<0||to>=draft.people.length)return;draft.people.splice(to,0,draft.people.splice(from,1)[0]);changed();renderRows();}
function renderRows(){const root=el('editlist');root.replaceChildren();const t=document.createElement('table');t.innerHTML='<thead><tr>'+['الترتيب','الاسم','الهوية','الجوال','الجنس','الغرفة المطلوبة','الدور','الغرفة المخصصة','السرير','التأكيد','الظهور','مجاني','رمز اختيار السرير','حذف'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody></tbody>';root.append(t);let source=-1;
draft.people.forEach((p,i)=>{const tr=t.tBodies[0].insertRow();tr.style.background=i%2===0?'#f0f7eb':'#fff';function cell(){return tr.insertCell();}const order=cell();order.textContent=String(i+1);const handle=document.createElement('button');handle.textContent='↕';handle.draggable=true;handle.style.touchAction='none';handle.ondragstart=e=>{source=i;e.dataTransfer.setData('text/plain',String(i));};handle.onpointerdown=e=>{if(e.pointerType==='mouse')return;handle.setPointerCapture(e.pointerId);};handle.onpointerup=e=>{if(e.pointerType==='mouse')return;const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('tr');if(row&&row.parentElement===t.tBodies[0])moveRow(i,row.sectionRowIndex);};order.append(handle);for(const [delta,label] of [[-1,'↑'],[1,'↓']]){const q=document.createElement('button');q.textContent=label;q.disabled=i+delta<0||i+delta>=draft.people.length;q.onclick=()=>moveRow(i,i+delta);order.append(q);}tr.ondragover=e=>e.preventDefault();tr.ondrop=e=>{e.preventDefault();if(source>=0)moveRow(source,i);source=-1;};
function field(key,opts=null,convert=v=>v){const x=document.createElement(opts===null?'input':'select');if(opts!==null)x.innerHTML=opts;x.value=p[key]??'';x.setAttribute('aria-label',key);x.style.minWidth=key==='name'?'190px':'100px';x.oninput=()=>{p[key]=convert(x.value);changed();};cell().append(x);return x;}
field('name');field('nationalId');field('phone');const g=field('gender',genderOptions);g.onchange=()=>{p.roomNumber=null;p.bed=null;p.selectedFloor='';renderRows();};const pref=field('preferenceType',typeOptions,v=>Number(v)||null);pref.onchange=()=>{p.preferenceBed=null;renderRows();};const bedOpts=n=>'<option value="">—</option>'+Array.from({length:n||0},(_,j)=>'<option>'+ (j+1)+'</option>').join('');const assigned=draft.rooms.find(r=>r.number===p.roomNumber);const selectedFloor=assigned?.floor??p.selectedFloor??'';const floors=[...new Set(draft.rooms.map(r=>r.floor).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));const floor=document.createElement('select');floor.setAttribute('aria-label','الدور');floor.innerHTML='<option value="">اختر الدور</option>'+floors.map(f=>'<option value="'+esc(f)+'">'+esc(f)+'</option>').join('');floor.value=selectedFloor;floor.onchange=()=>{p.selectedFloor=floor.value;p.roomNumber=null;p.bed=null;changed();renderRows();};cell().append(floor);
const available=draft.rooms.filter(r=>r.floor===selectedFloor&&r.gender===p.gender&&(r.number===p.roomNumber||draft.people.filter(q=>q.id!==p.id&&q.roomNumber===r.number).length<r.type));const room=field('roomNumber','<option value="">غير مخصص</option>'+available.map(r=>'<option value="'+esc(r.number)+'">'+esc(r.number)+' ('+r.type+')</option>').join(''),v=>v||null);room.disabled=!selectedFloor;room.onchange=()=>{p.selectedFloor=selectedFloor;p.bed=null;renderRows();};const bed=field('bed',bedOpts(draft.rooms.find(r=>r.number===p.roomNumber)?.type),v=>Number(v)||null);Array.from(bed.options).forEach(o=>{if(o.value&&draft.people.some(q=>q.id!==p.id&&q.roomNumber===p.roomNumber&&q.bed===Number(o.value)))o.disabled=true;});bed.onchange=()=>renderRows();
for(const k of ['confirmed']){const x=document.createElement('input');x.type='checkbox';x.checked=!!p[k];x.onchange=()=>{p[k]=x.checked;changed();};cell().append(x);}
field('visibility','<option value="visible">ظاهر</option><option value="reserved">محجوز</option><option value="hidden">مخفي</option>');const free=document.createElement('input');free.type='checkbox';free.checked=!!p.free;free.onchange=()=>{p.free=free.checked;changed();};cell().append(free);const code=document.createElement('button');code.textContent='إصدار رمز';code.onclick=()=>{if(!confirm('إصدار رمز خاص لهذا المعتمر؟'))return;p.lookupCode=crypto.randomUUID().replaceAll('-','');changed();code.textContent='رمز جاهز للحفظ';};cell().append(code);const del=document.createElement('button');del.textContent='حذف';del.onclick=()=>{if(confirm('حذف المعتمر عند الحفظ؟')){draft.people.splice(i,1);changed();renderRows();}};cell().append(del);});renderRooms();}
function renderRooms(){const root=el('room-list');root.replaceChildren();for(const r of draft.rooms){const d=document.createElement('div');d.style.cssText='border:1px solid #b7c8a8;border-radius:10px;padding:8px;margin:8px 0';d.innerHTML='<b>الدور '+esc(r.floor||'—')+' — غرفة '+esc(r.number)+' — '+r.type+' أسرّة — '+(r.gender==='male'?'رجال':'نساء')+'</b><p>'+Array.from({length:r.type},(_,i)=>'سرير '+(i+1)+': '+esc(draft.people.find(p=>p.roomNumber===r.number&&p.bed===i+1)?.name||'شاغر')).join(' | ')+'</p><button>حذف الغرفة</button>';const floor=document.createElement('input');floor.value=r.floor||'';floor.placeholder='رقم الدور';floor.onchange=()=>{r.floor=floor.value.trim();changed();renderRows();};d.prepend(floor);d.querySelector('button').onclick=()=>{if(draft.people.some(p=>p.roomNumber===r.number)){alert('انقل المعتمرين أولاً');return;}draft.rooms=draft.rooms.filter(x=>x!==r);changed();renderRows();};root.append(d);}}
async function adminPanel(){const {data:s}=await api.get('/api/admin');draft=structuredClone(s);draft.rooms??=[];draft.config??=structuredClone(config);draft.people.forEach(p=>p.confirmed=!!p.confirmed);dirty=false;admin=true;el('admin').hidden=false;el('login').hidden=true;el('logout').hidden=false;el('admin').innerHTML='<h2>لوحة الإدارة</h2><label>رسوم الفرد<input id="newfee" type="number" min="0"></label><label><input id="closed" type="checkbox"> إغلاق التسجيل</label><button id="add-person">إضافة معتمر</button><button id="export">تصدير CSV</button><h3>المعتمرون — اسحب المقبض ↕ لتغيير الترتيب</h3><div id="editlist" style="overflow:auto"></div><h3>توزيع الغرف</h3><input id="room-floor" placeholder="رقم الدور"><input id="room-number" placeholder="رقم الغرفة"><select id="room-kind"><option value="3">ثلاثية</option><option value="4">رباعية</option></select><select id="room-gender"><option value="male">رجال</option><option value="female">نساء</option></select><button id="add-room">إضافة غرفة</button><div id="room-list"></div><div style="position:sticky;bottom:0;background:#fff8df;border:1px solid #bba75c;padding:12px;z-index:10"><p id="save-status" role="status">لا توجد تغييرات</p><button id="save-all" disabled>حفظ جميع التغييرات</button><button id="cancel-all" class="outline">إلغاء التغييرات</button></div>';
el('newfee').value=draft.fee;el('closed').checked=draft.closed;el('newfee').oninput=()=>{draft.fee=Number(el('newfee').value);changed();};el('closed').onchange=()=>{draft.closed=el('closed').checked;changed();};el('add-person').onclick=()=>{if(draft.people.length>=draft.config.main)return alert('القائمة ممتلئة');draft.people.push({id:'new-'+crypto.randomUUID(),name:'',phone:'',nationalId:'',gender:'',paid:false,confirmed:false,originalFee:draft.fee,payments:[],free:false,visibility:'reserved'});changed();renderRows();};el('add-room').onclick=()=>{const floor=el('room-floor').value.trim();const number=el('room-number').value.trim();if(!floor||!number||draft.rooms.some(r=>r.number===number))return alert('رقم الدور والغرفة مطلوبان، ورقم الغرفة غير مكرر');draft.rooms.push({number,floor,type:Number(el('room-kind').value),gender:el('room-gender').value});changed();renderRows();};el('cancel-all').onclick=()=>{if(!dirty||confirm('إلغاء جميع التغييرات؟'))adminPanel().catch(failure);};el('save-all').onclick=async()=>{if(saving)return;saving=true;const panel=el('admin');panel.inert=true;try{const codes=draft.people.filter(p=>p.lookupCode).map(p=>({name:p.name,code:p.lookupCode}));await api.post('/api/batch',draft);dirty=false;await adminPanel();await refresh();el('save-status').textContent='تم حفظ جميع التغييرات';if(codes.length)showCodes(codes);}catch(e){el('save-status').textContent=e?.response?.data?.error||'تعذر الحفظ؛ التغييرات محفوظة مؤقتاً';}finally{panel.inert=false;saving=false;}};el('export').onclick=()=>{const rows=[['الاسم','الجنس','الهوية','الجوال','الدفع','التأكيد','نوع الغرفة المطلوبة','السرير المطلوب','رقم الغرفة','السرير'],...draft.people.map((p,i)=>[p.name,p.gender,p.nationalId,p.phone,p.paid,p.confirmed,p.preferenceType,p.preferenceBed,p.roomNumber,p.bed])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='umrah.csv';a.click();URL.revokeObjectURL(u);};renderRows();setupTabs();await galleryRefresh().catch(()=>{});}
function chooseBed(p){const d=document.createElement('dialog');d.innerHTML='<form><h3>اختيار السرير — غرفة '+esc(p.roomNumber)+'</h3><label>السرير المتاح<select required name="bed"><option value="">اختر السرير</option>'+p.availableBeds.map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select></label><label>رمز الحجز الخاص<input name="code" required autocomplete="off" type="password" placeholder="الرمز الذي حصلت عليه عند التسجيل"></label><p role="status"></p><button type="submit">تأكيد اختيار السرير</button> <button type="button" class="outline">إلغاء</button></form>';const f=d.querySelector('form');f.querySelector('[type=button]').onclick=()=>d.close();f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('[type=submit]');b.disabled=true;try{await api.post('/api/bed',{id:p.id,code:f.elements.code.value.trim(),bed:Number(f.elements.bed.value)});d.close();await refresh();}catch(e){f.querySelector('[role=status]').textContent=e?.response?.data?.error||'تعذر اختيار السرير';await refresh().catch(()=>{});}finally{b.disabled=false;}};d.onclose=()=>d.remove();document.body.append(d);d.showModal();}
let activeTab='stats';
function paidAmount(p){return (p.payments||[]).reduce((a,q)=>a+Number(q.amount),0);}
function due(p){return p.free?0:(p.originalFee??draft.fee);}
function setupTabs(){const admin=el('admin');const nodes=Array.from(admin.children);const bar=document.createElement('nav');bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:12px 0';admin.prepend(bar);const sections={};for(const [id,label] of [['stats','الإحصائيات'],['people','المعتمرون'],['rooms','الغرف'],['finance','المالية'],['settings','الإعدادات'],['reports','التقارير'],['gallery','المعرض'],['albums','الألبومات'],['archives','الرحلات والأرشيف']]){const section=document.createElement('div');section.dataset.tab=id;sections[id]=section;admin.insertBefore(section,nodes.at(-1));const b=document.createElement('button');b.textContent=label;b.onclick=()=>{activeTab=id;showTab();if(id==='archives')loadArchives(section).catch(failure);};bar.append(b);}
for(const n of nodes.slice(1,-1)){const id=n.id||'';const text=n.textContent||'';const target=id==='editlist'||id==='add-person'||text.startsWith('المعتمرون')?'people':id.startsWith('room')||id==='add-room'||text==='توزيع الغرف'?'rooms':id==='export'?'reports':'settings';sections[target].append(n);}
const search=document.createElement('input');search.placeholder='بحث بالاسم أو الهوية أو الجوال';const filter=document.createElement('select');filter.innerHTML='<option value="">الكل</option><option value="male">رجال</option><option value="female">نساء</option><option value="paid">مسدد</option><option value="unpaid">غير مسدد</option><option value="confirmed">مؤكد</option>';const sort=document.createElement('select');sort.innerHTML='<option value="">الترتيب الرسمي</option><option value="name">الاسم</option>';sections.people.prepend(search,filter,sort);function apply(){const body=el('editlist').querySelector('tbody');if(!body)return;const rows=Array.from(body.rows);rows.forEach((row,i)=>{const p=draft.people[i];row.dataset.index=i;row.hidden=!(p.name+' '+p.nationalId+' '+p.phone).includes(search.value)||!!filter.value&&!(filter.value===p.gender||filter.value==='paid'&&paidAmount(p)>=due(p)||filter.value==='unpaid'&&paidAmount(p)<due(p)||filter.value==='confirmed'&&p.confirmed);});if(sort.value)rows.sort((a,b)=>draft.people[Number(a.dataset.index)].name.localeCompare(draft.people[Number(b.dataset.index)].name,'ar')).forEach(r=>body.append(r));else rows.sort((a,b)=>Number(a.dataset.index)-Number(b.dataset.index)).forEach(r=>body.append(r));body.querySelectorAll('button').forEach(b=>{if(['↕','↑','↓'].includes(b.textContent))b.disabled=!!(sort.value||search.value||filter.value);});}search.oninput=filter.onchange=sort.onchange=()=>{renderRows();apply();};
function setting(key,label,type){const l=document.createElement('label');l.textContent=label;const x=document.createElement('input');x.type=type;x.value=key==='deadline'?draft.config[key].slice(0,16):draft.config[key];if(type==='date'||type==='datetime-local'){const widget=dateWidget(x,type);l.append(widget);x.onchange=()=>{if(x.value){draft.config[key]=type==='datetime-local'?x.value+':00+03:00':x.value;changed();}};sections.settings.append(l);return;}else{x.oninput=()=>{draft.config[key]=type==='number'?Number(x.value):key==='deadline'?x.value+':00+03:00':x.value;changed();};}l.append(x);sections.settings.append(l);}
renderBannerSettings(sections.settings);setting('main','الحد الأقصى لعدد المعتمرين','number');setting('deadline','موعد الإغلاق بتوقيت السعودية','datetime-local');setting('tripDate','تاريخ الرحلة','date');setting('speed','مدة عرض الصورة بالثواني','number');const random=document.createElement('label');random.innerHTML='<input type="checkbox"> عرض عشوائي';random.firstChild.checked=draft.config.random;random.firstChild.onchange=()=>{draft.config.random=random.firstChild.checked;changed();};sections.settings.append(random);
function stats(){const ps=draft.people;const values=[['المعتمرون',ps.length],['الرجال',ps.filter(p=>p.gender==='male').length],['النساء',ps.filter(p=>p.gender==='female').length],['المؤكدون',ps.filter(p=>p.confirmed).length],['المسددون بالكامل',ps.filter(p=>!p.free&&paidAmount(p)>=due(p)).length],['المعفيون',ps.filter(p=>p.free).length],['الرسوم الأصلية',money(ps.reduce((a,p)=>a+(p.originalFee??draft.fee),0))],['الإعفاءات',money(ps.reduce((a,p)=>a+(p.free?(p.originalFee??draft.fee):0),0))],['صافي المستحق',money(ps.reduce((a,p)=>a+due(p),0))],['المحصل',money(ps.reduce((a,p)=>a+paidAmount(p),0))],['المتبقي',money(ps.reduce((a,p)=>a+Math.max(0,due(p)-paidAmount(p)),0))]];sections.stats.innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">'+values.map(([k,v])=>'<div style="padding:12px;border:1px solid #bba75c;border-radius:10px;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;text-align:center"> <div style="min-height:3.2em;line-height:1.6">'+k+'</div><h2 style="margin:8px 0 0;line-height:1.4;white-space:nowrap">'+v+'</h2></div>').join('')+'</div>';}
function finance(){sections.finance.replaceChildren();for(const p of draft.people){const d=document.createElement('div');d.style.cssText='border:1px solid #ccc;padding:10px;margin:8px 0';d.innerHTML='<b>'+esc(p.name)+'</b><p>المستحق '+money(due(p))+' | المحصل '+money(paidAmount(p))+' | المتبقي '+money(Math.max(0,due(p)-paidAmount(p)))+(p.free?' | معفى':'')+'</p>';p.payments??=[];p.payments.forEach((q,i)=>{const row=document.createElement('div');const amount=document.createElement('input');amount.type='number';amount.step='.01';amount.value=q.amount;amount.onchange=()=>{q.amount=Number(amount.value);changed();finance();};const date=document.createElement('input');date.type='date';date.value=q.date||'';date.onchange=()=>{q.date=date.value||null;changed();};const del=document.createElement('button');del.textContent='حذف دفعة';del.onclick=()=>{p.payments.splice(i,1);changed();finance();};row.append(amount,dateWidget(date,'date'),del);d.append(row);});const add=document.createElement('button');add.textContent='إضافة دفعة';add.disabled=p.free||paidAmount(p)>=due(p);add.onclick=()=>{p.payments.push({amount:Math.max(0,due(p)-paidAmount(p)),date:new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Riyadh'})});changed();finance();};d.append(add);sections.finance.append(d);}}
for(const [label,kind] of [['التقرير المالي','finance'],['كشف المعتمرين','main'],['كشف الغرف','rooms']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{const rows=[['الاسم','الرسوم الأصلية','المستحق','المحصل','المتبقي','الغرفة','السرير'],...draft.people.map(p=>[p.name,p.originalFee,due(p),paidAmount(p),Math.max(0,due(p)-paidAmount(p)),p.roomNumber,p.bed])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'function tick()").replace(/"/g,'""')+'"').join(',')).join('\r\n');const u=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=kind+'.csv';a.click();URL.revokeObjectURL(u);};sections.reports.append(b);}
function showTab(){for(const [k,v] of Object.entries(sections))v.hidden=k!==activeTab;if(activeTab==='stats')stats();if(activeTab==='finance')finance();if(activeTab==='albums')albumAdmin(sections.albums).catch(failure);}showTab();}
function tick() {
  const t = Math.max(0, Math.ceil((Date.parse(config.deadline) - Date.now()) / 1000));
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
function galleryStep(delta,manual=true){if(manual)lastGalleryAction=Date.now();const n=track.children.length;if(!n)return;const previous=slideIndex;if(config.random&&!manual&&delta!==0&&n>1){randomQueue=randomQueue.filter(i=>i<n&&i!==slideIndex);if(!randomQueue.length){randomQueue=Array.from({length:n},(_,i)=>i).filter(i=>i!==slideIndex);for(let i=randomQueue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[randomQueue[i],randomQueue[j]]=[randomQueue[j],randomQueue[i]];}}slideIndex=randomQueue.pop();}else{slideIndex=(slideIndex+delta+n)%n;}Array.from(track.children).forEach((node,i)=>{node.style.display=i===slideIndex?'block':'none';if(i!==slideIndex&&node.tagName==='VIDEO')node.pause();if(i===slideIndex&&previous!==slideIndex&&!matchMedia('(prefers-reduced-motion: reduce)').matches)node.animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-in-out'});});}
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
setInterval(()=>{if(document.hidden||viewer.open||drag||Date.now()-lastGalleryAction<6000||Array.from(track.querySelectorAll('video')).some(v=>!v.paused&&!v.ended))return;if(Date.now()-(window.lastAutoSlide||0)>=config.speed*1000){window.lastAutoSlide=Date.now();galleryStep(1,false);}},1000);
async function compressPhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20000000)throw Error('اختر صورة JPG أو PNG أو WebP أقل من 20 MB');
 const bitmap=await createImageBitmap(file);const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();return canvas.toDataURL('image/jpeg',0.78).split(',')[1];
}
function galleryMedia(item){
 if(item.path.endsWith('.mp4')){const v=document.createElement('video');v.src=item.url;v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label','فيديو من رحلات العمرة');v.onplay=()=>document.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause();});return v;}
 const img=document.createElement('img');img.src=item.url;img.alt='صورة من رحلات العمرة';img.loading='lazy';return img;
}
async function videoData(f){
 if(f.size>10000000)throw Error('الحد الأقصى للفيديو 10 ميجابايت');
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(f);});
}
let gallerySelection=new Set(),galleryFilter='all',gallerySize='medium';
function galleryAdmin(){
 let panel=document.getElementById('gallery-admin');if(!panel){panel=document.createElement('div');panel.id='gallery-admin';(el('admin').querySelector('[data-tab="gallery"]')||el('admin')).prepend(panel);}
 const order=draft.config.galleryOrder||[];const items=[...galleryItems].sort((a,b)=>(order.includes(a.path)?order.indexOf(a.path):1e6)-(order.includes(b.path)?order.indexOf(b.path):1e6));gallerySelection=new Set([...gallerySelection].filter(p=>items.some(x=>x.path===p)));
 panel.innerHTML='<h2>مكتبة الصور والفيديو</h2><div class="gm-toolbar"><input id="gallery-files" type="file" accept="image/jpeg,image/png,image/webp,video/mp4" multiple><button id="gallery-upload">＋ رفع ملفات</button><select id="gm-filter"><option value="all">كل الملفات</option><option value="image">الصور</option><option value="video">الفيديو</option></select><select id="gm-size"><option value="small">مصغرة</option><option value="medium">متوسطة</option><option value="large">كبيرة</option></select></div><div class="gm-toolbar"><label>مدة العرض (ثانية) <input id="gm-speed" type="number" min="2" max="60"></label><label><input id="gm-random" type="checkbox"> عرض عشوائي</label><button id="gm-select" class="outline">تحديد الكل</button><button id="gm-clear" class="outline">إلغاء التحديد</button><button id="gm-delete" class="gm-danger">حذف المحدد</button></div><p id="gallery-message" role="status"></p><p id="gm-count"></p><div id="gallery-edit"></div><p class="gm-hint">اسحب البطاقة لتغيير ترتيبها، أو اختر رقم موضعها. احفظ الترتيب والإعدادات بزر الحفظ الشامل. الحذف والرفع فوريان. الفيديو MP4 حتى 10 ميجابايت.</p>';
 el('gm-filter').value=galleryFilter;el('gm-size').value=gallerySize;el('gm-speed').value=draft.config.speed;el('gm-random').checked=draft.config.random;
 el('gm-speed').oninput=()=>{draft.config.speed=Number(el('gm-speed').value);changed();};el('gm-random').onchange=()=>{draft.config.random=el('gm-random').checked;changed();};
 el('gm-filter').onchange=()=>{galleryFilter=el('gm-filter').value;galleryAdmin();};el('gm-size').onchange=()=>{gallerySize=el('gm-size').value;galleryAdmin();};
 const visible=items.filter(x=>galleryFilter==='all'||(x.path.endsWith('.mp4')?'video':'image')===galleryFilter);
 function count(){el('gm-count').textContent=items.length+' ملف | '+gallerySelection.size+' محدد';el('gm-delete').disabled=!gallerySelection.size;}
 el('gm-select').onclick=()=>{visible.forEach(x=>gallerySelection.add(x.path));galleryAdmin();};el('gm-clear').onclick=()=>{gallerySelection.clear();galleryAdmin();};
 function move(path,to){const from=items.findIndex(x=>x.path===path);if(from<0||to<0||to>=items.length||from===to)return;items.splice(to,0,items.splice(from,1)[0]);draft.config.galleryOrder=items.map(x=>x.path);changed();galleryAdmin();}
 async function remove(paths){if(!paths.length||!confirm('حذف '+paths.length+' ملف نهائياً؟'))return;panel.inert=true;let n=0;try{for(const path of paths){await api.post('/api/gallery/delete',{path});gallerySelection.delete(path);draft.config.galleryOrder=(draft.config.galleryOrder||[]).filter(x=>x!==path);n++;}await galleryRefresh();el('gallery-message').textContent='تم حذف '+n+' ملف';}catch(e){await galleryRefresh().catch(()=>{});el('gallery-message').textContent='تم حذف '+n+' ملف؛ تعذر إكمال العملية';}finally{panel.inert=false;}}
 el('gm-delete').onclick=()=>remove([...gallerySelection]);
 el('gallery-upload').onclick=async()=>{const files=Array.from(input('gallery-files').files||[]);if(!files.length)return;panel.inert=true;let n=0;try{for(const f of files){await api.post('/api/gallery',{kind:f.type==='video/mp4'?'video':'image',content:f.type==='video/mp4'?await videoData(f):await compressPhoto(f)});n++;el('gallery-message').textContent='رفع '+n+' / '+files.length;}await galleryRefresh();el('gallery-message').textContent='تم رفع '+n+' ملف';}catch(e){await galleryRefresh().catch(()=>{});el('gallery-message').textContent='تم رفع '+n+' ملف؛ تعذر إكمال الرفع';}finally{panel.inert=false;}};
 const grid=el('gallery-edit');grid.dataset.size=gallerySize;let dragged=null;
 for(const item of visible){const i=items.indexOf(item);const d=document.createElement('article');d.className='gm-card';d.dataset.path=item.path;const top=document.createElement('div');top.className='gm-card-top';const check=document.createElement('input');check.type='checkbox';check.checked=gallerySelection.has(item.path);check.setAttribute('aria-label','تحديد الملف');check.onchange=()=>{check.checked?gallerySelection.add(item.path):gallerySelection.delete(item.path);d.classList.toggle('selected',check.checked);count();};d.classList.toggle('selected',check.checked);const handle=document.createElement('button');handle.textContent='⠿';handle.title='اسحب للترتيب';handle.draggable=true;handle.ondragstart=e=>{dragged=item.path;e.dataTransfer.setData('text/plain',item.path);};handle.ondragend=()=>{dragged=null;};d.ondragover=e=>{if(dragged)e.preventDefault();};d.ondrop=e=>{e.preventDefault();if(dragged)move(dragged,i);dragged=null;};const number=document.createElement('span');number.textContent='#'+(i+1);top.append(check,number,handle);const media=galleryMedia(item);media.draggable=false;const preview=()=>{const dialog=document.createElement('dialog');dialog.className='gm-preview';const m=galleryMedia(item);const close=document.createElement('button');close.textContent='إغلاق ×';close.onclick=()=>dialog.close();dialog.append(close,m);dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();};if(media.tagName==='IMG')media.onclick=preview;const actions=document.createElement('div');actions.className='gm-actions';function btn(label,title,fn){const b=document.createElement('button');b.textContent=label;b.title=title;b.setAttribute('aria-label',title);b.onclick=fn;actions.append(b);return b;}btn('↗','معاينة',preview);btn('↑','السابق',()=>move(item.path,i-1)).disabled=i===0;btn('↓','التالي',()=>move(item.path,i+1)).disabled=i===items.length-1;const pos=document.createElement('input');pos.type='number';pos.min=1;pos.max=items.length;pos.value=i+1;pos.title='رقم الموضع';pos.onchange=()=>move(item.path,Number(pos.value)-1);actions.append(pos);btn('×','حذف الملف',()=>remove([item.path])).className='gm-danger';d.append(top,media,actions);grid.append(d);}
 count();
}

galleryRefresh().catch(()=>{});
setInterval(()=>{if(!admin)galleryRefresh().catch(()=>{});},600000);

async function loadArchives(section){
 section.replaceChildren();const heading=document.createElement('h3');heading.textContent='الرحلة الحالية: '+dateDisplay(draft.config.tripDate)+' — '+draft.people.length+' معتمر';section.append(heading);renderNewTrip(section);
 const {data:items}=await api.get('/api/archives');
 const comparison=document.createElement('p');comparison.textContent=items.filter(a=>a.kind==='final').map(a=>dateDisplay(a.trip_date)+' : '+a.count+' معتمر | المحصل '+money(a.collected||0)).join(' — ')||'لا توجد رحلات نهائية للمقارنة بعد';section.append(comparison);for(const a of items){const b=document.createElement('button');b.textContent=dateDisplay(a.trip_date)+' | '+(a.kind==='backup'?'نسخة احتياطية':'رحلة مؤرشفة')+' | '+a.count+' معتمر';section.append(b);b.onclick=async()=>{try{const {data:record}=await api.post('/api/archive/read',{id:a.id});const snap=record.snapshot;const panel=document.createElement('div');panel.style.overflow='auto';section.querySelector('[data-archive-detail]')?.remove();panel.dataset.archiveDetail='1';const h=document.createElement('h3');h.textContent='بيانات '+dateDisplay(a.trip_date);panel.append(h);const download=document.createElement('button');download.textContent='تنزيل كامل البيانات JSON';download.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(snap,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=u;link.download='umrah-'+dateDisplay(a.trip_date)+'.json';link.click();URL.revokeObjectURL(u);};panel.append(download);appendArchiveExtras(panel,record);const search=document.createElement('input');search.placeholder='بحث بالاسم أو الهوية أو الجوال';panel.append(search);const t=document.createElement('table');panel.append(t);const keys=['name','nationalId','phone','gender','originalFee','paid','confirmed','roomNumber','bed'];const labels=['الاسم','الهوية','الجوال','الجنس','الرسوم','الدفع','التأكيد','الغرفة','السرير'];function render(){t.replaceChildren();const head=t.createTHead().insertRow();for(const label of labels){const th=document.createElement('th');th.textContent=label;head.append(th);}const body=t.createTBody();for(const p of snap.people.filter(p=>[p.name,p.nationalId,p.phone].join(' ').includes(search.value))){const row=body.insertRow();for(const k of keys)row.insertCell().textContent=typeof p[k]==='boolean'?(p[k]?'نعم':'لا'):(p[k]??'—');}}search.oninput=render;render();section.append(panel);}catch(e){failure(e);}};}
}

function renderNewTrip(section){
 const f=document.createElement('form');f.style.cssText='border:1px solid #bba75c;padding:12px;margin:12px 0;border-radius:10px';const h=document.createElement('h3');h.textContent='إنشاء رحلة جديدة';f.append(h);
 const fields={};for(const [k,label,type,value] of [['tripDate','تاريخ الرحلة الجديدة','date',''],['deadline','إغلاق التسجيل بتوقيت السعودية','datetime-local',''],['main','الحد الأقصى للمعتمرين','number',draft.config.main],['fee','رسوم الفرد','number',draft.fee]]){const l=document.createElement('label');l.textContent=label;const x=document.createElement('input');x.type=type;x.required=true;x.value=value;if(type==='number'){x.min=k==='main'?1:0;x.max=k==='main'?200:100000;}fields[k]=x;l.append(type==='date'||type==='datetime-local'?dateWidget(x,type):x);f.append(l);}
 const note=document.createElement('p');note.textContent='تُحفظ الرحلة السابقة تلقائياً. تبدأ الرحلة الجديدة بقائمة فارغة وتسجيل مغلق. إنشاء الرحلة متاح بعد انتهاء الرحلة الحالية وحفظ الوسائط في مجلد مستقل.';f.append(note);const b=document.createElement('button');b.type='submit';b.textContent='أرشفة وبدء رحلة جديدة';f.append(b);f.onsubmit=async e=>{e.preventDefault();if(dirty){alert('احفظ التغييرات الحالية أولاً');return;}if(!confirm('هل تؤكد أرشفة الرحلة الحالية وبدء رحلة جديدة؟'))return;b.disabled=true;try{await api.post('/api/trip/start',{rev:draft.rev,tripDate:fields.tripDate.value,deadline:fields.deadline.value+':00+03:00',main:Number(fields.main.value),fee:Number(fields.fee.value)});await adminPanel();await refresh();}catch(e){failure(e);}finally{b.disabled=false;}};section.append(f);
}

function renderBannerSettings(section){const d=document.createElement('div');d.innerHTML='<h3>البنر الإعلاني</h3><label><input type="checkbox"> إظهار البنر</label><input type="file" accept="image/*"><img alt="معاينة البنر" style="display:block;max-width:100%;max-height:240px"><button type="button">حذف البنر</button>';const [toggle,file]=d.querySelectorAll('input');const img=d.querySelector('img');function sync(){toggle.checked=!!draft.config.banner?.enabled;img.hidden=!draft.config.banner;if(draft.config.banner)img.src=draft.config.banner.image;else img.removeAttribute('src');}toggle.onchange=()=>{if(!draft.config.banner){sync();return;}draft.config.banner.enabled=toggle.checked;changed();};file.onchange=async()=>{try{const bitmap=await createImageBitmap(file.files[0]);const canvas=document.createElement('canvas');const scale=Math.min(1,1200/bitmap.width,800/bitmap.height);canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const image=canvas.toDataURL('image/jpeg',0.78);if(image.length>700000)throw Error('الصورة كبيرة');draft.config.banner={enabled:true,image};sync();changed();}catch(e){failure(e);}};d.querySelector('button').onclick=()=>{draft.config.banner=null;sync();changed();};sync();section.append(d);}
function appendArchiveExtras(panel,record){const media=document.createElement('button');media.textContent='عرض الوسائط المؤرشفة';panel.append(media);media.onclick=async()=>{try{const {data}=await api.post('/api/archive/media',{id:record.id});const box=document.createElement('div');box.style.cssText='display:flex;flex-wrap:wrap;gap:8px';for(const item of data){const node=document.createElement(item.path.endsWith('.mp4')?'video':'img');node.src=item.url;node.style.cssText='max-width:240px;width:100%;object-fit:contain';if(node.tagName==='VIDEO')node.controls=true;box.append(node);}if(!data.length)box.textContent='لا توجد وسائط محفوظة في هذه النسخة';media.after(box);media.disabled=true;}catch(e){failure(e);}};if(record.kind==='final'){const note=document.createElement('textarea');note.placeholder='ملاحظات الإدارة على الرحلة السابقة';note.value=record.snapshot.adminNote||'';const save=document.createElement('button');save.textContent='حفظ الملاحظات';save.onclick=async()=>{try{await api.post('/api/archive/note',{id:record.id,note:note.value});alert('تم حفظ الملاحظات');}catch(e){failure(e);}};panel.append(note,save);}}

function shortDate(iso){const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');return m?m[3]+' - '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m[2])-1]+' - '+m[1]:'';}
function parseShortDate(value){const m=/^(\d{2})\s*-\s*([a-z]{3})\s*-\s*(\d{4})$/i.exec(value.trim());if(!m)return null;const n=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[2].toLowerCase())+1;if(!n)return null;const iso=m[3]+'-'+String(n).padStart(2,'0')+'-'+m[1];const d=new Date(iso+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===iso?iso:null;}
function formatDateField(x){const value=x.value;x.type='text';x.dir='ltr';x.style.direction='ltr';x.style.unicodeBidi='isolate';x.lang='en';x.placeholder='dd - mmm - yyyy';x.style.textAlign='center';x.maxLength=15;x.value=shortDate(value);x.addEventListener('input',()=>x.setCustomValidity(x.value&&!parseShortDate(x.value)?'Use dd - mmm - yyyy, e.g. 07 - Jan - 2027':''));x.addEventListener('blur',()=>{const iso=parseShortDate(x.value);if(iso)x.value=shortDate(iso);});}

function dateDisplay(iso){return '\u2066'+shortDate(iso)+'\u2069';}
function dateWidget(native,type){const wrap=document.createElement('span');wrap.style.cssText='display:flex;align-items:center;gap:6px;direction:ltr;position:relative;width:100%';const display=document.createElement('input');display.type='text';display.dir='ltr';display.readOnly=true;display.placeholder='dd - mmm - yyyy';display.style.cssText='flex:1;min-width:0;text-align:center;direction:ltr;unicode-bidi:isolate';const button=document.createElement('span');button.style.cssText='position:relative;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border:1px solid #bba75c;border-radius:8px;overflow:hidden';button.textContent='📅';native.setAttribute('aria-label','اختيار التاريخ');native.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;margin:0;padding:0;';function sync(){display.value=shortDate(native.value)+(type==='datetime-local'&&native.value?' | '+native.value.slice(11,16):'');}native.addEventListener('input',sync);native.addEventListener('change',sync);display.onclick=()=>{try{native.showPicker();}catch{native.focus();}};button.append(native);wrap.append(display,button);sync();return wrap;}

function albumNode(tag,txt,parent){const n=document.createElement(tag);if(txt)n.textContent=txt;if(parent)parent.append(n);return n;}
function albumButton(parent,label,action){const b=albumNode('button',label,parent);b.type='button';b.onclick=async()=>{b.disabled=true;try{await action();}catch(e){alert(e?.response?.data?.error||e.message||'تعذر تنفيذ الطلب');}finally{b.disabled=false;}};return b;}
async function publicAlbums(){const {data}=await api.get('/api/albums');const section=el('albums-public'),grid=el('albums-grid');grid.replaceChildren();section.hidden=!data.length;for(const a of data){const b=albumButton(grid,'',async()=>{const {data:v}=await api.post('/api/albums/view',{id:a.id});openAlbum(v.title,v.items);});b.className='album-tile';if(a.cover){const img=albumNode('img','',b);img.src=a.cover;img.alt='';img.loading='lazy';}else albumNode('div','📁',b).className='album-folder';albumNode('strong',a.title,b);albumNode('span',a.count+' ملف',b);}}
function openAlbum(title,items){const d=albumNode('dialog','',document.body);d.className='album-dialog';albumNode('h2',title,d);albumButton(d,'إغلاق ×',()=>d.close());const grid=albumNode('div','',d);grid.className='album-grid';for(const item of items){const media=galleryMedia(item);media.style.cssText='width:100%;height:180px;object-fit:contain;display:block;background:#f2f4e8;border-radius:8px';grid.append(media);}if(!items.length)albumNode('p','لا توجد وسائط',d);d.onclose=()=>d.remove();d.showModal();}
async function albumAdmin(section){section.replaceChildren();albumNode('h3','إدارة الألبومات',section);albumNode('p','تُحفظ تعديلات الألبومات مباشرة، والنشر اختياري.',section);const title=albumNode('input','',section);title.placeholder='اسم الألبوم الجديد';title.maxLength=120;const reload=async()=>{await albumAdmin(section);await publicAlbums();};albumButton(section,'إنشاء ألبوم',async()=>{await api.post('/api/albums/save',{title:title.value,published:false,position:0});await reload();});const {data:albums}=await api.get('/api/albums/admin');const {data:archives}=await api.get('/api/archives');for(const a of albums){const card=albumNode('div','',section);card.className='album-admin-card';const name=albumNode('input','',card);name.value=a.title;name.maxLength=120;const lab=albumNode('label','إظهار للزوار ',card);const pub=albumNode('input','',lab);pub.type='checkbox';pub.checked=a.published;const pos=albumNode('input','',card);pos.type='number';pos.value=a.position;pos.setAttribute('aria-label','ترتيب الألبوم');albumButton(card,'حفظ الاسم والنشر والترتيب',async()=>{await api.post('/api/albums/save',{id:a.id,title:name.value,published:pub.checked,position:Number(pos.value)});await reload();});const select=albumNode('select','',card);const blank=albumNode('option','اختر رحلة مؤرشفة',select);blank.value='';for(const r of archives.filter(x=>x.kind==='final')){const o=albumNode('option',shortDate(r.trip_date),select);o.value=r.id;}albumButton(card,'استيراد وسائط الأرشيف',async()=>{if(!select.value)throw Error('اختر رحلة');await api.post('/api/albums/import',{id:a.id,archive:select.value});await reload();});const file=albumNode('input','',card);file.type='file';file.multiple=true;file.accept='image/jpeg,image/png,image/webp,video/mp4';albumButton(card,'رفع الملفات',async()=>{for(const f of file.files){const video=f.type==='video/mp4';await api.post('/api/albums/upload',{id:a.id,kind:video?'video':'image',content:video?await videoData(f):await compressPhoto(f)});}await reload();});albumNode('p',a.paths.length+' ملف — الفيديو حتى 10 MB',card);albumButton(card,'معاينة وإدارة الوسائط',async()=>{const {data:items}=await api.post('/api/albums/preview',{id:a.id});const grid=albumNode('div','',card);grid.className='album-grid';const paths=[...a.paths];let cover=a.cover;const save=async()=>{await api.post('/api/albums/manage',{id:a.id,paths,cover});await reload();};for(const item of items){const cell=albumNode('div','',grid);const m=galleryMedia(item);m.style.cssText='width:100%;height:120px;object-fit:contain;display:block';cell.append(m);if(item.path.endsWith('.jpg'))albumButton(cell,item.path===cover?'الغلاف الحالي':'تعيين غلاف',async()=>{cover=item.path;await save();});for(const [label,delta] of [['↑',-1],['↓',1]])albumButton(cell,label,async()=>{const i=paths.indexOf(item.path),n=i+delta;if(n>=0&&n<paths.length){[paths[i],paths[n]]=[paths[n],paths[i]];await save();}});albumButton(cell,'إزالة',async()=>{if(!confirm('إزالة الوسيط من الألبوم؟'))return;paths.splice(paths.indexOf(item.path),1);if(cover===item.path)cover=paths.find(x=>x.endsWith('.jpg'))||null;await save();});}});}}
publicAlbums().catch(()=>{});
