'use strict';
/* ================= ESA JUARA · inti aplikasi ================= */
const APP={name:'ESA JUARA',tag:'Jurnal Unggul Akselerasi Raga Atlet',org:'Universitas Esa Unggul'};
const STAFF=['pelatih','gizi','psikolog','fisio','pengurus'];
const AREA={gizi:'Gizi (ADIME)',mental:'Mental',cedera:'Risiko cedera'};
Object.assign(S,{PR:new Map(),KT:new Map(),V:new Map(),L:new Map(),MT:new Map(),CD:new Map(),PS:new Map(),FS:new Map(),AD:new Map(),MAIL:new Map(),SET:{},sub:{},ob:null,edit:null,latEdit:null,ukmOpen:null,dirQ:'',dirU:'',owner:false,canEdit:false,ready:false});
const LKEY2='esa-juara-v3';
const nowTs=()=>Date.now();
const pr=id=>S.PR.get(id)||{};
const blobUrl=x=>!x?'':String(x).startsWith('data:')?x:'/_blob/'+encodeURIComponent(x);
const photoUrl=p=>p&&p.photo?blobUrl(p.photo):'';
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?';
function avatar(p,size=44){const u=photoUrl(p);return u?`<img class="av" src="${u}" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px">`:`<span class="av av0" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.38)}px" aria-hidden="true">${esc(initials(p&&p.name))}</span>`}
const ukmLogo=(k,size=40)=>k&&k.logo?`<img class="ukl" src="${blobUrl(k.logo)}" alt="" style="width:${size}px;height:${size}px">`:`<span class="ukl ukl0" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.34)}px" aria-hidden="true">${esc(initials(k&&k.name&&k.name.replace(/^UKM\s+/i,'')))}</span>`;
const isAth=p=>p&&p.role==='atlet';
const isStaffP=p=>p&&STAFF.includes(p.role);
const athletesOf=ukm=>[...S.PR.values()].filter(p=>isAth(p)&&(!ukm||p.ukm===ukm));
const staffOf=(role,ukm)=>[...S.PR.values()].filter(p=>p.role===role&&p.approved!==false&&(!ukm||p.allUkm||(p.ukmList||[]).includes(ukm)));
function caseload(p){const ids=p.allUkm?[...S.K.keys()]:(p.ukmList||[]).filter(id=>S.K.has(id));const per=ids.map(id=>[id,athletesOf(id).length]);return {ids,per,n:per.reduce((t,x)=>t+x[1],0)}}

function staffCardInfo(p){
 const {ids}=caseload(p);
 const active=athletesOf().filter(a=>a.approved!==false&&ids.includes(a.ukm)).length;
 const clubs=p.cardTotals?.clubs??ids.length,athletes=p.cardTotals?.athletes??active;
 const names=ids.map(clubName).join(' · ');
 const coverage=clubs===0?'Belum ditugaskan':p.allUkm?'Semua UKM':clubs===ids.length?names:`${names} dan ${clubs-ids.length} UKM lain`;
 const handle=(p.ig||'').trim().replace(/^@+/,'');
 return {clubs,athletes,coverage,instagram:p.igPublik==='ya'&&handle?'@'+handle:''};
}

