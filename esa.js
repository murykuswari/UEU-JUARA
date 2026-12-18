'use strict';
// Shared interface for all six roles
const esaIcon=(key,size=20)=>`<svg class="eicon" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${esaVectors[key]}</svg>`;
const esaAreas=[['G','gizi','Gizi','apple'],['M','mental','Mental','brain'],['C','cedera','Risiko cedera','activity']];
const esaUI={area:'',filter:'all',percent:false};
const esaClubs=()=>scopeIds().filter(id=>!S.club||id===S.club).map(id=>S.K.get(id));
const esaStaff=K=>[...S.PR.values()].filter(p=>isStaffP(p)&&p.approved!==false&&
  (p.allUkm||(!S.club&&S.role==='admin')||K.some(k=>p.ukmList?.includes(k.id))));
const esaDate=()=>new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const esaFirst=key=>secsFor(S.role).find(([s])=>key===s)?.[1][0][0];
const esaArea=()=>({gizi:'G',psikolog:'M',fisio:'C'})[S.role];
const esaLevel=r=>esaArea()?r[esaArea()].lv:r.lv;
function esaClearForms(){
  Object.assign(S,{cdf:{w:{},r:{},o:{},h:{}},cpDraft:null,edit:null,latEdit:null,latUkm:null,ukmOpen:null,draft:null,mtf:null,mtDone:null,mtRes:null,cdDone:null,cdDirty:false,dirQ:''});
  esaUI.area='';esaUI.filter='all';esaUI.rosterTop=0;esaUI.teamBack=null;esaUI.lastNutrition=null;
}
// Individual modules keep the same athlete selector and role-checked tabs.
const nutritionViews=['profil','inGizi','inPelatih','adime','program','ringkas','ekspor'];
const isIndividual=view=>['a360','mtAtlet','cdAtlet',...nutritionViews].includes(view);
const inDetail=()=>staff()&&!viewer()&&isIndividual(S.view);
function rememberTeam(next){
  if(!staff()||viewer()||!isIndividual(next)||inDetail())return;
  const team=['gizi','mental','cedera'].includes(secOf(S.view));
  esaUI.teamBack=team?{view:S.view,y:window.scrollY}:null;
  esaUI.rosterTop=S.view==='direktori'?window.scrollY:0;
  esaUI.lastNutrition=null;
}
function menuButton(id,label,active=S.view===id){
  return `<button data-view="${id}" aria-current="${active}">${label}</button>`;
}
function nutritionMenu(){
  const items=GZ[S.role].filter(([v])=>nutritionViews.includes(v));
  if(!items.length)return '';
  if(items.length===1)return nutritionViews.includes(S.view)?'':menuButton(...items[0]);
  return `<select aria-label="Menu gizi atlet" id="nutritionMenu">
    ${nutritionViews.includes(S.view)?'':'<option value="">Gizi per atlet</option>'}
    ${items.map(([v,title])=>`<option value="${v}" ${S.view===v?'selected':''}>${title}</option>`).join('')}</select>`;
}
function detailNav(){
  const nutrition=nutritionViews.includes(S.view);
  if(nutrition)esaUI.lastNutrition=S.view;
  const nutritionTab=canView(esaUI.lastNutrition)?esaUI.lastNutrition:nutritionViews.find(canView);
  const tabs=[['a360','Ringkasan'],[nutritionTab,'Gizi'],['mtAtlet','Mental'],['cdAtlet','Cedera']];
  return `<div class="wrap profileNav">
    <button id="toRoster">← ${esaUI.teamBack?'Kembali ke tim':'Daftar atlet'}</button>${picker(true)}
    <div class="profileTabs">${tabs.filter(([v])=>v&&canView(v)).map(([v,label])=>menuButton(v,label)).join('')}</div>
    ${nutrition?nutritionMenu():''}</div>`;
}
function teamNutritionNav(){
  const tabs=GZ[S.role].filter(([v])=>!nutritionViews.includes(v));
  return `<div class="wrap teamNav">${tabs.map(([v,label])=>menuButton(v,label)).join('')}
    ${canView('inGizi')?menuButton('inGizi','Input nutrisionis'):''}${nutritionMenu()}</div>`;
}
document.addEventListener('change',event=>{
  if(event.target.id==='nutritionMenu'&&event.target.value)go(event.target.value);
});
document.addEventListener('click',event=>{
  if(!event.target.closest('#toRoster'))return;
  const back=esaUI.teamBack;
  go(back?.view||'direktori');window.scrollTo({top:back?.y??esaUI.rosterTop??0});
});
function esaNav(secs,cs,badge){
  const sections=[
    ['Menu utama',[['beranda','layout-dashboard','Beranda'],['isi','clipboard-list','Kuesioner'],['atlet','users','Atlet'],['ukm','trophy','UKM olahraga'],['latihan','calendar-days','Program latihan']]],
    ['Pemantauan',[['gizi','apple','Gizi'],['mental','brain','Mental'],['cedera','activity','Risiko cedera']]],
    ['Manajemen',[['tim','contact-round','Pendamping'],['admin','settings','Kelola akses'],['saya','user-round','Profil saya']]]
  ];
  $('nav').innerHTML=sections.map(([group,items])=>{
    if(group==='Pemantauan'&&cs==='atlet'&&inDetail())return '';
    const links=items.filter(([key])=>secs.some(([s])=>s===key)).map(([key,icon,label])=>
      `<button data-view="${esaFirst(key)}" aria-current="${key===cs}">${esaIcon(icon)}${label}${badge(key)}</button>`).join('');
    return links?`<div class="menuGroup"><div>${group}</div>${links}</div>`:'';
  }).join('');
  $('menuKey').innerHTML=esaIcon('menu',23);
  $('extra').innerHTML=`<button id="endSession">${esaIcon('arrow-right')}Keluar</button><button data-esa="guide">${esaIcon('circle-help')}Panduan</button>
    <button class="modeNote" data-esa="guide">${esaIcon('monitor',17)}${S.localError?'Penyimpanan gagal':S.mode==='lokal'?'Mode lokal':'Terhubung'}${S.mode==='lokal'&&athletesOf().some(p=>isSample(p.uid))?' · Demo':''}</button>`;
}
function esaSearchKey(){
  return `<button class="toolKey" data-esa="search" aria-label="Cari menu atau atlet" title="Cari menu atau atlet (Ctrl+K)">${esaIcon('search',21)}</button>`;
}
function esaDownload(data,name){
  const type=name.endsWith('.csv')?'text/csv':name.endsWith('.json')?'application/json':'text/html';
  const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:type+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function esaDrawer(show){
  document.body.classList.toggle('showRail',show);
  $('menuKey').setAttribute('aria-expanded',String(show));
  $('shade').hidden=!show;
  if(show)$('brandHome').focus();
  $('workspace').inert=show;
}
const esaDialog=$('esaDialog');
function esaOpen(kind){
  const search=kind==='search';
  esaDialog.innerHTML=`<div class="panelHead"><h2 id="dlgTitle">${search?'Pencarian cepat':'Panduan ESA JUARA'}</h2>
   <button class="toolKey" aria-label="Tutup" data-esa="close">${esaIcon('x')}</button></div>${search?
    `<input id="jump" type="search" placeholder="${staff()?'Nama atlet, UKM, atau menu':'Cari menu'}" aria-label="Cari" autofocus><div id="jumpList"></div>`:
    `<p>${APP.tag} · ${APP.org}</p>
    ${S.mode==='lokal'?'<div class="warn">Mode lokal untuk uji coba. Perubahan disimpan di peramban ini, tanpa autentikasi atau sinkronisasi. Gunakan data fiktif saja. Pengiriman surel dan integrasi cloud memerlukan layanan eksternal.</div>':''}
    <h3>Mulai dari beranda</h3>
    <p>${S.role==='atlet'?'Pilih Kuesioner untuk melengkapi lima langkah awal. Gunakan Jurnal hari ini untuk mengisi kondisi harian.':'Pilih UKM untuk membatasi ringkasan. Buka nama atlet untuk membaca profil 360° atau pilih bidang untuk melihat dasbor terkait.'}</p>
    ${!useServer&&S.real==='admin'?'<p>Gunakan <b>Lihat sebagai</b> untuk mencoba tampilan peran lain. Perubahan di pratinjau tetap tersimpan. Buka Kelola akses untuk meninjau permintaan akun.</p>':''}
    <h3>Arti tingkat pemantauan</h3>
    ${[1,2,3,4,0].map(i=>`<p>${lvChip(i)} ${i?LV[i].t:'Belum dinilai'}</p>`).join('')}
    <p>Level tertinggi menentukan urutan prioritas. Hasil pemantauan perlu ditinjau pendamping dan tidak menggantikan diagnosis.</p>`}`;
  if(search){$('jump').oninput=esaResults;esaResults()}
  esaDialog.showModal();
  if(search)$('jump').focus();
}
function esaResults(){
  const q=$('jump').value.trim().toLowerCase();
  const people=staff()?vis().filter(a=>[a.name,a.sport,clubName(a.club)].join(' ').toLowerCase().includes(q)):[];
  const entries=secsFor(S.role).flatMap(([s,items])=>items.filter(([id,title])=>(SEC[s][0]+' '+title).toLowerCase().includes(q)).map(([id,title])=>`<button data-view="${id}">${esaIcon('arrow-up-right',17)}${SEC[s][0]} · ${title}</button>`));
  $('jumpList').innerHTML=(people.length?`<h4>Atlet (${people.length})</h4>${people.slice(0,q?20:3).map(a=>`<button data-a360="${esc(a.id)}">${avatar(pr(a.id),30)}${esc(a.name)} · ${esc(clubName(a.club))}</button>`).join('')}`:'')+
   (entries.length?'<h4>Menu</h4>'+entries.join(''):people.length?'':'<p>Tidak ada hasil dalam pilihan saat ini.</p>');
}
function esaPriority(R){
  return R.filter(r=>esaLevel(r)>=3).sort((a,b)=>esaLevel(b)-esaLevel(a)||byName(a.p,b.p));
}
function esaBarPanel(R){
  const levels=[1,2,3,4,0];
  const labels=['Belum dinilai','Optimal','Ringan','Sedang','Berat'];
  const n=R.length;
  const rows=esaAreas.map(([x,key,title,icon])=>{
    const counts=levels.map(i=>R.filter(r=>(r[x].lv||0)===i).length);
    const view=esaFirst(key);
    const desc=counts.map((v,j)=>labels[levels[j]]+' '+v).join(', ');
    return `<button class="metricRow" ${view?`data-view="${view}"`:'disabled'} aria-label="${title}. ${desc}">
      <span class="barTitle">${esaIcon(icon,18)}${title}<small>${n-counts[4]}/${n} dinilai</small>${view?esaIcon('chevron-right',15):''}</span>
      <span class="barTrack">${counts.map((v,j)=>{
        if(!v)return '';
        const pc=v*100/n;
        return `<span class="esaSegment lv${levels[j]}" style="width:${pc}%" title="${labels[levels[j]]} · ${v} atlet (${Math.round(pc)}%)">${pc>=(esaUI.percent?13:7)?(esaUI.percent?Math.round(pc)+'%':v):''}</span>`;
      }).join('')}</span></button>`;
  }).join('');
  return `<section class="esaPanel" id="levelPanel"><div class="panelHead"><h2>Kondisi atlet <button class="infoKey" data-esa="detail" title="Lihat rincian tiap level" aria-label="Lihat rincian tiap level">${esaIcon('info',16)}</button></h2>
    <div class="switchE">${['Jumlah','%'].map((label,i)=>`<button aria-label="${i?'Persentase':'Jumlah'}" aria-pressed="${esaUI.percent===!!i}" data-scale="${i}">${label}</button>`).join('')}</div></div>
    <div class="barLegend">${levels.map(i=>`<span><i class="lv${i}"></i>${labels[i]}</span>`).join('')}</div>
    ${rows}</section>`;
}
function esaQueue(A){
  return `<section class="esaPanel"><div class="panelHead"><h2>Prioritas tindak lanjut</h2>
   <button data-list="priority" class="textKey">Lihat semua ${esaIcon('arrow-right',16)}</button></div>
    <div class="queue">${A.slice(0,4).map(r=>{
      const focus=esaAreas.filter(([x])=>r[x].lv===esaLevel(r)&&(!esaArea()||x===esaArea())).map(a=>a[2]).join(', ');
      return `<button class="queueRow" data-a360="${esc(r.p.uid)}">${avatar(r.p,38)}
       <span><b>${esc(r.p.name)}</b><small>${esc(r.k?.cabor||r.k?.name||'Tanpa UKM')} · ${focus}</small></span>
       ${lvChip(esaLevel(r))}${esaIcon('chevron-right',16)}</button>`;
    }).join('')||'<p class="hint">Tidak ada atlet level 3–4 dalam pilihan ini.</p>'}</div></section>`;
}
function esaDashboard(v){
  const R=scopeAth().map(a360),K=esaClubs(),st=esaStaff(K),A=esaPriority(R),admin=S.role==='admin',coach=S.role==='pelatih';
  const focus=esaAreas.find(a=>a[0]===esaArea());
  const name=(pr(meId()).name||S.meName||'Admin').trim().split(/\s+/)[0];
  const full=R.filter(r=>!r.ob.left.length).length,ver=R.filter(r=>S.V.get(r.p.uid)?.state==='valid').length;
  const planned=K.filter(k=>curProg(k.id)?.sesi.length).length;
  const pending=mainAdmin()?pendingStaff().length:0;
  const stats=[
    ['users','Total atlet',R.length,'data-list="all"'],
    ['trophy','UKM olahraga',K.length,S.club?`data-ukm="${esc(S.club)}"`:'data-view="ukm"'],
    ['user-round-check','Pendamping',st.length,'data-view="pendamping"'],
    ['triangle-alert','Perlu perhatian',A.length,'data-list="priority"']
  ];
  const action=admin?['exec','Ringkasan eksekutif','file-text']:coach?['latihan','Program latihan','calendar-days']:[esaFirst(focus[1]),'Dasbor '+focus[2].toLowerCase(),focus[3]];
  const scope=S.club?clubName(S.club):admin?'Esa Unggul':'dampingan Anda';
  v.innerHTML=`<section class="trackHero">
    <div class="heroDate">${esaIcon('calendar-days',16)}${esaDate()}</div>
    <h1>Halo, ${esc(name)}<span>!</span></h1>
    <p>${focus?'Pantau '+focus[2].toLowerCase():'Pantau kondisi dan kesiapan'} atlet ${esc(scope)}.</p>
    <button data-view="${action[0]}">${esaIcon(action[2],17)}${action[1]}${esaIcon('arrow-right',17)}</button>
   </section>
   <div class="esaStats">${stats.map(([icon,title,n,attr],i)=>`<button class="statItem s${i}" ${attr}>
      <span class="eBox">${esaIcon(icon,24)}</span><span><small>${title}</small><b>${n}</b></span>${esaIcon('chevron-right',17)}</button>`).join('')}</div>
   ${!admin&&!K.length?'<div class="warn">Pilih UKM yang Anda dampingi di <button data-view="profilsaya">Profil saya</button></div>':''}
   <div class="esaSplit">${esaBarPanel(R)}${esaQueue(A)}</div>
   ${pending?`<button data-view="persetujuan" class="pendingNote">${esaIcon('shield-check',19)}${pending} pengajuan akun menunggu persetujuan <b>Tinjau ${esaIcon('arrow-right',16)}</b></button>`:''}
   <div class="progressRow">${[['Profil lengkap',full,R.length,'data-list="complete"'],useServer?['Profil belum lengkap',R.length-full,R.length,'data-list="incomplete"']:['Email terverifikasi',ver,R.length,'data-list="verified"'],['UKM dengan jadwal latihan',planned,K.length,'data-view="latihan"']].map(([label,n,total,attr])=>`<button ${attr}><span>${label}<b>${n} / ${total}</b></span><progress value="${n}" max="${total||1}"></progress></button>`).join('')}</div>
   ${coach?teamBoard(R):''}${esaRecap(K,R)}
   ${admin?`<details class="card"><summary>Beban pendamping · seluruh UKM dampingan</summary>${staffLoadTable(st)}</details>
   ${mainAdmin()&&sampleAccounts().length?`<details class="card"><summary>Akun contoh untuk uji coba</summary>${sampleCard()}</details>`:''}`:''}`;
}

function rDirektori(v){
  if(viewer())return roster(v);
  const q=S.dirQ.toLowerCase().trim();
  const modes={all:'Semua atlet',priority:'Perlu perhatian',complete:'Profil lengkap',verified:'Email terverifikasi',incomplete:'Profil belum lengkap',email:'Email belum terverifikasi',1:'Level 1',2:'Level 2',3:'Level 3',4:'Level 4',0:'Belum dinilai'};
  if(useServer){delete modes.verified;delete modes.email}
  const rows=scopeAth().filter(id=>[pr(id).name,pr(id).cabor,clubName(pr(id).ukm)].join(' ').toLowerCase().includes(q)).map(a360);
  const key=esaUI.filter;
  const level=r=>esaUI.area?r[esaUI.area].lv:esaLevel(r);
  const filters={
    all:()=>true,
    complete:r=>!r.ob.left.length,
    incomplete:r=>r.ob.left.length>0,
    email:r=>S.V.get(r.p.uid)?.state!=='valid',
    verified:r=>S.V.get(r.p.uid)?.state==='valid'
  };
  const list=key==='priority'?esaPriority(rows):rows.filter(filters[key]||(r=>(level(r)||0)===Number(key)));
  const area=esaAreas.find(([x])=>x===(esaUI.area||esaArea()));
  v.innerHTML=`<div class="dirTitle"><h2>Direktori atlet</h2><p>Pilih nama untuk melihat profil dan hasil pemantauan. ${area?'Filter level berdasarkan '+area[2].toLowerCase()+'.':''}</p></div>
    <div class="bar"><input type="search" id="dirQ" aria-label="Cari atlet" placeholder="Cari nama, UKM, atau cabor" value="${esc(S.dirQ)}" style="max-width:320px">
     <select id="dirLevel" aria-label="Filter atlet">${Object.entries(modes).sort(([a],[b])=>Number(b==='all')-Number(a==='all')).map(([value,text])=>`<option value="${value}" ${key===value?'selected':''}>${text}</option>`).join('')}</select>
     ${esaUI.area?'<button class="sm" data-list="all">Hapus filter '+area[2]+'</button>':''}
     <b>${list.length} atlet</b>${S.mode==='lokal'&&S.role==='admin'?'<button class="pri" data-esa="add">+ Tambah atlet</button>':''}</div>
    <div class="pgrid">${list.map(r=>`<a class="pcard" href="#" data-a360="${esc(r.p.uid)}">${avatar(r.p,58)}
      <b>${esc(r.p.name)}</b><small>${esc(r.k?.name||'Tanpa UKM')}</small>
      <progress value="${r.ob.done}" max="5" aria-label="Kelengkapan profil"></progress>
      <small>Profil · ${r.ob.done}/5 langkah</small></a>`).join('')}</div>
      ${list.length?'':'<div class="card empty">Tidak ada atlet yang sesuai. <button data-list="all">Atur ulang pencarian</button></div>'}`;
}
function esaDaily(){
  const id=meId(),d=today();
  const tasks=[
    ['apple','Gizi','data-form2="harian"',(S.C.get(id)||[]).some(i=>i.d===d&&typeOf(i)==='harian')],
    ['brain','Mental','data-esa="checkin"',mtItems(id).some(i=>i.inst==='checkin'&&i.date===d)],
    ['activity','Kondisi fisik','data-cdgo="w"',cdItems(id).some(i=>i.t==='w'&&i.d===d)]
  ];
  return `<section class="card daily"><div class="panelHead"><h2>Jurnal hari ini</h2><small>${esaDate()}</small></div>
   <div class="dailyGrid">${tasks.map(([icon,name,attr,done])=>`<button ${attr}>${esaIcon(icon)}${name}<small>${done?'Terisi':'Isi'} ${esaIcon(done?'circle-check':'arrow-right',16)}</small></button>`).join('')}</div></section>`;
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button,a');
  if(!b)return;
  if(b.id==='menuKey'){esaDrawer(true);return}
  if(b.closest('#rail')||b.id==='shade')esaDrawer(false);
  if(esaDialog.contains(b)&&!b.form)esaDialog.close();
  const d=b.dataset;
  if(['search','guide'].includes(d.esa))esaOpen(d.esa);
  if(d.esa==='exit'){$('roleSel').value='admin';$('roleSel').dispatchEvent(new Event('change',{bubbles:true}))}
  if(d.esa==='detail')esaBreakdown();
  if(d.esa==='add')esaNewAthlete();
  if(d.esa==='checkin'){go('mtIsi');S.mtf={inst:'checkin',i:0,ans:[],note:''};render()}
  if(d.list){S.dirQ='';esaUI.area=d.field||'';esaUI.filter=d.list;go('direktori')}
  if(d.view==='direktori'&&!b.closest('#subnav')){S.dirQ='';esaUI.area='';esaUI.filter='all'}
  if(d.view==='ukm'){S.ukmOpen=null;S.edit=null;S.club=''}
  if(d.ukm&&S.club&&d.ukm!==S.club)S.club='';
  if(d.scale!==undefined){
    esaUI.percent=d.scale==='1';
    $('levelPanel').outerHTML=esaBarPanel(scopeAth().map(a360));
    $('levelPanel').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
},true);
document.addEventListener('change',e=>{
  if(e.target.id==='dirLevel'){esaUI.filter=e.target.value;if(!/^\d$/.test(esaUI.filter))esaUI.area='';render()}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('showRail')){
    esaDrawer(false);$('menuKey').focus();
  }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&S.ready){
    e.preventDefault();esaDrawer(false);esaOpen('search');
  }
  if(e.key==='Enter'&&e.target.id==='jump'){e.preventDefault();$('jumpList').querySelector('button')?.click()}
});


