'use strict';
/* ================= state & storage ================= */
const S={mode:'lokal',role:'admin',real:'admin',uid:null,meName:'',A:new Map(),C:new Map(),K:new Map(),P:new Map(),D:new Map(),club:'',cur:null,view:'',tab:'asesmen',coach:false,filter:'',kat:'',sport:'',draft:null,form:'harian',ready:false,bf:'semua',bsort:'prioritas',open:new Set(),ib:{st:'baru',t:'',a:'',more:0},showRefs:false,pend:new Set(),fail:new Set(),reg:null,oldDocs:null,M:new Map(),teamOpen:false};
let db=null,user=null,dl=null;
const LKEY='adime-atlet-v3',LOLD='adime-atlet-v2';
const byName=(a,b)=>String(a.name||'').localeCompare(String(b.name||''));
function saveLocal(){if(S.mode!=='lokal')return;try{localStorage.setItem(LKEY,JSON.stringify({A:[...S.A.values()],C:Object.fromEntries(S.C),K:[...S.K.values()],M:[...S.M.values()]}))}catch(e){}}
const tW=new Map();
function saveRec(a){a.updatedAt=Date.now();S.AD.set(a.id,a);saveLocal();if(!db||S.mode==='lokal')return;clearTimeout(tW.get(a.id));tW.set(a.id,setTimeout(()=>{tW.delete(a.id);db.doc('atlet/'+a.id).set(clone(a)).catch(()=>toast('Gagal menyimpan data atlet ke server'))},600))}
function saveCk(key,pid){saveLocal();if(!db||S.mode==='lokal')return;const items=(S.C.get(key)||[]).slice(-600);const a=S.A.get(key)||S.D.get(key)||{};if(pid)S.pend.add(pid);
 db.doc('cek/'+key).set({items,club:a.club||'',updatedAt:Date.now()}).then(()=>{if(pid){S.pend.delete(pid);S.fail.delete(pid);if(S.view==='kiriman')render()}}).catch(()=>{toast('Gagal mengirim; periksa koneksi lalu coba lagi');if(pid){S.pend.delete(pid);S.fail.add(pid);if(S.view==='kiriman')render()}})}
function saveClub(k){k.updatedAt=Date.now();saveLocal();if(db&&S.mode!=='lokal')db.doc('ukm/'+k.id).set(clone(k)).catch(()=>toast('Gagal menyimpan UKM'))}
function delClub(id){S.K.delete(id);saveLocal();if(db&&S.mode!=='lokal')db.doc('ukm/'+id).delete().catch(()=>{})}
function savePeran(id,p){S.P.set(id,p);if(db&&S.mode!=='lokal')db.doc('peran/'+id).set(clone(p)).catch(()=>toast('Gagal menyimpan peran'))}
function delPeran(id){S.P.delete(id);if(db&&S.mode!=='lokal')db.doc('peran/'+id).delete().catch(()=>{})}
function saveKomen(m){S.M.set(m.id,m);saveLocal();if(db&&S.mode!=='lokal')db.doc('komen/'+m.id).set(clone(m)).catch(()=>toast('Gagal mengirim komentar'))}
function delKomen(id){S.M.delete(id);saveLocal();if(db&&S.mode!=='lokal')db.doc('komen/'+id).delete().catch(()=>{})}
function delDaftar(id){S.D.delete(id);if(db&&S.mode!=='lokal')db.doc('daftar/'+id).delete().catch(()=>{})}

/* ================= scope: clubs & athletes ================= */
const clubName=id=>S.K.get(id)?.name||(id?'UKM tidak dikenal':'Tanpa UKM');
function scopeIds(){
 const all=[...S.K.values()].sort(byName).map(k=>k.id);
 if(S.role==='admin'||offices.includes(S.role))return all;
 const p=S.PR.get(meId())||{};
 if(S.role==='atlet')return all.filter(k=>k===p.ukm);
 if(p.role!==S.role||!p.approved)return [];
 return p.allUkm?all:all.filter(k=>p.ukmList?.includes(k));
}
function inScope(a){
 if(S.role==='atlet')return a.id===meId();
 return (!S.club||a.club===S.club)&&(S.role==='admin'||offices.includes(S.role)||scopeIds().includes(a.club));
}
const vis=()=>[...S.A.values()].filter(inScope).sort(byName);
function cur(){const a=S.A.get(S.cur);if(a&&inScope(a))return a;const f=vis()[0];S.cur=f?f.id:null;return f}
const athId=()=>S.role==='atlet'?(S.real==='atlet'?S.uid:S.asAth):(cur()||{}).id;
const staff=()=>S.role==='admin'||offices.includes(S.role)||STAFF.includes(S.role);
const isUnread=(a,i)=>!(a.rev&&a.rev[i.id])&&(typeOf(i)!=='harian'||dayDiff(i.d,today())<=2);
const unreadOf=a=>(S.C.get(a.id)||[]).filter(i=>isUnread(a,i));
function caborOptions(){const s=new Set(CABOR.map(c=>c[0]));[...S.K.values()].forEach(k=>(k.cabors||[]).forEach(x=>s.add(x)));return [...s]}
function dlist(){const el=$('caborList');const o=caborOptions();if(el.dataset.n!==String(o.length)){el.innerHTML=o.map(x=>`<option value="${esc(x)}"></option>`).join('');el.dataset.n=o.length}}
function addCabor(club,name){const k=S.K.get(club);name=tx(name);if(!k||!name)return false;k.cabors=k.cabors||[];if(isKnownCabor(name,club))return false;k.cabors.push(name);saveClub(k);return true}