/* ---------- penyimpanan ---------- */
function saveLocal(){if(S.mode!=='lokal')return;S.localError=false;try{localStorage.setItem(LKEY2,JSON.stringify({AD:[...S.AD.values()],C:Object.fromEntries(S.C),K:[...S.K.values()],M:[...S.M.values()],PR:[...S.PR.values()],KT:Object.fromEntries(S.KT),V:Object.fromEntries(S.V),L:[...S.L.values()],MT:Object.fromEntries(S.MT),CD:Object.fromEntries(S.CD),PS:Object.fromEntries(S.PS),FS:Object.fromEntries(S.FS),CP:Object.fromEntries(S.CP||new Map()),PSR:Object.fromEntries(S.PSR||new Map()),SET:S.SET,MAIL:[...S.MAIL.values()]}))}catch(e){S.localError=true;toast('Penyimpanan tidak tersedia atau penuh. Perubahan hanya ada di tab ini.')}}
function put(path,obj){saveLocal();if(!db||S.mode==='lokal')return Promise.resolve();return db.doc(path).set(clone(obj)).catch(e=>{toast('Gagal menyimpan ke server, periksa koneksi');throw e})}
function del(path){saveLocal();if(db&&S.mode!=='lokal')db.doc(path).delete().catch(()=>{})}
function saveProfil(p){p.updatedAt=nowTs();S.PR.set(p.uid,p);syncA();return put('profil/'+p.uid,p)}
function saveKontak(id,k){k.updatedAt=nowTs();S.KT.set(id,k);return put('kontak/'+id,k)}
function saveVerif(id,v){S.V.set(id,v);return put('verif/'+id,v)}
function saveUkm(k){k.updatedAt=nowTs();S.K.set(k.id,k);return put('ukm/'+k.id,k)}
function saveLat(l){l.at=nowTs();S.L.set(l.id,l);return put('latihan/'+l.id,l)}
function saveSet(){return put('pengaturan/umum',S.SET)}
function saveArea(map,col,id,items,pid){map.set(id,items);const p=pr(id);saveLocal();if(!db||S.mode==='lokal')return;if(pid)S.pend.add(pid);db.doc(col+'/'+id).set({items:items.slice(-500),ukm:p.ukm||'',updatedAt:nowTs()}).then(()=>{if(pid){S.pend.delete(pid);S.fail.delete(pid)}soft()}).catch(()=>{toast('Gagal mengirim; periksa koneksi');if(pid){S.pend.delete(pid);S.fail.add(pid)}soft()})}
function saveStaffDoc(map,col,id,doc){doc.updatedAt=nowTs();map.set(id,doc);return put(col+'/'+id,doc)}
function logMail(m){m.id=m.id||'s'+uid();S.MAIL.set(m.id,m);put('surel/'+m.id,m).catch(()=>{})}

/* ---------- atlet gabungan (profil + catatan ADIME) ---------- */
function syncA(){
 const keep=new Set();
 S.PR.forEach(p=>{if(!isAth(p))return;keep.add(p.uid);const base=S.AD.get(p.uid)||S.A.get(p.uid)||newRec(p.name,p.ukm);
  const k=S.K.get(p.ukm)||{};
  Object.assign(base,{id:p.uid,uid:p.uid,name:p.name||base.name,club:p.ukm||'',sport:p.cabor||k.cabor||base.sport||'',nomor:p.posisi||base.nomor||'',sex:p.sex||base.sex||'',photo:p.photo||''});
  const kt=S.KT.get(p.uid);if(kt&&kt.dob&&!base.dob)base.dob=kt.dob;
  if(!get(base,'an.ht')&&p.ht)set(base,'an.ht',String(p.ht));if(!get(base,'an.wt')&&p.wt)set(base,'an.wt',String(p.wt));
  base.rev=base.rev||{};base.pes=base.pes||[];base.me=base.me||[];S.A.set(p.uid,base)});
 [...S.A.keys()].forEach(k=>{if(!keep.has(k))S.A.delete(k)});
}
const athObj=id=>S.A.get(id);

/* ---------- program latihan UKM ---------- */
function weekStart(d){const x=pd(d||today());const w=(x.getDay()+6)%7;return addDays(ds(x),-w)}
function progsOf(ukm){return [...S.L.values()].filter(l=>l.ukm===ukm).sort((a,b)=>a.mulai<b.mulai?1:-1)}
function curProg(ukm){
 const current=progsOf(ukm).filter(l=>l.mulai===weekStart());
 if(!current.length)return null;
 // Older databases may have several plans for one week.
 const sessions=current.flatMap(l=>l.sesi||[]).filter(s=>s.tgl>=weekStart()&&s.tgl<=addDays(weekStart(),6));
 return {...(current.find(l=>l.sesi?.length)||current[0]),sesi:sessions};
}
function progAsItem(l){if(!l)return null;const ses=l.sesi||[];const dur=avg(ses.map(s=>num(s.dur)));const rpe=avg(ses.map(s=>num(s.rpe)));return {id:'lat-'+l.id,t:'latihan',d:l.mulai,by:'pelatih',ts:l.at,fase:l.fase||'',sesi:ses.length,dur:dur==null?'':Math.round(dur),intens:rpe==null?'':rpe>=8?'Sangat berat':rpe>=6?'Berat':rpe>=4?'Sedang':'Ringan',jenis:l.fokus||'',ganda:0,komp:l.komp||'',target:'',fokus:l.catatan||l.judul||''}}
function weekLoad(l){return (l&&l.sesi||[]).reduce((t,s)=>t+(num(s.dur)||0)*(num(s.rpe)||0),0)}
/* program UKM ikut terbaca oleh analisis gizi (byType 'latihan') */
{const _bt=byType;byType=function(a,t){const r=_bt(a,t);if(t!=='latihan')return r;const it=progsOf(a.club).filter(l=>l.sesi?.length).slice(0,4).map(progAsItem);return [...r,...it].sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:0)}}

