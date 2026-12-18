'use strict';
const mainAdmin=()=>S.real==='admin'&&S.role==='admin'&&(useServer?S.primary===true:S.uid==='lokal-admin');
const accessBox=$('accessDialog');
function scopeText(p){
  if(isAth(p))return clubName(p.ukm);
  if(p.role==='admin'||offices.includes(p.role)||p.allUkm)return 'Seluruh UKM';
  return (p.ukmList||[]).map(clubName).join(', ')||'Belum ditugaskan';
}
function rAccess(v){
  if(!mainAdmin())return;
  const n=pendingStaff().length;
  v.innerHTML=`<div class="hero sm"><div><h1>Kelola akses</h1><p>Tentukan peran, status akun, dan UKM yang ditangani setiap pengguna.</p></div>
    <div class="hstats"><div><b>${S.PR.size}</b><span>Pengguna</span></div><div><b>${n}</b><span>Pengajuan</span></div></div></div>
    <section class="card"><div class="bar">
    <input id="userSearch" type="search" placeholder="Nama, email, NIM atau UKM" aria-label="Cari pengguna" style="max-width:315px">
    <select id="userFilter" aria-label="Filter pengguna"><option value="">Semua pengguna</option><option value="pending">Menunggu persetujuan</option><option value="inactive">Dinonaktifkan</option>${serverRoles.map(r=>`<option value="${r}">${roleLabel(r)}</option>`).join('')}</select>
    <b id="countUsers"></b>${useServer?'<button id="reloadAccounts" class="sm">Muat ulang akun</button>':''}</div>
    <div id="users"></div></section>`;
  $('userSearch').oninput=$('userFilter').onchange=accessRows;
  accessRows();
}
function accessRows(){
  const q=$('userSearch').value.trim().toLowerCase(),f=$('userFilter').value;
  const list=[...S.PR.values()].filter(p=>{
    const m=[p.name,p.nim,S.KT.get(p.uid)?.email,scopeText(p),roleLabel(p.role)].join(' ').toLowerCase();
    return m.includes(q)&&(!f||p.role===f||(f==='pending'&&p.approved===false&&!p.disabled)||(f==='inactive'&&p.disabled));
  }).sort((a,b)=>Number(a.approved!==false)-Number(b.approved!==false)||byName(a,b));
  $('countUsers').textContent=list.length+' akun';
  $('users').innerHTML=list.map(p=>`<div class="accessRow">
    <span class="pp">${avatar(p,38)}<span><b>${esc(p.name)}</b><small>${esc(S.KT.get(p.uid)?.email||p.nim||'')}</small></span></span>
    <div>${p.uid===S.uid?'Admin utama':roleLabel(p.role)}<small><span class="tag ${p.approved===false?'or':''}">${p.disabled?'Nonaktif':p.approved===false?'Menunggu':'Aktif'}</span></small></div>
    <span>${esc(scopeText(p))}</span>
    ${p.uid===S.uid?'<b>Akun Anda</b>':`<button class="sm ${p.approved===false?'pri':'ghost'}" data-access="${esc(p.uid)}">${p.approved===false?'Tinjau':'Atur peran'}</button>`}</div>`).join('')||'<p>Tidak ada pengguna yang sesuai.</p>';
}
function editAccess(p){
  if(!mainAdmin()||!p||p.uid===S.uid)return;
  const clubs=[...S.K.values()].sort(byName);
  accessBox.innerHTML=`<div class="panelHead"><h2 id="accessTitle">Atur peran</h2><button class="toolKey" id="accessClose" aria-label="Tutup">${esaIcon('x')}</button></div>
    <span class="pp">${avatar(p,42)}<span><b>${esc(p.name)}</b><small>${esc(S.KT.get(p.uid)?.email||'')}</small></span></span>
    <form id="accessForm">
      <label class="accessField">Peran pengguna<select id="accessRole">${serverRoles.map(r=>`<option value="${r}" ${p.role===r?'selected':''}>${roleLabel(r)}</option>`).join('')}</select></label>
      <div id="assignTeam"><b>UKM yang ditangani</b>
        <label class="cb"><input type="checkbox" id="allClubs" ${STAFF.includes(p.role)&&p.allUkm?'checked':''}>Semua UKM, termasuk UKM baru</label>
        <div class="accessBox">${clubs.map(k=>`<label><input type="checkbox" name="team" value="${esc(k.id)}" ${p.ukmList?.includes(k.id)?'checked':''}>${esc(k.name)}</label>`).join('')}</div></div>
      <div id="assignAthlete">
        <label class="accessField">UKM atlet<select id="singleClub">${clubs.map(k=>`<option value="${esc(k.id)}" ${p.ukm===k.id?'selected':''}>${esc(k.name)}</option>`).join('')}</select></label>
        <div class="regGrid"><label>NIM<input id="athNim" maxlength="32" value="${esc(p.nim||'')}"></label>
          <label>Jenis kelamin<select id="athSex"><option value="">Pilih</option>${SEX.map(([k,t])=>`<option value="${k}" ${p.sex===k?'selected':''}>${t}</option>`).join('')}</select></label></div></div>
      <label class="accessField">Status akun<select id="accessStatus"><option value="yes">Aktif</option><option value="no" ${p.disabled?'selected':''}>Nonaktif</option></select></label>
      <div id="accessSummary"></div>
      <p id="accessError" role="alert"></p>
      <div class="row"><button type="button" id="cancelAccess">Batal</button><button class="pri" id="commitAccess">Simpan akses</button></div>
    </form>`;
  const role=()=>$('accessRole').value;
  const teams=()=>[...accessBox.querySelectorAll('[name=team]:checked')].map(x=>x.value);
  function review(){
    const r=role(),team=STAFF.includes(r),ath=r==='atlet',active=$('accessStatus').value==='yes';
    $('assignTeam').hidden=!team;$('assignAthlete').hidden=!ath;
    accessBox.querySelector('.accessBox').hidden=$('allClubs').checked;
    const status=!active?'Akun tidak dapat masuk.':ath?'Hanya profil dan jurnal sendiri.':r==='admin'?'Semua atlet dan UKM, termasuk data kesehatan. Hanya admin utama dapat mengatur peran.':offices.includes(r)?'Semua atlet dan UKM. Jawaban kuesioner kesehatan tidak ditampilkan.':($('allClubs').checked?'Seluruh UKM':teams().length+' UKM dipilih')+' · '+(r==='pengurus'?'Direktori tanpa jawaban kesehatan.':'Cakupan sesuai bidang pendampingan.');
    $('accessSummary').textContent=status+(useServer?' Pengguna harus masuk kembali setelah perubahan.':'');
    $('commitAccess').textContent=p.approved===false&&active?'Setujui & simpan':'Simpan akses';
  }
  $('accessForm').onchange=review;
  $('accessRole').onchange=()=>{$('allClubs').checked=false};
  $('accessClose').onclick=$('cancelAccess').onclick=()=>accessBox.close();
  $('accessForm').onsubmit=async e=>{
    e.preventDefault();
    const r=role(),team=STAFF.includes(r),approved=$('accessStatus').value==='yes';
    const next={...p,role:r,approved,disabled:!approved,ukmList:team?teams():[],allUkm:team&&$('allClubs').checked};
    const error=text=>$('accessError').textContent=text;
    if(team&&!next.allUkm&&!next.ukmList.length&&approved)return error('Pilih minimal satu UKM.');
    if(r==='atlet'){
      next.ukm=$('singleClub').value;next.nim=$('athNim').value.trim().toUpperCase();next.sex=$('athSex').value;
      if(!next.nim||!next.ukm||!next.sex)return error('Lengkapi UKM, NIM dan jenis kelamin.');
      if([...S.PR.values()].some(o=>o.uid!==p.uid&&o.nim?.toUpperCase()===next.nim))return error('NIM sudah digunakan.');
      next.cabor=S.K.get(next.ukm).cabor;
    }
    $('commitAccess').disabled=true;
    try{
      if(useServer){
        const res=await api('access',{id:p.uid,role:r,approved,ukmList:next.ukmList,allUkm:next.allUkm,ukm:next.ukm,nim:next.nim,sex:next.sex});
        S.PR.set(p.uid,res.profile);syncA();
      }else{
        await saveProfil(next);
        if(S.localError){S.PR.set(p.uid,p);syncA();return error('Penyimpanan gagal. Periksa ruang peramban.')}
      }
      accessBox.close();nav();accessRows();toast('Akses '+p.name+' diperbarui');
    }catch(err){error(err.message)}finally{$('commitAccess').disabled=false}
  };
  review();accessBox.showModal();
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-access]');
  if(t)editAccess(pr(t.dataset.access));
});