/* ================= navigation ================= */
const VG=[['cekadime','Cek ADIME'],['inGizi','Input nutrisionis'],['masuk','Data masuk'],['program','Kesimpulan & program'],['tim','Dasbor tim'],['banding','Perbandingan'],['profil','Profil atlet'],['ringkas','Ringkasan'],['adime','ADIME'],['ekspor','Ekspor']];
const FT_ATL=['harian','makan','keringat','mingguan','tubuh','suplemen'],FT_PEL=['latihan','performa','observasi','harian','keringat','tubuh','suplemen'],FT_ALL=['tubuh','keringat','suplemen','makan','harian','mingguan','latihan','performa','observasi'];
function picker(){if(!staff())return '';const list=vis();return `<label class="sr" for="pick">Atlet</label><select id="pick">${list.map(a=>`<option value="${esc(a.id)}" ${a.id===(cur()||{}).id?'selected':''}>${esc(a.name||'Tanpa nama')}${S.club?'':' · '+esc(clubName(a.club))}</option>`).join('')}</select>${!useServer&&S.role!=='pelatih'?'<button class="ghost" id="btnNew">+ Atlet baru</button>':''}`}
/* ================= ADIME CHECK DASHBOARD ================= */
function rCekAdime(v){
 const all=vis().map(a=>({a,...adimeChecks(a),k:ckStats(a,S.C.get(a.id)),un:unreadOf(a).length}));
 const kats=[...new Set(all.map(r=>katOf(r.a.sport)))];
 const q=S.filter.toLowerCase();
 const rows=all.filter(r=>(!S.kat||katOf(r.a.sport)===S.kat)&&(!q||String(r.a.name).toLowerCase().includes(q)||String(r.a.sport||'').toLowerCase().includes(q)));
 const N=rows.length,full=rows.filter(r=>!r.open.length).length,urgent=rows.filter(r=>r.crit).length,late=rows.filter(r=>r.late>0).length,soon=rows.filter(r=>r.late<=0&&r.late>-7).length,rfN=rows.filter(r=>r.c.rf.length).length,unN=rows.reduce((t,r)=>t+r.un,0);
 const avgP=N?rows.reduce((t,r)=>t+r.pct,0)/N:0,C=2*Math.PI*70;
 const stepStat=STP.map(([k,n,tab])=>{const c=['ok','warn','miss'].map(s=>rows.filter(r=>r.st[k]===s).length);const codes={};rows.forEach(r=>{new Set(r.open.filter(x=>x.step===k).map(x=>x.code)).forEach(cd=>codes[cd]=(codes[cd]||0)+1)});const top=Object.entries(codes).sort((x,y)=>y[1]-x[1])[0];return {k,n,tab,c,top,st:c[2]?'miss':c[1]?'warn':'ok'}});
 const filt={semua:r=>true,belum:r=>r.open.length,wajib:r=>r.crit,pantau:r=>r.late>-7};
 const sorts={prioritas:(x,y)=>y.crit-x.crit||y.open.length-x.open.length||y.c.lv-x.c.lv||byName(x.a,y.a),nama:(x,y)=>byName(x.a,y.a),lengkap:(x,y)=>x.pct-y.pct||byName(x.a,y.a),level:(x,y)=>y.c.lv-x.c.lv||byName(x.a,y.a),jadwal:(x,y)=>String(x.c.next).localeCompare(String(y.c.next))};
 const shown=rows.filter(filt[S.bf]||filt.semua).sort(sorts[S.bsort]||sorts.prioritas);
 const sp={};rows.forEach(r=>{const s=tx(r.a.sport)||'Belum diisi';(sp[s]=sp[s]||[]).push(r)});
 const issues=rows.flatMap(r=>r.open.map(x=>({...x,r})));const so=k=>STP.findIndex(s=>s[0]===k);
 const grp=sev=>issues.filter(x=>x.sev===sev).sort((x,y)=>y.r.c.lv-x.r.c.lv||so(x.step)-so(y.step)||byName(x.r.a,y.r.a));
 const iRow=x=>`<div class="tdo ck-${x.sev===2?'miss':'warn'}"><span class="ic" aria-hidden="true">${x.sev===2?'✕':'!'}</span><div class="tt"><b><span class="stg">${stN(x.step)}</span>${esc(x.r.a.name||'Tanpa nama')} ${chip(x.r.c.lv)}</b><span>${esc(x.text)}</span></div><button class="ghost sm" data-fix="${esc(x.r.a.id)}|${x.tab}">Perbaiki</button></div>`;
 const detail=r=>`<tr class="det"><td colspan="8"><div class="detg">${STP.map(([k,n])=>`<div><h5>${stN(k)} · ${n}</h5><ul>${r.L.filter(x=>x.step===k).map(x=>`<li><span class="ic ck-${x.ok?'ok':x.sev===2?'miss':'warn'}" aria-hidden="true">${x.ok?'✓':x.sev===2?'✕':'!'}</span><span>${esc(x.text)}</span></li>`).join('')}</ul></div>`).join('')}
  <div><h5>Ringkas</h5><dl><dt>UKM</dt><dd>${esc(clubName(r.a.club))}</dd><dt>Cabor</dt><dd>${esc(r.a.sport||'–')}${r.a.nomor?' · '+esc(r.a.nomor):''}</dd><dt>Kategori</dt><dd>${esc(katName(katOf(r.a.sport)))}</dd><dt>Asesmen</dt><dd>${fmtD(r.a.date)}</dd><dt>Kunjungan tersimpan</dt><dd>${fmtD(r.lastV)}</dd><dt>Check-in</dt><dd>${r.k.last?fmtS(r.k.last.d):'–'} · ${r.k.n7}/7 hari</dd><dt>Belum dibaca</dt><dd>${r.un} kiriman</dd><dt>Red flag</dt><dd style="color:${r.c.rf.length?'var(--l4)':''}">${esc(r.c.rf.join('; ')||'tidak ada')}</dd></dl>
  <div class="row"><button class="pri sm" data-fix="${esc(r.a.id)}|${(r.open[0]||{}).tab||'asesmen'}">Buka ADIME</button><button class="ghost sm" data-open="${esc(r.a.id)}">Profil</button>${r.un?`<button class="ghost sm" data-ibatlet="${esc(r.a.id)}">Data masuk</button>`:''}</div></div></div></td></tr>`;
 v.innerHTML=`<div class="bar"><label class="sr" for="fKat">Kategori</label><select id="fKat"><option value="">Semua kategori cabor</option>${KAT.filter(([k])=>kats.includes(k)).map(([k,n])=>`<option value="${k}" ${S.kat===k?'selected':''}>${esc(n)}</option>`).join('')}</select><label class="sr" for="fQ">Cari</label><input id="fQ" placeholder="Cari nama atau cabor" value="${esc(S.filter)}" style="max-width:240px">${!useServer&&S.role!=='pelatih'?'<button class="ghost" id="btnNew">+ Atlet baru</button>':''}</div>
 <p class="lead">${full} dari ${N} catatan ADIME ${esc(S.club?clubName(S.club):'')} lengkap${urgent?`; ${urgent} atlet punya langkah yang wajib diperbaiki`:''}${late?`, ${late} jadwal pantau terlewat`:''}.</p>
 <div class="sumband"><div class="card ringc" style="margin:0"><div class="ring" role="img" aria-label="Rata-rata kelengkapan ${f1(avgP,0)} persen"><svg viewBox="0 0 168 168"><circle cx="84" cy="84" r="70" fill="none" stroke="var(--line)" stroke-width="14"/><circle cx="84" cy="84" r="70" fill="none" stroke="var(--l${pcol(avgP)})" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(avgP/100*C).toFixed(1)} ${C.toFixed(1)}"/></svg><b>${f1(avgP,0)}%</b></div><p><b>Rata-rata kelengkapan ADIME</b></p><p class="hint" style="margin:0">${full} lengkap · ${N-full} belum · ${N} atlet</p></div>
  <div class="steps">${stepStat.map(s=>`<div class="stc ck-${s.st}"><h4>${stN(s.k)} · ${s.n}<span>${s.c[0]}/${N}</span></h4><div class="big">${f1(N?s.c[0]/N*100:0,0)}<small>% lengkap</small></div><div class="dist">${s.c.map((n,i)=>n?`<i style="width:${n/N*100}%;background:var(--l${[1,2,4][i]})"></i>`:'').join('')}</div><div class="cnt"><span><b>${s.c[0]}</b> lengkap</span><span><b>${s.c[1]}</b> perlu dilengkapi</span><span><b>${s.c[2]}</b> wajib diperbaiki</span></div><div class="top1">${s.top?`Paling sering: <b>${esc(CODE[s.top[0]])}</b> (${s.top[1]} atlet)`:'Tidak ada masalah di langkah ini.'}</div></div>`).join('')}</div></div>
 <div class="kpis"><div class="kpi"><div class="t">Wajib diperbaiki</div><div class="n" style="color:${urgent?'var(--l4)':''}">${urgent}<small>atlet</small></div><div class="s">ada langkah bertanda ✕</div></div><div class="kpi"><div class="t">Jadwal pantau</div><div class="n" style="color:${late?'var(--l3)':''}">${late}<small>terlewat</small></div><div class="s">${soon} atlet jatuh tempo ≤7 hari</div></div><div class="kpi"><div class="t">Red flag aktif</div><div class="n" style="color:${rfN?'var(--l4)':''}">${rfN}<small>atlet</small></div><div class="s">perlu rujukan dokter olahraga</div></div><div class="kpi"><div class="t">Data masuk belum dibaca</div><div class="n" style="color:${unN?'var(--l3)':''}">${unN}</div><div class="s"><button class="ghost sm" data-view="masuk">Buka data masuk</button></div></div></div>
 <div class="card"><h3>Kelengkapan per cabang olahraga</h3><p class="hint">Dikelompokkan dari cabor tiap atlet; kategori menentukan risiko gizi khas cabor.</p><div class="scroll"><table class="stack"><thead><tr><th>Cabor</th><th>Kategori</th><th class="r">Atlet</th><th>Sebaran level</th><th class="r">Lengkap</th><th>Rata-rata kelengkapan</th><th class="r">Wajib diperbaiki</th></tr></thead><tbody>${Object.entries(sp).sort((x,y)=>avg(x[1].map(r=>r.pct))-avg(y[1].map(r=>r.pct))).map(([s,rs])=>{const p=avg(rs.map(r=>r.pct));return `<tr><td data-l="Cabor"><b>${esc(s)}</b></td><td data-l="Kategori"><span class="tag">${esc(katName(katOf(s)))}</span></td><td data-l="Atlet" class="r">${rs.length}</td><td data-l="Level">${lvMini([1,2,3,4].map(l=>rs.filter(r=>r.c.lv===l).length))}</td><td data-l="Lengkap" class="r">${rs.filter(r=>!r.open.length).length}/${rs.length}</td><td data-l="Kelengkapan"><span class="pct">${f1(p,0)}%</span><div class="pbar"><i style="width:${p}%;background:var(--l${pcol(p)})"></i></div></td><td data-l="Wajib" class="r">${rs.filter(r=>r.crit).length}</td></tr>`}).join('')}</tbody></table></div></div>
 <div class="card"><div class="chead"><div><h3>Papan pengecekan ADIME</h3><p class="hint">Satu baris per atlet, satu kolom per langkah. Klik sel untuk membuka langkah itu di formulir ADIME, atau “Detail” untuk melihat semua butir cek.</p></div><div class="row" style="margin:0"><div class="seg" role="group" aria-label="Saring">${[['semua','Semua'],['belum','Belum lengkap'],['wajib','Wajib diperbaiki'],['pantau','Pantau ≤7 hari']].map(([k,t])=>`<button data-bf="${k}" aria-pressed="${S.bf===k}">${t}</button>`).join('')}</div><label class="sr" for="bsort">Urutkan</label><select id="bsort" style="width:auto">${[['prioritas','Urut: prioritas'],['nama','Urut: nama'],['lengkap','Urut: kelengkapan terendah'],['level','Urut: level tertinggi'],['jadwal','Urut: jadwal pantau']].map(([k,t])=>`<option value="${k}" ${S.bsort===k?'selected':''}>${t}</option>`).join('')}</select></div></div>
  <div class="scroll"><table class="stack board"><thead><tr><th>Atlet</th><th>Level</th>${STP.map(([k,n])=>`<th>${stN(k)} · ${n}</th>`).join('')}<th>Kelengkapan</th><th></th></tr></thead><tbody>
  ${shown.map(r=>{const ok=r.L.filter(x=>x.ok).length,o=S.open.has(r.a.id);return `<tr><td data-l="Atlet"><a href="#" class="nm" data-open="${esc(r.a.id)}">${esc(r.a.name||'Tanpa nama')}</a><div class="hint" style="margin:2px 0 0">${esc(r.a.sport||'–')}${S.club?'':' · '+esc(clubName(r.a.club))}</div></td><td data-l="Level">${chip(r.c.lv)}</td>${STP.map(([k,n,tab])=>`<td data-l="${stN(k)} · ${n}">${stpBtn(r,k,`data-fix="${esc(r.a.id)}|${tab}"`)}</td>`).join('')}<td data-l="Kelengkapan"><span class="pct">${f1(r.pct,0)}%</span> <span class="hint">${ok}/${r.L.length} cek</span><div class="pbar"><i style="width:${r.pct}%;background:var(--l${pcol(r.pct)})"></i></div></td><td><button class="ghost exp" data-exp="${esc(r.a.id)}" aria-expanded="${o}">${o?'Tutup':'Detail'}</button></td></tr>${o?detail(r):''}`}).join('')||'<tr><td colspan="8">Tidak ada atlet yang cocok dengan saringan ini.</td></tr>'}
  </tbody></table></div><div class="leg3">${['ok','warn','miss'].map(s=>`<span class="ck-${s}"><span class="ic" aria-hidden="true">${STL[s][0]}</span>${STL[s][1]}</span>`).join('')}</div></div>
 <div class="card"><h3>Daftar tugas pengecekan</h3><p class="hint">${issues.length?`${issues.length} hal belum selesai pada ${rows.filter(r=>r.open.length).length} atlet.`:'Tidak ada tugas terbuka.'}</p><div class="todo">${grp(2).length?`<h4>Wajib diperbaiki (${grp(2).length})</h4>${grp(2).map(iRow).join('')}`:''}${grp(1).length?`<h4>Perlu dilengkapi (${grp(1).length})</h4>${grp(1).map(iRow).join('')}`:''}</div></div>
 <div class="card"><h3>Skor domain asesmen A1–A7</h3><p class="hint">0 normal sampai 3 berat. Sel abu-abu berisi “–” berarti data domain itu belum diisi.</p><div class="scroll"><table class="mtx"><thead><tr><th>Atlet</th>${DOM.map(([d,t])=>`<th title="${esc(t)}">${d}<div style="font-weight:500;font-size:11px">${esc(t)}</div></th>`).join('')}<th>Total</th><th>Level A</th></tr></thead><tbody>${shown.map(r=>`<tr><th scope="row"><a href="#" class="nm" data-open="${esc(r.a.id)}">${esc(r.a.name||'Tanpa nama')}</a></th>${r.c.s.map(s=>`<td class="mx" style="--c:var(--l${s==null?0:s+1})">${s??'–'}</td>`).join('')}<td class="mx" style="--c:var(--l0)">${r.c.total}/21</td><td>${chip(r.c.lA)}</td></tr>`).join('')}</tbody></table></div></div>`;
}