/* ---------- profil 360 ---------- */
function giziSum(a){if(!a)return {lv:0,label:'Belum ada data',txt:'',recs:[]};const cn=conclude(a);const hasData=(S.C.get(a.id)||[]).length||get(a,'in.ei')||get(a,'an.wt');const recs=allRecs(a);return {lv:hasData?cn.lv:0,label:hasData?`Level ${cn.lv} · ${LV[cn.lv].t}`:'Belum ada data',txt:cn.prob.map(d=>d.n).join(', ')||(hasData?'Tidak ada masalah utama':'Lengkapi asesmen gizi awal'),recs:recs.filter(r=>r.pri>=2).slice(0,3).map(r=>r.t),cn}}
function a360(id){
 const p=pr(id),a=athObj(id),k=S.K.get(p.ukm);
 const G=giziSum(a),M=typeof mentalSum==='function'?mentalSum(id):{lv:0,label:'–',txt:'',recs:[]},C=typeof cederaSum==='function'?cederaSum(id):{lv:0,label:'–',txt:'',recs:[]};
 const lvs=[G.lv,M.lv,C.lv].filter(x=>x);const lv=lvs.length?Math.max(...lvs):0;
 const prog=curProg(p.ukm);
 const team={pelatih:staffOf('pelatih',p.ukm),gizi:staffOf('gizi',p.ukm),psikolog:staffOf('psikolog',p.ukm),fisio:staffOf('fisio',p.ukm)};
 const ob=onboard(id);
 const P=[];
 P.push(`${p.name||'Atlet'} adalah atlet ${k?k.name:'UKM'}${p.cabor?' cabang '+p.cabor:''}${p.posisi?' ('+p.posisi+')':''}${p.prodi?', mahasiswa '+p.prodi:''}${p.angkatan?' angkatan '+p.angkatan:''}.`);
 if(lv){P.push(`Status keseluruhan Level ${lv} – ${LV[lv].t.toLowerCase()}. Gizi: ${G.lv?G.label.toLowerCase():'belum dinilai'}; mental: ${M.lv?M.label.toLowerCase():'belum dinilai'}; risiko cedera: ${C.lv?C.label.toLowerCase():'belum dinilai'}.`)}
 else P.push('Belum cukup data untuk menilai status. Lengkapi pengisian gizi, mental dan risiko cedera.');
 const focus=[[G,'gizi'],[M,'mental'],[C,'cedera']].filter(([x])=>x.lv>=3).map(([x,n])=>`${AREA[n].toLowerCase()} (${x.txt})`);
 if(focus.length)P.push('Perlu perhatian: '+focus.join('; ')+'.');
 if(prog?.sesi.length)P.push(`Program latihan minggu ini: ${(prog.sesi||[]).length} sesi${prog.fase?', fase '+prog.fase.toLowerCase():''}${weekLoad(prog)?', beban rencana '+f1(weekLoad(prog),0)+' AU':''}.`);
 if(ob.left.length)P.push('Belum diisi: '+ob.left.map(x=>x[1].toLowerCase()).join(', ')+'.');
 return {p,a,k,G,M,C,lv,prog,team,ob,P,recs:[...G.recs.map(t=>['gizi',t]),...(M.recs||[]).slice(0,3).map(t=>['mental',t]),...(C.recs||[]).slice(0,3).map(t=>['cedera',t])]};
}
function onboard(id){
 const p=pr(id),kt=S.KT.get(id)||{},v=S.V.get(id)||{};
 const steps=[['profil','Profil & biodata',!!(p.name&&p.ukm&&p.sex)],useServer?['kontak','Kontak dan studi',!!(p.prodi&&p.angkatan&&kt.hp&&kt.dob)]:['email','Verifikasi email',v.state==='valid'],['gizi','Asesmen gizi awal',(S.C.get(id)||[]).some(i=>typeOf(i)==='awal')],['mental','Asesmen mental awal',typeof mentalBaseDone==='function'?mentalBaseDone(id):false],['cedera','Asesmen risiko cedera awal',typeof cederaBaseDone==='function'?cederaBaseDone(id):false]];
 return {steps,done:steps.filter(s=>s[2]).length,left:steps.filter(s=>!s[2]),pct:steps.filter(s=>s[2]).length/steps.length*100,email:kt.email||''};
}
const lvChip=(lv,txt)=>lv?`<span class="chip l${lv}">${txt||('Level '+lv)}</span>`:`<span class="chip l0">${txt||'Belum ada data'}</span>`;

