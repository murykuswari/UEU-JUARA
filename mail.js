'use strict';
/* ================= ESA JUARA · surel (Gmail), OTP & kartu profil ================= */
const GM='Gmail';
S.mail={busy:false,done:0,total:0,err:'',opt:{ath:true,staff:true,admin:true}};S.OTP=new Map();S.otpDemo='';
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function mailErr(e){const c=e&&e.code;return c==='server_not_connected'||c==='selection_required'?'Gmail belum terhubung. Tambahkan konektor Gmail di claude.ai → Settings → Connectors, lalu coba lagi.':c==='needs_reauth'?'Sambungan Gmail kedaluwarsa. Sambungkan ulang di claude.ai → Settings → Connectors.':c==='approval_required'?'Halaman ini perlu izin memakai Gmail. Klik tombolnya lagi dan pilih Izinkan.':c==='not_in_manifest'||c==='blocked_by_policy'?'Gmail tidak diizinkan untuk halaman ini oleh pengaturan atau kebijakan organisasi.':c==='held_export'?'Pengiriman ditahan untuk ditinjau. Buka kembali halaman ini dan setujui.':'Gagal mengirim email'+(e&&e.message?': '+e.message:'.')}
async function gmailSend(to,subject,html,text){if(!mcpNS)throw {code:'server_not_connected'};const r=await mcpNS.callTool(GM,'send_message',{to:[to],subject,htmlBody:html,body:text},{cache:false});return r&&r.payload}
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const code6=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
const verifiedEmail=id=>{const k=S.KT.get(id)||{},v=S.V.get(id)||{};return v.state==='valid'&&k.email&&v.email===k.email?k.email:''};

/* ---------- OTP ---------- */
async function otpRequest(id){const k=S.KT.get(id)||{};if(!EMAIL_RE.test(k.email||'')){toast('Isi email yang benar lalu simpan dulu');return}
 if(S.mode==='lokal'){const c=code6();S.OTP.set(id,{c,exp:Date.now()+9e5,email:k.email});S.otpDemo=c;saveVerif(id,{state:'terkirim',email:k.email,sentAt:Date.now()});toast('Mode perangkat: kode contoh '+c);otpRefresh();return}
 k.otpReq=Date.now();await saveKontak(id,k);S.V.set(id,{...(S.V.get(id)||{}),state:'diminta',email:k.email});toast('Permintaan kode dikirim. Kode akan masuk ke email Anda.');otpRefresh()}
async function otpCheck(id,code){code=String(code||'').replace(/\D/g,'');if(code.length!==6){toast('Masukkan 6 angka');return}
 if(S.mode==='lokal'){const o=S.OTP.get(id),k=S.KT.get(id)||{};if(!o){toast('Minta kode dulu');return}const st=Date.now()>o.exp?'kedaluwarsa':o.c===code&&o.email===k.email?'valid':'salah';saveVerif(id,{state:st,email:k.email,at:Date.now(),sentAt:(S.V.get(id)||{}).sentAt});if(st==='valid'){S.OTP.delete(id);S.otpDemo=''}toast(st==='valid'?'Email terverifikasi':'Kode '+st);render();return}
 const k=S.KT.get(id)||{};k.otpTry={code,at:Date.now()};await saveKontak(id,k);toast('Memeriksa kode…')}
