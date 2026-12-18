'use strict';
/* ================= ESA JUARA · tampilan ================= */
FT.awal={l:'Asesmen gizi awal',h:'Sekitar 3 menit. Jawaban ini dibaca nutrisionis/dietisien sebagai dasar asesmen ADIME Anda.',f:[['d','Tanggal','date'],['tujuan','Tujuan utama','sel',['Menjaga performa','Menambah massa otot','Menurunkan lemak','Menaikkan berat badan','Turun/menjaga kelas berat']],['makanUtama','Makan utama per hari','num','kali'],['sarapan','Sarapan','sel',['Selalu','Kadang-kadang','Jarang/tidak pernah']],['sayur','Sayur & buah per hari','sel',['<2 porsi','2–4 porsi','≥5 porsi']],['minum','Minum air per hari','num','L'],['jajan','Makanan/minuman manis atau gorengan','sel',['Jarang','1–3×/minggu','Hampir tiap hari']],['alergi','Alergi / intoleransi makanan','text'],['pantang','Pantangan / pola makan khusus','text'],['diet','Diet ketat / turun berat cepat','sel',['Tidak pernah','Pernah','Sedang dijalani']],['haid','Siklus haid 3 bulan terakhir (perempuan)','sel',['Teratur','Tidak teratur','Tidak haid ≥3 bulan','Tidak relevan']],['tulang','Pernah cedera tulang stres / retak kelelahan','sel',['Tidak','Pernah']],['lelah','Sering lelah atau pusing saat latihan','sel',['Tidak','Kadang-kadang','Sering']],['kendala','Kendala makan (jadwal kuliah, biaya, kos, dll.)','area'],['note','Catatan lain untuk nutrisionis','area']]};
FT_ATL.unshift('awal');FT_ALL.push('awal');
{const _f=itemFlags;itemFlags=function(i){const F=_f(i);if(typeOf(i)==='awal'){if(i.diet==='Sedang dijalani')F.push([3,'Sedang diet ketat']);if(i.haid==='Tidak haid ≥3 bulan')F.push([4,'Tidak haid ≥3 bulan']);else if(i.haid==='Tidak teratur')F.push([3,'Haid tidak teratur']);if(i.tulang==='Pernah')F.push([3,'Riwayat cedera tulang stres']);if(i.lelah==='Sering')F.push([3,'Sering lelah/pusing']);if(i.sarapan==='Jarang/tidak pernah')F.push([2,'Jarang sarapan']);if(num(i.minum)!=null&&num(i.minum)<2)F.push([2,'Minum <2 L'])}return F}}
function onSaved(ty){go(['awal'].includes(ty)?'isi360':'kiriman')}

/* ---------- Beranda ---------- */
function distBar(lvs){const n=lvs.length||1;const c=[1,2,3,4,0].map(l=>lvs.filter(x=>x===l).length);return `<div class="dbar">${c.map((x,i)=>x?`<i style="width:${x/n*100}%;background:var(--l${[1,2,3,4,0][i]})" title="${i<4?'Level '+(i+1):'Belum dinilai'}: ${x}"></i>`:'').join('')}</div><div class="dleg">${c.map((x,i)=>`<span><i style="background:var(--l${[1,2,3,4,0][i]})"></i>${i<4?'L'+(i+1):'Belum'} <b>${x}</b></span>`).join('')}</div>`}
function scopeAth(){return vis().map(a=>a.id)}
function rBeranda(v){
 if(viewer())return directoryHome(v);
 if(S.role==='atlet')return rA360(v,meId(),true);
 esaDashboard(v);
}
function weekNote(l,ukm){
 if(l?.alasan)return esc(l.alasan);
 if(l&&!l.sesi.length)return 'Periksa tanggal sesi atau isi alasan minggu tanpa latihan.';
 if(!staffOf('pelatih',ukm).length)return 'Belum ada pelatih. Periksa penugasan UKM.';
 return 'Alasan belum diisi. Konfirmasi ke pelatih.';
}
function scheduleCell(id){
 const l=curProg(id),sessions=l?.sesi||[];
 const date=l?.komp?`<small>Kompetisi berikutnya · ${fmtD(l.komp)}</small>`:'';
 if(!sessions.length)return `<span class="tag or">${l?.alasan?'Tanpa sesi':'Belum terjadwal'}</span>
   <small>${weekNote(l,id)}</small>${date}
   ${canEditUkm(id)?`<button class="textKey" data-week="${esc(id)}">${l?'Ubah jadwal':'Isi jadwal / alasan'}</button>`:''}`;
 const days=sessions.slice().sort((a,b)=>(a.tgl+a.jam).localeCompare(b.tgl+b.jam));
 return `<details><summary><strong>${days.length} sesi</strong> · ${days.map(s=>pd(s.tgl).toLocaleDateString('id-ID',{weekday:'short'})).join(', ')}</summary>
    ${days.map(s=>`<small><b>${fmtS(s.tgl)} · ${esc(s.jam||'Jam belum diisi')}</b> · ${esc([s.jenis,s.lok].filter(Boolean).join(' · '))}</small>`).join('')}
    <button class="textKey" data-latukm="${esc(id)}">Buka program latihan →</button></details>${date}`;
}
function esaRecap(K,R){
 const ws=weekStart();
 return `<div class="card recap"><div class="panelHead"><div><h3>Rekap per UKM</h3>
 <small>${fmtS(ws)} – ${fmtD(addDays(ws,6))} · Pilih jumlah sesi untuk melihat jam dan jenis latihan.</small></div><button class="textKey" data-view="ukm">Lihat UKM ${esaIcon("arrow-right")}</button></div><div class="scroll"><table class="stack"><thead><tr><th>UKM & pelatih</th><th class="r">Atlet</th><th class="r">Gizi L3–4</th><th class="r">Mental L3–4</th><th class="r">Cedera L3–4</th><th>Kelengkapan</th><th>Latihan minggu ini</th></tr></thead><tbody>${K.map(k=>{const rs=R.filter(r=>r.p.ukm===k.id);const pc=rs.length?avg(rs.map(r=>r.ob.pct)):0;return `<tr>
 <td data-l="UKM & pelatih"><a href="#" class="ukrow" data-ukm="${esc(k.id)}">${ukmLogo(k,32)}<span><b>${esc(k.name)}</b>
 <small>${esc(staffOf('pelatih',k.id).map(p=>p.name).join(', ')||'Tanpa pelatih')}</small></span></a></td>
 <td data-l="Atlet" class="r">${rs.length}</td><td data-l="Gizi L3–4" class="r">${rs.filter(r=>r.G.lv>=3).length}</td><td data-l="Mental L3–4" class="r">${rs.filter(r=>r.M.lv>=3).length}</td><td data-l="Cedera L3–4" class="r">${rs.filter(r=>r.C.lv>=3).length}</td><td data-l="Kelengkapan"><div>${rs.length?`<span class="pct">${f1(pc,0)}%</span><div class="pbar"><i style="width:${pc}%;background:var(--l${pcol(pc)})"></i></div>`:'–'}</div></td><td data-l="Latihan" class="weekPlan"><div>${scheduleCell(k.id)}</div></td></tr>`}).join('')||'<tr><td colspan="7">Belum ada UKM. Buat di menu UKM.</td></tr>'}</tbody></table></div></div>`;
}
function attnList(R,area){const A=[['G','gizi'],['M','mental'],['C','cedera']].filter(([x,n])=>!area||area===n);
 const L=R.map(r=>({r,hits:A.filter(([x])=>r[x].lv>=3),lv:Math.max(0,...A.map(([x])=>r[x].lv||0))})).filter(o=>o.hits.length).sort((a,b)=>b.lv-a.lv||byName(a.r.p,b.r.p));
 return L.length?`<ul class="attn">${L.slice(0,14).map(o=>`<li>${avatar(o.r.p,34)}<div><a href="#" data-a360="${esc(o.r.p.uid)}"><b>${esc(o.r.p.name)}</b></a><small>${esc(clubName(o.r.p.ukm))} · ${o.hits.map(([x,n])=>AREA[n]+' L'+o.r[x].lv).join(' · ')}</small></div>${lvChip(o.lv)}</li>`).join('')}</ul>${L.length>14?`<p class="hint">+${L.length-14} atlet lain</p>`:''}`:'<p class="hint" style="margin:0">Tidak ada atlet Level 3–4.</p>'}
