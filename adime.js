'use strict';
/* ================= ADIME form (dietitian) ================= */
function isKnownCabor(s,club){s=tx(s).toLowerCase();if(!s)return true;if(CMAP.has(s))return true;return [...S.K.values()].filter(k=>!club||k.id===club).some(k=>(k.cabors||[]).some(x=>x.toLowerCase()===s))}
function caborHint(a){const s=tx(a.sport);if(!s)return '<span class="hint" style="margin:0">Pilih dari daftar atau ketik cabor baru.</span>';
 if(isKnownCabor(s,a.club))return `<span class="tag">${esc(katName(katOf(s)))}</span><span class="hint" style="margin:0">${esc(KAT_NOTE[katOf(s)])}</span>`;
 return `<span class="tag or">Belum ada di daftar</span>${a.club?`<button type="button" class="ghost sm" data-addcabor="${esc(a.club)}">+ Simpan sebagai cabor baru ${esc(clubName(a.club))}</button>`:'<span class="hint" style="margin:0">Pilih UKM dulu untuk menyimpan cabor baru.</span>'}`}
function fieldHTML([p,l,t,x]){const id=fid(p);
 if(t==='chk')return `<label class="cb"><input type="checkbox" id="${id}" data-p="${p}"> ${esc(l)}</label>`;
 if(t==='sel')return `<div class="f"><label for="${id}">${esc(l)}</label><select id="${id}" data-p="${p}"><option value="">–</option>${x.map(([v,tx2])=>`<option value="${esc(v)}">${esc(tx2)}</option>`).join('')}</select></div>`;
 if(t==='club')return `<div class="f"><label for="${id}">${esc(l)}</label><select id="${id}" data-p="${p}"><option value="">– pilih UKM –</option>${scopeIds().map(k=>`<option value="${esc(k)}">${esc(clubName(k))}</option>`).join('')}</select></div>`;
 if(t==='cabor')return `<div class="f" style="grid-column:span 2"><label for="${id}">${esc(l)}</label><input id="${id}" data-p="${p}" list="caborList" autocomplete="off" placeholder="Ketik atau pilih cabor"><div class="addc" id="caborHint"></div></div>`;
 return `<div class="f"><label for="${id}">${esc(l)} ${x?`<span class="u">(${esc(x)})</span>`:''}</label><input type="${t==='num'?'text" inputmode="decimal':t}" id="${id}" data-p="${p}" autocomplete="off"></div>`}
function rAdime(v){
 const a=cur();if(!a){v.innerHTML='';return}
 const T=[['asesmen','A · Asesmen'],['diagnosis','D · Diagnosis'],['intervensi','I · Intervensi'],['monitoring','M/E · Monitoring']];
 v.innerHTML=`<div class="nutritionLead"><h2>Input nutrisionis</h2>
 <button class="textKey" data-view="inGizi">← Semua formulir</button></div>
 <div id="adWarn"></div>
 <details class="card adimeProgress"><summary id="adimeSummary">Kelengkapan ADIME</summary>
 <div class="lvbar" id="lvbar"></div><div id="adChk"></div></details>
 <div class="tabs adimeSteps" role="tablist">${T.map(([k,t])=>`<button role="tab" data-tab="${k}" aria-selected="${S.tab===k}">${t}</button>`).join('')}</div><div id="tabBody"></div>
 ${a.sample?'<p class="sample">Atlet contoh dengan data buatan.</p>':''}
 ${S.role==='admin'?'<details class="card"><summary>Kelola data gizi atlet</summary><button class="ghost" id="btnDel">Hapus data gizi atlet</button></details>':''}`;
 const tb=$('tabBody');
 if(S.tab==='asesmen'){const last=sortCk(S.C.get(a.id)).filter(i=>num(i.wt)!=null).at(-1);
  tb.innerHTML=(last?`<div class="card" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span>Check-in terakhir ${fmtS(last.d)}: BB <b>${f1(num(last.wt))} kg</b></span><button class="ghost" id="useCk">Pakai sebagai BB hari ini</button></div>`:'')+FORM.map(s=>`<div class="card"><h3>${esc(s.t)}</h3><p class="hint">${esc(s.h)}</p><div class="grid">${s.f.filter(f=>f[2]!=='chk').map(fieldHTML).join('')}</div>${s.f.some(f=>f[2]==='chk')?`<div class="grid" style="margin-top:8px">${s.f.filter(f=>f[2]==='chk').map(fieldHTML).join('')}</div>`:''}<div class="out" id="${s.out}"></div></div>`).join('')}
 if(S.tab==='diagnosis')tb.innerHTML=`<div class="card"><h3>Saran diagnosis dari skor domain</h3><p class="hint">Tambahkan, lalu sunting etiologi dan tanda agar spesifik. Batasi 1–3 PES aktif.</p><div id="sugs"></div></div><div class="card"><h3>Daftar PES</h3><p class="hint">Level diagnosis = level tertinggi dari PES aktif.</p><div class="scroll"><table class="stack"><thead><tr><th>Problem</th><th>Etiologi</th><th>Tanda/gejala</th><th>Level</th><th>Status</th><th></th></tr></thead><tbody id="pesBody"></tbody></table></div><div class="row"><button class="ghost" id="addPes">+ PES manual</button></div></div>`;
 if(S.tab==='intervensi')tb.innerHTML=`<div class="card"><h3>Preskripsi gizi harian</h3><div class="scroll"><table><thead><tr><th>Komponen</th><th class="r">Target</th><th>Dasar</th></tr></thead><tbody id="rxBody"></tbody></table></div></div><div class="card"><h3 id="pkTitle"></h3><p class="hint" id="pkHint"></p><div class="pk" id="pk"></div></div><div class="card"><h3>Rencana tertulis</h3><div class="two">${INTV.map(([p,l])=>`<div class="f"><label for="${fid(p)}">${esc(l)}</label><textarea id="${fid(p)}" data-p="${p}" rows="4"></textarea></div>`).join('')}</div></div>`;
 if(S.tab==='monitoring')tb.innerHTML=`<div class="card"><div class="two"><div><h3>Capaian indikator</h3><p class="hint">Tercapai = 1, Membaik = 0,5, Tetap = 0, Memburuk = −1.</p><div style="font-size:40px;font-weight:800" id="mePct">–</div><div id="meLv"></div></div><div><h3>Keputusan</h3><p id="meDec"></p><label class="cb"><input type="checkbox" data-p="me2.newRF"> Muncul red flag baru sejak kunjungan lalu</label><div class="f" style="max-width:240px"><label for="f-me2-date">Tanggal kunjungan ini</label><input type="date" id="f-me2-date" data-p="me2.date"></div></div></div></div>
 <div class="card"><h3>Indikator</h3><div class="scroll"><table class="stack"><thead><tr><th>Indikator</th><th>Awal</th><th>Target</th><th>Sekarang</th><th>Status</th><th></th></tr></thead><tbody id="meBody"></tbody></table></div><div class="row"><button class="ghost" id="meFromPes">Buat indikator dari PES</button><button class="ghost" id="meAdd">+ Indikator</button></div></div>
 <div class="card"><h3>Simpan kunjungan</h3><p class="hint">Menyimpan semua angka asesmen dan level saat ini ke riwayat atlet. Lakukan sekali di akhir setiap kunjungan; data inilah yang membentuk grafik dan tabel di profil.</p><button class="pri" id="saveVisit">Simpan kunjungan ke riwayat</button></div>`;
 document.querySelectorAll('#tabBody [data-p]').forEach(el=>{const val=get(a,el.dataset.p);if(el.type==='checkbox')el.checked=!!val;else el.value=val??''});
 adimeRefresh(true);
}
function adimeRefresh(structural){
 const a=cur();if(!a||S.view!=='adime')return;const c=calc(a);
 $('lvbar').innerHTML=[['Asesmen',c.lA,`Skor ${c.total}/21`],['Diagnosis',c.lD,`${(a.pes||[]).filter(p=>p.status==='aktif').length} PES aktif`],['Intervensi',c.lI,'Paket I-'+c.lI],['Monitoring',c.lM,c.mePct==null?'belum dinilai':f1(c.mePct,0)+'%'],['Atlet',c.lv,'pantau '+fmtS(c.next)]].map(([t,l,d])=>`<div style="--c:${l?`var(--l${l})`:'var(--l0)'}">${t}<b>${l?l+' · '+LV[l].n:'–'}</b>${esc(d)}</div>`).join('');
 $('adWarn').innerHTML=c.rf.length?`<div class="warn"><b>Red flag:</b> ${esc(c.rf.join('; '))}. Rujuk dokter olahraga.</div>`:'';
 renderChk(a);
 const ch=$('caborHint');if(ch)ch.innerHTML=caborHint(a);
 if(S.tab==='asesmen')outputs(c,a);
 if(S.tab==='diagnosis'&&structural)renderD(a,c);
 if(S.tab==='intervensi'){renderRx(a,c);if(structural)renderPk(a,c)}
 if(S.tab==='monitoring'){if(structural)renderMe(a);meSum(c)}
}
function stpBtn(r,k,attr){const s=r.st[k],f=r.open.filter(x=>x.step===k).map(x=>x.text);
 return `<button class="stp ck-${s}" ${attr} title="${esc(f.join(' · ')||STL[s][1])}"><span class="ic" aria-hidden="true">${STL[s][0]}</span><span>${esc(r.info[k][0])}</span><small>${esc(r.info[k][1])}</small><span class="sr">${STL[s][1]}${f.length?': '+esc(f.join('; ')):''}</span></button>`}