/* ================= DATA MASUK (inbox for dietitian / coach) ================= */
const byL={atlet:'atlet',pelatih:'pelatih',gizi:'nutrisionis',psikolog:'psikolog',fisio:'fisioterapis',admin:'admin'};
function msgHTML(a,i,staffView){
 const t=typeOf(i),[n,tot]=filled(i),rv=(a.rev||{})[i.id],un=isUnread(a,i),F=itemFlags(i),hide=S.coach?['period','cycle','cycleReg']:[];
 const fl=fieldsOf(i).filter(([k])=>!hide.includes(k));
 const fx=t==='suplemen'?supTable(null,supAnalyze(i.rows||[],a)):t==='keringat'?(()=>{const s=sweatOf(i);return s.pct==null?'':`<div class="fields"><div><dt>Kehilangan BB (dihitung)</dt><dd>${f1(s.pct)} %</dd></div><div><dt>Laju keringat (dihitung)</dt><dd>${f1(s.rate,2)} L/jam</dd></div><div><dt>Target minum saat latihan</dt><dd>${s.rate!=null?f1(s.rate*800,0)+'–'+f1(s.rate*1000,0)+' mL/jam':'–'}</dd></div></div>`})():'';
 const mx=Math.max(0,...F.map(f=>f[0]));
 return `<div class="msg ${staffView&&un?'unread':''}" style="--c:var(--l${mx||1})"><div class="mh"><div><h4>${esc(FT[t].l)}${staffView?' · '+esc(a.name||'Tanpa nama'):''}</h4><div class="meta">Data tanggal ${fmtD(i.d)} · dikirim ${fmtT(i.ts)} oleh ${esc(byL[i.by]||i.by||'atlet')}${staffView&&!S.club?' · '+esc(clubName(a.club)):''}</div></div><div style="text-align:right"><div class="recv ${n<tot?'part':''}">✓ Diterima utuh · ${n}/${tot} kolom terisi</div>${staffView?(un?'<span class="tag or">Belum dibaca</span>':`<span class="tag">Dibaca ${rv?esc(rv.by||'')+' '+fmtT(rv.at):'(arsip)'}</span>`):''}</div></div>
 ${F.length?`<div class="flags">${F.map(f=>`<span style="--c:var(--l${f[0]})">${esc(f[1])}</span>`).join('')}</div>`:''}
 <dl class="fields">${fl.map(([k,l,u])=>{const v=showVal(i,k);return `<div class="${v===''?'emp':''}"><dt>${esc(l)}${u&&!/^\d|skala/.test(u)?' ('+esc(u)+')':''}</dt><dd>${v===''?'–':esc(v)}</dd></div>`}).join('')}</dl>${fx}
 ${rv&&rv.note?`<div class="note"><b>Umpan balik ${esc(rv.by||'')} · ${fmtT(rv.nat||rv.at)}</b>${esc(rv.note)}</div>`:''}
 ${staffView&&S.A.has(a.id)?`<div class="fb"><div class="f"><label for="fbt-${esc(i.id)}" class="sr">Umpan balik</label><textarea id="fbt-${esc(i.id)}" rows="2" placeholder="Tulis umpan balik untuk atlet (opsional)">${esc(rv&&rv.note||'')}</textarea></div><div class="row" style="margin:0">${un?`<button class="ghost sm" data-read="${esc(a.id)}|${esc(i.id)}">Tandai dibaca</button>`:''}<button class="pri sm" data-fb="${esc(a.id)}|${esc(i.id)}">Kirim umpan balik</button>${S.role!=='pelatih'&&['keringat','tubuh','mingguan','suplemen'].includes(t)?`<button class="ghost sm" data-use="${esc(a.id)}|${esc(i.id)}">${rv&&rv.used?'Dipakai di asesmen ✓':'Pakai di asesmen'}</button>`:''}</div></div>`:''}</div>`;
}
function rMasuk(v){
 const as=vis(),t=today();
 const list=as.flatMap(a=>(S.C.get(a.id)||[]).map(i=>({a,i})));
 const rowsA=as.map(a=>{const items=S.C.get(a.id)||[],k=ckStats(a,items),r14=items.filter(i=>dayDiff(i.d,t)<=14&&dayDiff(i.d,t)>=0);const sw=items.filter(i=>typeOf(i)==='keringat').sort((x,y)=>x.d<y.d?-1:1).at(-1);return {a,k,un:unreadOf(a).length,cnt:Object.fromEntries(Object.keys(FT).map(x=>[x,r14.filter(i=>typeOf(i)===x).length])),sw:sw?sweatOf(sw).pct:null,lastTs:Math.max(0,...items.map(i=>i.ts||0))}});
 const unN=rowsA.reduce((x,r)=>x+r.un,0),wk=list.filter(x=>dayDiff(x.i.d,t)<7&&dayDiff(x.i.d,t)>=0).length,quiet=rowsA.filter(r=>!r.k.last||dayDiff(r.k.last.d,t)>=3).length,comp=avg(rowsA.map(r=>Math.min(100,r.k.n7/7*100)));
 const last=Math.max(0,...rowsA.map(r=>r.lastTs));
 let L=list.filter(({a,i})=>(!S.ib.t||typeOf(i)===S.ib.t)&&(!S.ib.a||a.id===S.ib.a));
 if(S.ib.st==='baru')L=L.filter(({a,i})=>isUnread(a,i));else if(S.ib.st==='dibaca')L=L.filter(({a,i})=>a.rev&&a.rev[i.id]);else L=L.filter(({i})=>dayDiff(i.d,t)<=60);
 L.sort((x,y)=>(y.i.ts||0)-(x.i.ts||0));const lim=30+S.ib.more;
 const cell=(v,l,txt)=>`<td class="mx" style="--c:var(--l${v==null?0:l})">${v==null?'–':txt}</td>`;
 const finds=[];rowsA.forEach(r=>{r.k.sig.filter(s=>s[0]>=3).forEach(s=>finds.push([s[0],r.a,s[1]]));if(r.sw!=null&&r.sw>=2)finds.push([3,r.a,`Uji keringat terakhir: kehilangan BB ${f1(r.sw)}%`]);(S.C.get(r.a.id)||[]).filter(i=>typeOf(i)==='mingguan'&&dayDiff(i.d,t)<=14).forEach(i=>itemFlags(i).filter(f=>f[0]>=3&&!(S.coach&&/haid/i.test(f[1]))).forEach(f=>finds.push([f[0],r.a,'Laporan mingguan: '+f[1]])))});finds.sort((x,y)=>y[0]-x[0]);
 const ids=scopeIds();const regN=[...S.D.values()].filter(d=>S.club?d.club===S.club:ids.includes(d.club)).length;
 v.innerHTML=`<p class="lead" style="margin-top:18px">${unN?`${unN} kiriman belum dibaca dari ${rowsA.filter(r=>r.un).length} atlet`:'Semua kiriman sudah dibaca'}${last?`; terakhir masuk ${fmtT(last)}`:''}.</p>
 <div class="kpis"><div class="kpi"><div class="t">Belum dibaca</div><div class="n" style="color:${unN?'var(--l3)':''}">${unN}</div><div class="s">check-in 3 hari terakhir dan semua isian lain</div></div><div class="kpi"><div class="t">Kiriman 7 hari</div><div class="n">${wk}</div><div class="s">dari ${as.length} atlet</div></div><div class="kpi"><div class="t">Kepatuhan check-in</div><div class="n">${comp==null?'–':f1(comp,0)}<small>%</small></div><div class="s">rata-rata 7 hari terakhir</div></div><div class="kpi"><div class="t">Tidak mengirim ≥3 hari</div><div class="n" style="color:${quiet?'var(--l3)':''}">${quiet}<small>atlet</small></div><div class="s">perlu diingatkan</div></div></div>

 <div class="card"><h3>Analisis data kiriman atlet</h3><p class="hint">Dihitung dari semua yang dikirim atlet atau pelatih: check-in harian (wellness, berat, urine, tidur, beban latihan = menit × RPE), uji keringat dan laporan mingguan. ACWR = beban 7 hari ÷ rata-rata mingguan 28 hari.</p>
  <div class="scroll"><table class="mtx"><thead><tr><th>Atlet</th><th title="Check-in · makan · keringat · mingguan · tubuh, 14 hari">Kiriman 14 hr</th><th>Kepatuhan</th><th>Wellness 7 hr</th><th>ΔBB 4 mgg</th><th>Urine 7 hr</th><th>Tidur 7 hr</th><th>Beban 7 hr</th><th>ACWR</th><th>Keringat terakhir</th><th>Belum dibaca</th></tr></thead><tbody>${rowsA.map(r=>`<tr><th scope="row"><a href="#" class="nm" data-open="${esc(r.a.id)}">${esc(r.a.name)}</a><div class="hint" style="margin:0;font-weight:400">${esc(r.a.sport||'')}</div></th><td class="mx" style="--c:var(--l0)" title="harian · makan · keringat · mingguan · tubuh">${['harian','makan','keringat','mingguan','tubuh'].map(x=>r.cnt[x]).join(' · ')}</td>${cell(r.k.comp14,r.k.comp14>=70?1:r.k.comp14>=40?2:3,f1(r.k.comp14,0)+'%')}${cell(r.k.well7,r.k.well7>=70?1:r.k.well7>=50?2:r.k.well7>=35?3:4,f1(r.k.well7,0)+'%')}${cell(r.k.dwt,r.k.dwt>-2?1:r.k.dwt>-5?2:3,(r.k.dwt>0?'+':'')+f1(r.k.dwt)+'%')}${cell(r.k.urine7,r.k.urine7<=3?1:r.k.urine7<=4.5?2:3,f1(r.k.urine7))}${cell(r.k.sleep7,r.k.sleep7>=7?1:r.k.sleep7>=6?2:3,f1(r.k.sleep7)+' j')}${cell(r.k.load7||null,1,f1(r.k.load7,0)+' AU')}${cell(r.k.acwr,r.k.acwr>=0.8&&r.k.acwr<=1.3?1:r.k.acwr<=1.5?2:3,f1(r.k.acwr,2))}${cell(r.sw,r.sw<1?1:r.sw<2?2:r.sw<3?3:4,f1(r.sw)+'%')}<td class="mx" style="--c:var(--l${r.un?3:0})">${r.un?`<button class="ghost sm" data-ibatlet="${esc(r.a.id)}">${r.un}</button>`:'0'}</td></tr>`).join('')||'<tr><td colspan="11">Belum ada atlet.</td></tr>'}</tbody></table></div>
  ${finds.length?`<h4 style="font-size:15px;margin:16px 0 8px">Temuan otomatis dari kiriman</h4><ul class="kf">${finds.slice(0,12).map(f=>`<li>${chip(f[0])} <b>${esc(f[1].name)}</b>: ${esc(f[2])}</li>`).join('')}</ul>`:''}</div>
 <div class="card"><div class="chead"><div><h3>Kotak masuk</h3><p class="hint">Setiap kiriman ditampilkan utuh, persis seperti yang diisi atlet. Tandai dibaca atau kirim umpan balik; atlet melihat statusnya di menu “Kiriman & umpan balik”.</p></div>${unN?`<button class="ghost sm" id="readAll">Tandai semua yang tampil dibaca</button>`:''}</div>
  <div class="bar" style="margin-top:6px"><div class="seg" role="group" aria-label="Status">${[['baru','Belum dibaca'],['dibaca','Sudah dibaca'],['semua','Semua (60 hari)']].map(([k,t2])=>`<button data-ibst="${k}" aria-pressed="${S.ib.st===k}">${t2}</button>`).join('')}</div><label class="sr" for="ibT">Jenis</label><select id="ibT"><option value="">Semua jenis</option>${Object.entries(FT).map(([k,f])=>`<option value="${k}" ${S.ib.t===k?'selected':''}>${f.l}</option>`).join('')}</select><label class="sr" for="ibA">Atlet</label><select id="ibA"><option value="">Semua atlet</option>${as.map(a=>`<option value="${esc(a.id)}" ${S.ib.a===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select></div>
  <div class="inb">${L.slice(0,lim).map(({a,i})=>msgHTML(a,i,true)).join('')||'<p class="hint">Tidak ada kiriman untuk saringan ini.</p>'}</div>${L.length>lim?`<div class="row"><button class="ghost" id="ibMore">Tampilkan 30 lagi (${L.length-lim} tersisa)</button></div>`:''}</div>`;
}
function markRead(a,iid,note){a.rev=a.rev||{};const o=a.rev[iid]||{};a.rev[iid]={...o,st:'dibaca',at:o.at||Date.now(),by:ROLES[S.role]||'Staf',byId:S.uid||'',...(note!=null?{note,nat:Date.now()}:{})};}

/* ================= TEAM DASHBOARD ================= */
function spark(items){const w=sortCk(items).filter(i=>num(i.wt)!=null&&dayDiff(i.d,today())<=28);if(w.length<2)return '<span class="hint">–</span>';const ys=w.map(i=>num(i.wt)),lo=Math.min(...ys),hi=Math.max(...ys),r=hi-lo||1;const pts=w.map((i,k)=>`${(k/(w.length-1)*96+2).toFixed(1)},${(22-(num(i.wt)-lo)/r*18).toFixed(1)}`).join(' ');const ch=(ys.at(-1)-ys[0])/ys[0]*100;const lp=pts.split(' ').at(-1).split(',');return `<svg width="100" height="26" viewBox="0 0 100 26" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${lp[0]}" cy="${lp[1]}" r="2.5" fill="var(--ink)"/></svg> <span class="${ch<=-2?'dn':'fl'}" style="font-size:13px;font-weight:600">${ch>0?'+':''}${f1(ch)}%</span>`}
function rTim(v){
 const all=vis().map(a=>({a,c:calc(a),k:ckStats(a,S.C.get(a.id))}));
 const kats=[...new Set(all.map(r=>katOf(r.a.sport)))];const sports=[...new Set(all.filter(r=>!S.kat||katOf(r.a.sport)===S.kat).map(r=>r.a.sport).filter(Boolean))].sort();
 const q=S.filter.toLowerCase();const rows=all.filter(r=>(!S.kat||katOf(r.a.sport)===S.kat)&&(!S.sport||r.a.sport===S.sport)&&(!q||String(r.a.name).toLowerCase().includes(q)));
 rows.sort((x,y)=>y.c.lv-x.c.lv||(y.k.sig.length-x.k.sig.length)||String(x.c.next).localeCompare(String(y.c.next)));
 const cnt=[1,2,3,4].map(l=>rows.filter(r=>r.c.lv===l).length),need=cnt[2]+cnt[3];
 const due=rows.filter(r=>r.c.next<=addDays(today(),7)).length,sigN=rows.filter(r=>r.k.sig.some(s=>s[0]>=3)).length;
 const comp=rows.length?rows.reduce((t,r)=>t+Math.min(100,r.k.n7/7*100),0)/rows.length:0;
 v.innerHTML=`<div class="bar"><label class="sr" for="fKat">Kategori</label><select id="fKat"><option value="">Semua kategori</option>${KAT.filter(([k])=>kats.includes(k)).map(([k,n])=>`<option value="${k}" ${S.kat===k?'selected':''}>${esc(n)}</option>`).join('')}</select><label class="sr" for="fSport">Cabor</label><select id="fSport"><option value="">Semua cabor</option>${sports.map(s=>`<option ${S.sport===s?'selected':''}>${esc(s)}</option>`).join('')}</select><label class="sr" for="fQ">Cari</label><input id="fQ" placeholder="Cari nama atlet" value="${esc(S.filter)}" style="max-width:220px">${S.role!=='pelatih'?`<label class="cb" style="margin-left:auto"><input type="checkbox" id="coach" ${S.coach?'checked':''}> Tampilan pelatih</label>`:''}</div>
 <p class="lead">${need?`${need} dari ${rows.length} atlet butuh tindakan (Level 3–4)`:`Semua ${rows.length} atlet di Level 1–2`}${due?`, ${due} jadwal pantau dalam 7 hari`:''}.</p>
 <div class="kpis wide">
  <div class="kpi kdist"><div class="t">Distribusi level · ${rows.length} atlet</div><div class="lvrows">${[1,2,3,4].map(l=>{const n=cnt[l-1],pc=rows.length?n/rows.length*100:0;return `<div class="lvr"><span class="lvn"><i style="background:var(--l${l})"></i>L${l} ${LV[l].n}</span><span class="lvm">${LV[l].t}</span><span class="lvb"><i style="width:${pc}%;background:var(--l${l})"></i></span><b>${n}</b><span class="lvp">${f1(pc,0)}%</span></div>`}).join('')}</div></div>
  <div class="kpi"><div class="t">Kepatuhan check-in</div><div class="n">${f1(comp,0)}<small>%</small></div><div class="s">rata-rata 7 hari terakhir</div></div>
  <div class="kpi"><div class="t">Sinyal penting</div><div class="n" style="color:${sigN?'var(--l3)':''}">${sigN}<small>atlet</small></div><div class="s">perlu dicek dari check-in</div></div>
  <div class="kpi"><div class="t">Jadwal pantau</div><div class="n">${due}<small>atlet</small></div><div class="s">jatuh tempo dalam 7 hari</div></div>
 </div>
 <div class="card"><h3>Papan atlet</h3><p class="hint">Urut dari level tertinggi. Klik nama untuk membuka profil.</p><div class="scroll"><table class="stack"><thead><tr><th>Atlet</th><th>Level</th><th>Tren BB 28 hari</th><th class="r">Wellness 7 hari</th><th class="r">Beban 7 hari</th><th>Check-in terakhir</th><th>Sinyal</th><th>Pantau</th></tr></thead><tbody>
 ${rows.map(({a,c,k})=>`<tr><td data-l="Atlet"><a href="#" class="nm" data-open="${esc(a.id)}">${esc(a.name||'Tanpa nama')}</a><div class="hint" style="margin:2px 0 0">${esc(a.sport||'–')}${S.club?'':' · '+esc(clubName(a.club))}${a.uid?' · akun tertaut':''}</div></td><td data-l="Level">${chip(c.lv)}</td><td data-l="Tren BB">${spark(S.C.get(a.id))}</td><td data-l="Wellness" class="r">${k.well7==null?'–':f1(k.well7,0)+'%'}</td><td data-l="Beban" class="r">${k.load7?f1(k.load7,0)+' AU':'–'}${k.acwr!=null?`<div class="hint" style="margin:0">ACWR ${f1(k.acwr,2)}</div>`:''}</td><td data-l="Check-in">${k.last?fmtS(k.last.d):'–'}<div class="hint" style="margin:0">${k.n7}/7 hari</div></td><td data-l="Sinyal"><div class="sig">${k.sig.slice(0,2).map(s=>`<span class="s${s[0]}">${esc(s[1])}</span>`).join('')||'<span class="hint">–</span>'}</div></td><td data-l="Pantau" class="${c.next<=today()?'dn':''}">${fmtS(c.next)}</td></tr>`).join('')}
 </tbody></table></div></div>`;
}

/* ================= PROFILE ================= */
function delta(a,b,d=1,goodUp=null){if(a==null||b==null)return '<div class="d fl">–</div>';const x=a-b;const cls=goodUp==null||Math.abs(x)<1e-9?'fl':((x>0)===goodUp?'up':'dn');return `<div class="d ${cls}">${x>0?'+':''}${f1(x,d)} vs kunjungan lalu</div>`}
function feedbackList(a,n){const items=S.C.get(a.id)||[];const fb=items.filter(i=>a.rev&&a.rev[i.id]&&a.rev[i.id].note).sort((x,y)=>(a.rev[y.id].nat||a.rev[y.id].at)-(a.rev[x.id].nat||a.rev[x.id].at)).slice(0,n);
 return fb.map(i=>`<div class="note"><b>${esc(a.rev[i.id].by||'Nutrisionis')} · ${fmtT(a.rev[i.id].nat||a.rev[i.id].at)} · untuk ${esc(FT[typeOf(i)].l.toLowerCase())} ${fmtS(i.d)}</b>${esc(a.rev[i.id].note)}</div>`).join('')}
function rProfil(v){
 const athlete=S.role==='atlet';
 const a=athlete?S.A.get(athId()):cur();
 if(!a){v.innerHTML='';return}
 const c=calc(a),items=S.C.get(a.id)||[],k=ckStats(a,items),vis2=(a.visits||[]).slice().sort((x,y)=>x.d<y.d?-1:1),lv=vis2.at(-1)||{},pv=vis2.at(-2)||{};
 const med=!S.coach;
 const tiles=[
  ['BB terbaru',f1(k.wtLast??lv.wt),'kg',k.wtLast!=null&&k.wt28!=null?`<div class="d ${(k.dwt??0)<=-2?'dn':'fl'}">${k.wtLast-k.wt28>0?'+':''}${f1(k.wtLast-k.wt28)} kg / 4 minggu</div>`:delta(lv.wt,pv.wt)],
  ['Lemak tubuh',f1(lv.bf),'%',delta(lv.bf,pv.bf)],['Massa bebas lemak',f1(lv.ffm),'kg',delta(lv.ffm,pv.ffm,1,true)],
  ['Energy availability',f1(lv.ea),'kcal/kg FFM',delta(lv.ea,pv.ea,1,true)],
  ...(med?[['Feritin',f1(lv.ferr,0),'µg/L',delta(lv.ferr,pv.ferr,0,true)],['25(OH)D',f1(lv.vitd,0),'nmol/L',delta(lv.vitd,pv.vitd,0,true)]]:[]),
  ['Wellness 7 hari',k.well7==null?'–':f1(k.well7,0),'%',`<div class="d ${k.well7!=null&&k.well7<50?'dn':'fl'}">acuan ≥70%</div>`],['Beban latihan 7 hari',k.load7?f1(k.load7,0):'–','AU',`<div class="d ${k.acwr>1.5?'dn':'fl'}">ACWR ${f1(k.acwr,2)} · acuan 0,8–1,3</div>`],['Kepatuhan check-in',f1(k.comp14,0),'%',`<div class="d ${k.comp14<70?'dn':'fl'}">${k.n14} dari 14 hari</div>`]
 ];
 const rx=rxRows(a,c).filter(r=>/Energi \(EA 40|Karbohidrat|Protein|Minum saat|Cairan setelah/.test(r[0]));
 const fb=feedbackList(a,3);
 v.innerHTML=`${athlete?'':`<div class="bar">${picker()}<button class="ghost" data-view="isi">+ Isi data untuk atlet ini</button>${S.role!=='pelatih'?'<button class="ghost" data-view="ringkas">Ringkasan eksekutif</button><button class="ghost" data-view="adime">Buka ADIME</button>':''}${S.role!=='pelatih'?`<label class="cb" style="margin-left:auto"><input type="checkbox" id="coach" ${S.coach?'checked':''}> Tampilan pelatih</label>`:''}</div>`}
 <div class="phead" style="--lv:var(--l${c.lv});${athlete?'margin-top:18px':''}"><div><h2>${esc(a.name||'Tanpa nama')}</h2><div class="m">${esc([clubName(a.club),a.sport,a.nomor,a.comp,a.phase].filter(Boolean).join(' · '))}</div><div class="m"><span class="tag">${esc(katName(katOf(a.sport)))}</span> Kunjungan terakhir ${fmtD(lv.d)} · pantau berikutnya ${fmtD(c.next)}</div></div><div><div class="lvn">${c.lv}</div><div class="lvt">Level ${LV[c.lv].n} · ${LV[c.lv].t}</div></div></div>
 ${a.sample?'<p class="sample">Atlet contoh dengan data buatan, untuk memperlihatkan cara kerja dasbor.</p>':''}
 ${k.sig.length?`<div class="warn"><b>Sinyal dari check-in:</b> ${k.sig.filter(s=>med||!/haid/i.test(s[1])).map(s=>esc(s[1])).join(' · ')}</div>`:''}
 ${athlete&&fb?`<div class="card"><h3>Umpan balik terbaru dari nutrisionis</h3>${fb}<div class="row"><button class="ghost sm" data-view="kiriman">Semua kiriman & umpan balik</button></div></div>`:''}
 <div class="tiles">${tiles.map(([t,val,u,d])=>`<div class="tile"><div class="t">${t}</div><div class="v">${val} <small>${u}</small></div>${d}</div>`).join('')}</div>
 <div class="two">
  <div class="card"><h3>Berat badan harian</h3><p class="hint">Garis = check-in pagi, titik besar = pengukuran kunjungan${num(get(a,'tg.wlo'))?', pita = target':''}.</p><div class="fig" id="figW"><svg></svg></div></div>
  <div class="card"><h3>Wellness 28 hari</h3><p class="hint">Hijau = baik, merah = buruk; kotak abu = tidak check-in.</p><div id="hm"></div><h4 style="font-size:14px;margin:18px 0 8px">Rata-rata 7 hari terakhir (skala 1–5, makin panjang makin baik)</h4><div id="wavg"></div></div>
 </div>
 <div class="card"><h3>Perjalanan level</h3><p class="hint">Satu kotak per kunjungan ADIME.</p><div class="strip">${vis2.map(x=>`<div style="background:var(--l${x.lv})">${fmtS(x.d)}<br>Level ${x.lv}</div>`).join('')||'<span class="hint">Belum ada kunjungan tersimpan.</span>'}</div>
  <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Tanggal</th><th class="r">BB kg</th><th class="r">Lemak %</th><th class="r">FFM kg</th><th class="r">EA</th><th class="r">KH g/kg</th><th class="r">Pro g/kg</th>${med?'<th class="r">Feritin</th><th class="r">25(OH)D</th><th class="r">LEAF-Q</th>':''}<th class="r">USG</th><th class="r">Skor A</th><th>Level</th></tr></thead><tbody>${vis2.slice().reverse().map(x=>`<tr><td>${fmtD(x.d)}</td><td class="r">${f1(x.wt)}</td><td class="r">${f1(x.bf)}</td><td class="r">${f1(x.ffm)}</td><td class="r">${f1(x.ea)}</td><td class="r">${f1(x.cho)}</td><td class="r">${f1(x.pro)}</td>${med?`<td class="r">${f1(x.ferr,0)}</td><td class="r">${f1(x.vitd,0)}</td><td class="r">${f1(x.leafq,0)}</td>`:''}<td class="r">${f1(x.usg,3)}</td><td class="r">${x.sc??'–'}</td><td>${chip(x.lv)}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="two">
  <div class="card plan"><h3>${athlete?'Target harian saya':'Target harian'}</h3>${rx.length?`<ul>${rx.map(r=>`<li><b>${esc(r[0])}:</b> ${esc(r[1])}</li>`).join('')}</ul>`:'<p class="hint">Lengkapi asesmen untuk menghitung target.</p>'}${get(a,'iv.goals')?`<h4 style="margin-top:12px">Tujuan saat ini</h4><p style="white-space:pre-line;margin:4px 0 0">${esc(get(a,'iv.goals'))}</p>`:''}</div>
  <div class="card"><h3>${med?'Diagnosis gizi aktif':'Fokus pendampingan'}</h3>${(a.pes||[]).filter(p=>p.status==='aktif').map(p=>`<p style="margin:0 0 8px">${chip(+p.level)} ${med?esc(p.p):'Fokus Level '+p.level}</p>`).join('')||'<p class="hint">Tidak ada diagnosis gizi aktif.</p>'}<p class="hint" style="margin-top:10px">${esc(KAT_NOTE[katOf(a.sport)])}</p></div>
 </div>
 ${(a.supp||[]).length||lastSupReport(a)?supCard(a,false):''}
 <div class="card"><h3>Riwayat check-in</h3><div class="scroll"><table class="stack"><thead><tr><th>Tanggal</th><th class="r">BB</th><th class="r">Urine</th><th class="r">Tidur</th><th class="r">Wellness</th><th class="r">Latihan</th><th>Gejala</th><th>Catatan</th></tr></thead><tbody>${sortCk(items).slice(-14).reverse().map(i=>`<tr><td data-l="Tanggal">${fmtS(i.d)}${i.by&&i.by!=='atlet'?` <span class="hint">(${esc(byL[i.by]||i.by)})</span>`:''}</td><td data-l="BB" class="r">${f1(num(i.wt))}</td><td data-l="Urine" class="r">${i.urine??'–'}</td><td data-l="Tidur" class="r">${f1(num(i.sleepH))} j</td><td data-l="Wellness" class="r">${f1(wellOf(i),0)}%</td><td data-l="Latihan" class="r">${i.min?i.min+' mnt · RPE '+(i.rpe??'–'):'–'}</td><td data-l="Gejala">${esc([i.ill&&'sakit',i.gi&&'GI',i.inj&&'nyeri/cedera',i.dizzy&&'pusing',med&&i.period==='ya'&&'haid'].filter(Boolean).join(', ')||'–')}</td><td data-l="Catatan">${esc(i.note||'')}</td></tr>`).join('')||'<tr><td colspan="8">Belum ada check-in.</td></tr>'}</tbody></table></div></div>
 ${!athlete?linkCard(a):''}`;
 drawWeight(a,items,vis2);heat(items);wavg(items);
}
function linkCard(a){
 if(S.mode==='lokal'||!['admin','gizi'].includes(S.role))return '';
 return `<div class="card"><h3>Akun atlet</h3>${a.uid?`<p>Profil ini sudah tertaut ke akun atlet; atlet bisa melihat profilnya, mengisi data sendiri dan membaca umpan balik.</p><button class="ghost" id="unlink">Lepas tautan</button>`:`<p class="hint">Tautkan ke akun Claude atlet agar ia bisa membuka profil ini dan mengisi data sendiri. Atlet harus sudah diundang ke halaman ini sebagai Contributor. Atlet juga bisa mendaftar sendiri lalu diterima di Panel admin.</p><div class="link"><label for="who-q" class="sr">Cari orang</label><input id="who-q" placeholder="Ketik nama atlet"><div class="hits" id="hits"></div></div>`}</div>`;
}
function drawWeight(a,items,vis2){
 const box=$('figW');if(!box)return;const s=box.querySelector('svg');
 const ck=sortCk(items).filter(i=>num(i.wt)!=null&&dayDiff(i.d,today())<=90);const vv=vis2.filter(x=>x.wt!=null&&dayDiff(x.d,today())<=90);
 const lo0=num(get(a,'tg.wlo')),hi0=num(get(a,'tg.whi'));
 const draw=()=>{const W=box.clientWidth,H=box.clientHeight;if(W<80||H<60)return;if(!ck.length&&!vv.length){s.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Belum ada data berat badan</text>`;return}
  const xs=[...ck.map(i=>pd(i.d)),...vv.map(x=>pd(x.d))].map(Number),ys=[...ck.map(i=>num(i.wt)),...vv.map(x=>x.wt),...(lo0?[lo0,hi0||lo0]:[])];
  let x0=Math.min(...xs),x1=Math.max(...xs);if(x1-x0<7*864e5)x0=x1-7*864e5;let y0=Math.floor(Math.min(...ys)-.5),y1=Math.ceil(Math.max(...ys)+.5);
  const m={l:40,r:14,t:10,b:26},X=d=>m.l+(d-x0)/(x1-x0)*(W-m.l-m.r),Y=y=>m.t+(1-(y-y0)/(y1-y0))*(H-m.t-m.b);
  const step=(y1-y0)>6?2:1;let g='';for(let y=y0;y<=y1;y+=step)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)"/><text x="${m.l-6}" y="${Y(y)+4}" text-anchor="end">${y}</text>`;
  const nt=W<520?3:5;for(let k=0;k<nt;k++){const d=x0+(x1-x0)*k/(nt-1);g+=`<text x="${X(d)}" y="${H-6}" text-anchor="${k===0?'start':k===nt-1?'end':'middle'}">${new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short'})}</text>`}
  const band=lo0?`<rect x="${m.l}" width="${W-m.l-m.r}" y="${Y(hi0||lo0)}" height="${Math.max(2,Y(lo0)-Y(hi0||lo0))}" fill="var(--l1)" opacity=".14"/>`:'';
  const line=ck.length>1?`<polyline fill="none" stroke="var(--ink)" stroke-width="2" points="${ck.map(i=>X(+pd(i.d))+','+Y(num(i.wt))).join(' ')}"/>`:'';
  const dots=vv.map(x=>`<circle cx="${X(+pd(x.d))}" cy="${Y(x.wt)}" r="6" fill="var(--l${x.lv||0})" stroke="var(--pan)" stroke-width="2"/>`).join('');
  const last=ck.at(-1);const lab=last?`<text x="${Math.min(X(+pd(last.d)),W-m.r)}" y="${Y(num(last.wt))-10}" text-anchor="end" style="fill:var(--ink);font-weight:700">${f1(num(last.wt))} kg</text>`:'';
  s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.innerHTML=band+g+line+dots+lab};
 draw();if(drawWeight.ro)drawWeight.ro.disconnect();drawWeight.ro=new ResizeObserver(draw);drawWeight.ro.observe(box);
}
function wavg(items){const el=$('wavg');if(!el)return;const r=sortCk(items).filter(i=>dayDiff(i.d,today())<7&&dayDiff(i.d,today())>=0);
 el.innerHTML=WELL.map(([k,l,inv])=>{const vv=r.map(i=>num(i[k])).filter(x=>x!=null).map(x=>inv?6-x:x);const m=vv.length?vv.reduce((a,b)=>a+b,0)/vv.length:null;const lv=m==null?0:m>=3.5?1:m>=2.5?2:m>=1.5?3:4;
 return `<div class="wa"><span>${l}</span><span class="wb"><i style="width:${m==null?0:(m-1)/4*100}%;background:var(--l${lv})"></i></span><b>${m==null?'–':f1(m)}</b></div>`}).join('')}
