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
  el('names').append(d);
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
    await api.post('/api/register', {
      names: Array.from(el('names').querySelectorAll('.person-name')).map(
        x => x.value
      ),
      nationalIds: Array.from(el('names').querySelectorAll('.national-id')).map(x => x.value),
      genders: Array.from(el('names').querySelectorAll('.person-gender')).map(x=>x.value),
      phone: input('phone').value,
    });
    msg('تم التسجيل بنجاح');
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
  await auth.signOut();
  location.reload();
};
async function manage(payload) {
  try {
    await api.post('/api/admin', payload);
    await refresh();
    await adminPanel();
    msg('تم الحفظ');
  } catch (e) {
    failure(e);
  }
}
async function adminPanel() {
  const { data: s } = await api.get('/api/admin');
  admin = true;
  el('admin').hidden = false;
  el('login').hidden = true;
  el('logout').hidden = false;
  const paid = s.people.slice(0, 35).filter((p) => p.paid).length;
  el('admin').innerHTML =
    '<h2>لوحة الإدارة</h2><p>المحصل: ' +
    money(paid * s.fee) +
    ' | المتبقي: ' +
    money((Math.min(35, s.people.length) - paid) * s.fee) +
    '</p><label>رسوم الفرد<input id="newfee" type="number" min="0" value="' +
    s.fee +
    '"></label><label><input id="closed" type="checkbox" ' +
    (s.closed ? 'checked' : '') +
    '> إغلاق التسجيل يدوياً</label><button id="settings">حفظ الإعدادات</button><button id="export" class="outline">تصدير Excel (CSV)</button><h3>إضافة معتمر</h3><input id="aname" placeholder="الاسم الرباعي"><input id="aid" placeholder="رقم بطاقة الأحوال" inputmode="numeric" maxlength="10"><input id="aphone" placeholder="الجوال"><select id="agender" required aria-label="الجنس"><option value="">اختر الجنس</option><option value="male">ذكر</option><option value="female">أنثى</option></select><button id="add">إضافة</button><div id="editlist"></div>';
  el('settings').onclick = () =>
    manage({
      action: 'settings',
      fee: Number(input('newfee').value),
      closed: input('closed').checked,
    });
  el('add').onclick = () =>
    manage({
      action: 'add',
      name: input('aname').value, gender: input('agender').value,
      nationalId: input('aid').value,
      phone: input('aphone').value,
      paid: false,
    });
  el('export').onclick = () => {
    const rows = [
      ['الاسم', 'الجنس', 'رقم الهوية', 'الجوال', 'القائمة', 'المبلغ', 'الدفع', 'تم تأكيد الحجز'],
      ...s.people.map((p, i) => [
        p.name,
        p.gender==='male'?'ذكر':p.gender==='female'?'أنثى':'غير محدد',
        p.nationalId || '',
        p.phone,
        i < 35 ? 'أساسية' : 'احتياط',
        s.fee,
        p.paid ? 'مسدد' : 'غير مسدد',
        p.confirmed ? 'نعم' : 'لا',
      ]),
    ];
    const csv = rows
      .map(r =>
        r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')
      )
      .join('\r\n');
    const url = URL.createObjectURL(
      new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'umrah.csv';
    a.click();
    URL.revokeObjectURL(url);
  };
  s.people.forEach((p, i) => {
    const d = document.createElement('div');
    d.className = 'edit';
    d.innerHTML =
      '<input aria-label="الاسم" value="' +
      esc(p.name) +
      '"><input aria-label="رقم بطاقة الأحوال" inputmode="numeric" maxlength="10" value="' +
      esc(p.nationalId || '') +
      '"><input aria-label="الجوال" value="' +
      esc(p.phone) +
      '"><label><input type="checkbox" ' +
      (p.paid ? 'checked' : '') +
      (i >= 35 ? ' disabled' : '') +
      '> تم الدفع</label><button>حفظ</button><button class="outline">حذف</button>';
    const ins = d.querySelectorAll('input'); const gender=document.createElement('select');gender.innerHTML='<option value="">اختر الجنس</option><option value="male">ذكر</option><option value="female">أنثى</option>';gender.value=p.gender||'';gender.required=true;d.insertBefore(gender,d.querySelector('label'));
    const booking = document.createElement('label');
    booking.className = 'booking-control';
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = !!p.confirmed;
    check.onchange = async () => { check.disabled = true; try { await api.post('/api/admin', {action:'confirm', id:p.id, confirmed:check.checked}); await refresh(); msg('تم حفظ حالة الحجز'); } catch(e) {check.checked = !check.checked; failure(e);} finally {check.disabled=false;} };
    booking.append(check, ' تم تأكيد الحجز');
    d.append(booking, document.createTextNode(' | المبلغ: ' + money(s.fee)));
    const buttons = d.querySelectorAll('button');
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:10px;margin-top:8px;flex-wrap:wrap;';
    actions.append(...Array.from(buttons));
    d.append(actions);
    buttons[0].onclick = () =>
      manage({
        action: 'edit',
        id: p.id,
        name: ins[0].value, gender: gender.value,
        nationalId: ins[1].value,
        phone: ins[2].value,
        paid: ins[3].checked,
      });
    buttons[1].onclick = () => {
      if (confirm('حذف المعتمر؟')) manage({ action: 'delete', id: p.id });
    };
    el('editlist').append(d);
  });
  await galleryRefresh();
}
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
