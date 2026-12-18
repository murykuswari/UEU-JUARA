'use strict';
const useServer=document.documentElement.dataset.server==='true';
const offices=['biro','kabag','adminkm'];
const viewer=()=>offices.includes(S.role)||S.role==='pengurus';
const serverRoles=['admin',...offices,...STAFF,'atlet'];
const entry=$('entry');
const roleLabel=r=>ROLES[r]||'Pengguna';
const enrolledRoles=[...STAFF,...offices];
let pendingWrites=Promise.resolve();
let portalClubs=[];
async function api(path,payload){
  const response=await fetch('/api/'+path,payload?{method:'POST',headers:{'Content-Type':'application/json','X-ESA':'1'},body:JSON.stringify(payload)}:{cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.detail||'Koneksi gagal. Coba lagi.');
  return data;
}
function recordWrite(key,value){
  const data={key,value:clone(value)};
  $('syncState').hidden=false;
  $('syncState').textContent='Menyimpan…';
  const task=pendingWrites.then(()=>api('write',data));
  pendingWrites=task.catch(err=>{
    S.serverError=err.message;
  }).then(()=>{
    if(S.serverError)$('syncState').textContent='Perubahan belum tersimpan. '+S.serverError;
    else $('syncState').hidden=true;
  });
  return task;
}
function displayApp(){
  document.body.classList.remove('atEntry');
  entry.hidden=true;
  S.ready=true;
  hdr();render();window.scrollTo(0,0);
}
async function loadPortal(fresh=false){
  const state=await api('state');
  const cols={profil:'PR',kontak:'KT',ukm:'K',latihan:'L',atlet:'AD',cek:'C',mental:'MT',cedera:'CD',psi:'PS',fis:'FS',psirah:'PSR',cdpel:'CP',komen:'M',verif:'V'};
  for(const [path,value] of Object.entries(state.docs)){
    const [kind,id]=path.split('/');
    if(kind==='pengaturan')S.SET=value;
    if(cols[kind])S[cols[kind]].set(id,['cek','mental','cedera'].includes(kind)?value.items:value);
  }
  S.primary=state.primary;S.uid=state.uid;
  const p=pr(S.uid);
  S.real=S.role=p.role;S.meName=p.name;S.owner=p.role==='admin';S.mode='server';
  S.view=fresh?'profilsaya':mainAdmin()&&sessionStorage.getItem('esaBack')?'persetujuan':'beranda';
  sessionStorage.removeItem('esaBack');
  db={doc:key=>({set:data=>recordWrite(key,data),delete:()=>recordWrite(key,null)})};
  syncA();displayApp();
}
async function startPortal(){
  if(useServer){
    try{if((await api('status')).active){await loadPortal();return}}catch{}
    try{portalClubs=await api('clubs')}catch{entry.textContent='Server belum tersedia. Muat ulang halaman untuk mencoba lagi.';return}
  }else{
    S.mode='lokal';S.real=S.role='admin';S.uid='lokal-admin';S.owner=true;S.meName='Mury Kuswari';
    if(!loadLocal())loadSamples(true);
    if(!S.PR.has('contoh-pengurus'))S.PR.set('contoh-pengurus',{uid:'contoh-pengurus',name:'Indah Putri',role:'pengurus',approved:true,ukmList:['u-renang'],sample:true});
    portalClubs=[...S.K.values()];
  }
  portalClubs.sort(byName);
  portalForm(useServer?'login':'signup');
}
function portalForm(page,message=''){
  const login=page==='login',staffForm=page==='team',register=!login;
  const localUsers=[...S.PR.values()].filter(p=>p.registered&&p.approved);
  const fields=`<label>Nama lengkap<input name="name" autocomplete="name" required maxlength="90" placeholder="Nama sesuai identitas"></label>
   ${staffForm?`<label>Peran<select name="role">${enrolledRoles.map(r=>`<option value="${r}">${roleLabel(r)}</option>`).join('')}</select></label>`:
   '<label>NIM<input name="nim" required maxlength="32" placeholder="Nomor induk mahasiswa"></label>'}
   <label id="clubField">UKM olahraga<select name="ukm" required><option value="">Pilih UKM</option>${portalClubs.map(k=>`<option value="${esc(k.id)}">${esc(k.name)}</option>`).join('')}</select></label>
   ${staffForm?'':'<label>Jenis kelamin<select name="sex" required><option value="">Pilih</option><option value="P">Perempuan</option><option value="L">Laki-laki</option></select></label>'}`;
  entry.innerHTML=`<section class="entryBox">
    <div class="entryStory"><img src="logo-ueu.png" alt="Universitas Esa Unggul">
     <div><strong>ESA <em>JUARA</em></strong><p>Jurnal Unggul Akselerasi Raga Atlet</p></div>
     <span>${esaIcon('apple',17)} Gizi ${esaIcon('brain',17)} Mental ${esaIcon('activity',17)} Kondisi fisik</span>
    </div>
    <div class="entryRight">
      <div class="entryTabs"><button data-entry="signup" aria-pressed="${register&&!staffForm}">Daftar atlet</button><button data-entry="login" aria-pressed="${login}">Masuk</button></div>
      <h1>${login?'Selamat datang kembali':staffForm?'Ajukan akun staf':'Buat akun atlet'}</h1>
      <p>${staffForm?'Admin akan memeriksa peran dan cakupan akses Anda.':login?(useServer?'Masuk dengan akun ESA JUARA Anda.':'Lanjutkan profil atau jelajahi dasbor lewat akun demo.'):'Daftarkan diri, lengkapi biodata, lalu isi kuesioner awal.'}</p>
      <form id="accountForm">
      <div class="regGrid">${register?fields:''}
      ${login&&!useServer?`<label class="wide">Akun aktif di peramban ini<select name="account" required><option value="">${localUsers.length?'Pilih akun':'Belum ada pendaftaran lokal'}</option>${localUsers.map(p=>`<option value="${esc(p.uid)}">${esc(p.name)} · ${roleLabel(p.role)}</option>`).join('')}</select></label>`:
      `<label class="wide">Email<input name="email" type="email" autocomplete="email" required placeholder="nama@contoh.ac.id"></label>
       ${useServer?`<label class="wide">Kata sandi<input name="password" type="password" autocomplete="${login?'current':'new'}-password" minlength="10" maxlength="160" placeholder="Minimal 10 karakter" required></label>`:''}`}</div>
       <p id="formMsg" role="status">${esc(message)}</p>
       ${login&&!useServer&&!localUsers.length?'':`<button class="pri" type="submit">${login?'Masuk':staffForm?'Ajukan akses':'Daftar & lengkapi profil'} ${esaIcon('arrow-right',17)}</button>`}
      </form>
      ${useServer?staffForm?'':'<button class="entryLink" data-entry="team">Ajukan akun pendamping atau kemahasiswaan</button>':
        `${login?'<button class="entryLink" data-entry="team">Ajukan akun pendamping atau kemahasiswaan</button>':''}<button class="entryLink" data-entry="demo">Jelajahi demo admin & peran lain ${esaIcon('arrow-up-right',16)}</button>
        <small>Demo lokal tanpa kata sandi. Gunakan data fiktif. ${S.localError?'Penyimpanan tidak tersedia.':'Data hanya ada di peramban ini.'}</small>`}
    </div></section>`;
  const form=$('accountForm');
  if(staffForm)form.elements.role.onchange=()=>{
    const all=offices.includes(form.elements.role.value);
    $('clubField').hidden=all;form.elements.ukm.disabled=all;
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    const submit=form.querySelector('[type=submit]');
    if(!submit)return;
    submit.disabled=true;
    try{
      if(!staffForm)data.role='atlet';
      if(register&&(!data.name.trim()||(!staffForm&&!data.nim.trim())))throw Error('Lengkapi data pendaftaran.');
      if(useServer){
        const res=await api(login?'login':'signup',data);
        if(res.pending){portalForm('login','Pengajuan diterima. Tunggu persetujuan admin sebelum masuk.');return}
        await loadPortal(register);return;
      }
      let id=data.account;
      if(register){
        const nim=(data.nim||'').trim().toUpperCase(),email=data.email.trim().toLowerCase();
        if((nim&&[...S.PR.values()].some(p=>String(p.nim||'').toUpperCase()===nim))||[...S.KT.values()].some(k=>k.email?.toLowerCase()===email))throw Error('NIM atau email sudah terdaftar.');
        id=uid();
        if(staffForm){
          await saveProfil({uid:id,registered:true,name:data.name.trim(),role:data.role,approved:false,ukmList:data.ukm?[data.ukm]:[],createdAt:Date.now()});
          await saveKontak(id,{email});
          portalForm('login','Pengajuan diterima. Buka demo admin untuk meninjau di Kelola akses.');return;
        }
        await saveProfil({uid:id,registered:true,name:data.name.trim(),role:'atlet',approved:true,ukm:data.ukm,sex:data.sex,nim,cabor:S.K.get(data.ukm).cabor,createdAt:Date.now()});
        await saveKontak(id,{email});
      }
      S.uid=id;S.real=S.role=pr(id).role;S.owner=false;S.meName=pr(id).name;S.view=register?'profilsaya':'beranda';displayApp();
    }catch(error){$('formMsg').textContent=error.message}finally{submit.disabled=false}
  };
}
entry.addEventListener('click',e=>{
  const page=e.target.closest('[data-entry]')?.dataset.entry;
  if(!page)return;
  if(page==='demo'&&!useServer){S.asAth=athletesOf().sort(byName)[0]?.uid;displayApp();return}
  portalForm(page);
});
document.addEventListener('click',async e=>{
  if(e.target.closest('#reloadAccounts')){await pendingWrites;sessionStorage.setItem('esaBack','access');location.reload();return}
  if(e.target.closest('#endSession')){
    if(useServer){
      try{await pendingWrites;await api('logout',{})}catch{toast('Gagal keluar. Periksa koneksi.');return}
    }
    location.reload();
  }
});
function directoryHome(v){
  const people=vis().map(a=>pr(a.id)),clubs=esaClubs();
  v.innerHTML=`<section class="trackHero"><div class="heroDate">${esaIcon('calendar-days',16)} ${esaDate()}</div><h1>${roleLabel(S.role)}</h1>
    <p>${S.club?esc(clubName(S.club)):offices.includes(S.role)?'Seluruh UKM olahraga':'UKM yang Anda kelola'} · ${people.length} atlet</p>
    <button data-view="direktori">${esaIcon('users',18)} Direktori atlet ${esaIcon('arrow-right',18)}</button></section>
    <div class="card" style="margin-top:20px"><div class="panelHead"><h2>UKM olahraga (${clubs.length})</h2><button class="textKey" data-view="ukm">Lihat semua →</button></div>
    <div class="ukgrid">${clubs.map(k=>`<button class="ukc" data-ukm="${esc(k.id)}">${ukmLogo(k,46)}<span><b>${esc(k.name)}</b><small>${people.filter(p=>p.ukm===k.id).length} atlet</small></span></button>`).join('')||'Belum ada penugasan dari admin.'}</div></div>`;
}
function directoryCards(people){
  return `<div class="pgrid">${people.map(p=>`<a class="pcard" href="#" data-a360="${esc(p.uid)}">${avatar(p,64)}<b>${esc(p.name)}</b><small>${esc(clubName(p.ukm))}</small><small>${esc(p.prodi||p.cabor||'')}</small></a>`).join('')||'Tidak ada atlet yang sesuai.'}</div>`;
}
function roster(v){
  const people=vis().map(a=>pr(a.id)).filter(p=>[p.name,p.nim,p.prodi,clubName(p.ukm)].join(' ').toLowerCase().includes(S.dirQ.trim().toLowerCase()));
  v.innerHTML=`<h2>Direktori atlet</h2><div class="bar"><input id="dirQ" type="search" placeholder="Nama, NIM, prodi atau UKM" aria-label="Cari atlet" value="${esc(S.dirQ)}" style="max-width:340px"><b>${people.length} atlet</b></div>${directoryCards(people)}`;
}
function publicProfile(v,p){
  v.innerHTML=`<div class="bar">${picker()}</div><div class="p360">${avatar(p,112)}<div class="pinfo"><div class="pk">${esc(clubName(p.ukm))}</div><h1>${esc(p.name)}</h1><p>${esc([p.nim,p.prodi,p.angkatan].filter(Boolean).join(' · '))}</p>${esc([p.cabor,p.posisi].filter(Boolean).join(' · '))}</div></div>
    <div class="card"><h3>Prestasi</h3>${esc(p.prestasi||'Belum ada catatan prestasi.')}</div><button data-view="direktori">Kembali ke direktori</button>`;
}