/* ---------- navigasi ---------- */
const SEC={
 beranda:['Beranda',[['beranda','Beranda'],['exec','Ringkasan eksekutif']]],
 atlet:['Atlet',[['direktori','Direktori atlet'],['a360','Profil 360']]],
 ukm:['UKM',[['ukm','Semua UKM']]],
 gizi:['Gizi',[]],mental:['Mental',[]],cedera:['Cedera',[]],
 latihan:['Program latihan',[['latihan','Program latihan']]],
 tim:['Pendamping',[['pendamping','Tim pendamping']]],
 admin:['Admin',[['persetujuan','Kelola akses'],['surel','Surel & OTP'],['pengaturan','Pengaturan']]],
 saya:['Profil saya',[['profilsaya','Profil saya']]],
 isi:['Isi data',[['isi360','Langkah pengisian']]]
};
const GZ={admin:[['cekadime','Cek ADIME'],['inGizi','Input nutrisionis'],['masuk','Data masuk'],['program','Kesimpulan & program'],['tim','Dasbor tim'],['banding','Perbandingan'],['profil','Profil gizi'],['ringkas','Ringkasan'],['adime','ADIME'],['ekspor','Ekspor']],
 pelatih:[['tim','Dasbor tim'],['inPelatih','Input pelatih'],['masuk','Data masuk'],['program','Kesimpulan & program']],
 psikolog:[['tim','Dasbor tim'],['program','Kesimpulan & program']],fisio:[['tim','Dasbor tim'],['program','Kesimpulan & program']],
 atlet:[['profil','Dasbor gizi saya'],['inAtlet','Isi data gizi'],['kiriman','Kiriman & umpan balik'],['progsaya','Program gizi saya']]};