function heat(items){
 const el=$('hm');if(!el)return;const by=new Map(sortCk(items).map(i=>[i.d,i]));const days=[...Array(28)].map((_,k)=>addDays(today(),k-27));
 const col=v=>v==null?'var(--line)':`var(--l${v>=3.5?1:v>=2.5?2:v>=1.5?3:4})`;
 const op=v=>v==null?1:v>=4.5?1:v>=3.5?.55:v>=2.5?.8:1;
 const rows=[...WELL.map(([k,l,inv])=>[l,d=>{const i=by.get(d);const x=i?num(i[k]):null;return x==null?null:(inv?6-x:x)}]),['Hidrasi (urine)',d=>{const i=by.get(d);const u=i?num(i.urine):null;return u==null?null:u<=3?5:u<=4?4:u<=5?3:u<=6?2:1}]];
 el.innerHTML=`<div class="hm">${rows.map(([l,f])=>`<span class="lab">${l}</span>${days.map(d=>{const x=f(d);return `<i title="${fmtS(d)}: ${x??'–'}" style="background:${col(x)};opacity:${op(x)}"></i>`}).join('')}`).join('')}<span></span><span class="lab" style="grid-column:span 14">${fmtS(days[0])}</span><span class="lab" style="grid-column:span 14;text-align:right">hari ini</span></div>`;
}