function otpRefresh(){const el=$('otpBox');if(el&&S.edit){const id=S.edit.id;el.innerHTML=otpBox(id,S.KT.get(id)||{},S.V.get(id)||{})}}
const otpBusy=new Set();
async function otpPump(){if(!S.owner||S.mode==='lokal'||S.SET.otpAuto===false||!db)return;
 for(const [id,k] of S.KT){if(otpBusy.has(id))continue;const o=S.OTPD.get(id)||{};
  if(k.otpReq&&k.otpReq!==o.reqAt&&EMAIL_RE.test(k.email||'')){otpBusy.add(id);try{const c=code6(),salt=uid();const name=pr(id).name||'';
    const html=`<div style="font-family:Arial,sans-serif;max-width:520px"><div style="background:#0b2a5b;color:#fff;padding:16px 20px;border-bottom:4px solid #f39200"><b style="font-size:18px">${APP.name}</b><br><span style="font-size:13px">${APP.org}</span></div><div style="padding:20px"><p>Halo ${esc(name)},</p><p>Kode verifikasi email Anda:</p><p style="font-size:32px;font-weight:800;letter-spacing:8px;color:#0b2a5b">${c}</p><p>Kode berlaku 15 menit. Abaikan email ini bila Anda tidak mendaftar di ${APP.name}.</p></div></div>`;
    await gmailSend(k.email,`Kode verifikasi ${APP.name}: ${c}`,html,`Kode verifikasi ${APP.name}: ${c} (berlaku 15 menit).`);
    const d={h:await sha(id+':'+c+':'+salt),salt,email:k.email,exp:Date.now()+9e5,n:0,reqAt:k.otpReq,tryAt:(k.otpTry||{}).at||0};S.OTPD.set(id,d);await put('otp/'+id,d);await saveVerif(id,{state:'terkirim',email:k.email,sentAt:Date.now()});logMail({to:k.email,uid:id,jenis:'OTP',subj:'Kode verifikasi',at:Date.now(),ok:true})}
   catch(e){logMail({to:k.email,uid:id,jenis:'OTP',subj:'Kode verifikasi',at:Date.now(),ok:false,err:mailErr(e)});S.mail.err=mailErr(e);S.OTPD.set(id,{...o,reqAt:k.otpReq})}finally{otpBusy.delete(id)}continue}
  if(k.otpTry&&o.h&&k.otpTry.at!==o.tryAt){otpBusy.add(id);try{o.tryAt=k.otpTry.at;o.n=(o.n||0)+1;let st;if(Date.now()>o.exp||o.n>5)st='kedaluwarsa';else st=(await sha(id+':'+k.otpTry.code+':'+o.salt))===o.h&&o.email===k.email?'valid':'salah';
    if(st==='valid')o.h='';S.OTPD.set(id,o);await put('otp/'+id,o);await saveVerif(id,{state:st,email:k.email,at:Date.now(),sentAt:(S.V.get(id)||{}).sentAt})}catch(e){}finally{otpBusy.delete(id)}}}}
S.OTPD=new Map();