GZ.gizi=GZ.admin;
function secsFor(r){
 const g=GZ[r]||[],m=typeof MT_VIEWS!=='undefined'?(MT_VIEWS[r]||[]):[],c=typeof CD_VIEWS!=='undefined'?(CD_VIEWS[r]||[]):[];
 if(r==='atlet')return [['beranda',[['beranda','Profil 360 saya']]],['isi',[['isi360','Langkah pengisian']]],['gizi',g],['mental',m],['cedera',c],['latihan',[['latihan','Program latihan']]],['tim',[['pendamping','Tim pendamping']]],['saya',[['profilsaya','Profil saya']]]];
 if(offices.includes(r)||r==='pengurus')return ['beranda','atlet','ukm','latihan','saya'].map(s=>[s,s==='beranda'?[['beranda','Beranda']]:s==='atlet'?[['direktori','Direktori atlet'],['a360','Profil atlet']]:SEC[s][1]]);
 if(r==='tunggu')return [['saya',[['profilsaya','Profil saya']]]];
 const L=[['beranda',r==='admin'?SEC.beranda[1]:[['beranda','Beranda']]],['atlet',SEC.atlet[1]],['ukm',SEC.ukm[1]],['gizi',g],['mental',m],['cedera',c],['latihan',SEC.latihan[1]],['tim',SEC.tim[1]]];
 if(r==='admin'&&mainAdmin())L.push(['admin',useServer?[SEC.admin[1][0]]:SEC.admin[1]]);L.push(['saya',SEC.saya[1]]);return L.filter(x=>x[1].length);
}
const secOf=v=>{for(const [s,l] of secsFor(S.role))if(l.some(x=>x[0]===v))return s;return null};
function canView(v){return !!secOf(v)}
function go(v){if(v==='isi')v=S.role==='atlet'?'inAtlet':S.role==='pelatih'?'inPelatih':'inGizi';if(v==='saya')v=S.role==='atlet'?'beranda':'profil';if(v!==S.view){rememberTeam(v);S.draft=null;S.edit=null;S.latEdit=null;S.mtf=null;S.mtDone=null;S.mtRes=null;S.cdDirty=false;S.cdDone=null;if(v!=='ukm')S.ukmOpen=null}S.view=v;render();window.scrollTo({top:0})}
function nav(){
 const secs=secsFor(S.role),cs=secOf(S.view)||secs[0][0];
 const badge=s=>{if(s==='gizi'&&staff()&&S.role!=='psikolog'&&S.role!=='fisio'){const n=vis().reduce((t,a)=>t+unreadOf(a).length,0);return n?`<span class="badge">${n}</span>`:''}if(s==='mental'&&typeof mentalBadge==='function'){const n=mentalBadge();return n?`<span class="badge">${n}</span>`:''}if(s==='cedera'&&typeof cederaBadge==='function'){const n=cederaBadge();return n?`<span class="badge">${n}</span>`:''}if(s==='admin'){const n=pendingStaff().length;return n?`<span class="badge">${n}</span>`:''}if(s==='isi'){const n=onboard(meId()).left.length;return n?`<span class="badge">${n}</span>`:''}return ''};
 const detail=inDetail()&&vis().length;
 esaNav(secs,detail?'atlet':cs,badge);
 const sub=secs.find(x=>x[0]===cs)?.[1]||[];
 const bar=$('subnav');
 bar.hidden=false;
 if(detail)bar.innerHTML=detailNav();
 else if(cs==='gizi'&&staff())bar.innerHTML=teamNutritionNav();
 else {
   bar.hidden=sub.length<=1||cs==='beranda'||(cs==='atlet'&&!viewer());
   bar.innerHTML=bar.hidden?'':`<div class="wrap">${sub.map(([k,t])=>menuButton(k,t)).join('')}</div>`;
 }
}
function ctl(){
 const me=pr(meId())||{};const parts=[];
 if(staff()&&S.role!=='atlet'&&!['ukm','surel','persetujuan','pengaturan','profilsaya'].includes(S.view)){const ids=scopeIds();if(ids.length){const all=((S.role==='admin'||offices.includes(S.role)))||ids.length>1;if(!all&&S.club!==ids[0])S.club=ids[0];parts.push(`<label class="fld">UKM<select id="clubSel">${all?`<option value="">${(S.role==='admin'||offices.includes(S.role))?'Semua UKM':'Semua UKM saya'}</option>`:''}${ids.map(id=>`<option value="${esc(id)}" ${S.club===id?'selected':''}>${esc(clubName(id))}</option>`).join('')}</select></label>`)}}
 if(!useServer&&S.uid==='lokal-admin'&&S.real==='admin')parts.push(`<label class="fld">Lihat sebagai<select id="roleSel">${serverRoles.map(r=>`<option value="${r}" ${S.role===r?'selected':''}>${ROLES[r]}</option>`).join('')}</select></label>`);
 const nm=me.name||S.meName||'Anda';
 $('ctl').innerHTML=parts.join('')+esaSearchKey()+`<button class="me" data-view="${S.role==='tunggu'?'profilsaya':'profilsaya'}" title="Profil saya">${avatar(me.uid?me:{name:S.meName||'Admin'},38)}<span><b>${esc(nm)}</b><small><i class="rl" aria-hidden="true"></i>${S.real==='tunggu'?'Menunggu persetujuan':ROLES[S.role]||''}</small></span></button>`;
}
function picker(header=false){if(!staff()||(!header&&inDetail()))return '';const list=vis();return `<label class="sr" for="pick">Atlet</label><select id="pick">${list.map(a=>`<option value="${esc(a.id)}" ${a.id===(cur()||{}).id?'selected':''}>${esc(a.name||'Tanpa nama')}${S.club?'':' · '+esc(clubName(a.club))}</option>`).join('')}</select>`}
const VR={};
function render(){
 if(!S.ready)return;
 if(S.role==='pelatih')S.coach=true;
 if(S.real==='admin'&&S.role==='atlet'&&!isAth(pr(S.asAth)))S.asAth=athletesOf().sort(byName)[0]?.uid;
 if(S.club&&!scopeIds().includes(S.club))S.club='';
 const secs=secsFor(S.role);if(!canView(S.view))S.view=secs[0][1][0][0];
 if(S.role==='atlet'){const ob=onboard(meId());if(!ob.steps[0][2]&&S.view!=='profilsaya'){S.view='profilsaya'}}
 ctl();nav();dlist();
 const v=$('view');
 if(!S.ready){v.innerHTML='<div class="card empty"><p>Memuat data…</p></div>';return}
 const needAth=['cekadime','inGizi','masuk','program','tim','banding','profil','ringkas','adime','inPelatih','a360'].includes(S.view)||(typeof MT_NEEDS!=='undefined'&&MT_NEEDS.includes(S.view))||(typeof CD_NEEDS!=='undefined'&&CD_NEEDS.includes(S.view));
 if(staff()&&needAth&&!vis().length){v.innerHTML=`<div class="card empty"><h2>Belum ada atlet ${S.club?'di '+esc(clubName(S.club)):'yang Anda dampingi'}</h2><p class="hint">Atlet muncul di sini setelah membuat profil dan memilih UKM. ${S.role!=='admin'?'Pastikan UKM yang Anda dampingi sudah dipilih di Profil saya.':''}</p>${S.role==='admin'&&S.mode==='lokal'?'<button class="pri" data-esa="add">Tambah atlet</button>':''}</div>`;return}
 const fn=VR[S.view];if(fn)fn(v);else v.innerHTML='';
 if(S.role==='atlet'&&['inAtlet','mtIsi','cdIsi'].includes(S.view))v.insertAdjacentHTML('afterbegin','<button class="textKey returnSteps" data-view="isi360">← Semua kuesioner</button>');
 if(S.real==='admin'&&S.role!=='admin'){const atl=S.role==='atlet';v.insertAdjacentHTML('afterbegin',`<div class="preview">Pratinjau <b>${ROLES[S.role]}</b>${!atl&&!offices.includes(S.role)&&![...S.PR.values()].some(p=>p.role===S.role&&p.approved!==false)?` — <b>belum ada akun ${ROLES[S.role].toLowerCase()}</b>, jadi tampilan memakai data Anda sendiri. ${S.owner&&S.mode!=='lokal'?'Isi data contoh di Admin → Pengaturan untuk mencoba akun contoh.':''}`:''}${!atl&&[...S.PR.values()].some(p=>p.role===S.role&&p.approved!==false)?` sebagai <select aria-label="Pilih pendamping untuk pratinjau" id="asStaff" style="width:auto;min-height:34px;padding:4px 8px;font-size:14px">${[...S.PR.values()].filter(p=>p.role===S.role&&p.approved!==false).sort(byName).map(p=>`<option value="${esc(p.uid)}" ${p.uid===actUid()?'selected':''}>${esc(p.name)}${p.allUkm?' · semua UKM':' · '+esc((p.ukmList||[]).map(clubName).join(', '))}</option>`).join('')}</select>`:''}${atl?` sebagai <select aria-label="Pilih atlet untuk pratinjau" id="asAth" style="width:auto;min-height:34px;padding:4px 8px;font-size:14px">${athletesOf().sort(byName).map(p=>`<option value="${esc(p.uid)}" ${p.uid===S.asAth?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`:''}<small>${S.mode==='lokal'?'Demo · perubahan disimpan di peramban ini.':'Perubahan tersimpan di akun yang dipilih.'}</small><button class="sm" data-esa="exit">Kembali ke Admin</button></div>`)}
}
Object.assign(VR,{cekadime:rCekAdime,masuk:rMasuk,tim:rTim,banding:rBanding,profil:rProfil,ringkas:rRingkas,adime:rAdime,inAtlet:rInAtlet,inPelatih:rInPelatih,inGizi:rInGizi,program:rProgram,progsaya:rProgSaya,kiriman:rKiriman,
 ekspor:v=>{rEkspor(v);if(typeof driveCard==='function'){const b=v.querySelector('.bar');b?b.insertAdjacentHTML('afterend',driveCard()):v.insertAdjacentHTML('afterbegin',driveCard())}}});
const busy=()=>{const ae=document.activeElement;return ae&&ae.closest&&ae.closest('main')&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)};
let pendR=false;document.addEventListener('focusout',()=>setTimeout(()=>{if(pendR&&!busy()){pendR=false;render()}},60));
const soft=()=>{if(busy()||S.draft||S.edit||S.latEdit||S.mtf||S.cdDirty){pendR=true;nav();if(S.view==='profilsaya'&&typeof otpRefresh==='function')otpRefresh();return}render()};
function actUid(){if(!(S.real==='admin'&&STAFF.includes(S.role)))return S.uid;S.asStaff=S.asStaff||{};let u=S.asStaff[S.role];if(!u||pr(u).role!==S.role||!pr(u).approved){const f=[...S.PR.values()].filter(p=>p.role===S.role&&p.approved!==false).sort(byName)[0];u=S.asStaff[S.role]=f?f.uid:null}return u}
const meId=()=>S.role==='atlet'?(S.real==='atlet'?S.uid:S.asAth):actUid();