/* ================= ISI DATA (athlete self-fill, coach/dietitian fill) ================= */
const SC5={sleepQ:['Kualitas tidur','1 sangat buruk … 5 sangat nyenyak',['Sangat buruk','Buruk','Cukup','Baik','Nyenyak']],fatigue:['Tingkat lelah','1 sangat segar … 5 sangat lelah',['Sangat segar','Segar','Biasa','Lelah','Sangat lelah']],sore:['Nyeri otot','1 tidak nyeri … 5 sangat nyeri',['Tidak','Sedikit','Sedang','Nyeri','Sangat']],mood:['Mood / stres','1 sangat tertekan … 5 sangat baik',['Tertekan','Kurang','Biasa','Baik','Sangat baik']],appetite:['Nafsu makan','1 tidak ada … 5 sangat baik',['Tidak ada','Kurang','Biasa','Baik','Sangat baik']]};
function athRec(){const id=athId();return S.A.get(id)||S.D.get(id)||{}}
function ckBody(key,a){
 const items=sortCk(S.C.get(key));
 if(!S.draft||S.draft.t){const last=items.at(-1);const ex=items.find(i=>i.d===today());S.draft=ex?clone(ex):{id:uid(),d:today(),wt:last?last.wt:(get(a,'an.wt')??get(a,'wt')??'')}}
 const d=S.draft;const ex=items.find(i=>i.d===d.d&&i.id!==d.id);
 const opt=(k,vals,lab)=>`<div class="opts">${vals.map((x,i)=>`<button type="button" data-ck="${k}" data-v="${x}" aria-pressed="${String(d[k])===String(x)}">${lab?lab[i]:x}</button>`).join('')}</div>`;
 const sc=k=>{const [t,h,l]=SC5[k];return `<div class="q"><h4>${t}</h4><p>${h}</p><div class="opts sc">${[1,2,3,4,5].map(x=>`<button type="button" data-ck="${k}" data-v="${x}" aria-pressed="${num(d[k])===x}">${x}<small>${l[x-1]}</small></button>`).join('')}</div></div>`};
 const tog=(k,l)=>`<button type="button" data-tog="${k}" aria-pressed="${!!d[k]}">${l}</button>`;
 const req=['wt','urine','sleepQ','fatigue','sore','mood','appetite'],done=req.filter(k=>d[k]!==''&&d[k]!=null).length;
 return `<div class="q"><h4><label for="ck-d">Tanggal</label></h4><input type="date" id="ck-d" value="${esc(d.d)}" style="max-width:220px">${ex?'<p style="margin-top:8px;color:var(--l3)">Sudah ada check-in di tanggal ini; mengirim akan memperbaruinya.</p>':''}</div>
 <div class="q"><h4>Berat badan pagi (kg)</h4><p>Setelah berkemih, sebelum makan.</p><div class="step"><button type="button" data-step="-0.1" aria-label="Kurangi 0,1">−</button><input id="ck-wt" inputmode="decimal" value="${esc(d.wt??'')}" aria-label="Berat badan"><button type="button" data-step="0.1" aria-label="Tambah 0,1">+</button></div></div>
 <div class="q"><h4>Warna urine pagi</h4><p>Pilih yang paling mirip; 1–3 terhidrasi baik.</p><div class="uc">${URINE.map((c,i)=>`<button type="button" data-ck="urine" data-v="${i+1}" aria-pressed="${num(d.urine)===i+1}" style="background:${c}" aria-label="Warna ${i+1}">${i+1}</button>`).join('')}</div></div>
 <div class="q"><h4>Lama tidur (jam)</h4>${opt('sleepH',[5,6,7,8,9,10],['≤5','6','7','8','9','10+'])}</div>
 ${sc('sleepQ')}${sc('fatigue')}${sc('sore')}${sc('mood')}${sc('appetite')}
 <div class="q"><h4>Latihan kemarin</h4><p>Total menit dan rasa berat (RPE 1–10).</p>${opt('min',[0,30,60,90,120,150,180],['Libur','30','60','90','120','150','180+'])}<div style="height:8px"></div>${opt('rpe',[1,2,3,4,5,6,7,8,9,10])}</div>
 <div class="q"><h4>Makan kemarin</h4><p>Jumlah makan utama + snack.</p>${opt('meals',[2,3,4,5,6],['≤2','3','4','5','6+'])}<div style="height:8px"></div><p>Total minum (liter)</p>${opt('fluid',[1,1.5,2,2.5,3,3.5,4],['≤1','1,5','2','2,5','3','3,5','4+'])}</div>
 <div class="q"><h4>Keluhan</h4><p>Ketuk bila ada.</p><div class="opts">${tog('ill','Sakit / flu')}${tog('gi','Perut / GI')}${tog('inj','Nyeri tulang / cedera')}${tog('dizzy','Pusing / lemas')}</div></div>
 ${a.sex!=='L'&&!S.coach?`<div class="q"><h4>Haid hari ini</h4>${opt('period',['ya','tidak','na'],['Ya','Tidak','Tidak relevan'])}</div>`:''}
 <div class="q"><h4><label for="ck-note">Catatan (opsional)</label></h4><textarea id="ck-note" rows="2" placeholder="Mis. latihan ganda, makan di luar">${esc(d.note||'')}</textarea></div>
 <div class="ckfoot"><button class="pri" id="ckSave">Kirim check-in</button><span class="prog">${done}/${req.length} pertanyaan inti terisi</span></div>`;
}
function genBody(t,a){
 if(!S.draft||S.draft.t!==t)S.draft={id:uid(),t,d:today()};
 const d=S.draft;
 const F=FT[t].f.filter(([k])=>!(['cycle','cycleReg'].includes(k)&&(a.sex==='L'||S.coach)));
 const fld=([k,l,ty,x])=>{const val=d[k]??'';
  if(ty==='sel')return `<div class="q"><h4>${esc(l)}</h4><div class="opts">${x.map(o=>`<button type="button" data-ck="${k}" data-v="${esc(o)}" aria-pressed="${d[k]===o}">${esc(o)}</button>`).join('')}</div></div>`;
  if(ty==='area')return `<div class="q"><h4><label for="fd-${k}">${esc(l)}</label></h4><textarea id="fd-${k}" data-fd="${k}" rows="2">${esc(val)}</textarea></div>`;
  return `<div class="q"><h4><label for="fd-${k}">${esc(l)}${x?` <span class="hint">(${esc(x)})</span>`:''}</label></h4><input id="fd-${k}" data-fd="${k}" type="${ty==='date'?'date':'text'}" ${ty==='num'?'inputmode="decimal"':''} value="${esc(val)}" style="max-width:${ty==='text'?'100%':'240px'}"></div>`};
 return F.map(fld).join('')+(t==='keringat'?'<div class="q okbox" id="swLive" style="border-left-width:4px"></div>':'')+`<div class="ckfoot"><button class="pri" id="ckSave">Kirim ${esc(FT[t].l.toLowerCase())}</button><span class="prog">Data dikirim utuh ke nutrisionis UKM; status “dibaca” dan umpan balik muncul di menu Kiriman.</span></div>`;
}
function supBody(key,a){
 if(!S.draft||S.draft.t!=='suplemen'){const last=lastSupReport({id:key});const base=last?last.rows:(a.supp||[]);S.draft={id:uid(),t:'suplemen',d:today(),rows:clone(base||[]).map(r=>({...r,id:uid()})),note:''};if(!S.draft.rows.length)S.draft.rows.push(newSup())}
 const d=S.draft;const an=supAnalyze(d.rows.map(r=>({...r})),a.id?a:{});
 return `<div class="q"><h4><label for="fd-d">Tanggal</label></h4><input id="fd-d" data-fd="d" type="date" value="${esc(d.d)}" style="max-width:240px"></div>
 <div class="q"><h4>Daftar suplemen</h4><p>Dosis = jumlah sekali minum (mis. 200 mg, 1 kapsul). Frekuensi = berapa kali dalam seminggu (7 = setiap hari, 14 = dua kali sehari). Kosongkan semua baris bila tidak memakai suplemen.</p>${supEditor(d.rows,'d')}</div>
 <div class="q" id="supLive">${supLiveHTML(an)}</div>
 <div class="q"><h4><label for="fd-note">Catatan</label></h4><textarea id="fd-note" data-fd="note" rows="2">${esc(d.note||'')}</textarea></div>
 <div class="ckfoot"><button class="pri" id="ckSave">Kirim daftar suplemen</button><span class="prog">Dibaca nutrisionis/dietisien dan dianalisis otomatis.</span></div>`}