function staffLoadTable(st){return `<div class="scroll"><table class="stack"><thead><tr><th>Pendamping</th><th>Peran</th><th>UKM</th><th class="r">Atlet</th></tr></thead><tbody>${st.sort(byName).map(p=>{const c=caseload(p);return `<tr><td data-l="Pendamping"><span class="pp">${avatar(p,30)}<b>${esc(p.name)}</b></span></td><td data-l="Peran">${ROLES[p.role]}${p.approved===false?' <span class="tag or">menunggu</span>':''}</td><td data-l="UKM">${p.allUkm?'Semua UKM':esc(c.ids.map(clubName).join(', ')||'–')}</td><td data-l="Atlet" class="r">${c.n}</td></tr>`}).join('')||'<tr><td colspan="4">Belum ada pendamping.</td></tr>'}</tbody></table></div>`}
function teamBoard(R){return `<div class="card"><h3>Papan kesiapan tim</h3><p class="hint">Gabungan status gizi, mental dan risiko cedera. Rincian klinis tetap di tangan pendamping masing-masing.</p><div class="scroll"><table class="stack"><thead><tr><th>Atlet</th><th>UKM</th><th>Gizi</th><th>Mental</th><th>Cedera</th><th>Keseluruhan</th></tr></thead><tbody>${R.sort((a,b)=>b.lv-a.lv).map(r=>`<tr><td data-l="Atlet"><a href="#" class="pp" data-a360="${esc(r.p.uid)}">${avatar(r.p,30)}<b>${esc(r.p.name)}</b></a></td><td data-l="UKM">${esc(clubName(r.p.ukm))}</td><td data-l="Gizi">${lvChip(r.G.lv)}</td><td data-l="Mental">${lvChip(r.M.lv,r.M.coach||undefined)}</td><td data-l="Cedera">${lvChip(r.C.lv,r.C.coach||undefined)}</td><td data-l="Keseluruhan">${lvChip(r.lv)}</td></tr>`).join('')}</tbody></table></div></div>`}

