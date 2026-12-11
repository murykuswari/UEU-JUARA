'use strict';
/* ================= UEU JUARA · ringkasan eksekutif, peristiwa, data contoh, boot ================= */
let assetsNS=null;
Object.assign(VR,{beranda:rBeranda,exec:rExec,direktori:rDirektori,a360:v=>rA360(v),ukm:rUkm,latihan:rLatihan,pendamping:rPendamping,persetujuan:rPersetujuan,surel:rSurel,pengaturan:rPengaturan,profilsaya:rProfilSaya,isi360:rIsi360});
/* ---------- ringkasan eksekutif ---------- */
function execData(){const ids=scopeAth(),R=ids.map(a360),K=[...S.K.values()].sort(byName),st=[...S.PR.values()].filter(p=>isStaffP(p)&&p.approved!==false);
 const n=R.length,full=R.filter(r=>!r.ob.left.length).length,ver=ids.filter(id=>verifiedEmail(id)).length,cnt=x=>[1,2,3,4].map(l=>R.filter(r=>r[x].lv===l).length),hi=R.filter(r=>r.lv>=3);
 const G=cnt('G'),M=cnt('M'),C=cnt('C'),pc=(a,b)=>b?f1(a/b*100,0)+'%':'0%';
 const lead=`${APP.name} memantau ${n} atlet dari ${K.length} UKM olahraga ${APP.org}, didampingi ${st.length} tenaga pendamping (${['pelatih','gizi','psikolog','fisio'].map(r=>st.filter(p=>p.role===r).length+' '+ROLES[r].toLowerCase()).join(', ')}). ${pc(full,n)} atlet sudah melengkapi seluruh langkah profil dan ${hi.length} atlet (${pc(hi.length,n)}) perlu perhatian di salah satu area.`;
 const points=[`Gizi (ADIME): ${R.filter(r=>r.G.lv).length} atlet sudah dinilai; Level 3–4: ${G[2]+G[3]} atlet.`,`Mental: ${R.filter(r=>r.M.lv).length} atlet sudah mengisi; Level 3–4: ${M[2]+M[3]} atlet${R.some(r=>mtStatus(r.p.uid,false).flag)?'; ada atlet dengan butir 9 PHQ-9 positif yang perlu kontak psikolog segera':''}.`,`Risiko cedera: ${R.filter(r=>r.C.lv).length} atlet sudah dinilai; tidak siap/latihan dimodifikasi: ${C[2]+C[3]} atlet.`,`Program latihan minggu ini sudah diisi pelatih untuk ${K.filter(k=>(curProg(k.id)||{}).mulai===weekStart()).length} dari ${K.length} UKM.`,`Email terverifikasi OTP: ${ver} dari ${n} atlet (${pc(ver,n)}).`];
 const ukm=K.map(k=>{const rs=R.filter(r=>r.p.ukm===k.id);return {name:k.name,n:rs.length,full:rs.filter(r=>!r.ob.left.length).length,hi:rs.filter(r=>r.lv>=3).length}});
 return {n,K,st,R,G,M,C,hi,lead,points,ukm,full,ver}}
function rExec(v){const D=execData();const dist=(a,t)=>`<div class="card"><h3>${t}</h3>${distBar([...a.flatMap((x,i)=>Array(x).fill(i+1)),...Array(Math.max(0,D.n-a.reduce((s,x)=>s+x,0))).fill(0)])}</div>`;
 v.innerHTML=`<div class="hero"><div><h1>Ringkasan eksekutif</h1><p>${APP.name} · ${APP.tag} · ${fmtD(today())}</p></div><div class="row" style="margin:0"><button class="ghost" id="execDl">Unduh ringkasan (HTML)</button>${S.real==='admin'?'<button class="pri" data-view="surel">Kirim ke email</button>':''}</div></div>
 <div class="card concl" style="--c:var(--or)"><h3>Gambaran saat ini</h3><p>${esc(D.lead)}</p><ul class="kf">${D.points.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
 <div class="three">${dist(D.G,'Gizi (ADIME)')}${dist(D.M,'Mental')}${dist(D.C,'Risiko cedera')}</div>
 <div class="card"><h3>Tentang ${APP.name}</h3><div class="exec">
 <div><h4>Tujuan</h4><p>Satu pintu profil dan pendampingan atlet UKM olahraga ${APP.org}: setiap atlet punya profil 360 yang menggabungkan status gizi (ADIME), kondisi mental dan risiko cedera, dibaca bersama oleh pelatih, nutrisionis/dietisien, psikolog dan fisioterapis.</p></div>
 <div><h4>Alur data</h4><ol><li>Atlet membuat profil (biodata, foto, UKM) dan memverifikasi email dengan kode OTP.</li><li>Atlet mengisi asesmen gizi awal, kuesioner mental dan riwayat/risiko cedera, lalu check-in rutin.</li><li>Sistem menghitung level 1–4 (Hijau–Merah) per area dan status keseluruhan.</li><li>Nutrisionis, psikolog dan fisioterapis menilai, memberi pesan dan rencana; pelatih mengisi program latihan UKM yang ikut dihitung dalam beban dan kebutuhan gizi.</li><li>Ringkasan profil dikirim ke email masing-masing; admin memantau seluruh UKM.</li></ol></div>
 <div><h4>Peran</h4><ul><li><b>Admin</b>: seluruh data, akun & persetujuan pendamping, UKM, surel.</li><li><b>Pelatih</b>: program latihan UKM, kesiapan tim (tanpa detail klinis), catatan lapangan.</li><li><b>Nutrisionis/Dietisien</b>: ADIME, suplemen, kesimpulan & program gizi.</li><li><b>Psikolog</b>: kuesioner mental, skrining, pesan dan pendampingan.</li><li><b>Fisioterapis</b>: wellness, beban, OSTRC, penilaian klinis & kembali bertanding.</li><li><b>Atlet</b>: mengisi data, melihat profil 360, program dan pesan pendamping.</li></ul></div>
 <div><h4>Privasi</h4><p>Skor skrining kesehatan mental hanya terlihat psikolog dan admin; pelatih melihat label “dalam pendampingan”. Detail APSQ/REDs hanya untuk fisioterapis. Email dan nomor HP hanya untuk pendamping dan admin. Hasil adalah alat pemantauan, bukan diagnosis.</p></div>
 <div><h4>Indikator keberhasilan</h4><ul><li>Kelengkapan profil ≥ 90% atlet.</li><li>Check-in mental & wellness ≥ 70% hari latihan.</li><li>Atlet Level 3–4 ditindaklanjuti ≤ 48 jam.</li><li>Program latihan terisi setiap minggu di semua UKM.</li></ul></div></div></div>
 <div class="card"><h3>Per UKM</h3><div class="scroll"><table class="stack"><thead><tr><th>UKM</th><th class="r">Atlet</th><th class="r">Profil lengkap</th><th class="r">Perlu perhatian</th></tr></thead><tbody>${D.ukm.map(u=>`<tr><td data-l="UKM">${esc(u.name)}</td><td data-l="Atlet" class="r">${u.n}</td><td data-l="Lengkap" class="r">${u.full}</td><td data-l="Perhatian" class="r">${u.hi}</td></tr>`).join('')}</tbody></table></div></div>`}