function supLiveHTML(an){return an.R.length?`<h4>Ringkasan per minggu</h4>${supTable(null,an)}`:'<p class="hint" style="margin:0">Belum ada suplemen diisi.</p>'}
function supLive(){const el=$('supLive');if(el&&S.draft&&S.draft.t==='suplemen')el.innerHTML=supLiveHTML(supAnalyze(S.draft.rows,athRec()));const sc=$('supCard');if(sc&&S.view==='inGizi'){/* refreshed on change */}}
function swLive(){const el=$('swLive');if(!el||!S.draft)return;const s=sweatOf(S.draft);el.innerHTML=s.pct==null?'Isi BB sebelum dan sesudah latihan untuk melihat hasil langsung.':`<b>Kehilangan BB ${f1(s.pct)}%</b> ${s.pct>=2?'· di atas 2%: minum saat latihan perlu ditambah':'· aman, di bawah 2%'}${s.rate!=null?` · laju keringat ${f1(s.rate,2)} L/jam (target minum ${f1(s.rate*800,0)}–${f1(s.rate*1000,0)} mL/jam)`:''}`}
function rInAtlet(v){const a=S.A.get(athId());const pre=staff()?`<div class="bar">${picker()}</div>`:'';v.innerHTML=pre+(a?linkStrip(a,'inAtlet'):'')+'<div id="frm"></div>';rIsi($('frm'),FT_ATL,true)}
function rInPelatih(v){const a=cur();v.innerHTML=`<div class="bar">${picker()}</div>`+(a?linkStrip(a,'inPelatih'):'')+'<div class="card" id="frm"></div>';rIsi($('frm'),FT_PEL,true)}
function rIsi(v,types,emb){
 types=types||FT_ALL;if(!types.includes(S.form))S.form=types[0];
 const key=athId(),a=athRec();
 const head=staff()&&!emb?`<div class="bar">${picker()}</div>`:'';
 if(!key){v.innerHTML=head+'<div class="card empty"><p>Pilih atlet terlebih dahulu.</p></div>';return}
 const tabs=`<div class="ftabs" role="group" aria-label="Jenis isian">${types.map(k=>`<button data-form="${k}" aria-pressed="${S.form===k}">${FT[k].l}</button>`).join('')}</div>`;
 const by=staff()?` Diisi oleh ${ROLES[S.role].toLowerCase()} atas nama ${esc(a.name||'atlet')}.`:'';
 v.innerHTML=`<div class="ck">${head}${tabs}<h2 style="font-size:26px;margin:4px 0 4px">${esc(FT[S.form].l)}${staff()&&a.name?' · '+esc(a.name):''}</h2><p class="hint">${esc(FT[S.form].h)}${by}</p>${S.form==='harian'?ckBody(key,a):S.form==='suplemen'?supBody(key,a):genBody(S.form,a)}</div>`;
 swLive();
}
function ckRefresh(k){document.querySelectorAll(`[data-ck="${k}"]`).forEach(b=>b.setAttribute('aria-pressed',String(S.draft[k])===b.dataset.v));const req=['wt','urine','sleepQ','fatigue','sore','mood','appetite'];const p=document.querySelector('.prog');if(p&&!S.draft.t)p.textContent=req.filter(x=>S.draft[x]!==''&&S.draft[x]!=null).length+'/'+req.length+' pertanyaan inti terisi'}