/* ---------- Direktori & profil 360 ---------- */
function rA360(v,id,self){
 id=id||(cur()||{}).id;if(!id){v.innerHTML='';return}
 if(S.role!=='atlet'&&(!S.A.has(id)||!inScope(S.A.get(id))))return;
 if(viewer())return publicProfile(v,pr(id));
 const r=a360(id),p=r.p,k=r.k,canMail=!useServer&&S.role==='admin';
 const area=(x,key,title,lead)=>{const o=r[x];const sec=secsFor(S.role).find(s=>s[0]===key);return `<div class="acard" style="--c:var(--l${o.lv||0})"><div class="ah"><span class="aic">${esaIcon({gizi:'apple',mental:'brain',cedera:'activity'}[key])}</span><div><b>${title}</b><small>${esc(lead)}</small></div>${lvChip(o.lv,o.lv?(o.short||('Level '+o.lv)):'Belum dinilai')}</div><p>${esc(o.txt||o.label||'')}</p>${o.recs&&o.recs.length?`<ul>${o.recs.slice(0,3).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${sec&&sec[1].length?`<button class="ghost sm" data-go360="${esc(id)}|${sec[1].find(([v])=>v==={gizi:'profil',mental:'mtAtlet',cedera:'cdAtlet'}[key])?.[0]||sec[1][0][0]}">Buka ${title.toLowerCase()}</button>`:''}</div>`};
 const leadOf=role=>(r.team[role]||[]).map(x=>x.name).join(', ')||'belum ada';
 v.innerHTML=`${self?esaDaily():''}${!self&&staff()?`<div class="bar">${picker()}</div>`:''}
 ${self&&r.ob.left.length?`<div class="obn"><div><b>Lengkapi profil Anda · ${r.ob.done}/5 langkah</b><div class="pbar"><i style="width:${r.ob.pct}%;background:var(--or)"></i></div><small>Berikutnya: ${esc(r.ob.left[0][1])}</small></div><button class="pri" data-view="isi360">Lanjutkan</button></div>`:''}
 <div class="p360" style="--c:var(--l${r.lv||0})"><div class="pimg">${avatar(p,128)}</div><div class="pinfo"><div class="pk">${k?ukmLogo(k,26)+' '+esc(k.name):'Belum memilih UKM'}</div><h1>${esc(p.name||'Tanpa nama')}</h1><p class="pm">${esc([p.cabor,p.posisi,p.prodi,p.angkatan&&'Angkatan '+p.angkatan].filter(Boolean).join(' · '))}</p>${p.bio?`<p class="pbio">${esc(p.bio)}</p>`:''}${p.prestasi?`<p class="pprs"><b>Prestasi:</b> ${esc(p.prestasi)}</p>`:''}<div class="row" style="margin:10px 0 0"><button class="ghost sm" data-card="${esc(id)}">Unduh kartu profil</button>${canMail?`<button class="ghost sm" data-mail360="${esc(id)}">Kirim ringkasan ke email atlet</button>`:''}${self?'<button class="ghost sm" data-view="profilsaya">Ubah profil</button>':''}</div></div><div class="plv"><div class="ring2" style="--p:${r.lv?(5-r.lv)/4*100:0}"><b>${r.lv||'–'}</b></div><small>${r.lv?'Level '+LV[r.lv].n+'<br>'+LV[r.lv].t:'Belum dinilai'}</small></div></div>
 ${self?`<div class="three">${area('G','gizi','Gizi','Nutrisionis: '+leadOf('gizi'))}${area('M','mental','Mental','Psikolog: '+leadOf('psikolog'))}${area('C','cedera','Risiko cedera','Fisioterapis: '+leadOf('fisio'))}</div>`:`<section class="card athleteStatus"><h3>Hasil pemantauan</h3>
 ${esaAreas.filter(([,key])=>secsFor(S.role).some(([s])=>s===key)).map(([x,key,title,icon])=>{
   const o=r[x];
   return `<div class="statusLine">${esaIcon(icon)}<b>${title}</b>
   ${lvChip(o.lv,o.lv?'Level '+o.lv:'Belum dinilai')}<span>${esc(o.txt||o.label)}</span></div>`;
 }).join('')}</section>`}
 <div class="card concl" style="--c:var(--l${r.lv||0})"><h3>Ringkasan profil atlet</h3>
<details><summary>Detail dan rekomendasi</summary>${r.P.map(x=>`<p>${esc(x)}</p>`).join('')}${r.recs.length?`<h4 style="font-size:15px;margin:12px 0 6px">Prioritas dari semua area</h4><ul class="kf">${r.recs.map(([ar,t])=>`<li><span class="tag">${AREA[ar]}</span> ${esc(t)}</li>`).join('')}</ul>`:''}</details></div>
 <div class="two"><div class="card"><h3>Program latihan minggu ini</h3>${progTable(r.prog,true)}</div><div class="card"><h3>Tim pendamping</h3>${teamList(r.team)}</div></div>
 <div class="card"><h3>Kelengkapan data</h3><div class="steps5">${r.ob.steps.map(([k2,t,ok],i)=>`<div class="st5 ${ok?'ok':''}"><span>${ok?'✓':i+1}</span>${esc(t)}</div>`).join('')}</div></div>`;
}
function teamList(t){return `<div class="tl">${[['pelatih','Pelatih'],['gizi','Nutrisionis/Dietisien'],['psikolog','Psikolog'],['fisio','Fisioterapis']].map(([r,l])=>`<div><small>${l}</small>${(t[r]||[]).map(p=>`<span class="pp">${avatar(p,30)}<span><b>${esc(p.name)}</b>${p.gelar?`<small>${esc(p.gelar)}</small>`:''}</span></span>`).join('')||'<span class="hint">Belum ada</span>'}</div>`).join('')}</div>`}
function progTable(l,compact){if(!l)return '<p class="hint" style="margin:0">Jadwal dan alasan belum diisi untuk minggu ini.</p>';if(!l.sesi?.length)return `<p><b>Tanpa sesi latihan</b> · ${weekNote(l,l.ukm)}</p>${l.alasan&&l.catatan?`<p>${esc(l.catatan)}</p>`:''}${l.komp?'Kompetisi · '+fmtD(l.komp):''}`;
 const ses=(l.sesi||[]).slice().sort((a,b)=>(a.tgl+a.jam)<(b.tgl+b.jam)?-1:1);
 const header=compact?'<th>Hari & jam</th><th>Latihan</th><th class="r">Beban</th>':
   '<th>Hari</th><th>Jam</th><th>Jenis</th><th>Isi latihan</th><th class="r">Durasi</th><th class="r">RPE</th><th>Lokasi</th>';
 const rows=ses.map(s=>{
   const day=s.tgl?pd(s.tgl).toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'}):'–';
   const time=esc(s.jam||'–'),type=esc(s.jenis||'–'),content=esc(s.isi||'');
   const duration=s.dur?esc(s.dur)+' mnt':'–',rpe=esc(s.rpe||'–');
   const cells=compact?`
     <td><b>${day}</b><small>${time}</small></td>
     <td><b>${type}</b><small>${content}</small></td>
     <td class="r"><b>${duration}</b><small>RPE ${rpe}</small></td>`:`
     <td data-l="Hari">${day}</td><td data-l="Jam">${time}</td>
     <td data-l="Jenis">${type}</td><td data-l="Isi">${content}</td>
     <td data-l="Durasi" class="r">${duration}</td><td data-l="RPE" class="r">${rpe}</td>
     <td data-l="Lokasi">${esc(s.lok||'')}</td>`;
   return `<tr class="${s.tgl===today()?'today':''}">${cells}</tr>`;
 }).join('');
 return `<p class="hint" style="margin:0 0 8px">${esc(l.judul||'Program minggu '+fmtD(l.mulai))}${l.fase?' · fase '+esc(l.fase):''}${l.komp?' · kompetisi '+fmtD(l.komp):''} · oleh ${esc(l.byName||'pelatih')}</p>
 <div class="scroll"><table class="${compact?'weekSummary':'stack weekFull'}"><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>
 ${l.catatan?`<p style="margin:8px 0 0;white-space:pre-line">${esc(l.catatan)}</p>`:''}`
}

/* ---------- Langkah pengisian atlet ---------- */
function rIsi360(v){
 const id=meId(),ob=onboard(id);
 const go2={kontak:'profilsaya',profil:'profilsaya',email:'profilsaya',gizi:'inAtlet',mental:typeof MT_BASE!=='undefined'?MT_BASE:'beranda',cedera:typeof CD_BASE!=='undefined'?CD_BASE:'beranda'};
 v.innerHTML=`<div class="hero sm"><div><h1>Kuesioner dan biodata</h1><p>Pilih bagian yang ingin diisi. Tanda centang menunjukkan bagian yang sudah selesai.</p></div><div class="hstats"><div><b>${ob.done}/5</b><span>selesai</span></div></div></div>
 <div class="steplist">${ob.steps.map(([k,t,ok],i)=>`<div class="sl ${ok?'ok':''} ${!ok&&ob.left[0]&&ob.left[0][0]===k?'next':''}"><span class="sn">${ok?'✓':i+1}</span><div><b>${esc(t)}</b><small>${{profil:'Biodata, foto profil, UKM dan cabang olahraga.',kontak:'Lengkapi program studi, angkatan, nomor HP dan tanggal lahir.',email:'Kode OTP dikirim ke email Anda untuk memastikan email aktif.',gizi:'Kebiasaan makan, tujuan, alergi dan riwayat kesehatan terkait gizi.',mental:'Kuesioner kondisi mental dan kesiapan bertanding.',cedera:'Riwayat cedera, keluhan nyeri dan faktor risiko.'}[k]}</small></div><button class="${ok?'ghost':'pri'} sm" data-stepk="${k}" data-to="${go2[k]}">${ok?'Lihat / ubah':'Isi sekarang'}</button></div>`).join('')}</div>
 ${!ob.left.length?'<div class="okbox">Semua langkah selesai. Lanjutkan check-in rutin agar profil Anda selalu terbaru.</div>':''}
 <div class="card"><h3>Pengisian rutin</h3><div class="row">${FT_ATL.filter(t=>t!=='awal').map(t=>`<button class="ghost sm" data-form2="${t}">${esc(FT[t].l)}</button>`).join('')}${typeof MT_ROUTINE!=='undefined'?MT_ROUTINE.map(([k,l])=>`<button class="ghost sm" data-view="${k}">${esc(l)}</button>`).join(''):''}${typeof CD_ROUTINE!=='undefined'?CD_ROUTINE.map(([k,l])=>`<button class="ghost sm" data-view="${k}">${esc(l)}</button>`).join(''):''}</div></div>`;
}

/* ---------- UKM ---------- */
function canEditUkm(id){return S.role==='admin'||(S.role==='pelatih'&&(pr(meId()).allUkm||(pr(meId()).ukmList||[]).includes(id)))}
function rUkm(v){
 if(S.ukmOpen&&scopeIds().includes(S.ukmOpen))return rUkmDetail(v,S.K.get(S.ukmOpen));
 const K=scopeIds().map(id=>S.K.get(id));
 v.innerHTML=`<div class="hero sm"><div><h1>UKM Olahraga</h1><p>Unit Kegiatan Mahasiswa olahraga ${APP.org}. Setiap UKM punya logo, deskripsi, pelatih, pendamping dan atletnya sendiri.</p></div><div class="hstats"><div><b>${K.length}</b><span>UKM</span></div><div><b>${K.reduce((sum,k)=>sum+athletesOf(k.id).length,0)}</b><span>atlet</span></div></div></div>
 ${S.role==='admin'?`<div class="card"><h3>Tambah UKM</h3><div class="grid" style="align-items:end"><div class="f"><label for="nuName">Nama UKM</label><input id="nuName" placeholder="mis. UKM Bola Voli"></div><div class="f"><label for="nuCab">Cabang olahraga</label><input id="nuCab" list="caborList" placeholder="mis. Bola voli"></div><div><button class="pri" id="nuAdd">+ Buat UKM</button></div></div></div>`:''}
 <div class="ukgrid big">${K.map(k=>{const n=athletesOf(k.id).length;return `<button class="ukc" data-ukm="${esc(k.id)}">${ukmLogo(k,64)}<span><b>${esc(k.name)}</b><small>${esc(k.cabor||'')} · ${n} atlet · ${staffOf('pelatih',k.id).length} pelatih</small><em>${esc((k.desc||'Belum ada deskripsi.').slice(0,140))}${(k.desc||'').length>140?'…':''}</em></span></button>`}).join('')||'<p class="hint">Belum ada UKM.</p>'}</div>`;
}
function rUkmDetail(v,k){
 if(viewer()){
   v.innerHTML=`<div class="bar"><button id="ukBack">← Semua UKM</button></div><div class="uhero">${ukmLogo(k,76)}<div><h1>${esc(k.name)}</h1><p>${esc(k.desc||k.cabor)}</p></div></div>${directoryCards(athletesOf(k.id).sort(byName))}`;
   return;
 }
 const R=athletesOf(k.id).map(p=>a360(p.uid)).sort((a,b)=>byName(a.p,b.p)),ed=canEditUkm(k.id)&&S.edit&&S.edit.ukm===k.id;
 const t={pelatih:staffOf('pelatih',k.id),gizi:staffOf('gizi',k.id),psikolog:staffOf('psikolog',k.id),fisio:staffOf('fisio',k.id)};
 v.innerHTML=`<div class="bar"><button class="ghost" id="ukBack">← Semua UKM</button>${canEditUkm(k.id)&&!ed?'<button class="ghost" id="ukEdit">Ubah logo & deskripsi</button>':''}</div>
 <div class="uhero">${ukmLogo(k,110)}<div><div class="pk">${APP.org}</div><h1>${esc(k.name)}</h1><p class="pm">${esc(k.cabor||'')} · ${R.length} atlet</p><p class="pbio" style="white-space:pre-line">${esc(k.desc||'Belum ada deskripsi.')}</p></div></div>
 ${ed?`<div class="card"><h3>Ubah profil UKM</h3><div class="grid"><div class="f"><label for="ukN">Nama UKM</label><input id="ukN" value="${esc(S.edit.d.name)}"></div><div class="f"><label for="ukC">Cabang olahraga</label><input id="ukC" list="caborList" value="${esc(S.edit.d.cabor||'')}"></div><div class="f" style="grid-column:1/-1"><label for="ukD">Deskripsi UKM</label><textarea id="ukD" rows="4" placeholder="Sejarah, jadwal rutin, prestasi, kontak">${esc(S.edit.d.desc||'')}</textarea></div><div class="f"><label for="ukL">Logo UKM (PNG/JPG/SVG)</label><input type="file" id="ukL" accept="image/*"><small class="hint">${S.edit.d.logo?'Logo sudah ada; pilih berkas untuk mengganti.':'Belum ada logo.'}</small></div></div><div class="row"><button class="pri" id="ukSave">Simpan</button><button class="ghost" id="ukCancel">Batal</button>${S.role==='admin'?'<button class="ghost" id="ukDel">Hapus UKM</button>':''}</div></div>`:''}
 <div class="card"><h3>Pelatih & pendamping</h3>${teamList(t)}</div>
 <div class="card"><h3>Atlet (${R.length})</h3><div class="pgrid">${R.map(r=>`<a href="#" class="pcard" data-a360="${esc(r.p.uid)}"><div class="pct2">${avatar(r.p,64)}</div><b>${esc(r.p.name)}</b><small>${esc(r.p.posisi||r.p.cabor||'')}</small>${S.role!=='atlet'?`<span class="pchips">${lvChip(r.G.lv,'G')}${lvChip(r.M.lv,'M')}${lvChip(r.C.lv,'C')}</span>`:''}</a>`).join('')||'<p class="hint">Belum ada atlet.</p>'}</div></div>
 <div class="card"><h3>Program latihan minggu ini</h3>${progTable(curProg(k.id))}<div class="row"><button class="ghost sm" data-latukm="${esc(k.id)}">Semua program UKM ini</button></div></div>`;
}

/* ---------- Program latihan ---------- */
const FASE=['Persiapan umum','Persiapan khusus','Pra-kompetisi','Kompetisi','Transisi'],JENIS=['Teknik','Taktik','Fisik – ketahanan','Fisik – kekuatan','Fisik – kecepatan/power','Kelincahan','Pemulihan','Uji coba / tanding','Teori / video'];
function rLatihan(v){
 const ids=S.role==='atlet'?[pr(meId()).ukm].filter(Boolean):S.club?[S.club]:scopeIds();const uk=S.latUkm&&ids.includes(S.latUkm)?S.latUkm:(S.club&&ids.includes(S.club)?S.club:ids[0]);S.latUkm=uk;
 const can=S.role==='admin'||(S.role==='pelatih'&&canEditUkm(uk));
 if(S.latEdit)return rLatEdit(v);
 if(!uk){v.innerHTML=`<div class="card empty" style="margin-top:18px"><h3>${S.role==='pelatih'?'Anda belum ditugaskan ke UKM':'Belum ada UKM'}</h3><p class="hint">${S.role==='pelatih'?'Program latihan dibuat per UKM yang Anda latih. Minta admin menambahkan UKM Anda di Admin → Akun &amp; peran.':'Tambahkan UKM di menu UKM, lalu pelatih UKM tersebut dapat menyusun program latihannya.'}</p></div>`;return}
 const L=progsOf(uk),thisWeek=curProg(uk);
 v.innerHTML=`<div class="bar">${ids.length>1?`<label class="sr" for="latU">UKM</label><select id="latU">${ids.map(id=>`<option value="${esc(id)}" ${id===uk?'selected':''}>${esc(clubName(id))}</option>`).join('')}</select>`:`<b>${esc(clubName(uk))}</b>`}${can?`<button class="pri" id="latNew">${thisWeek?'Ubah minggu ini':'+ Program minggu ini'}</button>`:''}</div>
 <p class="hint" style="margin:4px 0 14px">Program latihan khusus <b>${esc(clubName(uk))}</b>, berlaku untuk seluruh anggotanya. Terlihat oleh atlet, nutrisionis/dietisien, psikolog dan fisioterapis, dan ikut dihitung dalam analisis beban latihan dan kebutuhan gizi.</p>
 ${thisWeek?'':`<div class="card"><h3>Belum ada latihan terjadwal minggu ini</h3><p>${weekNote(null,uk)}</p></div>`}
 ${L.map(l=>`<div class="card ${l.mulai===weekStart()?'curwk':''}"><div class="chead"><div><h3>${esc(l.judul||'Program minggu '+fmtD(l.mulai))}</h3><p class="hint">Minggu mulai ${fmtD(l.mulai)}${l.mulai===weekStart()?' · <b>minggu ini</b>':''} · ${(l.sesi||[]).length} sesi · beban rencana ${f1(weekLoad(l),0)} AU (menit × RPE)</p></div>${can?`<div class="row" style="margin:0"><button class="ghost sm" data-latedit="${esc(l.id)}">Ubah</button>${thisWeek?'':`<button class="ghost sm" data-latcopy="${esc(l.id)}">Salin ke minggu ini</button>`}<button class="ghost sm" data-latdel="${esc(l.id)}">Hapus</button></div>`:''}</div>${progTable(l)}</div>`).join('')}`;
}
function newLat(uk){return {id:'l'+uid(),ukm:uk,mulai:weekStart(),judul:'',fase:'Persiapan umum',fokus:'',komp:'',catatan:'',sesi:[0,2,4].map(i=>({id:uid(),tgl:addDays(weekStart(),i),jam:'16:00',dur:90,rpe:6,jenis:'Teknik',isi:'',lok:''})),by:meId()||'lokal',byName:pr(meId()).name||S.meName||ROLES[S.role]}}
function rLatEdit(v){
 const l=S.latEdit;
 v.innerHTML=`<div class="card" style="margin-top:18px"><h2 style="font-size:24px;margin-bottom:4px">Program latihan · ${esc(clubName(l.ukm))}</h2><p class="hint">Berlaku untuk semua anggota UKM. RPE target 1–10 (1 sangat ringan, 10 maksimal).</p>
 <div class="grid"><div class="f"><label for="lt-mulai">Minggu mulai (Senin)</label><input type="date" id="lt-mulai" data-lt="mulai" value="${esc(l.mulai)}"></div><div class="f"><label for="lt-judul">Judul</label><input id="lt-judul" data-lt="judul" value="${esc(l.judul)}" placeholder="mis. Blok kekuatan minggu 2"></div><div class="f"><label for="lt-fase">Fase</label><select id="lt-fase" data-lt="fase">${FASE.map(f=>`<option ${l.fase===f?'selected':''}>${f}</option>`).join('')}</select></div><div class="f"><label for="lt-komp">Kompetisi berikutnya</label><input type="date" id="lt-komp" data-lt="komp" value="${esc(l.komp||'')}"></div><div class="f" style="grid-column:1/-1"><label for="lt-cat">Catatan untuk atlet & pendamping</label><textarea id="lt-cat" data-lt="catatan" rows="2">${esc(l.catatan||'')}</textarea></div></div>
 <div class="f"><label for="weekMode">Status latihan</label>
 <select id="weekMode"><option value="active">Ada sesi latihan</option><option value="off" ${l.off?'selected':''}>Tidak ada sesi latihan</option></select></div>
 ${l.off?`<div class="f"><label for="lt-alasan">Alasan tanpa sesi (wajib)</label>
 <textarea id="lt-alasan" maxlength="180" data-lt="alasan" placeholder="Misalnya, GOR sedang direnovasi. Latihan dilanjutkan Senin depan.">${esc(l.alasan||'')}</textarea></div>`:`
 <h3 style="margin:18px 0 8px">Sesi</h3><div class="srows">${l.sesi.map((s,i)=>`<div class="srow"><div class="f"><label>Tanggal</label><input type="date" data-ls="${i}|tgl" value="${esc(s.tgl)}"></div><div class="f"><label>Jam</label><input type="time" data-ls="${i}|jam" value="${esc(s.jam)}"></div><div class="f"><label>Jenis</label><select data-ls="${i}|jenis">${JENIS.map(j=>`<option ${s.jenis===j?'selected':''}>${j}</option>`).join('')}</select></div><div class="f"><label>Durasi (menit)</label><input inputmode="numeric" data-ls="${i}|dur" value="${esc(s.dur)}"></div><div class="f"><label>RPE target</label><input inputmode="numeric" data-ls="${i}|rpe" value="${esc(s.rpe)}"></div><div class="f"><label>Lokasi</label><input data-ls="${i}|lok" value="${esc(s.lok||'')}"></div><div class="f" style="grid-column:1/-1"><label>Isi latihan</label><textarea rows="2" data-ls="${i}|isi">${esc(s.isi)}</textarea></div><button class="ghost sm" data-lsdel="${i}">Hapus sesi</button></div>`).join('')}</div>
 <button class="ghost sm" id="lsAdd">+ Tambah sesi</button>`}
 <div class="ckfoot"><button class="pri" id="latSave">Simpan program</button><button class="ghost" id="latCancel">Batal</button></div></div>`;
}

/* ---------- Pendamping ---------- */
function rPendamping(v){
 const me=pr(meId()),mine=S.role==='atlet'?me.ukm:null;
 const st=esaStaff(esaClubs()).sort((a,b)=>(mine?((b.allUkm||(b.ukmList||[]).includes(mine))-(a.allUkm||(a.ukmList||[]).includes(mine))):0)||byName(a,b));
 const my=staff()&&S.role!=='admin'?caseload(pr(meId())):null;
 v.innerHTML=`<div class="hero sm"><div><h1>Tim pendamping</h1><p>Pelatih, nutrisionis/dietisien, psikolog dan fisioterapis yang mendampingi atlet UKM ${APP.org}.</p></div><div class="hstats">${STAFF.map(r=>`<div><b>${st.filter(p=>p.role===r).length}</b><span>${ROLES[r].split('/')[0].toLowerCase()}</span></div>`).join('')}</div></div>
 ${my?`<div class="card"><h3>Atlet yang saya dampingi: ${my.n}</h3><div class="pills">${my.per.map(([id,n])=>`<span>${esc(clubName(id))} · <b>${n}</b></span>`).join('')||'<span class="hint">Belum ada UKM dipilih</span>'}</div></div>`:''}
 ${STAFF.map(r=>{const L=st.filter(p=>p.role===r);return L.length?`<h2 class="sech">${ROLES[r]}</h2><div class="sgrid">${L.map(p=>{
 const c=staffCardInfo(p);
 const rows=[['Lisensi',p.lisensi],['Atlet didampingi',String(c.athletes)],['UKM ('+c.clubs+')',c.coverage],['Keahlian',p.keahlian],['Instagram',c.instagram]];
 return `<div class="scard"><div class="sh">${avatar(p,64)}<div><b>${esc(p.name)}</b><small>${esc(p.gelar||ROLES[p.role])}</small></div></div>
 ${p.bio?`<p>${esc(p.bio)}</p>`:''}
 <dl>${rows.filter(([,value])=>value).map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
 <div class="staffActions">${p.uid===meId()?`<button class="textKey" data-view="profilsaya">${p.photo?'Ubah profil':'Unggah foto'}</button>`:!p.photo?'<small>Foto belum diunggah</small>':''}
 <button class="ghost sm" data-card="${esc(p.uid)}">Unduh kartu profil</button></div></div>`}).join('')}</div>`:''}).join('')||'<div class="card empty"><p>Belum ada pendamping terdaftar.</p></div>'}`;
}

/* ---------- Akun & persetujuan (admin) ---------- */
const pendingStaff=()=>[...S.PR.values()].filter(p=>p.approved===false&&!p.disabled);
function rPersetujuan(v){rAccess(v)}
function rPengaturan(v){
 const s=S.SET;
 v.innerHTML=`<div class="card" style="margin-top:18px"><h3>Identitas</h3><div class="grid"><div class="f"><label for="stLogo">Logo Universitas Esa Unggul (dipakai di kepala halaman dan kartu profil)</label><input type="file" id="stLogo" accept="image/*"><small class="hint">${s.logo?'Logo sudah diunggah.':'Belum ada logo; kepala halaman memakai tanda teks.'}</small></div></div>${s.logo?`<img src="${blobUrl(s.logo)}" alt="Logo" style="max-height:72px;margin-top:10px;background:#fff;padding:8px;border-radius:12px">`:''}</div>
 <div class="card"><h3>Surel otomatis</h3><label class="cb"><input type="checkbox" id="stOtp" ${s.otpAuto!==false?'checked':''}> Kirim dan periksa kode OTP otomatis selama dasbor admin terbuka</label><label class="cb"><input type="checkbox" id="stAuto" ${s.autoMail?'checked':''}> Kirim ringkasan eksekutif mingguan otomatis (setiap 7 hari, saat dasbor admin dibuka)</label><p class="hint">Email dikirim dari akun Gmail admin lewat konektor Gmail claude.ai. Terakhir dikirim: ${s.lastBatch?fmtT(s.lastBatch):'belum pernah'}.</p></div>
 <div class="card"><h3>Data contoh untuk uji coba</h3><p class="hint">8 UKM, 48 atlet dan 16 akun pendamping fiktif dengan data gizi, mental, cedera dan program latihan. Semua id diawali “contoh-” sehingga mudah dihapus.</p><div class="row">${S.mode==='lokal'?'<button class="ghost" id="btnDemo">Muat ulang data contoh</button>':S.owner?'<button class="pri" id="btnPush">Isi database dengan data contoh</button><button class="ghost" id="btnClear">Hapus data contoh</button>':''}</div></div>`;
}

/* ---------- Profil saya ---------- */
function rProfilSaya(v){
 const id=meId()||S.uid||'lokal-admin';const p0=pr(id),k0=S.KT.get(id)||{};const isA=S.role==='atlet';
 if(!S.edit||S.edit.id!==id)S.edit={id,p:clone(p0.uid?p0:{uid:id,role:isA?'atlet':(S.real==='admin'?'admin':''),name:S.meName||'',approved:S.real==='admin'?true:false}),k:clone(k0)};
 const p=S.edit.p,k=S.edit.k,vv=S.V.get(id)||{},K=[...S.K.values()].sort(byName);
 const fld=(o,key,l,t='text',extra='')=>`<div class="f"><label for="pf-${key}">${l}</label><input id="pf-${key}" ${o==='k'?'data-pk':'data-pp'}="${key}" type="${t}" value="${esc((o==='k'?k:p)[key]??'')}" ${extra}></div>`;
 const newStaff=!isA&&S.real!=='admin'&&!p0.uid;
 v.innerHTML=`<div class="pedit"><div class="card pside"><div class="pimg">${avatar(p,140)}</div><label class="upl">${p.photo?'Ganti foto':'Unggah foto'}<input type="file" id="pfPhoto" accept="image/png,image/jpeg,image/webp"></label>
 ${p.photo?'<div class="editPhoto"><button id="adjustPhoto" class="sm">Atur foto</button><button id="removePhoto" class="sm">Hapus foto</button></div>':''}<small>JPG, PNG, WebP · maks. 8 MB</small><h3 style="margin-top:12px">${esc(p.name||'Nama Anda')}</h3><p class="hint">${ROLES[p.role]||'Pilih peran'}</p><button class="ghost sm" data-card="${esc(id)}">Unduh kartu profil (media sosial)</button>${S.real==='tunggu'?'<p class="warn">Akun pendamping Anda menunggu persetujuan admin.</p>':''}</div>
 <div class="card pmain"><h2 style="font-size:24px">${p0.uid?'Profil saya':'Buat profil'}</h2><p class="hint">${isA?'Lengkapi biodata dan unggah foto. Simpan profil untuk melanjutkan ke kuesioner.':'Foto, gelar, lisensi, keahlian dan deskripsi tampil di kartu pendamping. Nomor STR/SIP tidak dicetak.'}</p>
 <div class="grid">${fld('p','name','Nama lengkap')}${isA?`<div class="f"><label for="pf-ukm">UKM</label><select id="pf-ukm" data-pp="ukm" ${useServer||p.registered?'disabled':''}><option value="">– pilih UKM –</option>${K.map(x=>`<option value="${esc(x.id)}" ${p.ukm===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>${fld('p','cabor','Cabang olahraga','text',useServer?'readonly':'list="caborList"')}${fld('p','posisi','Nomor / posisi / kelas')}${fld('p','nim','NIM','text',useServer||p.registered?'readonly':'')}${fld('p','prodi','Program studi')}${fld('p','angkatan','Angkatan','text','inputmode="numeric"')}<div class="f"><label for="pf-sex">Jenis kelamin</label><select id="pf-sex" data-pp="sex"><option value="">–</option>${SEX.map(([x,l])=>`<option value="${x}" ${p.sex===x?'selected':''}>${l}</option>`).join('')}</select></div>${fld('p','ht','Tinggi badan (cm)','text','inputmode="decimal"')}${fld('p','wt','Berat badan (kg)','text','inputmode="decimal"')}`:`${fld('p','gelar','Gelar / profesi','text','placeholder="mis. S.Gz., RD / M.Psi., Psikolog"')}${p.role==='pelatih'?fld('p','lisensi','Lisensi kepelatihan','text','placeholder="Misalnya, Lisensi B PBSI"'):''}${fld('p','str','No. STR/SIP (opsional)')}${fld('p','keahlian','Keahlian')}`}</div>
 ${!isA?`<p><b>Cakupan akses</b> · ${p.role==='admin'||offices.includes(p.role)||p.allUkm?'Semua UKM':esc((p.ukmList||[]).map(clubName).join(', ')||'Belum ditugaskan')}</p>`:''}
 <div class="f"><label for="pf-bio">Tentang saya</label><textarea id="pf-bio" data-pp="bio" rows="3">${esc(p.bio||'')}</textarea></div>
 ${isA?`<div class="f"><label for="pf-prestasi">Prestasi</label><textarea id="pf-prestasi" data-pp="prestasi" rows="2" placeholder="mis. Juara 2 POMNAS 2025">${esc(p.prestasi||'')}</textarea></div>`:''}
 ${fld('p','ig','Instagram (tanpa @)')}
 ${isStaffP(p)?`<div class="f"><label for="pf-igPublik">Instagram di profil dan kartu</label>
 <select id="pf-igPublik" data-pp="igPublik"><option value="tidak">Sembunyikan</option>
 <option value="ya" ${p.igPublik==='ya'?'selected':''}>Tampilkan</option></select></div>`:''}
 <h3 style="margin:18px 0 6px">Kontak (privat)</h3><div class="grid">${fld('k','email','Email aktif','email',useServer?'readonly':'')}${fld('k','hp','No. HP / WhatsApp','tel')}${isA?fld('k','dob','Tanggal lahir','date')+fld('k','darurat','Kontak darurat (nama & no.)'):''}</div>
 ${useServer?'':`<div class="otp" id="otpBox">${otpBox(id,k,vv)}</div>`}
 <div class="ckfoot"><button class="pri" id="pfSave">${isA?'Simpan & lanjut ke kuesioner':'Simpan profil'}</button>${newStaff?'<span class="prog">Admin akan menyetujui akun pendamping Anda.</span>':''}</div></div></div>`;
}
function otpBox(id,k,vv){
 const st=vv.state;
 if(st==='valid'&&vv.email===k.email)return `<span class="tag">✓ Email terverifikasi ${fmtT(vv.at)}</span>`;
 if(!k.email)return '<p class="hint" style="margin:0">Isi email lalu simpan untuk menerima kode OTP.</p>';
 const sent=st==='terkirim'&&vv.email===k.email;
 return `<b>Verifikasi email</b><p class="hint" style="margin:2px 0 8px">${sent?`Kode 6 angka sudah dikirim ke ${esc(k.email)} ${fmtT(vv.sentAt)}. Berlaku 15 menit.`:k.otpReq&&!sent?'Permintaan kode terkirim; menunggu email dikirim oleh sistem…':'Kami akan mengirim kode OTP ke email ini untuk memastikan email aktif.'}${st==='salah'?' <b style="color:var(--l4)">Kode salah, coba lagi.</b>':st==='kedaluwarsa'?' <b style="color:var(--l4)">Kode kedaluwarsa; minta kode baru.</b>':''}</p>
 <div class="row" style="margin:0">${sent||st==='salah'?`<label class="sr" for="otpIn">Kode OTP</label><input id="otpIn" inputmode="numeric" maxlength="6" placeholder="123456" style="max-width:140px;letter-spacing:4px;font-weight:700"><button class="pri sm" id="otpCheck">Verifikasi</button>`:''}<button class="ghost sm" id="otpReq">${sent?'Kirim ulang kode':'Kirim kode OTP'}</button></div>${S.mode==='lokal'&&S.otpDemo?`<p class="hint">Mode perangkat: kode contoh <b>${S.otpDemo}</b></p>`:''}`;
}