function renderChk(a){const el=$('adChk');if(!el)return;const r=adimeChecks(a);
 $('adimeSummary').textContent=`ADIME · ${f1(r.pct,0)}% lengkap${r.open.length?' · '+r.open.length+' perlu ditinjau':''}`;
 el.innerHTML=`<div class="chead"><div><h3>Cek kelengkapan ADIME</h3><p class="hint">${r.open.length?r.open.length+' hal belum selesai':'Semua langkah lengkap'} · kelengkapan ${f1(r.pct,0)}%</p></div><button class="ghost sm" data-view="cekadime">Dasbor cek ADIME</button></div>
 <div class="chk">${STP.map(([k,n,tab])=>{const s=r.st[k];return `<button class="stp ck-${s}" data-tab="${tab}" aria-pressed="${S.tab===tab}"><span class="ic" aria-hidden="true">${STL[s][0]}</span><span>${stN(k)} · ${n}</span><small>${esc(r.info[k][0])}</small><span class="sr">${STL[s][1]}</span></button>`}).join('')}</div>
 ${r.open.length?`<ul class="chkl">${r.open.map(x=>`<li><span class="ic ck-${x.sev===2?'miss':'warn'}" aria-hidden="true">${x.sev===2?'✕':'!'}</span><span class="stg">${stN(x.step)}</span>${esc(x.text)}${S.tab!==x.tab?`<button class="ghost sm" data-tab="${x.tab}">Buka</button>`:''}</li>`).join('')}</ul>`:''}`;
}
const scc=v=>v==null?'<span class="chip">belum diisi</span>':`<span class="chip" style="--c:var(--l${v+1})">Skor ${v}</span>`;
function outputs(c,a){const o=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
 o('o1',`<span>Usia <b>${c.age??'–'} th</b></span><span>Kategori cabor <b>${esc(katName(katOf(a.sport)))}</b></span><span>Target KH ${esc(c.band[2])}: <b>${c.band[0]}–${c.band[1]} g/kg</b></span>`);
 o('o2',`<span>EA <b>${f1(c.ea)} kcal/kg FFM</b></span><span>KH <b>${f1(c.choKg)} g/kg</b> (${f1(c.choPct,0)}%)</span><span>Protein <b>${f1(c.proKg)} g/kg</b></span><span>Lemak <b>${f1(c.fatPct,0)}% energi</b></span><span>A1 ${scc(c.s[0])}</span><span>A2 ${scc(c.s[1])}</span>`);
 o('o3',`<span>IMT <b>${f1(c.bmi)}</b></span><span>FFM <b>${f1(c.ffm)} kg</b></span><span>Perubahan BB <b>${c.wchg==null?'–':(c.wchg>0?'+':'')+f1(c.wchg)+'%'}</b></span><span>RMR <b>${f1(c.rmr,0)} kkal</b></span><span>A3 ${scc(c.s[2])}</span>`);
 o('o4',`<span>25(OH)D <b>${f1(c.vitdN,0)} nmol/L</b></span><span>A4 ${scc(c.s[3])}</span>`);
 o('o5',`<span>Kehilangan BB/sesi <b>${f1(c.sweatPct)}%</b></span><span>Laju keringat <b>${f1(c.sweatRate,2)} L/jam</b></span><span>A5 ${scc(c.s[4])}</span>`);
 o('o6',`<span>Skrining ${c.screen?'<b>positif</b>':'negatif'}</span><span>A6 ${scc(c.s[5])}</span>`);
 o('o7',`<span>A7 ${scc(c.s[6])}</span>`);
 o('o8',c.rf.length?`<span><b style="color:var(--l4)">${c.rf.length} red flag:</b> ${esc(c.rf.join('; '))}</span>`:'<span>Tidak ada red flag</span>');
}
let SUG=[];
function renderD(a,c){
 const S_={A1:`EA ${f1(c.ea)} kcal/kg FFM/hari`,A2:`KH ${f1(c.choKg)} g/kg (target ${c.band[0]}–${c.band[1]}), protein ${f1(c.proKg)} g/kg`,A3:`perubahan BB ${f1(c.wchg)}% dalam 4 minggu, IMT ${f1(c.bmi)}`,A4:`feritin ${get(a,'lab.ferr')??'–'} µg/L, 25(OH)D ${f1(c.vitdN,0)} nmol/L`,A5:`USG ${get(a,'hy.usg')??'–'}, kehilangan BB ${f1(c.sweatPct)}% per sesi`,A6:`skrining REDs ${c.screen?'positif':'negatif'}`,A7:`SCOFF ${get(a,'bh.scoff')??'–'}`};
 SUG=[];DOM.forEach(([k],i)=>{const v=c.s[i];if(v>=1)(BANK[k]||[]).forEach(([p,e])=>{if(k==='A2'&&/karbohidrat/.test(p)&&!(c.choPct<90))return;if(k==='A2'&&/protein/.test(p)&&!(c.proPct<90))return;if(k==='A3'&&/Penurunan/.test(p)&&!(c.wchg<0))return;if(k==='A3'&&/Kenaikan/.test(p)&&!(c.wchg>0||get(a,'an.bfOut')!=='ok'))return;SUG.push({p,e,s:S_[k],level:v+1,status:'aktif',dom:k})})});
 const have=new Set((a.pes||[]).map(p=>p.p));
 $('sugs').innerHTML=SUG.length?SUG.map((x,i)=>`<div class="sug" style="--c:var(--l${x.level})"><div><b>${esc(x.p)}</b><p>b.d. ${esc(x.e)}</p><p>d.d. ${esc(x.s)}</p><p>${x.dom} → Level ${x.level}</p></div><button class="ghost" data-sug="${i}" ${have.has(x.p)?'disabled':''}>${have.has(x.p)?'Sudah ada':'Tambah'}</button></div>`).join(''):'<p>Tidak ada domain bermasalah: tulis <b>Tidak ada diagnosis gizi saat ini</b>.</p>';
 $('pesBody').innerHTML=(a.pes||[]).map((p,i)=>`<tr><td data-l="Problem"><textarea data-pes="${i}" data-k="p" rows="2">${esc(p.p)}</textarea></td><td data-l="Etiologi"><textarea data-pes="${i}" data-k="e" rows="3">${esc(p.e)}</textarea></td><td data-l="Tanda"><textarea data-pes="${i}" data-k="s" rows="3">${esc(p.s)}</textarea></td><td data-l="Level"><select data-pes="${i}" data-k="level">${[1,2,3,4].map(l=>`<option value="${l}" ${+p.level===l?'selected':''}>${l} · ${LV[l].n}</option>`).join('')}</select></td><td data-l="Status"><select data-pes="${i}" data-k="status">${['aktif','dipantau','selesai'].map(s=>`<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select></td><td><button class="ghost" data-delpes="${i}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="6">Belum ada PES.</td></tr>';
}
function rxRows(a,c){const wt=num(get(a,'an.wt')),ffm=c.ffm,eee=num(get(a,'tr.eee'))||0,rows=[];
 if(ffm){rows.push(['Energi (EA 45, pemulihan)',f1(45*ffm+eee,0)+' kkal','45 × FFM '+f1(ffm)+' kg + EEE '+f1(eee,0)]);rows.push(['Energi (EA 40, pemeliharaan)',f1(40*ffm+eee,0)+' kkal','40 × FFM + EEE']);rows.push(['RMR Cunningham',f1(c.rmr,0)+' kkal','500 + 22 × FFM'])}
 if(wt){rows.push(['Karbohidrat',f1(c.band[0]*wt,0)+'–'+f1(c.band[1]*wt,0)+' g',`${c.band[0]}–${c.band[1]} g/kg, beban ${c.band[2]}`]);
  const pr=get(a,'phase')==='Transisi / cedera'?[1.6,2.0]:[1.4,2.0];rows.push(['Protein',f1(pr[0]*wt,0)+'–'+f1(pr[1]*wt,0)+' g',`${f1(pr[0])}–${f1(pr[1])} g/kg; 20–40 g per saji, 4–5 kali`]);
  if(ffm){const e=40*ffm+eee;rows.push(['Lemak',f1(e*.2/9,0)+'–'+f1(e*.35/9,0)+' g','20–35% energi'])}
  rows.push(['Cairan 4 jam sebelum latihan',f1(5*wt,0)+'–'+f1(7*wt,0)+' mL','5–7 mL/kg']);rows.push(['Recovery cepat (<8 jam antar sesi)',f1(wt,0)+'–'+f1(1.2*wt,0)+' g KH/jam','1,0–1,2 g/kg/jam, 4 jam pertama'])}
 if(c.sweatRate!=null){rows.push(['Minum saat latihan',f1(c.sweatRate*800,0)+'–'+f1(c.sweatRate*1000,0)+' mL/jam','80–100% laju keringat, kehilangan BB <2%']);const pre=num(get(a,'hy.pre')),post=num(get(a,'hy.post'));if(pre&&post!=null&&pre>post)rows.push(['Cairan setelah latihan',f1((pre-post)*1250,0)+'–'+f1((pre-post)*1500,0)+' mL','125–150% BB yang hilang'])}
 rows.push(['KH saat latihan >60 menit','30–60 g/jam','hingga 90 g/jam untuk sesi >2,5 jam']);return rows}
function renderRx(a,c){$('rxBody').innerHTML=rxRows(a,c).map(r=>`<tr><td>${esc(r[0])}</td><td class="r"><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td></tr>`).join('')}
function renderPk(a,c){const l=c.lI,p=PK[l];a.done=a.done||{};$('pkTitle').innerHTML=`Paket intervensi I-${l} ${chip(l)}`;$('pkHint').textContent='Centang komponen yang sudah dijalankan.';
 const box=(t,k)=>`<div><h4>${t}</h4>${p[k].map((x,i)=>{const key=l+k+i;return `<label class="cb"><input type="checkbox" data-done="${key}" ${a.done[key]?'checked':''}> ${esc(x)}</label>`}).join('')}</div>`;
 $('pk').innerHTML=box('ND · makanan & zat gizi','nd')+box('E · edukasi','e')+box('C · konseling','c')+box('RC · koordinasi','rc')}
const STS=[['','– pilih –'],['t','Tercapai'],['m','Membaik'],['s','Tetap'],['w','Memburuk']];
function renderMe(a){$('meBody').innerHTML=(a.me||[]).map((r,i)=>`<tr><td data-l="Indikator"><input data-me="${i}" data-k="ind" value="${esc(r.ind)}"></td><td data-l="Awal"><input data-me="${i}" data-k="b" value="${esc(r.b)}"></td><td data-l="Target"><input data-me="${i}" data-k="t" value="${esc(r.t)}"></td><td data-l="Sekarang"><input data-me="${i}" data-k="n" value="${esc(r.n)}"></td><td data-l="Status"><select data-me="${i}" data-k="st">${STS.map(([v,t])=>`<option value="${v}" ${r.st===v?'selected':''}>${t}</option>`).join('')}</select></td><td><button class="ghost" data-delme="${i}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="6">Belum ada indikator.</td></tr>'}
function meSum(c){$('mePct').textContent=c.mePct==null?'–':f1(c.mePct,0)+'%';$('meLv').innerHTML=c.lM?chip(c.lM):'<span class="chip">belum dinilai</span>';const D={1:'Tutup PES → pemeliharaan; asesmen ulang tiap fase.',2:'Lanjutkan intervensi, pantau 4 minggu.',3:'Asesmen ulang, revisi intervensi, pantau 2 minggu.',4:'Naik ke Level 4: rujuk dokter, rapat kasus, pantau mingguan.'};$('meDec').textContent=c.lM?D[c.lM]:'Isi status indikator setelah periode intervensi.'}

/* ================= COMPARISON + LITERATURE ANALYSIS ================= */
const REFS=[
 ['Mountjoy M, dkk. 2023 IOC consensus statement on Relative Energy Deficiency in Sport (REDs). Br J Sports Med. 2023;57:1073–1097.','https://pubmed.ncbi.nlm.nih.gov/37752011/'],
 ['Stellingwerff T, dkk. IOC REDs Clinical Assessment Tool V.2 (CAT2). Br J Sports Med. 2023;57:1109–1118.','https://pubmed.ncbi.nlm.nih.gov/37752002/'],
 ['Thomas DT, Erdman KA, Burke LM. Nutrition and Athletic Performance (posisi Academy–DC–ACSM). 2016.','https://pubmed.ncbi.nlm.nih.gov/26917108/'],
 ['Jäger R, dkk. ISSN Position Stand: Protein and Exercise. J Int Soc Sports Nutr. 2017;14:20.','https://pubmed.ncbi.nlm.nih.gov/28642676/'],
 ['Kerksick CM, dkk. ISSN Position Stand: Nutrient Timing. J Int Soc Sports Nutr. 2017;14:33.','https://pmc.ncbi.nlm.nih.gov/articles/PMC5596471'],
 ['Fensham N, dkk. Parenteral Iron Therapy: Examining Current Evidence for Use in Athletes. Int J Sports Med. 2024;45(7):496–503.','https://thieme-connect.de/products/ejournals/html/10.1055/a-2211-0813'],
 ['Wyatt PB, dkk. Effects of Vitamin D Supplementation in Elite Athletes: A Systematic Review. Orthop J Sports Med. 2024.','https://pmc.ncbi.nlm.nih.gov/articles/PMC10768611/'],
 ['McDermott BP, dkk. NATA Position Statement: Fluid Replacement for the Physically Active. J Athl Train. 2017.','https://pmc.ncbi.nlm.nih.gov/articles/PMC5634236'],
 ['Savoie FA, dkk. Effect of Hypohydration on Muscle Endurance, Strength, Anaerobic Power and Capacity and Vertical Jumping Ability: A Meta-Analysis. Sports Med. 2015.','https://pubmed.ncbi.nlm.nih.gov/26178327'],
 ['James LJ, dkk. Does Hypohydration Really Impair Endurance Performance? Sports Med. 2019;49(Suppl 2):103–114.','https://pmc.ncbi.nlm.nih.gov/articles/PMC6901416'],
 ['Saw AE, Main LC, Gastin PB. Monitoring the athlete training response: subjective self-reported measures trump commonly used objective measures. Br J Sports Med. 2016;50:281–291.','https://pmc.ncbi.nlm.nih.gov/articles/PMC4789708'],
 ['Impey SG, dkk. Fuel for the Work Required: A Theoretical Framework for Carbohydrate Periodization. Sports Med. 2018;48:1031–1048.','https://pmc.ncbi.nlm.nih.gov/articles/PMC5889771'],
 ['Podlogar T, Wallis GA. New Horizons in Carbohydrate Research and Application for Endurance Athletes. Sports Med. 2022.','https://pmc.ncbi.nlm.nih.gov/articles/PMC9734239'],
 ['Ihalainen JK, dkk. Beyond Menstrual Dysfunction: Does Altered Endocrine Function Caused by Problematic Low Energy Availability Impair Health and Sports Performance in Female Athletes? Sports Med. 2024.','https://link.springer.com/article/10.1007/s40279-024-02065-6'],
 ['Rogers MA, dkk. The Utility of the LEAF-Q to Detect Markers Consistent With LEA-Related Conditions in a Mixed-Sport Cohort. IJSNEM. 2021.','https://pubmed.ncbi.nlm.nih.gov/34284349/'],
 ['Lundy B, dkk. Screening for Low Energy Availability in Male Athletes: Attempted Validation of LEAM-Q. Nutrients. 2022;14:1873.','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9101736/'],
 ['Maughan RJ, dkk. IOC consensus statement: dietary supplements and the high-performance athlete. Br J Sports Med. 2018;52:439–455.','https://pubmed.ncbi.nlm.nih.gov/29540367/'],
 ['Nutritional counseling in athletes: a systematic review. Front Nutr. 2023;10:1250567.','https://www.frontiersin.org/articles/10.3389/fnut.2023.1250567'],
 ['Reference values for body mass change, urine specific gravity and thirst in athletes: a narrative review. 2025.','https://pmc.ncbi.nlm.nih.gov/articles/PMC11989602/'],
 ['Duignan C, dkk. Single-Item Self-Report Measures of Team-Sport Athlete Wellbeing and Their Relationship With Training Load: A Systematic Review. J Athl Train. 2020.','https://pmc.ncbi.nlm.nih.gov/articles/PMC7534939']
];
const PAL=['#1556b8','#e07b00','#18864b','#c62828','#7b3fb5','#0f8b8d','#a07a00','#d14d8b','#5b6579','#2f9bd6'];
const MET=[
 {k:'lv',l:'Level atlet',u:'',g:(a,c)=>c.lv,lo:0,hi:4,lv:v=>v,low:true,fmt:v=>String(v),refs:[],note:'Makin tinggi makin butuh perhatian.'},
 {k:'ea',l:'Energy availability',u:'kcal/kg FFM',g:(a,c)=>c.ea,lo:0,hi:60,lv:v=>v>=40?1:v>=30?2:v>=25?3:4,refs:[[30,'30'],[40,'40 optimal']],band:[40,60],note:'Zona hijau ≥40. Di bawah 30 berisiko REDs.'},
 {k:'cho',l:'Karbohidrat vs target beban',u:'% target',g:(a,c)=>c.choPct,lo:0,hi:150,lv:v=>v>=90?1:v>=75?2:v>=50?3:4,refs:[[90,'90%'],[100,'100%']],band:[90,150],note:'100% = batas bawah target g/kg sesuai beban latihan atlet tersebut.'},
 {k:'pro',l:'Protein',u:'g/kg/hari',g:(a,c)=>c.proKg,lo:0,hi:3,lv:v=>v>=1.4?1:v>=1.2?2:v>=1?3:4,refs:[[1.4,'1,4'],[2,'2,0']],band:[1.4,2],d:2,note:'Zona hijau 1,4–2,0 g/kg.'},
 {k:'ferr',l:'Feritin',u:'µg/L',g:a=>num(get(a,'lab.ferr')),lo:0,hi:120,lv:v=>v>50?1:v>=35?2:v>=15?3:4,refs:[[35,'35'],[50,'50']],band:[50,120],d:0,note:'>50 sehat, 35–50 suboptimal, <35 deplesi.'},
 {k:'vitd',l:'25(OH)D',u:'nmol/L',g:(a,c)=>c.vitdN,lo:0,hi:125,lv:v=>v>=75?1:v>=50?2:v>=30?3:4,refs:[[50,'50'],[75,'75']],band:[75,125],d:0,note:'≥75 optimal, 50–74 cukup.'},
 {k:'usg',l:'USG urine pagi',u:'',g:a=>num(get(a,'hy.usg')),lo:1.000,hi:1.035,lv:v=>v<1.02?1:v<1.025?2:v<1.03?3:4,refs:[[1.02,'1,020']],band:[1,1.02],d:3,low:true,note:'Di bawah 1,020 = terhidrasi baik.'},
 {k:'sweat',l:'Kehilangan BB per sesi',u:'%',g:(a,c)=>c.sweatPct,lo:0,hi:4,lv:v=>v<1?1:v<2?2:v<3?3:4,refs:[[2,'2%']],band:[0,2],low:true,note:'Jaga di bawah 2%.'},
 {k:'well',l:'Wellness 7 hari',u:'%',g:(a,c,k)=>k.well7,lo:0,hi:100,lv:v=>v>=70?1:v>=50?2:v>=35?3:4,refs:[[50,'50'],[70,'70']],band:[70,100],d:0,note:'≥70% pulih baik.'},
 {k:'wchg',l:'Perubahan BB 4 minggu (check-in)',u:'%',g:(a,c,k)=>k.dwt,lo:-6,hi:4,lv:v=>v>-2?1:v>-5?2:v>-10?3:4,refs:[[-2,'−2%'],[0,'0']],band:[-2,4],zero:true,note:'Turun ≥2% tanpa rencana perlu dicek.'},
 {k:'comp',l:'Kepatuhan check-in 14 hari',u:'%',g:(a,c,k)=>k.comp14,lo:0,hi:100,lv:v=>v>=70?1:v>=40?2:3,refs:[[70,'70']],band:[70,100],d:0,note:'≥70% agar tren bisa dipercaya.'},
 {k:'acwr',l:'Rasio beban akut:kronis (ACWR)',u:'',g:(a,c,k)=>k.acwr,lo:0,hi:2,lv:v=>v>=0.8&&v<=1.3?1:v<=1.5?2:3,refs:[[0.8,'0,8'],[1.3,'1,3'],[1.5,'1,5']],band:[0.8,1.3],d:2,note:'0,8–1,3 zona aman; >1,5 lonjakan beban.'},
 {k:'score',l:'Skor asesmen',u:'/21',g:(a,c)=>c.total,lo:0,hi:21,lv:v=>v<=2?1:v<=5?2:v<=9?3:4,refs:[[3,'3'],[6,'6'],[10,'10']],band:[0,2],d:0,low:true,note:'Makin rendah makin baik.'}
];
const BD={mode:'semua',sel:null,one:null,met:'ea',trend:'wt'};
function cmpRows(){return vis().map(a=>{const items=S.C.get(a.id)||[];return {a,c:calc(a),k:ckStats(a,items),items}})}
const median=arr=>{const v=arr.filter(x=>x!=null&&isFinite(x)).sort((a,b)=>a-b);if(!v.length)return null;const m=Math.floor(v.length/2);return v.length%2?v[m]:(v[m-1]+v[m])/2};
const fm=(m,v)=>v==null?'–':m.fmt?m.fmt(v):f1(v,m.d??1);
function rBanding(v){
 const all=cmpRows();if(!all.length){v.innerHTML='';return}
 if(!BD.sel||!BD.sel.some(id=>all.some(r=>r.a.id===id)))BD.sel=all.slice(0,Math.min(4,all.length)).map(r=>r.a.id);if(!BD.one||!all.some(r=>r.a.id===BD.one))BD.one=(cur()||all[0].a).id;
 const rows=BD.mode==='pilih'?all.filter(r=>BD.sel.includes(r.a.id)):all;
 const hl=BD.mode==='individu'?BD.one:null;
 const m=MET.find(x=>x.k===BD.met);
 v.innerHTML=`<div class="bar"><div class="seg" role="group" aria-label="Cakupan">${[['semua','Semua atlet'],['pilih','Pilih atlet'],['individu','Individu']].map(([k,t])=>`<button data-bd="${k}" aria-pressed="${BD.mode===k}">${t}</button>`).join('')}</div>
 ${BD.mode==='individu'?`<label class="sr" for="bdOne">Atlet</label><select id="bdOne">${all.map(r=>`<option value="${esc(r.a.id)}" ${r.a.id===BD.one?'selected':''}>${esc(r.a.name)}</option>`).join('')}</select>`:''}
 ${S.role!=='pelatih'?`<label class="cb" style="margin-left:auto"><input type="checkbox" id="coach" ${S.coach?'checked':''}> Tampilan pelatih</label>`:''}</div>
 ${BD.mode==='pilih'?`<div class="pick">${all.map(r=>`<button data-bsel="${esc(r.a.id)}" aria-pressed="${BD.sel.includes(r.a.id)}"><i style="background:var(--l${r.c.lv})"></i>${esc(r.a.name)}</button>`).join('')}</div>`:''}
 <p class="lead">${leadLine(rows,hl)}</p>
 <div class="card"><h3>Peta status atlet</h3><p class="hint">Satu baris per atlet. Warna sel: hijau baik, kuning perlu perhatian, oranye masalah sedang, merah berat. ${hl?'Baris abu-abu di bawah adalah median tim sebagai pembanding.':''}</p><div class="scroll" id="matrix"></div><div class="legend2">${[1,2,3,4].map(l=>`<span><i style="background:var(--l${l})"></i>${LV[l].n} · ${LV[l].t}</span>`).join('')}<span><i style="background:var(--line)"></i>Belum ada data</span></div></div>
 <div class="card"><div class="chead"><div><h3>Perbandingan per indikator</h3><p class="hint">${esc(m.note)}</p></div><label class="sr" for="bdMet">Indikator</label><select id="bdMet">${MET.filter(x=>!(S.coach&&['ferr','vitd'].includes(x.k))).map(x=>`<option value="${x.k}" ${x.k===BD.met?'selected':''}>${x.l}</option>`).join('')}</select></div><div id="bars"></div></div>
 <div class="card"><div class="chead"><div><h3>Tren 6 minggu</h3><p class="hint">${BD.trend==='wt'?'Perubahan berat badan dibanding hari pertama (%), dari check-in pagi.':'Wellness rata-rata 7 hari bergulir (%), dari check-in.'}</p></div><div class="seg">${[['wt','Berat badan'],['well','Wellness']].map(([k,t])=>`<button data-bt="${k}" aria-pressed="${BD.trend===k}">${t}</button>`).join('')}</div></div><div class="fig" id="figT" style="min-height:300px"><svg></svg></div></div>
 ${S.coach?'':`<div class="card"><div class="chead"><div><h3>Analisis berbasis literatur</h3><p class="hint">Disusun otomatis dari data ${hl?'atlet ini':rows.length+' atlet'} dan dibandingkan dengan konsensus serta tinjauan ilmiah terkini.</p></div><button class="ghost" id="tglRef">${S.showRefs?'Sembunyikan referensi':'Tampilkan referensi'}</button></div><div id="ana"></div></div>`}`;
 matrix(rows,hl);bars(rows,m,hl);trend(hl?all:rows,hl);if(!S.coach)analysis(hl?all.filter(r=>r.a.id===hl):rows,!!hl);
}
function leadLine(rows,hl){
 if(hl){const r=rows.find(x=>x.a.id===hl);if(!r)return '';const bad=MET.filter(m=>!['lv','score'].includes(m.k)).map(m=>({m,v:m.g(r.a,r.c,r.k)})).filter(x=>x.v!=null&&x.m.lv(x.v)>=3);return `${esc(r.a.name)}: Level ${r.c.lv} ${LV[r.c.lv].n}${bad.length?`, ${bad.length} indikator perlu tindakan (${bad.map(x=>x.m.l.charAt(0).toLowerCase()+x.m.l.slice(1)).join(', ')})`:', tidak ada indikator di zona oranye/merah'}.`}
 const ea=rows.filter(r=>r.c.ea!=null&&r.c.ea<30).length,need=rows.filter(r=>r.c.lv>=3).length;
 return `${need} dari ${rows.length} atlet di Level 3–4${ea?`; ${ea} atlet dengan EA di bawah 30 kcal/kg FFM`:''}.`;
}
function matrix(rows,hl){
 const cols=[['Level',r=>r.c.lv,l=>l,v=>String(v)],...DOM.map(([d,t],i)=>[d,r=>r.c.s[i],v=>v==null?0:v+1,v=>String(v),t]),
  ...['ea','cho','pro','ferr','vitd','usg','well','wchg','acwr'].filter(k=>!(S.coach&&['ferr','vitd'].includes(k))).map(k=>{const m=MET.find(x=>x.k===k);return [m.l.replace(' (check-in)','').replace(' vs target beban',' %').replace('Energy availability','EA').replace('Perubahan BB 4 minggu','ΔBB 4 mgg').replace('Wellness 7 hari','Wellness').replace('USG urine pagi','USG').replace('Rasio beban akut:kronis (ACWR)','ACWR'),r=>m.g(r.a,r.c,r.k),v=>v==null?0:m.lv(v),v=>fm(m,v)]})];
 const cell=(v,lvF,fmF)=>{const l=v==null?0:lvF(v);return `<td class="mx" style="--c:var(--l${l||0})">${v==null?'–':fmF(v)}</td>`};
 const show=hl?rows.filter(r=>r.a.id===hl):rows;let body=show.map(r=>`<tr><th scope="row"><a href="#" class="nm" data-open="${esc(r.a.id)}">${esc(r.a.name)}</a><div class="hint" style="margin:0;font-weight:400">${esc(r.a.sport||'')}</div></th>${cols.map(([,g,l,f])=>cell(g(r),l,f)).join('')}</tr>`);
 if(hl){body.push(`<tr class="med"><th scope="row">Median tim<div class="hint" style="margin:0;font-weight:400">${rows.length} atlet</div></th>${cols.map(([,g,l,f],i)=>{const md=median(rows.map(g));return i<=7?`<td class="mx">${md==null?'–':f1(md,1)}</td>`:`<td class="mx">${md==null?'–':f(md)}</td>`}).join('')}</tr>`)}
 $('matrix').innerHTML=`<table class="mtx"><thead><tr><th>Atlet</th>${cols.map(c=>`<th title="${esc(c[4]||c[0])}">${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${body.join('')}</tbody></table>`;
}
function bars(rows,m,hl){
 const data=rows.map(r=>({r,v:m.g(r.a,r.c,r.k)})).filter(x=>x.v!=null).sort((x,y)=>m.low?y.v-x.v:x.v-y.v);
 const miss=rows.length-data.length;const lo=m.lo,hi=Math.max(m.hi,...data.map(x=>x.v)),pos=x=>Math.max(0,Math.min(100,(x-lo)/(hi-lo)*100));
 const base=m.zero?pos(0):0;
 const bad=data.filter(x=>m.lv(x.v)>=2).length;
 const head=`<div class="brow bhead"><span></span><div class="trk">${m.refs.map(([x,t])=>`<b style="left:${pos(x)}%">${t}</b>`).join('')}</div><span></span></div>`;
 $('bars').innerHTML=`<p class="finding">${bad?`${bad} dari ${data.length} atlet berada di luar zona hijau ${esc(m.l.toLowerCase())}.`:`Semua ${data.length} atlet berada di zona hijau.`}</p>`+head+data.map(({r,v})=>{const l=m.lv(v),x=pos(v),a=Math.min(base,x),w=Math.abs(x-base);
  return `<div class="brow ${hl&&r.a.id!==hl?'dim':''} ${hl&&r.a.id===hl?'hl':''}"><span class="bn">${esc(r.a.name)}</span><div class="trk">${m.band?`<i class="zone" style="left:${pos(m.band[0])}%;width:${pos(m.band[1])-pos(m.band[0])}%"></i>`:''}${m.refs.map(([x])=>`<i class="rl" style="left:${pos(x)}%"></i>`).join('')}<i class="bv" style="left:${a}%;width:${Math.max(w,.8)}%;background:var(--l${l})"></i></div><span class="bvv">${fm(m,v)} <small>${esc(m.u)}</small></span></div>`}).join('')+(miss?`<p class="hint" style="margin-top:8px">${miss} atlet belum punya data untuk indikator ini.</p>`:'')+`<p class="hint" style="margin-top:8px">Pita hijau muda = zona target; garis tipis = ambang acuan.</p>`;
}
function trend(rows,hl){
 const box=$('figT');if(!box)return;const s=box.querySelector('svg');const t0=addDays(today(),-41);
 const ser=rows.map((r,i)=>{const it=sortCk(r.items).filter(x=>x.d>=t0);let pts=[];
  if(BD.trend==='wt'){const w=it.filter(x=>num(x.wt)!=null);if(w.length>1){const b=num(w[0].wt);pts=w.map(x=>[dayDiff(t0,x.d),(num(x.wt)-b)/b*100])}}
  else{pts=it.map(x=>{const win=it.filter(y=>dayDiff(y.d,x.d)>=0&&dayDiff(y.d,x.d)<7).map(wellOf).filter(z=>z!=null);return win.length>=3?[dayDiff(t0,x.d),win.reduce((p,q)=>p+q,0)/win.length]:null}).filter(Boolean)}
  return {r,pts,col:PAL[i%PAL.length]}}).filter(x=>x.pts.length>1);
 const draw=()=>{const W=box.clientWidth,H=box.clientHeight;if(W<80||H<60)return;if(!ser.length){s.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Belum cukup data check-in</text>`;return}
  const ys=ser.flatMap(x=>x.pts.map(p=>p[1]));let y0=Math.min(...ys),y1=Math.max(...ys);if(BD.trend==='wt'){y0=Math.min(-3,Math.floor(y0));y1=Math.max(1,Math.ceil(y1))}else{y0=Math.max(0,Math.floor(y0/10)*10-10);y1=Math.min(100,Math.ceil(y1/10)*10+5)}
  const narrow=W<560,m={l:42,r:narrow?14:118,t:12,b:26},X=d=>m.l+d/41*(W-m.l-m.r),Y=v=>m.t+(1-(v-y0)/(y1-y0))*(H-m.t-m.b);
  let g='';const step=BD.trend==='wt'?1:10;for(let v=Math.ceil(y0/step)*step;v<=y1;v+=step)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" ${v===0&&BD.trend==='wt'?'stroke-width="1.5"':''}/><text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end">${v}${BD.trend==='wt'?'%':''}</text>`;
  if(BD.trend==='wt')g+=`<rect x="${m.l}" width="${W-m.l-m.r}" y="${Y(-2)}" height="${Math.max(0,Y(y0)-Y(-2))}" fill="var(--l3)" opacity=".07"/><text x="${W-m.r-4}" y="${Y(-2)+14}" text-anchor="end" style="fill:var(--l3)">turun ≥2%</text>`;
  else g+=`<rect x="${m.l}" width="${W-m.l-m.r}" y="${Y(Math.min(50,y1))}" height="${Math.max(0,Y(y0)-Y(Math.min(50,y1)))}" fill="var(--l3)" opacity=".07"/>`;
  [0,14,28,41].forEach(d=>{g+=`<text x="${X(d)}" y="${H-6}" text-anchor="${d===0?'start':d===41?'end':'middle'}">${fmtS(addDays(t0,d))}</text>`});
  const lab=[];let lines='';ser.forEach(x=>{const dim=hl&&x.r.a.id!==hl;const c=dim?'var(--mut)':x.col;lines+=`<polyline fill="none" stroke="${c}" stroke-width="${hl&&!dim?3:2}" opacity="${dim?.25:1}" stroke-linejoin="round" points="${x.pts.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ')}"/>`;const lp=x.pts.at(-1);if(!dim)lab.push({y:Y(lp[1]),x:X(lp[0]),t:String(x.r.a.name).replace(' (contoh)',''),v:lp[1],c})});
  lab.sort((a,b)=>a.y-b.y);for(let i=1;i<lab.length;i++)if(lab[i].y-lab[i-1].y<14)lab[i].y=lab[i-1].y+14;
  const labs=narrow?'':lab.map(l=>`<circle cx="${l.x}" cy="${Y(l.v)}" r="3" fill="${l.c}"/><text x="${W-m.r+8}" y="${l.y+4}" style="fill:var(--ink);font-weight:600">${esc(l.t)} ${f1(l.v,BD.trend==='wt'?1:0)}${BD.trend==='wt'?'%':''}</text>`).join('');
  s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.innerHTML=g+lines+labs};
 draw();if(trend.ro)trend.ro.disconnect();trend.ro=new ResizeObserver(draw);trend.ro.observe(box);
 if(box.clientWidth<560){const lg=document.createElement('div');lg.className='legend2';lg.innerHTML=ser.filter(x=>!hl||x.r.a.id===hl).map(x=>`<span><i style="background:${x.col}"></i>${esc(String(x.r.a.name).replace(' (contoh)',''))}</span>`).join('');box.after(lg)}
}
function analysis(rows,indiv){
 const R=n=>`<sup class="ref">[${n}]</sup>`,names=a=>a.map(r=>esc(String(r.a.name).replace(' (contoh)',''))).join(', ');
 const F=[];const add=(lv,title,who,lit,act)=>{if(who.length)F.push({lv,title,who,lit,act})};
 const ea=rows.filter(r=>r.c.ea!=null&&r.c.ea<30),ea2=rows.filter(r=>r.c.ea!=null&&r.c.ea>=30&&r.c.ea<40);
 add(ea.some(r=>r.c.ea<25)?4:3,'Energy availability rendah (<30 kcal/kg FFM)',ea,`Konsensus IOC 2023 menempatkan LEA yang berkepanjangan atau berat (problematik) sebagai penyebab REDs, dengan dampak pada hormon, tulang, imunitas, kesehatan mental dan performa${R(1)}. Ambang 30 kcal/kg FFM bukan batas mutlak; gangguan endokrin bisa muncul sebelum haid terganggu, sehingga EA dibaca bersama gejala${R(14)}.`,'Naikkan asupan energi bertahap (snack antar-sesi, makan pasca latihan) atau kurangi beban sementara; lakukan stratifikasi REDs CAT2 bersama dokter bila ada gejala.');
 add(2,'Energy availability di bawah optimal (30–39)',ea2,`EA di bawah ~40 kcal/kg FFM yang bertahan berminggu-minggu adalah zona waspada; dampaknya bergantung pada durasi dan besarnya defisit${R(1)}${R(14)}.`,'Pantau EA dan BB tiap 2–4 minggu; tambahkan 200–300 kkal pada hari latihan berat.');
 const rs=rows.filter(r=>r.c.s[5]>=2);add(rows.some(r=>r.c.s[5]>=3)?4:3,'Tanda REDs pada skrining klinis',rs,`LEAF-Q ≥8 pada atlet perempuan membantu menyaring risiko kondisi terkait LEA${R(15)}; pada atlet laki-laki, libido rendah adalah butir LEAM-Q paling diskriminatif${R(16)}. REDs CAT2 memakai stratifikasi empat warna dan diagnosis akhir oleh dokter${R(2)}.`,'Rujuk dokter olahraga untuk CAT2; amenore ≥3 bulan atau cedera tulang stres = merah, latihan dimodifikasi.');
 const cho=rows.filter(r=>r.c.choPct!=null&&r.c.choPct<90);add(cho.some(r=>r.c.choPct<75)?3:2,'Karbohidrat di bawah target beban latihan',cho,`Target harian 3–12 g/kg mengikuti volume dan intensitas${R(3)}. Pendekatan "fuel for the work required" menyesuaikan karbohidrat dengan tuntutan sesi; sesi intensitas tinggi dan kompetisi tetap membutuhkan ketersediaan karbohidrat tinggi${R(12)}${R(13)}.`,'Naikkan KH pada hari/sesi berat (nasi, roti, buah, minuman olahraga); KH saat latihan >60 menit 30–60 g/jam.');
 const pro=rows.filter(r=>r.c.proKg!=null&&r.c.proKg<1.4);add(pro.some(r=>r.c.proKg<1.2)?3:2,'Protein di bawah 1,4 g/kg',pro,`Asupan 1,4–2,0 g/kg/hari cukup untuk sebagian besar atlet, dibagi 20–40 g tiap 3–4 jam${R(4)}; distribusi dan waktu asupan memengaruhi pemulihan${R(5)}.`,'Tambah sumber protein di setiap makan dan setelah latihan; pertimbangkan 30–40 g protein sebelum tidur.');
 const fe=rows.filter(r=>{const v=num(get(r.a,'lab.ferr'));return v!=null&&v<=50});add(fe.some(r=>num(get(r.a,'lab.ferr'))<35)?3:2,'Cadangan besi suboptimal atau rendah',fe,`Klasifikasi status besi atlet: feritin >50 µg/L sehat, 35–50 suboptimal, 25–35 deplesi, 15–25 defisiensi tanpa anemia, <15 dengan Hb rendah = anemia defisiensi besi${R(6)}.`,'Feritin <35: asesmen gizi + suplemen besi oral atas arahan dokter, ulang lab 8–12 minggu; 35–50: perbaiki besi heme dan vitamin C.');
 const vd=rows.filter(r=>r.c.vitdN!=null&&r.c.vitdN<75);add(vd.some(r=>r.c.vitdN<50)?3:2,'Vitamin D belum optimal',vd,`Tinjauan sistematis pada atlet elite menemukan manfaat suplementasi vitamin D terutama pada daya tahan aerobik, daya anaerob dan kekuatan, dengan efek lebih jelas bila status awal kurang${R(7)}.`,'Tingkatkan paparan matahari/sumber makanan; suplemen D3 sesuai dosis dokter; ulang 25(OH)D dalam 8–12 minggu.');
 const hy=rows.filter(r=>{const u=num(get(r.a,'hy.usg'));return (u!=null&&u>=1.02)||(r.c.sweatPct!=null&&r.c.sweatPct>=2)});add(hy.some(r=>num(get(r.a,'hy.usg'))>=1.025||r.c.sweatPct>=3)?3:2,'Hidrasi belum memadai',hy,`USG <1,020 menandakan euhidrasi dan kehilangan BB per sesi sebaiknya <2%${R(8)}${R(19)}. Hipohidrasi menurunkan daya tahan otot sekitar 8% dalam meta-analisis${R(9)}, dan hipohidrasi 2–3% menurunkan performa daya tahan terutama di lingkungan panas${R(10)}.`,'Hitung laju keringat tiap atlet, jadwalkan minum saat latihan (80–100% laju keringat), dan 125–150% cairan yang hilang setelah latihan.');
 const wl=rows.filter(r=>r.k.well7!=null&&r.k.well7<55);add(wl.some(r=>r.k.well7<45)?3:2,'Wellness subjektif rendah',wl,`Ukuran subjektif (mood, stres, kelelahan, tidur) lebih sensitif terhadap beban latihan akut dan kronis dibanding banyak penanda objektif${R(11)}; pertanyaan tunggal banyak dipakai pada atlet beregu tetapi interpretasinya perlu konsisten${R(20)}.`,'Bahas dengan pelatih: cek beban 7 hari, tidur, dan asupan; turunkan beban bila rendah 3 hari berturut-turut.');
 const wd=rows.filter(r=>!get(r.a,'an.planned')&&r.k.dwt!=null&&r.k.dwt<=-2);add(3,'Berat badan turun tanpa rencana',wd,`Penurunan berat yang tidak direncanakan adalah salah satu tanda yang dipantau pada REDs dan sering mencerminkan asupan energi yang tidak mengimbangi latihan${R(1)}.`,'Konfirmasi dengan food record; naikkan asupan energi; asesmen ulang Tier 2 dalam 2 minggu.');
 const cut=rows.filter(r=>get(r.a,'bh.cut')||get(r.a,'bh.supp'));add(2,'Praktik turun berat cepat atau suplemen berisiko',cut,`Suplemen hanya sedikit yang buktinya kuat (kafein, kreatin, buffer, nitrat) dan asesmen gizi lengkap harus mendahului keputusan suplemen${R(17)}. Konseling individual lebih efektif mengubah perilaku dibanding edukasi saja${R(18)}.`,'Gunakan produk teruji pihak ketiga; konseling terstruktur untuk strategi berat kelas yang aman.');
 const lowc=rows.filter(r=>r.k.comp14<70);add(2,'Data check-in belum lengkap',lowc,`Pemantauan subjektif bermanfaat bila diisi rutin dan konsisten${R(11)}.`,'Ingatkan atlet mengisi check-in setiap pagi (±1 menit); target ≥70% hari.');
 F.sort((a,b)=>b.lv-a.lv);
 const good=rows.filter(r=>r.c.lv===1);
 $('ana').innerHTML=(F.length?F.map(f=>`<div class="fnd" style="--c:var(--l${f.lv})"><div class="fh"><span class="chip" style="--c:var(--l${f.lv})">${LV[f.lv].n}</span><h4>${f.title}</h4><span class="whof">${indiv?'':f.who.length+' atlet: '+names(f.who)}</span></div><p><b>Apa kata literatur:</b> ${f.lit}</p><p><b>Tindak lanjut:</b> ${esc(f.act)}</p></div>`).join(''):'<p>Tidak ada indikator yang keluar dari zona acuan.</p>')+(!indiv&&good.length?`<p class="hint" style="margin-top:10px">Atlet di Level 1 (pertahankan rencana): ${names(good)}.</p>`:'')+
 `<div class="refs" ${S.showRefs?'':'hidden'}><h4>Referensi</h4><ol>${REFS.map(([t,u])=>`<li>${esc(t)} <a href="${u}" target="_blank" rel="noopener">${esc(u.replace('https://',''))}</a></li>`).join('')}</ol></div>`;
 $('ana').classList.toggle('noref',!S.showRefs);
}

/* ================= EXECUTIVE SUMMARY ================= */
const GLOS=[
 ['ADIME','Format catatan Proses Asuhan Gizi: Asesmen (mengumpulkan data), Diagnosis (menyatakan masalah gizi), Intervensi (tindakan), Monitoring & Evaluasi (memeriksa hasil).'],
 ['Level 1–4','Tingkat urgensi gabungan: 1 Hijau optimal, 2 Kuning risiko ringan, 3 Oranye masalah sedang, 4 Merah masalah berat/klinis. Menentukan intensitas pendampingan dan jarak pantau.'],
 ['Skor domain A1–A7','Nilai 0–3 untuk tujuh area asesmen (energi, makronutrien, antropometri, biokimia, hidrasi, klinis/REDs, perilaku). 0 = normal, 3 = berat. Total maksimal 21.'],
 ['PES','Pernyataan diagnosis gizi: Problem (masalah), Etiologi (penyebab yang bisa diintervensi, "berkaitan dengan"), Sign/Symptom (bukti terukur, "ditandai dengan").'],
 ['Kode NCPT (NI, NC, NB)','Kode terminologi internasional: NI = asupan, NC = klinis, NB = perilaku-lingkungan. Contoh NI-1.2 = asupan energi inadekuat.'],
 ['Energy Availability (EA)','Energi yang tersisa untuk fungsi tubuh setelah dikurangi energi latihan: (asupan energi − energi latihan) ÷ massa bebas lemak. Satuan kcal/kg FFM/hari.'],
 ['LEA dan REDs','Low Energy Availability: EA terlalu rendah. Bila berkepanjangan dapat menyebabkan REDs (Relative Energy Deficiency in Sport): gangguan hormon, haid, tulang, imunitas, dan performa.'],
 ['FFM (massa bebas lemak)','Berat tubuh selain lemak: otot, tulang, organ, air. Dihitung BB × (1 − %lemak). Penentu kebutuhan energi dan dasar perhitungan EA.'],
 ['IMT','Indeks massa tubuh = BB ÷ TB². Pada atlet berotot IMT bisa tinggi tanpa kelebihan lemak, jadi dibaca bersama %lemak.'],
 ['RMR','Resting metabolic rate: energi saat istirahat total. Rumus Cunningham 500 + 22 × FFM.'],
 ['Karbohidrat g/kg','Gram karbohidrat per kg BB per hari. Bahan bakar utama latihan intensitas sedang–tinggi; target naik sesuai beban latihan (3–12 g/kg).'],
 ['Protein g/kg','Gram protein per kg BB per hari. Untuk perbaikan dan adaptasi otot; umumnya 1,4–2,0 g/kg, dibagi 20–40 g tiap 3–4 jam.'],
 ['Feritin','Protein penyimpan besi dalam darah; cermin cadangan besi. Rendah sebelum anemia muncul. Naik palsu saat infeksi/peradangan.'],
 ['Hemoglobin (Hb)','Protein pengangkut oksigen di sel darah merah. Hb rendah = anemia, menurunkan kapasitas aerobik.'],
 ['25(OH)D','Bentuk vitamin D yang diukur di darah. Penting untuk tulang, otot, dan imunitas. ng/mL × 2,5 = nmol/L.'],
 ['USG (berat jenis urine)','Kepekatan urine pagi. <1,020 terhidrasi baik; makin tinggi makin pekat (kurang cairan).'],
 ['Kehilangan BB per sesi','Persen berat badan yang hilang selama latihan (sebagian besar keringat). ≥2% mulai menurunkan performa.'],
 ['Laju keringat','Liter keringat per jam latihan: (BB sebelum − BB sesudah + minum − urine) ÷ durasi. Dasar target minum saat latihan.'],
 ['LEAF-Q / LEAM-Q','Kuesioner skrining risiko energi rendah. LEAF-Q (perempuan) berisiko bila skor ≥8. Pada laki-laki, libido rendah adalah tanda paling kuat.'],
 ['SCOFF','Lima pertanyaan skrining gangguan makan. Skor ≥2 perlu penilaian lanjut oleh tenaga kesehatan jiwa.'],
 ['Wellness','Rata-rata skor check-in harian (kualitas tidur, kesegaran, bebas nyeri otot, mood, nafsu makan), dikonversi 0–100%. ≥70% baik, <50% perlu perhatian.'],
 ['RPE dan beban sesi','Rating of Perceived Exertion 1–10: rasa berat latihan menurut atlet. Menit × RPE = beban sesi (AU).'],
 ['ACWR','Rasio beban akut:kronis = beban 7 hari ÷ rata-rata beban mingguan 28 hari. 0,8–1,3 dianggap aman; >1,5 menandakan lonjakan beban.'],
 ['Warna urine 1–8','Skala warna urine pagi. 1–3 terhidrasi baik, 4–5 kurang, ≥6 dehidrasi.'],
 ['Kepatuhan check-in','Persen hari yang diisi check-in dalam 14 hari. Data rutin yang lengkap membuat tren lebih dapat dipercaya.'],
 ['Red flag','Tanda bahaya klinis (mis. amenore ≥3 bulan, cedera tulang stres, Hb rendah, perilaku kompensasi) yang otomatis menjadikan Level 4 dan perlu rujukan dokter.']
];
function interp(a,c,k){
 const sx=get(a,'sex'),rows=[];
 const R=(term,val,ref,lvl,txt)=>rows.push({term,val,ref,lvl,txt});
 if(c.bmi!=null)R('IMT',f1(c.bmi),'18,5–24,9 (dewasa)',c.bmi<17.5?4:c.bmi<18.5?2:1,c.bmi<18.5?'Di bawah rentang normal dewasa; periksa apakah asupan energi cukup.':'Dalam rentang; untuk atlet berotot baca bersama %lemak.');
 const bf=num(get(a,'an.bf'));if(bf!=null){const bo=get(a,'an.bfOut');R('Lemak tubuh',f1(bf)+' %','Rentang cabor (ditetapkan dietisien)',bo==='far'?3:bo==='slight'?2:1,bo==='ok'||!bo?'Dalam rentang yang ditetapkan untuk cabor ini.':'Di luar rentang cabor; target perubahan harus bertahap dan tidak mengorbankan EA.')}
 if(c.ffm!=null)R('FFM',f1(c.ffm)+' kg',k.prevV&&k.prevV.ffm!=null?'Kunjungan lalu '+f1(k.prevV.ffm)+' kg':'Bandingkan antar kunjungan',k.prevV&&k.prevV.ffm!=null&&c.ffm<k.prevV.ffm-1?2:1,k.prevV&&k.prevV.ffm!=null?(c.ffm<k.prevV.ffm-1?'Massa bebas lemak turun >1 kg: kemungkinan kehilangan otot, cek energi dan protein.':'Massa bebas lemak terjaga.'):'Dasar perhitungan EA dan kebutuhan energi.');
 if(c.wchg!=null)R('Perubahan BB 4 minggu',(c.wchg>0?'+':'')+f1(c.wchg)+' %','Turun <2% bila tidak direncanakan',c.s[2]!=null?c.s[2]+1:1,c.wchg<=-2&&!get(a,'an.planned')?'Penurunan berat yang tidak direncanakan, sering tanda energi kurang.':get(a,'an.planned')?'Perubahan sesuai rencana; pastikan laju ≤0,5–1% per minggu.':'Berat badan stabil.');
 if(c.ea!=null)R('Energy availability',f1(c.ea)+' kcal/kg FFM','≥40 (≥45 untuk pemulihan)',c.s[0]+1,c.ea>=40?'Energi cukup untuk fungsi tubuh normal.':c.ea>=30?'Di bawah optimal; risiko gangguan hormon bila berlangsung berminggu-minggu.':'Rendah; berisiko REDs. Prioritaskan menambah asupan atau mengurangi beban.');
 if(c.choKg!=null)R('Karbohidrat',f1(c.choKg)+' g/kg',`${c.band[0]}–${c.band[1]} g/kg (beban ${c.band[2]})`,c.choPct>=90?1:c.choPct>=75?2:c.choPct>=50?3:4,c.choPct>=90?'Cukup untuk beban latihan.':'Kurang dari kebutuhan beban latihan; performa sesi intensif dan pemulihan glikogen terganggu.');
 if(c.proKg!=null)R('Protein',f1(c.proKg)+' g/kg','1,4–2,0 g/kg',c.proPct>=90?1:c.proPct>=75?2:3,c.proPct>=90?'Cukup; pastikan terbagi 4–5 kali makan.':'Kurang untuk perbaikan otot; tambah sumber protein di tiap waktu makan.');
 if(c.fatPct!=null)R('Lemak (% energi)',f1(c.fatPct,0)+' %','20–35%',c.fatPct<20?2:c.fatPct>35?2:1,c.fatPct<20?'Terlalu rendah; bisa mengganggu hormon dan vitamin larut lemak.':c.fatPct>35?'Agak tinggi; bisa menggeser ruang karbohidrat.':'Proporsional.');
 const fe=num(get(a,'lab.ferr'));if(fe!=null)R('Feritin',f1(fe,0)+' µg/L','>50 sehat · 35–50 suboptimal · <35 deplesi · <15 defisiensi',fe>50?1:fe>=35?2:fe>=15?3:4,fe>50?'Cadangan besi baik.':fe>=35?'Cadangan besi mulai menipis; perbaiki asupan besi heme.':fe>=15?'Cadangan besi rendah; evaluasi dokter untuk suplemen besi, ulang 8–12 minggu.':'Defisiensi besi; rujuk dokter.');
 const hb=num(get(a,'lab.hb'));if(hb!=null)R('Hemoglobin',f1(hb)+' g/dL',sx==='L'?'≥13 g/dL':'≥12 g/dL',get(a,'lab.hbLow')?4:1,get(a,'lab.hbLow')?'Di bawah normal: anemia, rujuk dokter.':'Normal.');
 if(c.vitdN!=null)R('25(OH)D',f1(c.vitdN,0)+' nmol/L','≥75 optimal · 50–74 cukup · <50 kurang',c.vitdN>=75?1:c.vitdN>=50?2:c.vitdN>=30?3:4,c.vitdN>=75?'Status vitamin D optimal.':c.vitdN>=50?'Cukup tetapi belum optimal; tambah paparan matahari/asupan.':'Kurang; pertimbangkan suplemen atas arahan dokter.');
 const usg=num(get(a,'hy.usg'));if(usg!=null)R('USG',f1(usg,3),'<1,020',usg<1.02?1:usg<1.025?2:usg<1.03?3:4,usg<1.02?'Terhidrasi baik saat bangun.':'Urine pekat; atlet memulai hari dalam keadaan kurang cairan.');
 if(c.sweatPct!=null)R('Kehilangan BB per sesi',f1(c.sweatPct)+' %','<2%',c.sweatPct<1?1:c.sweatPct<2?2:c.sweatPct<3?3:4,c.sweatPct<2?'Strategi minum saat latihan memadai.':'Minum saat latihan belum mengimbangi keringat.');
 if(c.sweatRate!=null)R('Laju keringat',f1(c.sweatRate,2)+' L/jam','Individual (0,5–2,5)',1,'Target minum saat latihan sekitar '+f1(c.sweatRate*800,0)+'–'+f1(c.sweatRate*1000,0)+' mL/jam.');
 const lq=num(get(a,'cl.leafq'));if(lq!=null)R('LEAF-Q',f1(lq,0),'<8',lq>=8?3:1,lq>=8?'Skrining positif risiko energi rendah; perlu evaluasi lanjutan.':'Skrining negatif.');
 if(sx==='L')R('Libido (LEAM-Q)',get(a,'cl.libido')?'Rendah':'Normal','Normal',get(a,'cl.libido')?3:1,get(a,'cl.libido')?'Tanda terkuat risiko energi rendah pada atlet laki-laki.':'Tidak ada tanda.');
 const sc=num(get(a,'bh.scoff'));if(sc!=null)R('SCOFF',f1(sc,0),'<2',sc>=2?4:1,sc>=2?'Skrining positif gangguan makan; libatkan psikolog/dokter.':'Skrining negatif.');
 if(k.well7!=null)R('Wellness 7 hari',f1(k.well7,0)+' %','≥70%',k.well7>=70?1:k.well7>=50?2:3,k.well7>=70?'Atlet merasa pulih dan siap berlatih.':k.well7>=50?'Pemulihan sedang; cek tidur, beban, dan asupan.':'Pemulihan buruk; risiko overreaching atau energi kurang.');
 if(k.urine7!=null)R('Warna urine rata-rata 7 hari',f1(k.urine7),'1–3',k.urine7<=3?1:k.urine7<=4.5?2:3,k.urine7<=3?'Hidrasi harian baik.':'Hidrasi harian kurang konsisten.');
 if(k.acwr!=null)R('ACWR beban latihan',f1(k.acwr,2),'0,8–1,3',k.acwr>1.5?3:k.acwr>1.3||k.acwr<0.8?2:1,k.acwr>1.5?'Lonjakan beban; risiko cedera dan kelelahan naik, sesuaikan asupan energi.':k.acwr<0.8?'Beban turun dibanding biasanya; sesuaikan asupan energi agar tidak berlebih.':'Beban stabil.');
 R('Kepatuhan check-in 14 hari',f1(k.comp14,0)+' %','≥70%',k.comp14>=70?1:k.comp14>=40?2:3,k.comp14>=70?'Data rutin cukup untuk membaca tren.':'Data rutin kurang; tren bisa menyesatkan, dorong atlet mengisi tiap pagi.');
 return rows;
}
function narrative(a,c,k,vis){
 const nm=a.name||'Atlet',lv=c.lv,act=(a.pes||[]).filter(p=>p.status==='aktif');
 const top=DOM.map(([d,t],i)=>({d,t,v:c.s[i]})).filter(x=>x.v>=2).sort((x,y)=>y.v-x.v).map(x=>x.t.toLowerCase());
 const pv=vis.at(-2),lv0=vis.at(-1);
 let s=`${nm} (${[a.sport,a.phase].filter(Boolean).join(', ')||'cabor belum diisi'}${a.club?', '+clubName(a.club):''}) saat ini berada di Level ${lv} ${LV[lv].n}, artinya ${({1:'status gizi optimal dan cukup dipantau tiap fase latihan',2:'ada risiko ringan yang perlu perbaikan terarah dalam 4 minggu',3:'ada masalah gizi sedang yang membutuhkan konseling intensif dan koordinasi tim',4:'ada masalah berat atau tanda bahaya yang memerlukan rujukan dokter dan pantauan mingguan'})[lv]}. `;
 s+=`Skor asesmen ${c.total} dari 21`+(top.length?`, dengan masalah utama pada ${top.join(', ')}. `:', tanpa domain bermasalah sedang atau berat. ');
 if(c.rf.length)s+=`Terdapat red flag: ${c.rf.join('; ')}. `;
 if(c.ea!=null)s+=`Energy availability ${f1(c.ea)} kcal/kg FFM ${c.ea>=40?'sudah memadai':'masih di bawah 40'}. `;
 if(k.wtLast!=null&&k.wt28!=null){const d=k.wtLast-k.wt28;s+=`Berat badan dari check-in ${d<-0.3?'turun':d>0.3?'naik':'stabil'} ${Math.abs(d)>0.3?f1(Math.abs(d))+' kg ':''}dalam sekitar 4 minggu (kini ${f1(k.wtLast)} kg). `}
 if(k.well7!=null)s+=`Wellness 7 hari ${f1(k.well7,0)}% dari ${k.n7} check-in. `;
 if(pv&&lv0&&pv.lv!=null)s+=`Dibanding kunjungan ${fmtS(pv.d)}, level ${lv0.lv<pv.lv?'membaik':lv0.lv>pv.lv?'memburuk':'tetap'} (${pv.lv} → ${lv0.lv}). `;
 s+=act.length?`Fokus intervensi: ${act.map(p=>{const t=p.p.replace(/\s*\([A-Z]{2}-[\d.]+\)\s*/g,' ').trim();return t.charAt(0).toLowerCase()+t.slice(1)}).join('; ')}. `:'Belum ada diagnosis gizi aktif. ';
 s+=`Pantau berikutnya ${fmtD(c.next)}.`;
 return s;
}
function rRingkas(v){
 const a=cur();if(!a){v.innerHTML='';return}
 const c=calc(a),items=S.C.get(a.id)||[],k=ckStats(a,items),vis=(a.visits||[]).slice().sort((x,y)=>x.d<y.d?-1:1);
 k.prevV=vis.length>1?vis.at(-2):null;
 const rows=interp(a,c,k),flag=rows.filter(r=>r.lvl>=2).sort((x,y)=>y.lvl-x.lvl);
 const nar=narrative(a,c,k,vis),act=(a.pes||[]).filter(p=>p.status==='aktif'),rx=rxRows(a,c);
 const txt=nar+'\n\nTemuan kunci:\n'+flag.map(r=>`- ${r.term} ${r.val} (acuan ${r.ref}): ${r.txt}`).join('\n')+(act.length?'\n\nDiagnosis gizi aktif:\n'+act.map((p,i)=>`${i+1}) ${p.p} berkaitan dengan ${p.e}, ditandai dengan ${p.s}.`).join('\n'):'');
 v.innerHTML=`<div class="bar">${picker()}<button class="ghost" data-view="profil">Lihat profil</button><button class="ghost" data-view="adime">Buka ADIME</button><button class="ghost" data-copy="sumtxt">Salin ringkasan</button></div>
 ${a.sample?'<p class="sample">Atlet contoh dengan data buatan.</p>':''}
 <div class="card"><div class="exec"><div><h2 style="font-size:clamp(24px,3vw,34px);margin-bottom:6px">Ringkasan eksekutif: ${esc(a.name||'Tanpa nama')}</h2><p class="hint">Disusun otomatis dari asesmen ${fmtD(a.date)}, ${vis.length} kunjungan, dan ${sortCk(items).length} check-in. Untuk dietisien/nutrisionis.</p><p class="nar">${esc(nar)}</p></div>
 <div class="lvbox" style="--lv:var(--l${c.lv})">Level atlet<b>${c.lv}</b>${LV[c.lv].n} · ${LV[c.lv].t}<div style="margin-top:10px;font-size:13px;text-align:left;line-height:1.6">A ${c.lA} · D ${c.lD??'–'} · I ${c.lI} · M/E ${c.lM??'–'}<br>Skor ${c.total}/21<br>Pantau ${fmtS(c.next)}</div></div></div></div>
 <div class="two"><div class="card"><h3>Temuan kunci</h3><p class="hint">Angka yang keluar dari rentang acuan, diurutkan dari yang paling berat.</p>${flag.length?`<ul class="kf">${flag.map(r=>`<li>${chip(r.lvl)} <b>${esc(r.term)} ${esc(r.val)}</b>: ${esc(r.txt)}</li>`).join('')}</ul>`:'<p>Semua indikator yang tersedia dalam rentang acuan.</p>'}${k.sig.length?`<h4 style="margin-top:12px">Sinyal check-in</h4><ul class="kf">${k.sig.map(s=>`<li>${esc(s[1])}</li>`).join('')}</ul>`:''}</div>
 <div class="card"><h3>Rencana dan tindak lanjut</h3>${act.length?act.map((p,i)=>`<p style="margin:0 0 10px"><b>${i+1}. ${esc(p.p)}</b><br><span class="hint">Penyebab (E):</span> ${esc(p.e)}<br><span class="hint">Bukti (S):</span> ${esc(p.s)}</p>`).join(''):'<p class="hint">Tidak ada diagnosis gizi aktif.</p>'}<p style="margin:8px 0 4px"><b>Paket intervensi I-${c.lI}:</b> ${esc([...PK[c.lI].nd,...PK[c.lI].c,...PK[c.lI].rc].join('; '))}.</p><p style="margin:0"><b>Target utama:</b> ${esc(rx.filter(r=>/EA 40|Karbohidrat|Protein/.test(r[0])).map(r=>r[0].replace(/ \(.*\)/,'')+' '+r[1]).join(' · ')||'lengkapi asesmen')}</p></div></div>
 <div class="card"><h3>Data atlet dan artinya</h3><p class="hint">Setiap angka dijelaskan: apa yang diukur, nilai acuan, dan apa artinya untuk atlet ini.</p><div class="scroll"><table class="stack"><thead><tr><th>Istilah</th><th class="r">Nilai</th><th>Acuan</th><th>Status</th><th>Arti untuk atlet ini</th></tr></thead><tbody>${rows.map(r=>`<tr><td data-l="Istilah"><b>${esc(r.term)}</b></td><td data-l="Nilai" class="r">${esc(r.val)}</td><td data-l="Acuan">${esc(r.ref)}</td><td data-l="Status">${chip(r.lvl)}</td><td data-l="Arti" class="ex">${esc(r.txt)}</td></tr>`).join('')||'<tr><td colspan="5">Lengkapi asesmen untuk melihat interpretasi.</td></tr>'}</tbody></table></div></div>
 <div class="card"><h3>Glosarium istilah</h3><p class="hint">Penjelasan singkat setiap istilah yang muncul di data atlet.</p><dl class="gl">${GLOS.map(([t,d])=>`<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></div>
 <textarea id="sumtxt" class="sr" aria-hidden="true" tabindex="-1">${esc(txt)}</textarea>`;
}

/* ================= EXPORT ================= */
function rEkspor(v){
 const a=cur();const c=a?calc(a):null;const sc=S.club?clubName(S.club):(S.role==='admin'?'semua UKM':'UKM Anda');
 v.innerHTML=`<div class="bar">${picker()}</div>
 ${a?`<div class="card"><h3>Catatan ADIME ringkas</h3><p class="hint">Format rekam medis untuk ${esc(a.name)}.</p><pre id="note">${esc(note(a,c))}</pre><div class="row"><button class="ghost" data-copy="note">Salin catatan</button></div></div>`:''}
 <div class="card"><h3>Ekspor dan impor data ${esc(sc)}</h3><p class="hint">Ekspor hanya berisi atlet, check-in dan kiriman dari ${esc(sc)}. Data kesehatan atlet bersifat rahasia; bagikan hanya dengan izin atlet.</p>
  <div class="row"><button class="ghost" id="expJson">Ekspor data UKM (JSON)</button><button class="ghost" id="expVis">Riwayat kunjungan (CSV)</button><button class="ghost" id="expCk">Check-in harian (CSV)</button><button class="ghost" id="expSelf">Kiriman lain (CSV)</button></div>
  <div class="f" style="margin-top:12px"><label for="io">Data</label><textarea id="io" rows="6"></textarea></div>
  <div class="row"><button class="ghost" data-copy="io">Salin</button><button class="ghost" id="impJson">Impor JSON yang ditempel</button></div><p class="hint" id="ioMsg" style="margin-top:8px">Atlet yang diimpor tanpa UKM dimasukkan ke ${S.club?esc(clubName(S.club)):'UKM yang dipilih di kanan atas'}.</p></div>`;
}
function note(a,c){const pes=(a.pes||[]).filter(p=>p.status==='aktif');
 return `A: ${clubName(a.club)} · ${a.sport||'-'}${a.nomor?' ('+a.nomor+')':''} / ${a.phase||'-'}. BB ${get(a,'an.wt')??'-'} kg (Δ ${f1(c.wchg)}% 4 mgg), FFM ${f1(c.ffm)} kg, EA ${f1(c.ea)} kcal/kg FFM, KH ${f1(c.choKg)} g/kg (target ${c.band[0]}–${c.band[1]}), Pro ${f1(c.proKg)} g/kg, USG ${get(a,'hy.usg')??'-'}, Feritin ${get(a,'lab.ferr')??'-'}, 25(OH)D ${f1(c.vitdN,0)} nmol/L, LEAF-Q ${get(a,'cl.leafq')??'-'}. Skor A1–A7: ${c.s.map(v=>v??'-').join('/')} = ${c.total} → LEVEL A: ${c.lA}${c.rf.length?'. Red flag: '+c.rf.join('; '):''}
D: ${pes.length?pes.map((p,i)=>`${i+1}) ${p.p} b.d. ${p.e} d.d. ${p.s} (Level ${p.level})`).join('\n   '):'Tidak ada diagnosis gizi saat ini'} → LEVEL D: ${c.lD??'-'}
I: Paket I-${c.lI}. Tujuan: ${(get(a,'iv.goals')||'-').replace(/\n/g,' ')} → LEVEL I: ${c.lI}
M/E: ${(a.me||[]).map(r=>`${r.ind} ${r.b}→${r.n||'?'} (target ${r.t})`).join('; ')||'-'}. Capaian ${c.mePct==null?'-':f1(c.mePct,0)+'%'} → LEVEL M/E: ${c.lM??'belum dinilai'}. Pantau berikutnya: ${fmtD(c.next)}. LEVEL ATLET: ${c.lv}.`}
async function exportFile(name,data){$('io').value=data;const msg=$('ioMsg');if(dl){try{await dl.save({filename:name,data});msg.textContent=name+' disimpan. Isinya juga ada di kotak di atas.';return}catch(e){}}esaDownload(data,name);msg.textContent='Unduhan '+name+' dimulai. Anda juga bisa menyalin isi berkas.'}
const csv=rows=>rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');