/* ---------- unggah gambar ---------- */
async function shrink(file,max=640){const url=URL.createObjectURL(file);const img=await loadImg(url);if(!img)throw new Error('Berkas bukan gambar');const s=Math.min(1,max/Math.max(img.width,img.height));const cv=document.createElement('canvas');cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);const c=cv.getContext('2d');c.drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);const png=file.type==='image/png'||file.type==='image/svg+xml';return {blob:await new Promise(r=>cv.toBlob(r,png?'image/png':'image/jpeg',.86)),data:cv.toDataURL(png?'image/png':'image/jpeg',.86)}}
async function uploadImg(file){const s=await shrink(file);if(S.mode==='lokal'||!assetsNS)return s.data;const r=await assetsNS.upload(s.blob);return r.id}

/* ---------- peristiwa tampilan ---------- */
function athIdFromProfile(){return S.edit&&S.edit.id}
document.addEventListener('click',async e=>{const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
 if(d.a360){e.preventDefault();if(S.role==='atlet'){if(d.a360===meId())go('beranda');else downloadCard(d.a360);return}S.cur=d.a360;go('a360');return}
 if(d.go360){const [id,vw]=d.go360.split('|');if(S.role!=='atlet')S.cur=id;go(vw);return}
 if(d.ukm){e.preventDefault();S.ukmOpen=d.ukm;S.edit=null;go('ukm');if(S.view==='ukm')render();return}
 if(d.form2){S.form=d.form2;S.draft=null;go('inAtlet');return}
 if(d.stepk){go(d.to);return}
 if(d.latukm){S.latUkm=d.latukm;go('latihan');return}
 if(d.latedit){S.latEdit=clone(S.L.get(d.latedit));render();return}
 if(d.latcopy){const l=clone(S.L.get(d.latcopy));const sh=dayDiff(l.mulai,weekStart());l.id='l'+uid();l.mulai=weekStart();l.sesi.forEach(s=>{s.id=uid();if(s.tgl)s.tgl=addDays(s.tgl,sh)});l.by=S.uid||'lokal';l.byName=pr(meId()).name||S.meName||ROLES[S.role];S.latEdit=l;render();return}
 if(d.latdel){if(d.arm){S.L.delete(d.latdel);del('latihan/'+d.latdel);render()}else{d.arm=1;t.textContent='Yakin hapus?';setTimeout(()=>{if(t.isConnected){t.textContent='Hapus';delete t.dataset.arm}},3500)}return}
 if(d.lsdel!=null&&S.latEdit){S.latEdit.sesi.splice(+d.lsdel,1);render();return}
 if(d.appr){const p=pr(d.appr);p.approved=true;saveProfil(p);toast(p.name+' disetujui sebagai '+ROLES[p.role]);render();return}
 if(d.rejr){const p=pr(d.rejr);if(d.arm){S.PR.delete(p.uid);del('profil/'+p.uid);render()}else{d.arm=1;t.textContent='Yakin tolak?';setTimeout(()=>{if(t.isConnected){t.textContent='Tolak';delete t.dataset.arm}},3500)}return}
 switch(t.id){
  case 'latNew':S.latEdit=newLat(S.latUkm);render();break;
  case 'lsAdd':{const l=S.latEdit;const last=l.sesi.at(-1);l.sesi.push({id:uid(),tgl:last?addDays(last.tgl,1):l.mulai,jam:last?last.jam:'16:00',dur:90,rpe:6,jenis:'Teknik',isi:'',lok:last?last.lok:''});render();break}
  case 'latCancel':S.latEdit=null;render();break;
  case 'latSave':{const l=S.latEdit;if(!l.sesi.length){toast('Tambahkan minimal satu sesi');break}l.mulai=weekStart(l.mulai);l.sesi.forEach(s=>{s.dur=num(s.dur)??'';s.rpe=num(s.rpe)??''});S.latEdit=null;saveLat(l);toast('Program latihan '+clubName(l.ukm)+' disimpan');render();break}
  case 'nuAdd':{const nm=tx($('nuName').value);if(!nm){toast('Isi nama UKM');break}const k={id:'u'+uid(),name:/^ukm/i.test(nm)?nm:'UKM '+nm,cabor:tx($('nuCab').value),desc:'',logo:'',createdAt:Date.now()};saveUkm(k);toast(k.name+' dibuat');render();break}
  case 'ukBack':S.ukmOpen=null;S.edit=null;render();break;
  case 'ukEdit':S.edit={ukm:S.ukmOpen,d:clone(S.K.get(S.ukmOpen))};render();break;
  case 'ukCancel':S.edit=null;render();break;
  case 'ukSave':{const k=S.edit.d;k.name=tx($('ukN').value)||k.name;k.cabor=tx($('ukC').value);k.desc=$('ukD').value.trim();S.edit=null;saveUkm(k);toast('Profil UKM disimpan');render();break}
  case 'ukDel':{const id=S.ukmOpen;if(athletesOf(id).length){toast('Pindahkan atlet UKM ini dulu');break}if(d.arm){S.K.delete(id);del('ukm/'+id);S.ukmOpen=null;S.edit=null;render()}else{d.arm=1;t.textContent='Yakin hapus UKM?';setTimeout(()=>{if(t.isConnected){t.textContent='Hapus UKM';delete t.dataset.arm}},3500)}break}
  case 'btnDemo':loadSamples(true);toast('Data contoh dimuat');render();break;
  case 'execDl':{const D=execData();const html=`<!DOCTYPE html><html lang="id"><meta charset="utf-8"><title>Ringkasan eksekutif ${APP.name}</title><body style="margin:0;background:#f3f5f9">${asRole('admin',()=>adminMail().html)}</body></html>`;const name='ringkasan-eksekutif-ueu-unggul-'+today()+'.html';if(dl){try{await dl.save({filename:name,data:html});toast('Ringkasan diunduh');break}catch(er){}}toast('Unduhan tidak tersedia di tampilan ini');void D;break}
  case 'pfSave':await saveMyProfile();break;
 }
});
async function saveMyProfile(){const ed=S.edit;if(!ed||!ed.p)return;const p=ed.p,k=ed.k,id=ed.id,isA=S.role==='atlet';
 p.name=tx(p.name);if(!p.name){toast('Isi nama lengkap');return}
 if(isA){if(!p.ukm){toast('Pilih UKM');return}if(!p.sex){toast('Pilih jenis kelamin');return}p.role='atlet'}
 else if(S.real==='admin'&&id===S.uid){p.role='admin';p.approved=true}else if(!STAFF.includes(p.role)){toast('Pilih peran Anda');return}
 if(k.email&&!EMAIL_RE.test(k.email)){toast('Format email belum benar');return}
 if(!isA&&p.approved==null)p.approved=S.real==='admin';
 const first=!pr(id).uid;p.uid=id;p.createdAt=p.createdAt||Date.now();
 if(isA&&!p.cabor){const u=S.K.get(p.ukm);if(u&&u.cabor)p.cabor=u.cabor}
 const em0=(S.KT.get(id)||{}).email;S.edit=null;
 try{await saveProfil(clone(p));await saveKontak(id,clone(k))}catch(e){return}
 toast(first?(isA?'Profil dibuat. Lanjutkan langkah berikutnya.':'Pendaftaran terkirim ke admin'):'Profil disimpan');
 if(S.mode!=='lokal'&&S.canEdit&&!S.owner)setStaffRole();
 if(k.email&&k.email!==em0&&EMAIL_RE.test(k.email)&&(S.V.get(id)||{}).state!=='valid')toast('Profil disimpan. Tekan “Kirim kode OTP” untuk verifikasi email.');
 if(isA&&first)go('isi360');else render()}