function esaNewAthlete(){
  if(S.mode!=='lokal'||!['admin','gizi'].includes(S.role))return;
  const K=esaClubs();
  if(!K.length){toast('Tambahkan UKM terlebih dahulu.');return}
  esaDialog.innerHTML=`<div class="panelHead"><h2 id="dlgTitle">Tambah atlet</h2>
   <button class="toolKey" data-esa="close" aria-label="Tutup">${esaIcon('x')}</button></div>
   <p>Gunakan data fiktif untuk demo lokal. Profil tersimpan di peramban ini.</p>
   <form id="newProfile">
    <label>Nama lengkap<input name="full" maxlength="80" autofocus required pattern=".*\\S.*"></label>
    <label>UKM olahraga<select name="club" required><option value="">Pilih UKM</option>${K.map(k=>`<option value="${esc(k.id)}" ${K.length===1?'selected':''}>${esc(k.name)}</option>`).join('')}</select></label>
    <label>Jenis kelamin<select name="sex" required><option value="">Pilih jenis kelamin</option>${SEX.map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>
    <button class="pri" type="submit">Simpan profil</button>
   </form>`;
  $('newProfile').onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(e.target),ukm=data.get('club'),id=uid();
    if(!S.K.has(ukm))return;
    const p={uid:id,name:data.get('full').trim(),ukm,cabor:S.K.get(ukm).cabor||'',role:'atlet',sex:data.get('sex'),createdAt:Date.now()};
    saveProfil(p);esaDialog.close();S.cur=id;S.dirQ='';esaUI.area='';esaUI.filter='all';
    if(S.view==='cekadime'){S.tab='asesmen';go('adime')}else go('a360');
    if(!S.localError)toast('Profil atlet tersimpan');
  };
  esaDialog.showModal();
}
window.matchMedia('(min-width:1121px)').addEventListener('change',()=>esaDrawer(false));


function esaBreakdown(){
  const athletes=scopeAth().map(a360);
  esaDialog.innerHTML=`<div class="panelHead"><h2 id="dlgTitle">Rincian kondisi atlet</h2>
    <button class="toolKey" data-esa="close" aria-label="Tutup">${esaIcon('x')}</button></div>
    <p>${athletes.length} atlet · ${S.club?esc(clubName(S.club)):'Semua UKM dalam cakupan Anda'}</p>
    <div class="scroll"><table class="breakTable">
    <thead><tr><th>Tingkat</th>${esaAreas.map(a=>`<th>${a[2]}</th>`).join('')}</tr></thead>
    <tbody>${[1,2,3,4,0].map(l=>`<tr><td>${l?lvChip(l):'Belum dinilai'}</td>${esaAreas.map(([x,k,title])=>{
      const n=athletes.filter(r=>(r[x].lv||0)===l).length;
      return `<td>${n?`<button data-list="${l}" data-field="${x}" aria-label="${title}, ${l?'level '+l:'belum dinilai'}, ${n} atlet">${n}</button>`:'0'}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>
    <p>Pilih angka untuk membuka daftar atlet. Setiap atlet bisa muncul di beberapa bidang.</p>`;
  esaDialog.showModal();
}