/* ================= ATHLETE VIEWS ================= */
function rKiriman(v){
 const id=athId(),a=S.A.get(id)||{id,rev:{}};const items=(S.C.get(id)||[]).slice().sort((x,y)=>(y.ts||0)-(x.ts||0));
 const t=today(),r30=items.filter(i=>dayDiff(i.d,t)<=30),read=r30.filter(i=>a.rev&&a.rev[i.id]).length,fbN=items.filter(i=>a.rev&&a.rev[i.id]&&a.rev[i.id].note).length;
 const show=items.slice(0,40+S.ib.more);
 v.innerHTML=`<p class="lead" style="margin-top:18px">${r30.length} kiriman dalam 30 hari, ${read} sudah dibaca ${S.A.has(id)?'staf UKM':''}${fbN?`, ${fbN} umpan balik`:''}.</p>
 <div class="kpis"><div class="kpi"><div class="t">Kiriman 30 hari</div><div class="n">${r30.length}</div><div class="s">semua tersimpan di server UKM</div></div><div class="kpi"><div class="t">Sudah dibaca</div><div class="n">${read}</div><div class="s">oleh nutrisionis atau pelatih</div></div><div class="kpi"><div class="t">Umpan balik</div><div class="n">${fbN}</div><div class="s">dari nutrisionis atau pelatih</div></div><div class="kpi"><div class="t">Check-in 7 hari</div><div class="n">${ckStats(a,items).n7}<small>/ 7</small></div><div class="s"><button class="ghost sm" data-view="isi">Isi hari ini</button></div></div></div>
 ${feedbackList(a,5)?`<div class="card"><h3>Umpan balik terbaru</h3>${feedbackList(a,5)}</div>`:''}
 <div class="card"><h3>Riwayat kiriman</h3><p class="hint">“Diterima utuh” berarti semua kolom yang Anda isi tersimpan persis di server UKM. Status “Dibaca” muncul setelah nutrisionis atau pelatih membukanya.</p><div class="inb">${show.map(i=>{const st=S.pend.has(i.id)?'<span class="tag or">Mengirim…</span>':S.fail.has(i.id)?'<span class="tag or">Gagal terkirim, kirim ulang</span>':(S.mode==='lokal'?'<span class="tag">Tersimpan</span>':'<span class="tag">Tersimpan di server</span>');const rv=(a.rev||{})[i.id];
  return `<details class="msg" style="--c:var(--l${rv?1:0})"><summary style="cursor:pointer;list-style:none"><div class="mh"><div><h4>${esc(FT[typeOf(i)].l)} · ${fmtD(i.d)}</h4><div class="meta">Dikirim ${fmtT(i.ts)}${i.by&&i.by!=='atlet'?' oleh '+esc(byL[i.by]||i.by):''}</div></div><div style="text-align:right">${st} ${rv?`<span class="tag">Dibaca ${esc(rv.by||'')} ${fmtT(rv.at)}</span>`:isUnread(a,i)?'<span class="tag or">Belum dibaca</span>':'<span class="tag">Masuk rekap tren</span>'}</div></div>${rv&&rv.note?`<div class="note"><b>Umpan balik ${esc(rv.by||'')}</b>${esc(rv.note)}</div>`:''}</summary>${msgHTML(a,i,false).replace(/^<div class="msg[^"]*" style="[^"]*">/,'<div>')}</details>`}).join('')||'<p class="hint">Belum ada kiriman. Mulai dari check-in harian.</p>'}</div>${items.length>show.length?`<div class="row"><button class="ghost" id="ibMore">Tampilkan lebih banyak</button></div>`:''}</div>`;
}
function lvMini(lv){const n=lv.reduce((x,y)=>x+y,0)||1;return `<div class="mini" title="${lv.map((x,i)=>'L'+(i+1)+': '+x).join(', ')}">${lv.map((x,i)=>x?`<i style="width:${x/n*100}%;background:var(--l${i+1})"></i>`:'').join('')}</div>`}
/* ================= events ================= */
let tR=null;
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='fQ'){S.filter=el.value;clearTimeout(tR);tR=setTimeout(()=>{const p=el.selectionStart;render();const n=$('fQ');if(n){n.focus();n.setSelectionRange(p,p)}},250);return}
 if(el.id==='who-q'){findPeople(el.value,'hits','hit');return}
 if(el.id==='pq'){findPeople(el.value,'phits','padd');return}
 if(el.id==='ck-wt'){S.draft.wt=el.value;return}
 if(el.id==='ck-note'){S.draft.note=el.value;return}
 if(el.dataset.fd){S.draft[el.dataset.fd]=el.value;if(S.draft.t==='keringat')swLive();return}
 if(el.dataset.rg){S.reg[el.dataset.rg]=el.value;return}
 if(el.dataset.sr){const [ctx,i,f]=el.dataset.sr.split('|');const rows=ctx==='d'?S.draft.rows:(cur().supp=cur().supp||[]);const r=rows[+i];if(!r)return;r[f]=el.value;if(f==='jenis'&&!r.unit)r.unit=(SUPM.get(el.value)||[])[3]||'';if(ctx==='d'){supLive();if(f==='jenis'&&el.tagName==='SELECT'){const u=document.querySelector(`[data-sr="d|${i}|unit"]`);if(u&&r.unit)u.value=r.unit}}else{saveRec(cur());if(el.tagName==='SELECT')refreshSup()}return}
 const a=cur();if(!a||S.view!=='adime')return;
 if(el.dataset.p){if(el.dataset.p==='club')return;set(a,el.dataset.p,el.type==='checkbox'?el.checked:el.value);saveRec(a);adimeRefresh(false);return}
 if(el.dataset.pes){a.pes[+el.dataset.pes][el.dataset.k]=el.dataset.k==='level'?+el.value:el.value;saveRec(a);adimeRefresh(false);return}
 if(el.dataset.me){a.me[+el.dataset.me][el.dataset.k]=el.value;saveRec(a);adimeRefresh(false);return}
 if(el.dataset.done){a.done[el.dataset.done]=el.checked;saveRec(a);renderChk(a)}
});
function refreshSup(){const el=$('supCard'),a=cur();if(el&&a)el.outerHTML=supCard(a,true)}
document.addEventListener('toggle',e=>{if(e.target.id==='teamDet')S.teamOpen=e.target.open},true);
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.sr){if(el.dataset.sr[0]==='a'&&el.tagName!=='SELECT')refreshSup();return}
 if(el.dataset.pst){const a=cur(),key=el.dataset.pst,r=allRecs(a).find(x=>x.key===key);a.prog=a.prog||{};const p=a.prog[key]||{};a.prog[key]={...p,st:el.value,by:S.meName||ROLES[S.role],at:Date.now(),...(r&&['disetujui','berjalan'].includes(el.value)?{snap:{t:r.t,det:r.det,pj:r.pj,dur:r.dur,ind:r.ind,area:r.area,pri:r.pri,med:r.med}}:{})};saveRec(a);toast('Status: '+PST.find(x=>x[0]===el.value)[1]);render();return}
 if(el.id==='pick'){
  S.cur=el.value;S.draft=null;S.mtRes=null;S.cdDirty=false;S.cpDraft=null;
  render();window.scrollTo({top:0});return
 }
 if(el.id==='clubSel'){S.club=el.value;esaClearForms();S.cur=null;S.sport='';S.kat='';S.ib.a='';render();return}
 if(el.id==='roleSel'){S.role=el.value;esaClearForms();S.view='';S.club='';S.cur=null;S.draft=null;S.coach=el.value==='pelatih';render();window.scrollTo({top:0});return}
 if(el.id==='ck-d'){const items=sortCk(S.C.get(athId()));const ex=items.find(i=>i.d===el.value);S.draft=ex?clone(ex):Object.assign(S.draft,{d:el.value,id:uid()});render();return}
 if(el.id==='fSport'){S.sport=el.value;render();return}
 if(el.id==='fKat'){S.kat=el.value;S.sport='';render();return}
 if(el.id==='bsort'){S.bsort=el.value;render();return}
 if(el.id==='ibT'){S.ib.t=el.value;S.ib.more=0;render();return}
 if(el.id==='ibA'){S.ib.a=el.value;S.ib.more=0;render();return}
 if(el.id==='bdOne'){BD.one=el.value;S.cur=el.value;render();return}
 if(el.id==='bdMet'){BD.met=el.value;render();return}
 if(el.id==='coach'){S.coach=el.checked;render();return}
 if(el.dataset.p==='club'&&S.view==='adime'){const a=cur();a.club=el.value;saveRec(a);if(!inScope(a)){toast(a.name+' dipindah ke '+clubName(a.club));S.cur=a.id;S.club=a.club}render();return}
 if(el.dataset.p==='sport'&&S.view==='adime'){const a=cur();a.sport=el.value;saveRec(a);adimeRefresh(false);return}
 if(el.dataset.kf){const [id,f]=el.dataset.kf.split('|');const k=S.K.get(id);if(k){k[f]=el.value.trim();saveClub(k);ctl();toast('UKM disimpan')}return}
 if(el.dataset.prole){const id=el.dataset.prole,p=S.P.get(id)||{};savePeran(id,{...p,role:el.value,clubs:p.clubs||[]});render();return}
 if(el.dataset.pclub){const [id,cid]=el.dataset.pclub.split('|');const p=S.P.get(id)||{role:'gizi',clubs:[]};const cl=new Set(p.clubs||[]);el.checked?cl.add(cid):cl.delete(cid);savePeran(id,{...p,clubs:[...cl]});return}
 if(el.dataset.assign){const a=S.A.get(el.dataset.assign);if(a&&el.value){a.club=el.value;saveRec(a);toast(a.name+' masuk '+clubName(a.club));render()}return}
});
function postKomen(rec,stance){const a=cur();const ta=$('kt-'+rec);const text=ta?ta.value.trim():'';if(!text&&!stance){toast('Tulis komentar dulu');return}saveKomen({id:'m'+uid(),ath:a.id,club:a.club||'',rec,text,stance:stance||'',role:ROLES[S.role],name:S.meName||(ROLES[S.role]+(S.mode==='lokal'?' (perangkat ini)':'')),byId:S.uid||'lokal',at:Date.now()});S.open.add('rec'+rec);toast('Komentar terkirim');render()}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 if(t.dataset.sradd){if(t.dataset.sradd==='d'){S.draft.rows.push(newSup());render()}else{const a=cur();a.supp=a.supp||[];a.supp.push(newSup());saveRec(a);refreshSup()}return}
 if(t.dataset.srdel){const [ctx,i]=t.dataset.srdel.split('|');if(ctx==='d'){S.draft.rows.splice(+i,1);render()}else{const a=cur();a.supp.splice(+i,1);saveRec(a);refreshSup()}return}
 if(t.dataset.supimp){const a=S.A.get(t.dataset.supimp);if(!a)return;a.supp=a.supp||[];const u=unverified(a);u.forEach(r=>a.supp.push({...clone(r),id:uid()}));saveRec(a);toast(u.length+' suplemen diverifikasi');refreshSup();return}
 if(t.dataset.pick){e.preventDefault();S.cur=t.dataset.pick;render();window.scrollTo({top:0});return}
 if(t.dataset.ropen){const k='rec'+t.dataset.ropen;S.open.has(k)?S.open.delete(k):S.open.add(k);render();return}
 if(t.dataset.kadd){postKomen(t.dataset.kadd,'');return}
 if(t.dataset.kst){const [rec,st]=t.dataset.kst.split('|');postKomen(rec,st);return}
 if(t.dataset.kdel){if(t.dataset.arm){delKomen(t.dataset.kdel);render()}else{t.dataset.arm=1;t.textContent='Yakin hapus?';setTimeout(()=>{if(t.isConnected){t.textContent='Hapus';delete t.dataset.arm}},3500)}return}
 if(t.dataset.pnote){const a=cur(),k=t.dataset.pnote;a.prog=a.prog||{};a.prog[k]={...(a.prog[k]||{st:'usulan'}),note:($('pn-'+k)||{}).value||''};saveRec(a);toast('Penyesuaian disimpan');render();return}
 if(t.dataset.pxdel){const a=cur();a.progX=(a.progX||[]).filter(r=>r.key!==t.dataset.pxdel);saveRec(a);render();return}
 if(t.dataset.view){go(t.dataset.view);return}
 if(t.dataset.bd){BD.mode=t.dataset.bd;render();return}
 if(t.dataset.bsel){const id=t.dataset.bsel;BD.sel=BD.sel.includes(id)?BD.sel.filter(x=>x!==id):[...BD.sel,id];if(!BD.sel.length)BD.sel=[id];render();return}
 if(t.dataset.bt){BD.trend=t.dataset.bt;render();return}
 if(t.id==='tglRef'){S.showRefs=!S.showRefs;render();return}
 if(t.dataset.open){e.preventDefault();S.cur=t.dataset.open;go('profil');return}
 if(t.dataset.fix){const [id,tab]=t.dataset.fix.split('|');if(S.A.has(id)){S.cur=id;S.tab=tab;go('adime')}return}
 if(t.dataset.exp){const id=t.dataset.exp;S.open.has(id)?S.open.delete(id):S.open.add(id);render();return}
 if(t.dataset.bf){S.bf=t.dataset.bf;render();return}
 if(t.dataset.ibst){S.ib.st=t.dataset.ibst;S.ib.more=0;render();return}
 if(t.dataset.ibatlet){S.ib={st:'baru',t:'',a:t.dataset.ibatlet,more:0};go('masuk');return}
 if(t.dataset.openclub){S.club=t.dataset.openclub;S.cur=null;go(S.role==='admin'?'cekadime':S.view);return}
 if(t.dataset.tab){S.tab=t.dataset.tab;render();return}
 if(t.dataset.form){S.form=t.dataset.form;S.draft=null;render();return}
 if(t.dataset.ck){const k=t.dataset.ck,v=t.dataset.v;S.draft[k]=String(S.draft[k])===v?'':(isNaN(+v)?v:+v);ckRefresh(k);return}
 if(t.dataset.tog){S.draft[t.dataset.tog]=!S.draft[t.dataset.tog];t.setAttribute('aria-pressed',!!S.draft[t.dataset.tog]);return}
 if(t.dataset.step){const i=$('ck-wt');const x=num(i.value)??num(get(athRec(),'an.wt'))??50;i.value=(x+ +t.dataset.step).toFixed(1);S.draft.wt=i.value;return}
 if(t.dataset.copy){const el=$(t.dataset.copy);const txt=el.value??el.textContent;const lab=t.textContent;navigator.clipboard?.writeText(txt).then(()=>{t.textContent='Tersalin'},()=>{t.textContent='Salin manual'});setTimeout(()=>{t.textContent=lab},1600);return}
 if(t.dataset.hit){linkTo(t.dataset.hit);return}
 if(t.dataset.padd){const id=t.dataset.padd;if(!S.P.has(id))savePeran(id,{role:'gizi',clubs:S.club?[S.club]:[]});toast('Anggota ditambahkan sebagai Nutrisionis; atur peran dan klubnya di tabel');render();return}
 if(t.dataset.pdel){delPeran(t.dataset.pdel);render();return}
 if(t.dataset.addcabor){const a=cur();if(addCabor(t.dataset.addcabor,a.sport))toast('“'+a.sport+'” ditambahkan ke daftar cabor '+clubName(t.dataset.addcabor));adimeRefresh(false);dlist();return}
 if(t.dataset.addc){const id=t.dataset.addc,inp=$('nc-'+id);if(inp&&tx(inp.value)){if(addCabor(id,inp.value))toast('Cabor ditambahkan');else toast('Cabor itu sudah ada di daftar');render()}return}
 if(t.dataset.rmc){const [id,i]=t.dataset.rmc.split('|');const k=S.K.get(id);if(k){k.cabors.splice(+i,1);saveClub(k);render()}return}
 if(t.dataset.delk){const id=t.dataset.delk;if([...S.A.values()].some(a=>a.club===id)){toast('Pindahkan atau hapus atlet UKM ini dulu');return}if(t.dataset.arm){delClub(id);if(S.club===id)S.club='';render()}else{t.dataset.arm=1;t.textContent='Yakin hapus UKM?';setTimeout(()=>{if(t.isConnected){t.textContent='Hapus UKM';delete t.dataset.arm}},3500)}return}
 if(t.dataset.acc){const id=t.dataset.acc,d=S.D.get(id);if(!d)return;const n=Object.assign(newRec(d.name,d.club),{id,uid:id,sport:d.sport||'',nomor:d.nomor||'',sex:d.sex||'',dob:d.dob||''});set(n,'an.ht',d.ht||'');set(n,'an.wt',d.wt||'');if(d.sport&&!isKnownCabor(d.sport,d.club))addCabor(d.club,d.sport);S.A.set(id,n);saveRec(n);saveCk(id);delDaftar(id);toast(d.name+' diterima di '+clubName(d.club));render();return}
 if(t.dataset.rej){if(t.dataset.arm){delDaftar(t.dataset.rej);render()}else{t.dataset.arm=1;t.textContent='Yakin tolak?';setTimeout(()=>{if(t.isConnected){t.textContent='Tolak';delete t.dataset.arm}},3500)}return}
 if(t.dataset.read){const [aid,iid]=t.dataset.read.split('|');const a=S.A.get(aid);if(a){markRead(a,iid);saveRec(a);render()}return}
 if(t.dataset.fb){const [aid,iid]=t.dataset.fb.split('|');const a=S.A.get(aid);const ta=$('fbt-'+iid);if(a&&ta){markRead(a,iid,ta.value.trim());saveRec(a);toast(ta.value.trim()?'Umpan balik terkirim ke atlet':'Ditandai dibaca');render()}return}
 if(t.dataset.use){const [aid,iid]=t.dataset.use.split('|');const a=S.A.get(aid);const i=(S.C.get(aid)||[]).find(x=>x.id===iid);if(!a||!i)return;if(typeOf(i)==='suplemen'){a.supp=a.supp||[];let n=0;(i.rows||[]).forEach(r=>{if(!a.supp.some(x=>sameSup(x,r))){a.supp.push({...clone(r),id:uid()});n++}});markRead(a,iid);a.rev[iid].used=true;saveRec(a);toast(n+' suplemen masuk daftar terverifikasi '+a.name);render();return}const ty=typeOf(i),m={keringat:[['pre','hy.pre'],['post','hy.post'],['drink','hy.drink'],['urine','hy.urine'],['dur','hy.dur']],tubuh:[['ht','an.ht'],['wt','an.wt'],['bf','an.bf']],mingguan:[['sess','tr.sessions'],['dur','tr.dur'],['supp','in.supp']]}[ty]||[];let n=0;m.forEach(([s,p])=>{if(i[s]!=null&&i[s]!==''){set(a,p,String(i[s]));n++}});if(ty==='mingguan'&&i.load){set(a,'tr.int',String({Ringan:1,Sedang:2,Berat:3,'Sangat berat':4}[i.load]||2));n++}markRead(a,iid);a.rev[iid].used=true;saveRec(a);toast(n+' nilai dimasukkan ke asesmen '+a.name);render();return}
 if(t.dataset.sug!=null){const a=cur();a.pes=a.pes||[];a.pes.push({...SUG[+t.dataset.sug]});saveRec(a);render();return}
 if(t.dataset.delpes!=null){const a=cur();a.pes.splice(+t.dataset.delpes,1);saveRec(a);render();return}
 if(t.dataset.delme!=null){const a=cur();a.me.splice(+t.dataset.delme,1);saveRec(a);render();return}
 const a=cur();
 switch(t.id){
  case 'btnNew':{if(S.mode==='lokal'){esaNewAthlete();break}const club=S.club||scopeIds()[0]||'';if(!club&&S.K.size){toast('Pilih UKM dulu di kanan atas');break}const n=newRec('',club);n.name='Atlet baru';S.A.set(n.id,n);S.cur=n.id;saveRec(n);S.tab='asesmen';go('adime');setTimeout(()=>{const f=$('f-name');if(f){f.focus();f.select()}},50);break}
  case 'btnSample':{const g=genSamples();let n=0;g.K.forEach(k=>{if(!S.K.has(k.id)){S.K.set(k.id,k);saveClub(k)}});g.recs.forEach(r=>{if(!S.A.has(r.id)){S.A.set(r.id,r);saveRec(r);n++;if(g.C[r.id]){S.C.set(r.id,g.C[r.id]);saveCk(r.id)}}});g.M.forEach(m=>{if(!S.M.has(m.id))saveKomen(m)});S.cur=null;toast(n+' atlet contoh di 2 UKM contoh ditambahkan');render();break}
  case 'btnMigrate':{(S.oldDocs||[]).forEach(r=>{const n=Object.assign(newRec(),r);n.club=n.club||S.club||'';n.visits=n.visits||(r.hist||[]).map(h=>({d:h.d,sc:h.sc,a:h.a,dd:h.dd,i:h.i,m:h.m,lv:h.lv}));delete n.hist;S.A.set(n.id,n);saveRec(n)});S.oldDocs=[];S.cur=null;render();toast('Data dipindahkan');break}
  case 'pxAdd':{const ti=tx($('px-t').value);if(!ti){toast('Isi judul rekomendasi');break}a.progX=a.progX||[];a.progX.push({key:'x'+uid(),pri:+$('px-pri').value||2,area:'Nutrisionis',t:ti,det:$('px-d').value.split('\n').map(x=>x.trim()).filter(Boolean),pj:$('px-pj').value.split(',').map(x=>x.trim()).filter(Boolean),dur:tx($('px-dur').value)||'–',ind:tx($('px-ind').value)||'–'});saveRec(a);toast('Rekomendasi ditambahkan');render();break}
  case 'cnSave':{a.concl={text:$('cnTxt').value.trim(),share:$('cnShare').checked,by:S.meName||ROLES[S.role],at:Date.now()};saveRec(a);toast('Catatan kesimpulan disimpan');render();break}
  case 'nkAdd':{const nm=tx($('nkName').value);if(!nm){toast('Isi nama UKM');break}const k={id:'k'+uid(),name:nm,kota:tx($('nkKota').value),cabor:[],createdAt:Date.now()};S.K.set(k.id,k);saveClub(k);toast('UKM '+nm+' dibuat');render();break}
  case 'mvAllBtn':{const cid=$('mvAll').value;[...S.A.values()].filter(x=>!x.club||!S.K.has(x.club)).forEach(x=>{x.club=cid;saveRec(x)});toast('Atlet dipindahkan ke '+clubName(cid));render();break}
  case 'btnDel':{if(t.dataset.arm){S.A.delete(a.id);S.C.delete(a.id);if(db&&S.mode!=='lokal'){db.doc('atlet/'+a.id).delete().catch(()=>{});db.doc('cek/'+a.id).delete().catch(()=>{})}saveLocal();S.cur=null;go('cekadime')}else{t.dataset.arm=1;t.textContent='Yakin hapus semua data atlet ini?';setTimeout(()=>{if(t.isConnected){t.textContent='Hapus atlet';delete t.dataset.arm}},3500)}break}
  case 'useCk':{const last=sortCk(S.C.get(a.id)).filter(i=>num(i.wt)!=null).at(-1);if(last){set(a,'an.wt',String(last.wt));saveRec(a);render()}break}
  case 'addPes':a.pes.push({p:'',e:'',s:'',level:2,status:'aktif',dom:''});saveRec(a);render();break;
  case 'meAdd':a.me=a.me||[];a.me.push({ind:'',b:'',t:'',n:'',st:''});saveRec(a);render();break;
  case 'meFromPes':{a.me=a.me||[];const ex=new Set(a.me.map(r=>r.ind));(a.pes||[]).filter(p=>p.status==='aktif').forEach(p=>{const m={A1:['EA (kcal/kg FFM/hari)','≥40'],A2:['KH (g/kg/hari)','≥'+calc(a).band[0]],A3:['Perubahan BB 4 minggu (%)','tidak turun tanpa rencana'],A4:['Feritin (µg/L)','>50'],A5:['Kehilangan BB per sesi (%)','<2'],A6:['Skor LEAF-Q / gejala REDs','<8, haid teratur'],A7:['Kepatuhan rencana (%)','≥80']}[p.dom]||[p.p,''];if(!ex.has(m[0])){a.me.push({ind:m[0],b:'',t:m[1],n:'',st:''});ex.add(m[0])}});saveRec(a);render();break}
  case 'saveVisit':{const vv=visitOf(a);a.visits=(a.visits||[]).filter(x=>x.d!==vv.d);a.visits.push(vv);a.visits.sort((x,y)=>x.d<y.d?-1:1);saveRec(a);toast('Kunjungan '+fmtS(vv.d)+' tersimpan');render();break}
  case 'ckSave':{const key=athId();if(!key)break;const d=S.draft,ty=d.t||'harian';
   if(ty==='harian'){if(num(d.wt)==null&&d.urine==null&&d.fatigue==null){toast('Isi minimal berat badan atau satu pertanyaan');break}}
   else if(ty==='suplemen'){d.rows=(d.rows||[]).filter(r=>r.jenis||tx(r.merk));if(d.rows.some(r=>!r.jenis)){toast('Pilih jenis untuk setiap suplemen');break}}
   else if(!FT[ty].f.some(([k])=>k!=='d'&&tx(d[k])!=='')){toast('Isi minimal satu kolom');break}
   const rec={...d,by:S.role==='atlet'?'atlet':S.role==='pelatih'?'pelatih':S.role==='admin'?'gizi':S.role,ts:Date.now()};
   if(ty==='harian'){rec.wt=num(d.wt);delete rec.t}else FT[ty].f.forEach(([k,,tp])=>{if(tp==='num')rec[k]=num(d[k])});
   const items=(S.C.get(key)||[]).filter(i=>i.id!==rec.id&&!(ty==='harian'&&typeOf(i)==='harian'&&i.d===rec.d));items.push(rec);S.C.set(key,items);saveCk(key,rec.id);S.draft=null;toast(FT[ty].l+' terkirim');
   if(S.role==='atlet'&&typeof onSaved==='function')onSaved(ty);else if(S.role==='atlet')go('kiriman');else{render();window.scrollTo({top:0})}break}
  case 'regSend':{const r=S.reg;if(!tx(r.name)||!r.club){toast('Isi nama dan pilih UKM');break}const d={...r,at:Date.now()};S.D.set(S.uid,d);if(db)db.doc('daftar/'+S.uid).set(d).then(()=>toast('Pendaftaran terkirim')).catch(()=>toast('Gagal mengirim pendaftaran'));S.reg=null;render();break}
  case 'regEdit':{S.reg=clone(S.D.get(S.uid)||{});render();break}
  case 'regCancel':{S.reg=null;render();break}
  case 'readAll':{const shown=[...document.querySelectorAll('[data-read]')].map(b=>b.dataset.read.split('|'));const touched=new Set();shown.forEach(([aid,iid])=>{const x=S.A.get(aid);if(x){markRead(x,iid);touched.add(x)}});touched.forEach(saveRec);toast(shown.length+' kiriman ditandai dibaca');render();break}
  case 'ibMore':S.ib.more+=30;render();break;
  case 'unlink':relink(a,null);break;
  case 'expJson':{const as=vis();const ks=[...new Set(as.map(x=>x.club))].map(id=>S.K.get(id)).filter(Boolean);exportFile('adime-'+(S.club?clubName(S.club).replace(/\W+/g,'-').toLowerCase():'UKM')+'.json',JSON.stringify({UKM:ks,atlet:as,cek:Object.fromEntries(as.map(x=>[x.id,S.C.get(x.id)||[]]))},null,1));break}
  case 'expVis':exportFile('adime-kunjungan.csv',csv([['UKM','atlet','cabor','tanggal','bb','lemak','ffm','ea','kh_gkg','pro_gkg','feritin','vitd_nmol','usg','leafq','A1','A2','A3','A4','A5','A6','A7','skor','levelA','levelD','levelI','levelME','level']].concat(vis().flatMap(x=>(x.visits||[]).map(y=>[clubName(x.club),x.name,x.sport,y.d,y.wt,y.bf,y.ffm&&y.ffm.toFixed(1),y.ea&&y.ea.toFixed(1),y.cho&&y.cho.toFixed(2),y.pro&&y.pro.toFixed(2),y.ferr,y.vitd,y.usg,y.leafq,...(y.s||Array(7).fill('')),y.sc,y.a,y.dd,y.i,y.m,y.lv])))));break;
  case 'expCk':exportFile('adime-checkin.csv',csv([['UKM','atlet','tanggal','bb','urine','tidur_jam','kualitas_tidur','lelah','nyeri','mood','nafsu_makan','wellness','menit','rpe','makan','minum_L','sakit','gi','cedera','pusing','haid','oleh','dikirim','catatan']].concat(vis().flatMap(x=>sortCk(S.C.get(x.id)).map(i=>[clubName(x.club),x.name,i.d,i.wt,i.urine,i.sleepH,i.sleepQ,i.fatigue,i.sore,i.mood,i.appetite,wellOf(i)?.toFixed(0),i.min,i.rpe,i.meals,i.fluid,i.ill?1:0,i.gi?1:0,i.inj?1:0,i.dizzy?1:0,i.period,i.by,i.ts?new Date(i.ts).toISOString():'',i.note])))));break;
  case 'expSelf':exportFile('adime-kiriman.csv',csv([['UKM','atlet','jenis','tanggal','dikirim','oleh','isi','dibaca','umpan_balik']].concat(vis().flatMap(x=>(S.C.get(x.id)||[]).filter(i=>typeOf(i)!=='harian').map(i=>[clubName(x.club),x.name,FT[typeOf(i)].l,i.d,i.ts?new Date(i.ts).toISOString():'',i.by,fieldsOf(i).map(([k,l])=>l+': '+showVal(i,k)).filter(s=>!/: $/.test(s)).join(' | '),x.rev&&x.rev[i.id]?'ya':'tidak',x.rev&&x.rev[i.id]?x.rev[i.id].note||'':''])))));break;
  case 'impJson':{const msg=$('ioMsg');try{const j=JSON.parse($('io').value);const list=Array.isArray(j)?j:(j.atlet||j.list);if(!Array.isArray(list))throw 0;(j.UKM||[]).forEach(k=>{if(k&&k.id&&!S.K.has(k.id)&&S.real==='admin'){S.K.set(k.id,k);saveClub(k)}});const dc=S.club||scopeIds()[0]||'';list.forEach(x=>{if(x&&typeof x==='object'){x.id=x.id||uid();if(!x.club||!S.K.has(x.club))x.club=dc;if(x.hist&&!x.visits){x.visits=x.hist.map(h=>({d:h.d,sc:h.sc,a:h.a,dd:h.dd,i:h.i,m:h.m,lv:h.lv}));delete x.hist}S.A.set(x.id,x);saveRec(x)}});if(j.cek)Object.entries(j.cek).forEach(([k,v])=>{if(Array.isArray(v)){S.C.set(k,v);saveCk(k)}});msg.textContent=list.length+' atlet diimpor.';render()}catch(err){msg.textContent='JSON tidak valid.'}break}
 }
});