document.addEventListener('input',e=>{const el=e.target,d=el.dataset;
 if(d.pp&&S.edit&&S.edit.p){if(el.type!=='checkbox')S.edit.p[d.pp]=el.value;return}
 if(d.pk&&S.edit&&S.edit.k){S.edit.k[d.pk]=el.value.trim();return}
 if(d.lt&&S.latEdit){S.latEdit[d.lt]=el.value;return}
 if(d.ls&&S.latEdit){const [i,f]=d.ls.split('|');S.latEdit.sesi[+i][f]=el.value;return}
 if(el.id==='dirQ'){S.dirQ=el.value;clearTimeout(tR);tR=setTimeout(()=>{render();const n=$('dirQ');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)}});
document.addEventListener('change',async e=>{const el=e.target,d=el.dataset;
 if(d.pp&&S.edit&&S.edit.p){S.edit.p[d.pp]=el.type==='checkbox'?el.checked:el.value;if(d.pp==='role'||d.pp==='ukm'||d.pp==='allUkm'){const k=S.K.get(S.edit.p.ukm);if(d.pp==='ukm'&&k&&!S.edit.p.cabor)S.edit.p.cabor=k.cabor||''}return}
 if(d.pul2&&S.edit&&S.edit.p){const s=new Set(S.edit.p.ukmList||[]);el.checked?s.add(d.pul2):s.delete(d.pul2);S.edit.p.ukmList=[...s];return}
 if(d.lt&&S.latEdit){S.latEdit[d.lt]=el.value;return}
 if(d.ls&&S.latEdit){const [i,f]=d.ls.split('|');S.latEdit.sesi[+i][f]=el.value;return}
 if(el.id==='latU'){S.latUkm=el.value;render();return}
 if(el.id==='asStaff'){S.asStaff[S.role]=el.value;S.club='';S.cur=null;S.edit=null;render();return}
 if(el.id==='asAth'){S.asAth=el.value;S.edit=null;S.mtf=null;render();return}
 if(d.prole2){const p=pr(d.prole2);p.role=el.value;saveProfil(p);toast('Peran diubah');return}
 if(d.pukm){const p=pr(d.pukm);p.ukm=el.value;saveProfil(p);toast(p.name+' dipindah ke '+clubName(p.ukm));return}
 if(d.pall){const p=pr(d.pall);p.allUkm=el.checked;saveProfil(p);render();return}
 if(d.pul){const [id,u]=d.pul.split('|');const p=pr(id);const s=new Set(p.ukmList||[]);el.checked?s.add(u):s.delete(u);p.ukmList=[...s];saveProfil(p);return}
 if(el.id==='stOtp'){S.SET.otpAuto=el.checked;saveSet();toast('Disimpan');return}
 if(el.id==='stAuto'){S.SET.autoMail=el.checked;saveSet();toast(el.checked?'Kirim otomatis mingguan aktif':'Kirim otomatis nonaktif');return}
 if(el.type==='file'&&el.files&&el.files[0]){const f=el.files[0];if(f.size>8e6){toast('Gambar terlalu besar (maks. 8 MB)');return}toast('Mengunggah…');let id;try{id=await uploadImg(f)}catch(er){toast('Gagal mengunggah gambar'+(er&&er.message?': '+er.message:''));return}
  if(el.id==='pfPhoto'&&S.edit&&S.edit.p){S.edit.p.photo=id;const p0=S.PR.get(S.edit.id);if(p0){p0.photo=id;saveProfil(p0)}toast('Foto diperbarui');const box=document.querySelector('.pside .pimg');if(box)box.innerHTML=avatar(S.edit.p,140);return}
  if(el.id==='ukL'&&S.edit&&S.edit.d){S.edit.d.logo=id;const k=S.K.get(S.edit.d.id);if(k){k.logo=id;saveUkm(k)}toast('Logo UKM diperbarui');render();return}
  if(el.id==='stLogo'){S.SET.logo=id;saveSet();toast('Logo kampus diperbarui');hdr();render();return}}});

/* ---------- kepala halaman ---------- */
function hdr(){const el=$('brandLogo');if(!el)return;el.innerHTML=`<img src="${S.SET.logo?blobUrl(S.SET.logo):'logo-ueu.png'}" alt="Universitas Esa Unggul">`}

/* ---------- data contoh ---------- */
const SAMPLE_U=[['u-atletik','UKM Atletik','Atletik','Wadah mahasiswa pelari, pelompat dan pelempar. Latihan rutin Selasa, Kamis dan Sabtu di stadion mitra kampus. Prestasi: 3 medali POMPROV 2025.',['100 m','400 m','1500 m','Lompat jauh','Tolak peluru','10.000 m']],
 ['u-bultang','UKM Bulu Tangkis','Bulu tangkis','Latihan teknik dan sparing tiga kali seminggu di GOR kampus. Langganan juara kejuaraan antarkampus Jakarta Barat.',['Tunggal putra','Tunggal putri','Ganda putra','Ganda putri','Ganda campuran','Tunggal putra']],
 ['u-silat','UKM Pencak Silat','Pencak silat','Kategori tanding dan seni. Membina atlet untuk Kejurnas Mahasiswa dan POMNAS.',['Kelas A','Kelas B','Kelas C','Kelas D','Seni tunggal','Seni ganda']],
 ['u-futsal','UKM Futsal','Futsal','Tim putra dan putri. Kompetisi liga mahasiswa setiap semester dan turnamen antar-universitas.',['Kiper','Anchor','Flank','Pivot','Flank','Pivot']],
 ['u-renang','UKM Renang','Renang','Latihan pagi di kolam mitra kampus; fokus gaya bebas, punggung dan kupu-kupu.',['50 m gaya bebas','100 m gaya punggung','200 m gaya ganti','100 m gaya kupu-kupu','400 m gaya bebas','50 m gaya dada']],
 ['u-voli','UKM Bola Voli','Bola voli','Tim indoor putra dan putri, latihan Senin, Rabu dan Jumat sore. Juara 2 Liga Voli Mahasiswa 2025.',['Spiker','Libero','Tosser','Middle blocker','Opposite','Spiker']],
 ['u-basket','UKM Bola Basket','Bola basket','Tim 5x5 dan 3x3. Mengikuti Liga Mahasiswa dan turnamen 3x3 nasional.',['Point guard','Shooting guard','Small forward','Power forward','Center','Shooting guard']],
 ['u-tkd','UKM Taekwondo','Taekwondo','Kyorugi dan poomsae. Latihan di dojang kampus empat kali seminggu.',['Kyorugi -54 kg','Kyorugi -63 kg','Poomsae','Kyorugi -49 kg','Kyorugi -68 kg','Poomsae']]];
const FNAMES=['Rina Kartika','Sari Ramadhani','Ayu Lestari','Nadia Putri','Intan Permata','Laras Wulandari','Putri Lestari','Sinta Maharani','Dinda Safitri','Maya Anggraini','Citra Kirana','Fitri Handayani','Anisa Rahma','Bella Oktaviani','Rahma Aulia','Tiara Salsabila','Nabila Zahra','Dewi Kurnia','Yuni Astuti','Salsa Amelia','Vina Marlina','Keisha Ramadhani','Lia Septiani','Zahra Nuraini'];
const MNAMES=['Bima Saputra','Dimas Pratama','Fajar Nugroho','Rizky Firmansyah','Hendra Wijaya','Raka Aditya','Bayu Nugroho','Yoga Pratama','Arif Hidayat','Galih Prakoso','Ilham Maulana','Kevin Santoso','Reza Mahendra','Andre Wibowo','Faisal Akbar','Daffa Ramadhan','Gilang Saputra','Naufal Rizki','Rafi Ananda','Satria Wibisono','Teguh Prasetyo','Wahyu Hidayat','Yusuf Alamsyah','Zaki Firdaus'];
const PRESTASI=['Juara 1 POMPROV DKI 2025','Juara 2 Kejurnas Mahasiswa 2025','Medali perunggu POMNAS 2024','Juara 1 Liga Mahasiswa Jakarta 2025','Finalis Kejuaraan Antarkampus 2025','Juara 3 Open Tournament 2025','',''];
const isSample=id=>String(id).startsWith('contoh-');
function loadSamples(force){let seed=2026;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const g=genSamples(),t=today(),ws=weekStart();
 const U=SAMPLE_U;U.forEach(([id,name,cabor,desc])=>{if(force||!S.K.has(id))S.K.set(id,{id,name,cabor,desc,logo:'',sample:true})});
 const PRODI=['Ilmu Gizi','Fisioterapi','Manajemen','Teknik Informatika','Psikologi','Ilmu Komunikasi','Hukum','Kesehatan Masyarakat','Akuntansi','Desain Komunikasi Visual','Farmasi','Teknik Industri'];
 const ids=[];let fi=0,mi=0;const N=48;
 for(let n=0;n<N;n++){const tpl=g.recs[n<8?n:[1,3,4,7,1,3,0,7,4,2,1,5,3,6,7,4,1,3,4,7][n%20]],ui=Math.floor(n/6),[uk,,cab,,pos]=U[ui];const sex=tpl.sex;const nm=sex==='P'?FNAMES[fi++%FNAMES.length]:MNAMES[mi++%MNAMES.length];
  const id=n<8?tpl.id:'contoh-a'+n;const r=clone(tpl);const k=.9+rnd()*.2;r.id=id;r.uid=id;r.name=nm;r.club=uk;r.sport=cab;r.nomor=pos[n%6];r.photo='';r.sample=true;
  ['an.wt','in.ei','in.cho','in.pro'].forEach(pth=>{const v=num(get(r,pth));if(v!=null)set(r,pth,+(v*k).toFixed(1))});S.AD.set(id,r);
  if(g.C[tpl.id])S.C.set(id,g.C[tpl.id].map(i=>({...clone(i),id:(n<8?'':id+'-')+i.id})));ids.push(id);
  S.PR.set(id,{uid:id,role:'atlet',name:nm,ukm:uk,cabor:cab,posisi:pos[n%6],nim:'20'+(21+n%4)+String(10100+n*37),prodi:PRODI[n%PRODI.length],angkatan:String(2021+n%4),sex,ht:String(get(r,'an.ht')||(sex==='P'?160:171)),wt:String(get(r,'an.wt')||''),bio:['Fokus menjaga konsistensi latihan dan nilai kuliah.','Target musim ini: masuk tim inti dan juara antarkampus.','Senang latihan pagi; sedang memperbaiki teknik dasar.','Kapten tim; ingin membawa UKM ke POMNAS.'][n%4],prestasi:PRESTASI[n%PRESTASI.length],ig:nm.split(' ')[0].toLowerCase()+'.'+nm.split(' ')[1].toLowerCase(),approved:true,sample:true,createdAt:Date.now()-(60-n)*864e5})}
 g.M.forEach(m=>{const mm={...m};mm.club=S.AD.get(m.ath)?S.AD.get(m.ath).club:'';S.M.set(mm.id,mm)});
 ids.forEach((id,i)=>{S.KT.set(id,{email:pr(id).name.toLowerCase().replace(/[^a-z]+/g,'.')+'@contoh.ac.id',hp:'0812-'+String(3000+i*7)+'-'+String(1000+i*13),dob:(2001+i%5)+'-0'+(1+i%9)+'-1'+(i%9),darurat:'Orang tua · 0813-0000-'+String(2000+i)});if(i%6!==5)S.V.set(id,{state:'valid',email:S.KT.get(id).email,at:Date.now()-i*36e5});else S.V.set(id,{state:'terkirim',email:S.KT.get(id).email,sentAt:Date.now()-36e5})});
 ids.forEach((id,i)=>{if(i%8===7)return;S.C.set(id,[...(S.C.get(id)||[]),{id:'aw'+id,t:'awal',d:addDays(t,-25+i%5),by:'atlet',ts:Date.now()-(25-i%5)*864e5,tujuan:['Menjaga performa','Menambah massa otot','Turun/menjaga kelas berat','Menurunkan lemak'][i%4],makanUtama:i%3?3:2,sarapan:i%9===0?'Jarang/tidak pernah':'Selalu',sayur:i%7===0?'<2 porsi':i%3?'2–4 porsi':'≥5 porsi',minum:i%10===1?1.5:2.5,jajan:i%8===0?'Hampir tiap hari':i%2?'Jarang':'1–3×/minggu',alergi:i%11===0?'Udang':'',pantang:i%13===0?'Vegetarian':'',diet:i%9===2?'Sedang dijalani':'Tidak pernah',haid:pr(id).sex==='P'?(i%11===0?'Tidak teratur':'Teratur'):'Tidak relevan',tulang:i%17===0?'Pernah':'Tidak',lelah:i%7===0?'Kadang-kadang':'Tidak',kendala:i%2?'Jadwal kuliah padat sampai sore':'Uang makan terbatas di akhir bulan',note:''}])});
 ids.forEach((id,i)=>{const a=S.AD.get(id),L=S.C.get(id)||[];a.rev=a.rev||{};L.forEach((c,j)=>{if(!(i%4===0&&j===L.length-1))a.rev[c.id]=1})});
 const mt=mtDemo(ids,rnd);Object.entries(mt).forEach(([id,E])=>{if(ids.indexOf(id)%11!==10)S.MT.set(id,E)});
 const cd=cdDemo(ids,rnd);Object.entries(cd.E).forEach(([id,E])=>{if(ids.indexOf(id)%13!==12)S.CD.set(id,E)});Object.entries(cd.F).forEach(([id,f])=>S.FS.set(id,{...f,at:Date.now(),updatedAt:Date.now(),byName:'Andi Prasetyo'}));Object.entries(cd.CP).forEach(([id,c])=>{if(Object.keys(c).length)S.CP.set(id,{...c,byName:'Pelatih UKM'})});
 ids.forEach((id,i)=>{const st=mtStatus(id,false);if(st.flag)S.PS.set(id,{dampingi:true,toAth:'Terima kasih sudah jujur mengisi. Saya akan menghubungimu hari ini untuk ngobrol santai.',toCoach:'Atlet sedang dalam pendampingan; mohon kurangi tekanan target minggu ini.',byName:'Lestari Handayani',updatedAt:Date.now()});else if(st.lv===3)S.PS.set(id,{toAth:'Jadwalkan konseling singkat minggu ini lewat WhatsApp psikolog tim.',toCoach:'Beri ruang bicara singkat sebelum latihan.',byName:'Lestari Handayani',updatedAt:Date.now()});else if(i%5===0)S.PS.set(id,{toAth:'Pertahankan rutinitas tidur dan latihan napas sebelum tanding.',byName:'Lestari Handayani',updatedAt:Date.now()})});
 const STF=[['contoh-p1','pelatih','Rudi Hartanto','S.Or., Pelatih Atletik Level 1',['u-atletik']],['contoh-p2','pelatih','Agus Setiawan','S.Pd., Lisensi B PBSI',['u-bultang']],['contoh-p3','pelatih','Wahyu Kurnia','Pelatih Pencak Silat Nasional',['u-silat']],['contoh-p4','pelatih','Dedi Kurniawan','Lisensi C AFC Futsal',['u-futsal']],['contoh-p5','pelatih','Maria Ulfa','Pelatih Renang Level 2',['u-renang']],['contoh-p6','pelatih','Taufik Ramadhan','Pelatih Bola Voli Tingkat 1',['u-voli']],['contoh-p7','pelatih','Hendro Saputra','Lisensi B Perbasi',['u-basket']],['contoh-p8','pelatih','Kim Ji-hoon','Sabeum DAN 4 Kukkiwon',['u-tkd']],
  ['contoh-g1','gizi','Dewi Anggraini','S.Gz., RD, Dietisien Olahraga',null],['contoh-g2','gizi','Nur Aini','S.Gz., Dietisien',['u-silat','u-renang','u-tkd']],['contoh-g3','gizi','Hana Pertiwi','S.Gz., M.Gizi',['u-atletik','u-bultang','u-futsal']],
  ['contoh-s1','psikolog','Lestari Handayani','M.Psi., Psikolog Olahraga',null],['contoh-s3','psikolog','Bagus Santoso','M.Psi., Psikolog',['u-futsal','u-voli','u-basket']],
  ['contoh-f1','fisio','Andi Prasetyo','S.Ft., Ftr., Fisioterapis Olahraga',['u-atletik','u-futsal','u-voli']],['contoh-f2','fisio','Siti Rahma','S.Tr.Ftr.',['u-bultang','u-silat','u-renang']],['contoh-f3','fisio','Rendy Kusuma','S.Ft., Ftr.',['u-basket','u-tkd']],
  ['contoh-s2','psikolog','Yudha Prakoso','M.Psi., Psikolog (pendaftar baru)',['u-tkd']]];
 const BIO={pelatih:'Melatih atlet mahasiswa dengan program bertahap berbasis data beban dan pemulihan.',gizi:'Mendampingi gizi atlet dengan Proses Asuhan Gizi Terstandar (ADIME).',psikolog:'Psikolog olahraga: kesiapan mental, regulasi emosi dan kesejahteraan atlet.',fisio:'Fisioterapi olahraga: skrining, pencegahan cedera dan kembali bertanding.'};
 const KEA={pelatih:'Periodisasi, teknik, taktik',gizi:'Gizi olahraga, komposisi tubuh, REDs',psikolog:'Mental skills, kecemasan bertanding',fisio:'Rehabilitasi ACL, manajemen beban'};
 STF.forEach(([id,role,name,gelar,uk],i)=>{S.PR.set(id,{uid:id,role,name,gelar,ukmList:uk||[],allUkm:!uk,approved:id!=='contoh-s2',bio:BIO[role],keahlian:KEA[role],ig:name.split(' ')[0].toLowerCase()+'.ueu',sample:true});S.KT.set(id,{email:name.toLowerCase().replace(/[^a-z]+/g,'.')+'@contoh.ac.id',hp:'0811-'+String(5000+i*11)});if(id!=='contoh-s2')S.V.set(id,{state:'valid',email:S.KT.get(id).email,at:Date.now()})});
 const JEN=[['Teknik','Drill teknik dasar dan variasi gerak'],['Fisik – kekuatan','Sirkuit kekuatan tubuh bawah dan core'],['Taktik','Pola permainan dan simulasi situasi'],['Fisik – ketahanan','Interval aerobik 6 × 4 menit'],['Kelincahan','Ladder drill dan change of direction'],['Pemulihan','Mobilitas, peregangan, pendinginan'],['Uji coba / tanding','Sparing internal 2 × 25 menit']];
 const FASEW=['Persiapan umum','Persiapan umum','Persiapan khusus','Persiapan khusus'];
 U.forEach(([uk,nm],ui)=>{const coach=STF.find(x=>x[1]==='pelatih'&&x[4][0]===uk);[0,-7,-14,-21].forEach((off,j)=>{if(ui===6&&j===0)return;const ms=addDays(ws,off),id='lat-'+uk+'-'+j;const n=j===0&&ui%2?4:3;
  S.L.set(id,{id,ukm:uk,mulai:ms,judul:j===0?'Persiapan kejuaraan antarkampus':'Blok '+(4-j)+' · '+FASEW[3-j],fase:FASEW[3-j],komp:addDays(ws,24),catatan:j===0?'Bawa botol minum 1 L. Isi wellness pagi dan sRPE setelah sesi. Datang 15 menit lebih awal untuk pemanasan.':'',
   sesi:[0,1,2,3].slice(0,n).map(k=>({id:id+k,tgl:addDays(ms,[0,2,4,5][k]),jam:k===3?'08:00':'16:00',dur:[90,75,100,60][k],rpe:Math.min(9,[6,7,5,8][k]+(ui%2)-(j===3?1:0)),jenis:JEN[(k+ui+j)%7][0],isi:JEN[(k+ui+j)%7][1],lok:['GOR Esa Unggul','Lapangan kampus','Stadion mitra','Kolam mitra'][(ui+k)%4]})),by:coach[0],byName:coach[2],at:Date.now()-j*7*864e5})})});
 const now=Date.now();[['OTP',ids[0]],['Ringkasan atlet',ids[1]],['Ringkasan atlet',ids[2]],['Ringkasan Pelatih','contoh-p1'],['Ringkasan eksekutif','lokal-admin']].forEach(([j,id],i)=>{const m={id:'contoh-m'+i,to:(S.KT.get(id)||{email:'admin@contoh.ac.id'}).email,uid:id,jenis:j,subj:j,at:now-i*36e5,ok:true,demo:true};S.MAIL.set(m.id,m)});
 if(S.mode==='lokal'){S.PR.set('lokal-admin',{uid:'lokal-admin',role:'admin',name:'Mury Kuswari',gelar:'Admin UEU JUARA',approved:true,allUkm:true});S.KT.set('lokal-admin',{email:'admin@contoh.ac.id'});S.V.set('lokal-admin',{state:'valid',email:'admin@contoh.ac.id',at:now})}
 S.SET.otpAuto=S.SET.otpAuto!==false;syncA();saveLocal()}
function autoSeed(){if(!S.owner||S.mode==='lokal'||S.SET.seeded||S.K.size||[...S.PR.values()].some(p=>p.role==='atlet'))return;S.SET.seeded=true;saveSet();pushSamples()}
async function pushSamples(){if(!db||S.mode==='lokal')return;toast('Mengisi database dengan data contoh…');S.bulk=true;loadSamples(false);const W=[];
 S.K.forEach(k=>{if(k.sample)W.push(['ukm/'+k.id,k])});S.L.forEach(l=>{if(l.id.startsWith('lat-u-'))W.push(['latihan/'+l.id,l])});
 S.PR.forEach(p=>{if(isSample(p.uid)){W.push(['profil/'+p.uid,p]);if(S.KT.has(p.uid))W.push(['kontak/'+p.uid,S.KT.get(p.uid)]);if(S.V.has(p.uid))W.push(['verif/'+p.uid,S.V.get(p.uid)])}});
 S.AD.forEach((r,id)=>{if(isSample(id))W.push(['atlet/'+id,{...r,updatedAt:Date.now()}])});
 [['cek',S.C],['mental',S.MT],['cedera',S.CD]].forEach(([c,m])=>m.forEach((it,id)=>{if(isSample(id))W.push([c+'/'+id,{items:it.slice(-500),club:(pr(id).ukm||''),ukm:pr(id).ukm||'',updatedAt:Date.now()}])}));
 [['psi',S.PS],['fis',S.FS],['cdpel',S.CP]].forEach(([c,m])=>m.forEach((d,id)=>{if(isSample(id))W.push([c+'/'+id,d])}));S.M.forEach(m=>{if(isSample(m.ath))W.push(['komen/'+m.id,m])});
 let n=0;for(let i=0;i<W.length;i+=25){await Promise.all(W.slice(i,i+25).map(([p,d])=>db.doc(p).set(clone(d)).then(()=>n++).catch(()=>{})))}S.SET.seeded=true;saveSet();S.bulk=false;toast(n+' dokumen data contoh tersimpan');syncA();render()}
async function clearSamples(){if(!db||S.mode==='lokal')return;S.bulk=true;const P=[];S.K.forEach(k=>{if(k.sample)P.push('ukm/'+k.id)});S.L.forEach(l=>{if(l.id.startsWith('lat-u-'))P.push('latihan/'+l.id)});
 [...S.PR.keys()].filter(isSample).forEach(id=>['profil','kontak','verif','atlet','cek','mental','cedera','psi','fis','cdpel','psirah'].forEach(c=>P.push(c+'/'+id)));S.M.forEach(m=>{if(isSample(m.ath))P.push('komen/'+m.id)});
 for(let i=0;i<P.length;i+=25)await Promise.all(P.slice(i,i+25).map(p=>db.doc(p).delete().catch(()=>{})));S.bulk=false;toast('Data contoh dihapus');}
function sampleAccounts(){const by=r=>[...S.PR.values()].filter(p=>p.role===r&&isSample(p.uid)&&p.approved!==false).sort(byName);return [['pelatih',by('pelatih')],['gizi',by('gizi')],['psikolog',by('psikolog')],['fisio',by('fisio')],['atlet',by('atlet').sort((a,b)=>(onboard(b.uid).done||0)-(onboard(a.uid).done||0))]].filter(x=>x[1].length)}
function sampleCard(){const L=sampleAccounts();if(!L.length||S.real!=='admin')return '';return `<div class="card"><h3>Akun contoh untuk uji coba</h3><p class="hint">Semua nama dan data fiktif. Pilih “Masuk sebagai” untuk melihat dasbor persis seperti yang dilihat akun tersebut; kembali lewat menu “Lihat sebagai”.</p><div class="sacc">${L.map(([r,ps])=>`<div><small>${ROLES[r]} · ${ps.length} akun</small>${ps.slice(0,r==='atlet'?4:3).map(p=>`<div class="sa"><span class="pp">${avatar(p,34)}<span><b>${esc(p.name)}</b><small>${esc(r==='atlet'?clubName(p.ukm):p.allUkm?'Semua UKM':(p.ukmList||[]).map(clubName).join(', '))}</small></span></span><button class="ghost sm" data-asacc="${esc(p.uid)}">Masuk sebagai</button></div>`).join('')}</div>`).join('')}</div></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.asacc){const p=pr(t.dataset.asacc);S.role=p.role;S.club='';S.cur=null;S.view='';S.edit=null;S.coach=p.role==='pelatih';if(p.role==='atlet')S.asAth=p.uid;else{S.asStaff=S.asStaff||{};S.asStaff[p.role]=p.uid}render();window.scrollTo({top:0});return}
 if(t.id==='btnPush'){pushSamples();return}
 if(t.id==='btnClear'){if(t.dataset.arm){clearSamples();delete t.dataset.arm}else{t.dataset.arm=1;t.textContent='Yakin hapus semua data contoh?';setTimeout(()=>{if(t.isConnected){t.textContent='Hapus data contoh';delete t.dataset.arm}},3500)}return}});

/* ---------- boot ---------- */
function loadLocal(){try{const j=JSON.parse(localStorage.getItem(LKEY2)||'null');if(!j||!Array.isArray(j.PR)||!j.PR.length)return false;
 (j.AD||[]).forEach(r=>S.AD.set(r.id,r));Object.entries(j.C||{}).forEach(([k,v])=>S.C.set(k,v));(j.K||[]).forEach(k=>S.K.set(k.id,k));(j.M||[]).forEach(m=>S.M.set(m.id,m));(j.PR||[]).forEach(p=>S.PR.set(p.uid,p));
 [['KT',S.KT],['V',S.V],['MT',S.MT],['CD',S.CD],['PS',S.PS],['FS',S.FS],['CP',S.CP],['PSR',S.PSR]].forEach(([k,m])=>Object.entries(j[k]||{}).forEach(([a,b])=>m.set(a,b)));(j.L||[]).forEach(l=>S.L.set(l.id,l));(j.MAIL||[]).forEach(m=>S.MAIL.set(m.id,m));S.SET=j.SET||{};syncA();return true}catch(e){return false}}
function bootLocal(){S.mode='lokal';S.real=S.role='admin';S.uid='lokal-admin';S.owner=true;S.meName='Mury Kuswari';if(!loadLocal())loadSamples(true);S.asAth=athletesOf().sort(byName)[0]?.uid;S.ready=true;hdr();render()}
function setStaffRole(){const p=pr(S.uid);const r=S.owner?'admin':(STAFF.includes(p.role)&&p.approved!==false)?p.role:'tunggu';if(r!==S.real){S.real=r;S.role=r;S.view='';S.coach=r==='pelatih'}}
bootLocal();
(async()=>{
 try{dl=await window.claude?.use?.('downloads')}catch(e){}
 try{assetsNS=await window.claude?.use?.('assets')}catch(e){}
 let d=null,u=null;try{d=await window.claude?.use?.('db');u=await window.claude?.use?.('user')}catch(e){}
 if(!d||!u)return;let me=null;try{me=await u.me()}catch(e){}if(!me||!me.id)return;
 let owner=false,canEdit=false;try{owner=!!(await u.isOwner())}catch(e){}try{canEdit=!!(await u.canEdit())}catch(e){canEdit=!!me.canEdit}
 db=d;user=u;S.mode='db';S.uid=me.id;S.meName=me.name||'';S.owner=owner;S.canEdit=canEdit||owner;
 [S.A,S.AD,S.C,S.K,S.M,S.PR,S.KT,S.V,S.L,S.MT,S.CD,S.PS,S.FS,S.CP,S.PSR,S.MAIL,S.OTPD].forEach(m=>m.clear());S.SET={};S.ready=false;S.cur=null;S.club='';S.view='';S.asAth=null;
 const timer=setTimeout(()=>{if(!S.ready){S.ready=true;render()}},12000);
 const done=()=>{if(!S.ready){clearTimeout(timer);S.ready=true;if(S.canEdit)setStaffRole();hdr();render();if(owner){otpPump();autoMailCheck();autoSeed()}}else{upd();if(owner)otpPump()}};
 const items=v=>Array.isArray(v&&v.items)?v.items:[];
 let tq=0;const upd=()=>{if(tq)return;tq=setTimeout(()=>{tq=0;syncA();soft()},S.bulk?1500:120)};
 const coll=(col,fn,first)=>db.collection(col).onSnapshot(snap=>{fn(snap);if(first)first();else if(S.ready)upd()},()=>{if(first)first()});
 const docOne=(path,fn)=>db.doc(path).onSnapshot(s=>{fn(s.exists?s.data():null);if(S.ready)upd()},()=>{});
 coll('ukm',snap=>{S.K.clear();snap.docs.forEach(x=>{const k={...x.data()};k.id=k.id||x.id;S.K.set(k.id,k)})});
 coll('latihan',snap=>{S.L.clear();snap.docs.forEach(x=>{const l={...x.data()};l.id=l.id||x.id;S.L.set(l.id,l)})});
 docOne('pengaturan/umum',v=>{S.SET=v||{};hdr()});
 coll('profil',snap=>{S.PR.clear();snap.docs.forEach(x=>{const p={...x.data()};p.uid=p.uid||x.id;S.PR.set(p.uid,p)});if(S.canEdit)setStaffRole()},done);
 if(S.canEdit){
  coll('kontak',snap=>{S.KT.clear();snap.docs.forEach(x=>S.KT.set(x.id,{...x.data()}));if(owner)otpPump()});
  coll('verif',snap=>{S.V.clear();snap.docs.forEach(x=>S.V.set(x.id,{...x.data()}));otpRefresh()});
  coll('atlet',snap=>{snap.docs.forEach(x=>{const r={...x.data()};r.id=r.id||x.id;const l=S.AD.get(r.id);if(!l||(r.updatedAt||0)>=(l.updatedAt||0))S.AD.set(r.id,r)})});
  coll('cek',snap=>{snap.docs.forEach(x=>S.C.set(x.id,items(x.data())))});
  coll('mental',snap=>{snap.docs.forEach(x=>S.MT.set(x.id,items(x.data())))});
  coll('cedera',snap=>{snap.docs.forEach(x=>S.CD.set(x.id,items(x.data())))});
  [['psi',S.PS],['fis',S.FS],['cdpel',S.CP],['psirah',S.PSR]].forEach(([c,m])=>coll(c,snap=>{m.clear();snap.docs.forEach(x=>m.set(x.id,{...x.data()}))}));
  coll('komen',snap=>{S.M.clear();snap.docs.forEach(x=>S.M.set(x.id,{...x.data(),id:x.id}))});
  coll('surel',snap=>{S.MAIL.clear();snap.docs.forEach(x=>S.MAIL.set(x.id,{...x.data(),id:x.id}))});
  if(owner)coll('otp',snap=>{S.OTPD.clear();snap.docs.forEach(x=>S.OTPD.set(x.id,{...x.data()}));otpPump()});
 }else{
  S.real=S.role='atlet';
  const id=me.id;
  docOne('kontak/'+id,v=>{if(v)S.KT.set(id,v);else S.KT.delete(id)});
  docOne('verif/'+id,v=>{if(v)S.V.set(id,v);else S.V.delete(id);otpRefresh();if(v&&v.state==='valid'&&S.view==='profilsaya')toast('Email terverifikasi')});
  docOne('atlet/'+id,v=>{if(v)S.AD.set(id,{...v,id})});
  docOne('cek/'+id,v=>S.C.set(id,items(v)));docOne('mental/'+id,v=>S.MT.set(id,items(v)));docOne('cedera/'+id,v=>S.CD.set(id,items(v)));
  [['psi/',S.PS],['fis/',S.FS],['cdpel/',S.CP]].forEach(([c,m])=>docOne(c+id,v=>{if(v)m.set(id,v);else m.delete(id)}));
 }
 render();
})();
document.addEventListener('click',e=>{const b=e.target.closest('#brandHome');if(!b)return;e.preventDefault();go(secsFor(S.role)[0][1][0][0]);window.scrollTo({top:0})});