/* ---------- ringkasan eksekutif per orang ---------- */
const LVHEX={0:'#8a96b3',1:'#18864b',2:'#b98900',3:'#d4650a',4:'#c62828'};
const asRole=(r,fn)=>{const o=S.role,oc=S.club;S.role=r;S.club='';try{return fn()}finally{S.role=o;S.club=oc}};
const mchip=(lv,t)=>`<span style="display:inline-block;padding:2px 10px;border-radius:99px;background:${LVHEX[lv||0]};color:#fff;font-weight:700;font-size:12px">${esc(t||(lv?'Level '+lv:'Belum ada data'))}</span>`;
const mwrap=(title,inner)=>`<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;color:#0f1d33"><div style="background:#0b2a5b;color:#fff;padding:18px 22px;border-bottom:4px solid #f39200"><div style="font-size:12px;opacity:.8">${APP.org} · ${APP.name}</div><div style="font-size:20px;font-weight:800;margin-top:4px">${esc(title)}</div></div><div style="padding:18px 22px;font-size:14.5px;line-height:1.55">${inner}<p style="color:#5b6579;font-size:12px;margin-top:24px">Dikirim otomatis oleh ${APP.name} pada ${new Date().toLocaleString('id-ID')}. Ringkasan ini adalah gambaran pemantauan, bukan diagnosis. Balas email ini bila ada pertanyaan.</p></div></div>`;
function athMail(id){return asRole('atlet',()=>{const r=a360(id);const ar=[['G','Gizi'],['M','Mental'],['C','Risiko cedera']];
 const html=mwrap('Ringkasan profil atlet · '+(r.p.name||''),`<p>Halo ${esc((r.p.name||'').split(' ')[0])}, berikut ringkasan profil Anda di ${esc(r.k?r.k.name:'UKM')}.</p><p><b>Status keseluruhan:</b> ${mchip(r.lv,r.lv?'Level '+r.lv+' · '+LV[r.lv].n:'Belum dinilai')}</p>
 <table style="width:100%;border-collapse:collapse">${ar.map(([x,t])=>`<tr><td style="padding:10px;border-top:1px solid #dde3ec;vertical-align:top;width:120px"><b>${t}</b><br>${mchip(r[x].lv,r[x].lv?(r[x].short||'Level '+r[x].lv):'Belum')}</td><td style="padding:10px;border-top:1px solid #dde3ec">${esc(r[x].txt||'')}${(r[x].recs||[]).length?'<ul style="margin:6px 0 0;padding-left:18px">'+r[x].recs.slice(0,3).map(t=>`<li>${esc(t)}</li>`).join('')+'</ul>':''}</td></tr>`).join('')}</table>
 <h3 style="font-size:16px;margin:18px 0 6px">Ringkasan</h3>${r.P.map(t=>`<p style="margin:0 0 8px">${esc(t)}</p>`).join('')}
 ${r.prog?`<h3 style="font-size:16px;margin:18px 0 6px">Program latihan minggu ini</h3><ul style="padding-left:18px">${(r.prog.sesi||[]).map(s=>`<li>${esc(fmtS(s.tgl))} ${esc(s.jam||'')} · ${esc(s.jenis||'')} · ${esc(s.dur||'')} mnt · RPE ${esc(s.rpe||'')}${s.isi?' — '+esc(s.isi):''}</li>`).join('')}</ul>`:''}
 ${r.ob.left.length?`<p style="background:#fff4e0;padding:10px;border-left:4px solid #f39200">Belum diisi: ${esc(r.ob.left.map(x=>x[1]).join(', '))}. Lengkapi di ${APP.name}.</p>`:''}`);
 return {subj:`Ringkasan profil ${APP.name} – ${r.p.name}`,html,text:r.P.join('\n')}})}
function staffMail(p){return asRole(p.role,()=>{const c=caseload(p),ids=athletesOf().filter(a=>p.allUkm||(p.ukmList||[]).includes(a.ukm)).map(a=>a.uid),R=ids.map(a360);const x={gizi:'G',psikolog:'M',fisio:'C'}[p.role];const lvOf=r=>x?r[x].lv:r.lv;
 const hi=R.filter(r=>lvOf(r)>=3).sort((a,b)=>lvOf(b)-lvOf(a)),un=R.filter(r=>!lvOf(r));
 const html=mwrap('Ringkasan pendampingan · '+ROLES[p.role],`<p>Halo ${esc(p.name||'')}, Anda mendampingi <b>${c.n} atlet</b> dari <b>${c.ids.length} UKM</b>: ${esc(c.per.map(([id,n])=>clubName(id)+' ('+n+')').join(', ')||'–')}.</p>
 <p><b>Perlu perhatian (Level 3–4): ${hi.length}</b></p>${hi.length?`<ul style="padding-left:18px">${hi.slice(0,25).map(r=>`<li>${esc(r.p.name)} · ${esc(clubName(r.p.ukm))} ${mchip(lvOf(r))} ${esc(x?r[x].txt:'')}</li>`).join('')}</ul>`:'<p>Tidak ada.</p>'}
 <p><b>Belum dinilai:</b> ${un.length} atlet${un.length?' ('+esc(un.slice(0,15).map(r=>r.p.name).join(', '))+(un.length>15?', …':'')+')':''}.</p>
 ${p.role==='pelatih'?`<p><b>Program latihan minggu ini:</b> ${c.ids.map(id=>esc(clubName(id))+': '+(curProg(id)?.sesi.length?'terjadwal':weekNote(curProg(id),id))).join(' · ')}</p>`:''}`);
 return {subj:`Ringkasan pendampingan ${APP.name} – ${c.n} atlet`,html,text:`Anda mendampingi ${c.n} atlet; ${hi.length} perlu perhatian.`}})}