/* ================= people search & account linking ================= */
async function findPeople(q,box,attr){const el=$(box);if(!el||!user)return;let hits=[];try{hits=await user.search(q||'')}catch(e){}el.innerHTML='';hits.forEach(h=>{const b=document.createElement('button');b.className='ghost';b.dataset[attr]=h.id;b.textContent=(h.name||'Tanpa nama')+(h.guest?' (tamu)':'')+(attr==='padd'&&S.P.has(h.id)?' · sudah anggota':'');el.appendChild(b)});if(!hits.length&&q){const p=document.createElement('p');p.className='hint';p.textContent='Tidak ditemukan. Pastikan orang itu sudah diundang ke halaman ini.';el.appendChild(p)}}
function linkTo(id){const a=cur();if(S.A.has(id)&&id!==a.id){toast('Akun ini sudah tertaut ke atlet lain');return}relink(a,id)}
function relink(a,newId){
 const oldKey=a.id,key=newId||uid();const items=S.C.get(oldKey)||[];
 const n=Object.assign(clone(a),{id:key,uid:newId});S.A.delete(oldKey);S.A.set(key,n);S.C.delete(oldKey);S.C.set(key,items);S.cur=key;
 saveRec(n);saveCk(key);if(db&&S.mode!=='lokal'){db.doc('atlet/'+oldKey).delete().catch(()=>{});db.doc('cek/'+oldKey).delete().catch(()=>{})}
 toast(newId?'Akun atlet tertaut':'Tautan dilepas');render();
}