function adminMail(snapshot){return asRole('admin',()=>{const D=snapshot?.ukm?snapshot:execData();const html=mwrap('Ringkasan eksekutif '+APP.name,`<p>${esc(D.lead)}</p><ul style="padding-left:18px">${D.points.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><h3 style="font-size:16px;margin:16px 0 6px">Per UKM</h3><table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th align="left">UKM</th><th>Atlet</th><th>Profil lengkap</th><th>Level 3–4</th></tr>${D.ukm.map(u=>`<tr><td style="border-top:1px solid #dde3ec;padding:6px">${esc(u.name)}</td><td align="center" style="border-top:1px solid #dde3ec">${u.n}</td><td align="center" style="border-top:1px solid #dde3ec">${u.full}</td><td align="center" style="border-top:1px solid #dde3ec">${u.hi}</td></tr>`).join('')}</table>`);return {subj:`Ringkasan eksekutif ${APP.name} – ${fmtD(today())}`,html,text:D.lead+'\n'+D.points.join('\n')}})}
function mailTargets(){const o=S.mail.opt,T=[];
 if(o.ath)athletesOf().forEach(p=>{const e=verifiedEmail(p.uid);if(e)T.push({uid:p.uid,to:e,jenis:'Ringkasan atlet',mk:()=>athMail(p.uid)})});
 if(o.staff)[...S.PR.values()].filter(p=>isStaffP(p)&&p.approved!==false).forEach(p=>{const e=verifiedEmail(p.uid);if(e)T.push({uid:p.uid,to:e,jenis:'Ringkasan '+ROLES[p.role],mk:()=>staffMail(p)})});
 if(o.admin){const e=verifiedEmail(S.uid||'lokal-admin');if(e)T.push({uid:S.uid,to:e,jenis:'Ringkasan eksekutif',mk:adminMail})}return S.mode==='lokal'?T:T.filter(t=>!isSample(t.uid))}
async function sendAll(auto){const M=S.mail;if(M.busy)return;const T=mailTargets();if(!T.length){toast('Belum ada penerima dengan email terverifikasi');return}
 M.busy=true;M.done=0;M.total=T.length;M.err='';render();
 for(const t of T){const m=t.mk();try{if(S.mode==='lokal')await new Promise(r=>setTimeout(r,60));else await gmailSend(t.to,m.subj,m.html,m.text);logMail({to:t.to,uid:t.uid,jenis:t.jenis,subj:m.subj,at:Date.now(),ok:true,auto:!!auto,demo:S.mode==='lokal'})}
  catch(e){M.err=mailErr(e);logMail({to:t.to,uid:t.uid,jenis:t.jenis,subj:m.subj,at:Date.now(),ok:false,err:M.err});if(['server_not_connected','needs_reauth','not_in_manifest','blocked_by_policy','selection_required'].includes(e&&e.code))break}
  M.done++;if(S.view==='surel')soft()}
 S.SET.lastBatch=Date.now();saveSet();M.busy=false;toast(S.mode==='lokal'?`Mode perangkat: ${M.done} email disimulasikan`:`${M.done} email diproses`);render()}
async function sendOne(id){const e=verifiedEmail(id);if(!e){toast('Email atlet ini belum terverifikasi');return}if(S.mode!=='lokal'&&isSample(id)){toast('Akun contoh memakai email fiktif, jadi email tidak dikirim');return}const m=athMail(id);try{if(S.mode!=='lokal')await gmailSend(e,m.subj,m.html,m.text);logMail({to:e,uid:id,jenis:'Ringkasan atlet',subj:m.subj,at:Date.now(),ok:true,demo:S.mode==='lokal'});toast(S.mode==='lokal'?'Mode perangkat: email disimulasikan':'Ringkasan terkirim ke '+e)}catch(er){toast(mailErr(er));logMail({to:e,uid:id,jenis:'Ringkasan atlet',subj:m.subj,at:Date.now(),ok:false,err:mailErr(er)})}}
function autoMailCheck(){if(!S.owner||S.mode==='lokal'||!S.SET.autoMail)return;if(Date.now()-(S.SET.lastBatch||0)>7*864e5)setTimeout(()=>sendAll(true),4000)}

/* ---------- tampilan Surel & OTP (admin) ---------- */
function rSurel(v){const M=S.mail,T=mailTargets(),L=[...S.MAIL.values()].sort((a,b)=>b.at-a.at).slice(0,60);
 const req=[...S.KT.entries()].filter(([id,k])=>k.email&&(S.V.get(id)||{}).state!=='valid');
 v.innerHTML=`<div class="hero sm"><div><h1>Surel & OTP</h1><p>Kode OTP dan ringkasan eksekutif dikirim dari akun Gmail admin lewat konektor Gmail claude.ai, selama dasbor admin ini terbuka.</p></div><div class="hstats"><div><b>${[...S.V.values()].filter(x=>x.state==='valid').length}</b><span>email terverifikasi</span></div><div><b>${T.length}</b><span>penerima siap</span></div></div></div>
 ${S.mode==='lokal'?'<div class="warn">Mode perangkat: email tidak benar-benar dikirim. Buka lewat tautan claude.ai untuk mengirim sungguhan.</div>':!mcpNS?'<div class="warn">Konektor belum tersedia di tampilan ini.</div>':''}${M.err?`<div class="warn">${esc(M.err)}</div>`:''}
 <div class="card"><h3>Kirim ringkasan eksekutif</h3><p class="hint">Hanya ke email yang sudah diverifikasi lewat OTP. Atlet menerima profil 360 miliknya; pendamping menerima ringkasan atlet yang didampingi; admin menerima ringkasan seluruh sistem.</p>
 <div class="row">${[['ath','Atlet'],['staff','Pendamping'],['admin','Admin (saya)']].map(([k,l])=>`<label class="cb" style="padding:0 10px 0 0"><input type="checkbox" data-mopt="${k}" ${M.opt[k]?'checked':''}> ${l}</label>`).join('')}</div>
 <div class="row"><button class="pri" id="mailAll" ${M.busy?'disabled':''}>${M.busy?`Mengirim ${M.done}/${M.total}…`:`Kirim sekarang ke ${T.length} penerima`}</button><button class="ghost" data-view="pengaturan">Atur kirim otomatis mingguan</button></div>
 <p class="hint">Kirim otomatis mingguan: <b>${S.SET.autoMail?'aktif':'nonaktif'}</b>. Terakhir: ${S.SET.lastBatch?fmtT(S.SET.lastBatch):'belum pernah'}.</p></div>
 <div class="card"><h3>Verifikasi email (${req.length} belum valid)</h3>${req.length?`<div class="scroll"><table class="stack"><thead><tr><th>Nama</th><th>Email</th><th>Status</th></tr></thead><tbody>${req.map(([id,k])=>{const vv=S.V.get(id)||{};return `<tr><td data-l="Nama">${esc(pr(id).name||'–')}</td><td data-l="Email">${esc(k.email)}</td><td data-l="Status">${esc({terkirim:'kode terkirim',salah:'kode salah',kedaluwarsa:'kedaluwarsa',diminta:'menunggu dikirim'}[vv.state]||(k.otpReq?'menunggu dikirim':'belum minta kode'))}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="hint" style="margin:0">Semua email sudah terverifikasi.</p>'}<p class="hint">OTP otomatis: <b>${S.SET.otpAuto!==false?'aktif':'nonaktif'}</b>. Permintaan kode yang masuk saat dasbor admin tertutup akan dikirim begitu admin membuka dasbor.</p></div>
 <div class="card"><h3>Log surel</h3>${L.length?`<div class="scroll"><table class="stack"><thead><tr><th>Waktu</th><th>Jenis</th><th>Kepada</th><th>Hasil</th></tr></thead><tbody>${L.map(m=>`<tr><td data-l="Waktu">${fmtT(m.at)}</td><td data-l="Jenis">${esc(m.jenis)}${m.auto?' <span class="tag">otomatis</span>':''}</td><td data-l="Kepada">${esc(m.to)}</td><td data-l="Hasil">${m.ok?`<span class="tag">${m.demo?'simulasi':'terkirim'}</span>`:`<span class="tag or">gagal</span> <small>${esc(m.err||'')}</small>`}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint" style="margin:0">Belum ada.</p>'}</div>`}

/* ---------- kartu profil (media sosial) ---------- */
function loadImg(src){return new Promise(r=>{if(!src)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
function wrapTxt(c,t,x,y,w,lh,max){const words=String(t||'').split(/\s+/);let line='',n=0;for(const wd of words){const tt=line?line+' '+wd:wd;if(c.measureText(tt).width>w&&line){c.fillText(line,x,y);y+=lh;line=wd;if(++n>=max-1){line=words.slice(words.indexOf(wd)).join(' ');while(c.measureText(line+'…').width>w&&line.length)line=line.slice(0,-1);c.fillText(line+(line.length<words.join(' ').length?'…':''),x,y);return y+lh}}else line=tt}if(line)c.fillText(line,x,y);return y+lh}
// Measure every line before sizing the PNG, including long words and explicit breaks.
function cardLines(c,text,width){
 const lines=[];
 for(const paragraph of String(text).split(/\r?\n/)){
   let line='';
   for(const word of paragraph.trim().split(/\s+/)){
     if(line&&c.measureText(line+' '+word).width>width){lines.push(line);line=''}
     if(line)line+=' ';
     for(const char of word){
       if(c.measureText(line+char).width>width){lines.push(line);line=''}
       line+=char;
     }
   }
   lines.push(line);
 }
 return lines;
}
async function staffCard(p){
 const cv=document.createElement('canvas'),c=cv.getContext('2d'),W=1080;
 const font=(w,s)=>`${w} ${s}px "Plus Jakarta Sans", sans-serif`;
 const [photo,logo]=await Promise.all([loadImg(photoUrl(p)),loadImg(S.SET.logo?blobUrl(S.SET.logo):'logo-ueu.png')]);
 await Promise.all([500,700,800].map(w=>document.fonts.load(font(w,32)))).catch(()=>{});
 const info=staffCardInfo(p),navy='#0a2d60',orange='#ffa227';
 const layout=(text,w,s,width)=>{
   const face=font(w,s);c.font=face;
   const lines=cardLines(c,text,width),leading=Math.ceil(s*1.4);
   return {lines,face,leading,h:lines.length*leading};
 };
 const name=layout(p.name||ROLES[p.role],800,54,580);
 const title=p.gelar?layout(p.gelar,500,30,580):null;
 const intro=76+name.h+(title?.h||0);
 const top=208+Math.max(322,intro)+62;
 const sections=[
   ['UKM dampingan',info.coverage],['Lisensi',p.lisensi],['Keahlian',p.keahlian],['Tentang saya',p.bio]
 ].filter(([,value])=>value?.trim()).map(([label,value])=>[label,layout(value,500,31,948)]);
 const H=top+164+sections.reduce((h,[,block])=>h+block.h+92,0)+124;
 if(H>16000)throw Error('Teks terlalu panjang untuk satu PNG. Ringkas profil dan coba lagi.');
 cv.width=W;cv.height=H;
 function textAt(text,x,y,face,color){
   c.fillStyle=color;c.font=face;c.textBaseline='top';c.fillText(text,x,y);
 }
 function paint(block,x,y,color){
   block.lines.forEach((line,i)=>textAt(line,x,y+block.leading*i,block.face,color));
 }
 c.fillStyle='#fff';c.fillRect(0,0,W,H);
 const bg=c.createLinearGradient(0,0,W,top);bg.addColorStop(0,navy);bg.addColorStop(1,'#11519a');
 c.fillStyle=bg;c.fillRect(0,0,W,top);
 c.fillStyle=orange;c.fillRect(0,0,W,14);
 if(logo){
   const ratio=Math.min(306/logo.width,84/logo.height);
   c.fillStyle='#fff';c.beginPath();c.roundRect(64,52,logo.width*ratio+32,116,16);c.fill();
   c.drawImage(logo,80,110-logo.height*ratio/2,logo.width*ratio,logo.height*ratio);
 }
 textAt('ESA',750,86,font(800,48),'#fff');
 textAt('JUARA',855,86,font(800,48),orange);
 const cy=208+(top-270)/2;
 function circle(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill()}
 c.save();circle(225,cy,161,orange);circle(225,cy,150,'#e8eff9');c.clip();
 if(photo){
   const scale=300/Math.min(photo.width,photo.height);
   c.drawImage(photo,225-photo.width*scale/2,cy-photo.height*scale/2,photo.width*scale,photo.height*scale);
 }else{
   circle(225,cy-41,55,'#8ca5c7');circle(225,cy+145,111,'#8ca5c7');
 }
 c.restore();
 const y=cy-intro/2;
 textAt(ROLES[p.role].toUpperCase(),436,y,font(800,27),orange);
 paint(name,436,y+56,'white');
 if(title)paint(title,436,y+76+name.h,'#e6eeff');
 c.fillStyle='#edf4ff';c.fillRect(0,top,W,146);
 [[info.athletes,'Atlet didampingi'],[info.clubs,'UKM']].forEach(([n,label],i)=>{
   const x=66+i*524;
   textAt(String(n),x,top+42,font(800,56),navy);
   textAt(label,x+c.measureText(String(n)).width+22,top+58,font(700,29),'#315884');
 });
 let cursor=top+198;
 for(const [label,block] of sections){
   textAt(label.toUpperCase(),66,cursor,font(800,24),'#1360a6');
   paint(block,66,cursor+44,navy);cursor+=block.h+92;
 }
 c.fillStyle=navy;c.fillRect(0,H-108,W,108);
 c.fillStyle=orange;c.fillRect(0,H-108,18,108);
 textAt(info.instagram||APP.org,66,H-70,font(700,27),'white');
 c.textAlign='right';textAt('#AtletUnggul',W-66,H-70,font(800,27),orange);
 return cv;
}
async function drawCard(id){
 const p=S.edit?.id===id&&S.edit.p?S.edit.p:pr(id);
 if(isStaffP(p))return staffCard(p);
 const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 try{await document.fonts.load('800 60px "Plus Jakarta Sans"')}catch(e){}const F=(w,s)=>`${w} ${s}px "Plus Jakarta Sans", system-ui, sans-serif`;
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b2a5b');g.addColorStop(1,'#123f86');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.arc(W-80,160,360,0,7);c.fill();c.beginPath();c.arc(60,H-120,260,0,7);c.fill();
 c.fillStyle='#f39200';c.fillRect(0,0,W,14);c.fillRect(0,H-14,W,14);
 const logo=await loadImg(S.SET.logo?blobUrl(S.SET.logo):'logo-ueu.png');let lx=80;if(logo){const h=86,w=Math.min(300,logo.width*h/logo.height);c.fillStyle='#fff';c.beginPath();c.roundRect(64,64,w+32,h+24,18);c.fill();c.drawImage(logo,80,76,w,h);lx=80+w+48}
 c.fillStyle='#fff';c.font=F(800,40);c.fillText(APP.name,lx,112);c.font=F(500,28);c.fillStyle='rgba(255,255,255,.8)';c.fillText(APP.org,lx,150);
 const cx=W/2,cy=520,R=230;c.save();c.beginPath();c.arc(cx,cy,R+14,0,7);c.fillStyle='#f39200';c.fill();c.beginPath();c.arc(cx,cy,R,0,7);c.clip();
 const ph=await loadImg(photoUrl(p));if(ph){const s=Math.max(2*R/ph.width,2*R/ph.height);c.drawImage(ph,cx-ph.width*s/2,cy-ph.height*s/2,ph.width*s,ph.height*s)}else{c.fillStyle='#e8eef8';c.fillRect(cx-R,cy-R,2*R,2*R);c.fillStyle='#0b2a5b';c.font=F(800,170);c.textAlign='center';c.fillText(initials(p.name),cx,cy+60)}c.restore();
 c.textAlign='center';c.fillStyle='#fff';c.font=F(800,p.name&&p.name.length>22?56:68);wrapTxt(c,p.name||'Nama',cx,850,W-140,70,2);
 const role=isAth(p)?'Atlet':ROLES[p.role]||'';const k=S.K.get(p.ukm);
 c.fillStyle='#f39200';c.font=F(700,34);const sub=isAth(p)?[role,p.cabor,p.posisi].filter(Boolean).join(' · '):[role,p.gelar].filter(Boolean).join(' · ');c.fillText(sub,cx,isAth(p)?935:935);
 c.fillStyle='rgba(255,255,255,.88)';c.font=F(600,32);
 if(isAth(p)){const ul=k&&k.logo?await loadImg(blobUrl(k.logo)):null;const t=k?k.name:'';const tw=c.measureText(t).width;if(ul){c.drawImage(ul,cx-tw/2-70,985,56,56)}c.fillText(t,cx+(ul?35:0),1025);
  c.font=F(500,28);c.fillStyle='rgba(255,255,255,.75)';wrapTxt(c,[p.prodi,p.angkatan&&'Angkatan '+p.angkatan].filter(Boolean).join(' · '),cx,1080,W-160,36,1);if(p.prestasi){c.fillStyle='#fff';c.font=F(600,28);wrapTxt(c,'🏅 '+p.prestasi,cx,1140,W-180,38,2)}}
 else{const cl=caseload(p);c.fillText(`Mendampingi ${cl.n} atlet · ${p.allUkm?'semua UKM':cl.ids.length+' UKM'}`,cx,1000);c.font=F(500,28);c.fillStyle='rgba(255,255,255,.75)';wrapTxt(c,p.allUkm?'':cl.ids.map(clubName).join(' · '),cx,1050,W-160,36,2);if(p.bio){c.fillStyle='#fff';wrapTxt(c,p.bio,cx,1140,W-180,38,2)}}
 c.textAlign='left';c.font=F(600,26);c.fillStyle='rgba(255,255,255,.7)';c.fillText(p.ig?'@'+p.ig.replace(/^@/,''):'',80,H-60);c.textAlign='right';c.fillText('#AtletUnggul · Universitas Esa Unggul',W-80,H-60);
 return cv}
async function downloadCard(id){toast('Membuat kartu profil…');let cv;
 try{cv=await drawCard(id)}catch(error){toast(error.message);return}
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const name='kartu-'+String(pr(id).name||'profil').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png';
 if(dl){try{await dl.save({filename:name,data:blob});toast('Kartu profil diunduh');return}catch(e){}}
 if(blob){esaDownload(blob,name);toast('Unduhan kartu dimulai');return}const url=cv.toDataURL();const box=$('cardBox');if(box){box.hidden=false;box.innerHTML=`<div class="cbx"><img src="${url}" alt="Kartu profil ${esc(pr(id).name||'')}"><p class="hint">Unduhan tidak tersedia di tampilan ini. Tekan lama/klik kanan gambar lalu simpan.</p><button class="ghost" id="cardClose">Tutup</button></div>`}}
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;
 if(t.dataset.card){e.preventDefault();downloadCard(t.dataset.card);return}
 if(t.id==='cardClose'){$('cardBox').hidden=true;return}
 if(t.id==='mailAll'){sendAll(false);return}
 if(t.dataset.mail360){sendOne(t.dataset.mail360);return}
 if(t.id==='otpReq'){const id=S.edit&&S.edit.id;if(id){const k=S.KT.get(id)||{};const em=tx(($('pf-email')||{}).value);if(em&&em!==k.email){toast('Simpan profil dulu agar email baru tercatat');return}otpRequest(id)}return}
 if(t.id==='otpCheck'){const id=S.edit&&S.edit.id;if(id)otpCheck(id,($('otpIn')||{}).value);return}
});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.mopt;if(k){S.mail.opt[k]=e.target.checked;render()}});
