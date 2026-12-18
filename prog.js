'use strict';
/* ===== Suplemen: merek, dosis, frekuensi mingguan ===== */
const SUPCAT=[['kafein','Kafein','A','mg'],['kreatin','Kreatin monohidrat','A','g'],['protein','Protein (whey/kasein/nabati)','A','g'],['cho','Minuman olahraga / gel / bar KH','A','g'],['elektrolit','Elektrolit / oralit','A','sachet'],['besi','Zat besi','A','mg'],['vitd','Vitamin D','A','IU'],['kalsium','Kalsium','A','mg'],['multi','Multivitamin-mineral','A','tablet'],['betaala','Beta-alanin','A','g'],['bikarb','Natrium bikarbonat','A','g'],['nitrat','Nitrat / jus bit','A','mL'],['probiotik','Probiotik','A','kapsul'],['omega3','Omega-3 (minyak ikan)','B','mg'],['kolagen','Kolagen / gelatin','B','g'],['vitc','Vitamin C','B','mg'],['zinc','Zinc','B','mg'],['kurkumin','Kurkumin / antioksidan','B','mg'],['bcaa','BCAA / asam amino','C','g'],['herbal','Herbal / jamu','C','kapsul'],['preworkout','Pre-workout (campuran stimulan)','D','scoop'],['burner','Pembakar lemak / pelangsing','D','kapsul'],['booster','Booster testosteron / prohormon','D','kapsul'],['lain','Lainnya','C','']];
const SUPM=new Map(SUPCAT.map(x=>[x[0],x]));
const GRP={A:'Grup A · bukti kuat',B:'Grup B · bukti berkembang',C:'Grup C · bukti lemah',D:'Grup D · dilarang / risiko doping'};
const SUNIT=['mg','g','µg','IU','mL','tablet','kapsul','sachet','scoop'];
const SWAKTU=['Pagi','Sebelum latihan','Saat latihan','Setelah latihan','Malam','Saat makan','Tidak tentu'];
const SSERT=['Informed Sport / Choice','NSF Certified for Sport','Sertifikasi pihak ketiga lain','BPOM saja','Tidak ada / tidak tahu'];
const SSUMBER=['Resep nutrisionis/dokter','Saran pelatih','Inisiatif sendiri','Dari tim/sponsor'];
const supName=r=>(SUPM.get(r.jenis)||['','Suplemen'])[1];
const newSup=()=>({id:uid(),jenis:'',merk:'',dosis:'',unit:'',frek:'',waktu:'',tujuan:'',sert:'',sumber:''});
function lastSupReport(a){return (S.C.get(a.id)||[]).filter(i=>typeOf(i)==='suplemen').sort((x,y)=>(y.ts||0)-(x.ts||0))[0]||null}
const sameSup=(x,y)=>x.jenis===y.jenis&&(!tx(x.merk)||!tx(y.merk)||tx(x.merk).toLowerCase()===tx(y.merk).toLowerCase());
function unverified(a){const rep=lastSupReport(a);if(!rep)return [];const v=a.supp||[];return (rep.rows||[]).filter(r=>(r.jenis||tx(r.merk))&&!v.some(x=>sameSup(x,r)))}
function supRows(a){return [...(a.supp||[]).map(r=>({...r,src:'gizi'})),...unverified(a).map(r=>({...r,src:'atlet'}))]}
function supAnalyze(rows,a){
 const wt=num(get(a,'an.wt'))||num(get(a,'wt')),fe=num(get(a,'lab.ferr')),vd=calc(a).vitdN;
 const cnt={};rows.forEach(r=>{if(r.jenis&&r.jenis!=='lain')cnt[r.jenis]=(cnt[r.jenis]||0)+1});
 const R=rows.filter(r=>r.jenis||tx(r.merk)).map(r=>{
  const cat=SUPM.get(r.jenis)||['lain','Lainnya','C',''],g=cat[2],d=num(r.dosis),f=num(r.frek),u=r.unit||cat[3],F=[];
  const wk=d!=null&&f!=null?d*f:null,day=wk!=null?wk/7:null;
  if(g==='D')F.push([4,'Grup D: hentikan, risiko doping dan kesehatan']);
  if(!tx(r.merk)||d==null||f==null)F.push([2,'Merek, dosis atau frekuensi belum lengkap']);
  if(['Informed Sport / Choice','NSF Certified for Sport','Sertifikasi pihak ketiga lain'].includes(r.sert));
  else if(r.sert==='BPOM saja')F.push([2,'BPOM tidak menguji zat doping']);
  else if(g!=='D')F.push([g==='C'?3:2,'Belum tersertifikasi pihak ketiga (risiko kontaminasi)']);
  if(f!=null&&f>14)F.push([2,'Frekuensi >2× sehari, periksa kembali']);
  if(r.jenis==='kafein'&&d!=null&&u==='mg'&&wt){const k=d/wt;F.push(k>6?[3,`Kafein ${f1(k)} mg/kg per dosis (>6)`]:[1,`Kafein ${f1(k)} mg/kg per dosis (efektif 3–6)`])}
  if(r.jenis==='kreatin'&&d!=null&&u==='g'){if(d>20)F.push([3,'>20 g per dosis']);else if(d>5)F.push([1,'Dosis muatan; pemeliharaan 3–5 g/hari'])}
  if(r.jenis==='besi'){if(fe!=null&&fe>50)F.push([3,`Suplemen besi padahal feritin ${f1(fe,0)} µg/L`]);else if(fe==null)F.push([2,'Suplemen besi tanpa data feritin']);if(d!=null&&u==='mg'&&d>100)F.push([2,'>100 mg per dosis, risiko keluhan GI']);if(f!=null&&f>=7)F.push([1,'Pertimbangkan selang sehari agar penyerapan lebih baik'])}
  if(r.jenis==='vitd'&&day!=null&&u==='IU'){if(day>4000)F.push([3,`Setara ${f1(day,0)} IU/hari, di atas batas aman 4.000`]);else if(vd!=null&&vd>=75&&day>1000)F.push([2,`Status vitamin D sudah cukup (${f1(vd,0)} nmol/L)`])}
  if(r.jenis==='protein'&&d!=null&&u==='g'&&d>50)F.push([1,'>50 g per sajian; bagi menjadi 20–40 g']);
  if(r.jenis==='bikarb'&&d!=null&&u==='g'&&wt&&d/wt>0.3)F.push([3,`${f1(d/wt,2)} g/kg (>0,3), risiko GI berat`]);
  if(cnt[r.jenis]>1)F.push([1,'Jenis yang sama tercatat lebih dari sekali']);
  if(r.src==='atlet')F.push([2,'Dilaporkan atlet, belum diverifikasi nutrisionis']);
  return {r,g,cat,u,wk,day,F,lv:Math.max(1,...F.map(x=>x[0]))}});
 const lv=R.length?Math.max(...R.map(x=>x.lv)):0;
 return {R,lv,n:R.length,cert:R.filter(x=>!x.F.some(f=>/sertifikasi|BPOM/.test(f[1]))&&x.g!=='D').length,D:R.filter(x=>x.g==='D'),unv:R.filter(x=>x.r.src==='atlet').length,wkServ:R.reduce((t,x)=>t+(num(x.r.frek)||0),0)};
}
const sel=(attr,val,opts,ph)=>`<select ${attr}>${ph!=null?`<option value="">${ph}</option>`:''}${opts.map(o=>Array.isArray(o)?`<option value="${esc(o[0])}" ${val===o[0]?'selected':''}>${esc(o[1])}</option>`:`<option ${val===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
function supEditor(rows,ctx,lock){
 if(lock)return supTable(rows);
 return `<div class="srows">${rows.map((r,i)=>{const p=`${ctx}|${i}|`;return `<div class="srow"><div class="f"><label>Jenis</label>${sel(`data-sr="${p}jenis"`,r.jenis,SUPCAT.map(c=>[c[0],c[1]]),'– pilih –')}</div><div class="f"><label>Merek / produk</label><input data-sr="${p}merk" value="${esc(r.merk)}" placeholder="Nama merek"></div><div class="f"><label>Dosis per kali</label><div class="dz"><input data-sr="${p}dosis" inputmode="decimal" value="${esc(r.dosis??'')}">${sel(`data-sr="${p}unit" aria-label="Satuan"`,r.unit||(SUPM.get(r.jenis)||[])[3]||'',SUNIT,'satuan')}</div></div><div class="f"><label>Frekuensi per minggu</label><input data-sr="${p}frek" inputmode="numeric" value="${esc(r.frek??'')}" placeholder="mis. 7 = tiap hari"></div><div class="f"><label>Waktu minum</label>${sel(`data-sr="${p}waktu"`,r.waktu,SWAKTU,'–')}</div><div class="f"><label>Sertifikasi</label>${sel(`data-sr="${p}sert"`,r.sert,SSERT,'–')}</div><div class="f"><label>Sumber anjuran</label>${sel(`data-sr="${p}sumber"`,r.sumber,SSUMBER,'–')}</div><div class="f"><label>Tujuan</label><input data-sr="${p}tujuan" value="${esc(r.tujuan||'')}"></div><button class="ghost sm" data-srdel="${ctx}|${i}" aria-label="Hapus baris">Hapus</button></div>`}).join('')}</div><button class="ghost sm" data-sradd="${ctx}">+ Tambah suplemen</button>`;
}
function supTable(rows,an){
 const A=an||{R:rows.map(r=>({r,cat:SUPM.get(r.jenis)||['lain','Lainnya','C',''],u:r.unit,wk:num(r.dosis)!=null&&num(r.frek)!=null?num(r.dosis)*num(r.frek):null,F:[],lv:1,g:(SUPM.get(r.jenis)||[])[2]||'C'}))};
 if(!A.R.length)return '<p class="hint" style="margin:0">Belum ada suplemen tercatat.</p>';
 return `<div class="scroll"><table class="stack"><thead><tr><th>Suplemen</th><th>Merek</th><th class="r">Dosis</th><th class="r">Frek/mgg</th><th class="r">Total/mgg</th><th>Waktu</th><th>Sertifikasi</th>${an?'<th>Analisis</th>':''}</tr></thead><tbody>${A.R.map(x=>`<tr><td data-l="Suplemen"><b>${esc(x.cat[1])}</b><div class="hint" style="margin:0">${esc(GRP[x.g]||'')}${x.r.src==='atlet'?' · <span style="color:var(--l3)">laporan atlet</span>':''}</div></td><td data-l="Merek">${esc(x.r.merk||'–')}</td><td data-l="Dosis" class="r">${x.r.dosis!==''&&x.r.dosis!=null?esc(String(x.r.dosis))+' '+esc(x.u||''):'–'}</td><td data-l="Frek/mgg" class="r">${x.r.frek!==''&&x.r.frek!=null?esc(String(x.r.frek))+'×':'–'}</td><td data-l="Total/mgg" class="r">${x.wk!=null?f1(x.wk,x.wk%1?1:0)+' '+esc(x.u||''):'–'}</td><td data-l="Waktu">${esc(x.r.waktu||'–')}</td><td data-l="Sertifikasi">${esc(x.r.sert||'–')}</td>${an?`<td data-l="Analisis"><div class="sig">${x.F.map(f=>`<span class="s${Math.max(2,f[0])}" style="${f[0]<=1?'opacity:.75':''}">${esc(f[1])}</span>`).join('')||'<span class="s1" style="opacity:.8">Sesuai</span>'}</div></td>`:''}</tr>`).join('')}</tbody></table></div>`;
}
function supCard(a,edit){
 const an=supAnalyze(supRows(a),a),un=unverified(a),rep=lastSupReport(a);
 return `<div class="card" id="supCard"><div class="chead"><div><h3>Suplemen: merek, dosis, frekuensi mingguan</h3><p class="hint">Daftar terverifikasi nutrisionis digabung dengan laporan suplemen terakhir dari atlet${rep?` (${fmtD(rep.d)})`:''}. Total per minggu = dosis × frekuensi.</p></div>${chip(an.lv||1)}</div>
 <div class="kpis" style="margin:4px 0 14px"><div class="kpi"><div class="t">Produk</div><div class="n">${an.n}</div><div class="s">${an.wkServ} kali minum / minggu</div></div><div class="kpi"><div class="t">Tersertifikasi pihak ketiga</div><div class="n">${an.cert}<small>/ ${an.n}</small></div><div class="s">Informed Sport, NSF, dll.</div></div><div class="kpi"><div class="t">Grup D</div><div class="n" style="color:${an.D.length?'var(--l4)':''}">${an.D.length}</div><div class="s">harus dihentikan</div></div><div class="kpi"><div class="t">Belum diverifikasi</div><div class="n" style="color:${an.unv?'var(--l3)':''}">${an.unv}</div><div class="s">dari laporan atlet</div></div></div>
 ${supTable(null,an)}
 ${edit?`<h4 style="font-size:15px;margin:18px 0 6px">Daftar terverifikasi nutrisionis</h4>${un.length?`<div class="warn" style="margin:0 0 10px">${un.length} suplemen dari laporan atlet belum ada di daftar ini: ${un.map(r=>esc(supName(r)+(r.merk?' '+r.merk:''))).join(', ')}. <button class="ghost sm" data-supimp="${esc(a.id)}">Salin ke daftar terverifikasi</button></div>`:''}${supEditor(a.supp||[],'a')}`:''}</div>`;
}

/* ===== Data pelatih & sumber terhubung ===== */
let byType=(a,t)=>(S.C.get(a.id)||[]).filter(i=>typeOf(i)===t).sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:(y.ts||0)-(x.ts||0));
const SRC=[['atlet','Atlet','inAtlet'],['pelatih','Pelatih','inPelatih'],['gizi','Nutrisionis/Dietisien','inGizi']];
function srcInfo(a){const items=S.C.get(a.id)||[],t=today(),o={};
 SRC.forEach(([k])=>{const L=items.filter(i=>(i.by||'atlet')===k);const r14=L.filter(i=>dayDiff(i.d,t)<=14&&dayDiff(i.d,t)>=0);const last=L.reduce((m,i)=>Math.max(m,i.ts||0),0);o[k]={n14:r14.length,last,types:[...new Set(r14.map(typeOf))]}});
 const ch=adimeChecks(a);o.gizi.adime=ch.pct;o.gizi.last=Math.max(o.gizi.last,a.updatedAt||0);o.gizi.supp=(a.supp||[]).length;
 return o}
function linkStrip(a,here){
 const s=srcInfo(a),cn=conclude(a),recs=allRecs(a),ok=recs.filter(r=>['disetujui','berjalan'].includes(stOf(a,r.key))).length;
 const canGo=v=>typeof canView==='function'&&canView(v);
 const card=([k,l,v],body)=>`<div class="flw ${here===v?'here':''}"><div class="fh2"><b>${l}</b>${here===v?'<span class="tag">Anda di sini</span>':canGo(v)?`<button class="ghost sm" data-view="${v}">Buka</button>`:''}</div>${body}<div class="hint" style="margin:6px 0 0">Terakhir: ${s[k].last?fmtT(s[k].last):'belum ada'}</div></div>`;
 return `<div class="flow" aria-label="Alur data terhubung">
 ${card(SRC[0],`<div class="n2">${s.atlet.n14}<small> kiriman 14 hari</small></div><div class="hint" style="margin:0">${s.atlet.types.map(t=>esc(FT[t].l)).join(', ')||'–'}</div>`)}<span class="arr" aria-hidden="true">→</span>
 ${card(SRC[1],`<div class="n2">${s.pelatih.n14}<small> isian 14 hari</small></div><div class="hint" style="margin:0">${s.pelatih.types.map(t=>esc(FT[t].l)).join(', ')||'–'}</div>`)}<span class="arr" aria-hidden="true">→</span>
 ${card(SRC[2],`<div class="n2">${f1(s.gizi.adime,0)}%<small> ADIME lengkap</small></div><div class="hint" style="margin:0">${s.gizi.supp} suplemen terverifikasi</div>`)}<span class="arr" aria-hidden="true">→</span>
 <div class="flw out" style="--c:var(--l${cn.lv})"><div class="fh2"><b>Kesimpulan & program</b>${here==='program'||here==='progsaya'?'<span class="tag">Anda di sini</span>':canGo('program')?'<button class="ghost sm" data-view="program">Buka</button>':canGo('progsaya')?'<button class="ghost sm" data-view="progsaya">Buka</button>':''}</div><div class="n2">${chip(cn.lv)}</div><div class="hint" style="margin:0">${recs.length} rekomendasi · ${ok} disetujui/berjalan</div></div></div>`;
}

/* ===== Analisis terpadu ===== */
function domains(a){
 const c=calc(a),items=S.C.get(a.id)||[],k=ckStats(a,items),t=today(),D=[];const L=x=>x==null?0:x+1;
 const mk=byType(a,'makan').filter(i=>dayDiff(i.d,t)<=14);const mkF=mk.flatMap(itemFlags);
 {let lv=Math.max(L(c.s[0]),L(c.s[1]));const p=[];if(c.ea!=null)p.push(`EA ${f1(c.ea)} kcal/kg FFM (target ≥40)`);if(c.choKg!=null)p.push(`KH ${f1(c.choKg)} g/kg (target ${c.band[0]}–${c.band[1]})`);if(c.proKg!=null)p.push(`protein ${f1(c.proKg)} g/kg (target 1,4–2,0)`);if(mk.length){p.push(`${mk.length} catatan makan 14 hari${mkF.length?': '+[...new Set(mkF.map(f=>f[1]))].join(', ').toLowerCase():''}`);if(mkF.some(f=>f[0]>=2))lv=Math.max(lv,2)}
  D.push({k:'energi',n:'Energi & makronutrien',lv,txt:p.join('; ')||'Asupan belum dinilai.',src:['gizi',mk.length&&'atlet']})}
 {const tb=byType(a,'tubuh')[0];let lv=L(c.s[2]);if(k.dwt!=null&&k.dwt<=-2&&!get(a,'an.planned'))lv=Math.max(lv,3);const p=[];if(num(get(a,'an.wt'))!=null)p.push(`BB asesmen ${f1(num(get(a,'an.wt')))} kg${num(get(a,'an.bf'))!=null?', lemak '+f1(num(get(a,'an.bf')))+'%':''}`);if(k.dwt!=null)p.push(`perubahan BB check-in 4 minggu ${k.dwt>0?'+':''}${f1(k.dwt)}%`);if(tb)p.push(`data tubuh terakhir ${fmtS(tb.d)}: ${f1(num(tb.wt))} kg`);
  D.push({k:'tubuh',n:'Berat & komposisi tubuh',lv,txt:p.join('; ')||'Belum ada data.',src:['gizi',k.wtLast!=null&&'atlet',tb&&tb.by]})}
 {const sw=byType(a,'keringat')[0],sp=sw?sweatOf(sw).pct:null;let lv=L(c.s[4]);if(k.urine7!=null)lv=Math.max(lv,k.urine7<=3?1:k.urine7<=4.5?2:3);if(sp!=null)lv=Math.max(lv,sp<1?1:sp<2?2:sp<3?3:4);const p=[];if(k.urine7!=null)p.push(`warna urine rata-rata ${f1(k.urine7)} (baik ≤3)`);if(sp!=null)p.push(`uji keringat ${fmtS(sw.d)}: kehilangan BB ${f1(sp)}%${sweatOf(sw).rate!=null?', '+f1(sweatOf(sw).rate,2)+' L/jam':''}`);if(num(get(a,'hy.usg'))!=null)p.push(`USG ${f1(num(get(a,'hy.usg')),3)}`);
  D.push({k:'hidrasi',n:'Hidrasi',lv,txt:p.join('; ')||'Belum ada data.',src:[k.urine7!=null&&'atlet',sw&&sw.by,num(get(a,'hy.usg'))!=null&&'gizi']})}
 {let lv=0;const p=[];if(k.well7!=null){lv=k.well7>=70?1:k.well7>=50?2:3;p.push(`wellness 7 hari ${f1(k.well7,0)}%`)}if(k.sleep7!=null){lv=Math.max(lv,k.sleep7>=7?1:k.sleep7>=6?2:3);p.push(`tidur ${f1(k.sleep7)} jam/malam`)}
  D.push({k:'pulih',n:'Pemulihan & wellness',lv,txt:p.join('; ')||'Belum ada check-in.',src:[lv&&'atlet']})}
 {const pr=byType(a,'latihan')[0],ob=byType(a,'observasi')[0];let lv=0;const p=[];if(pr){lv=1;p.push(`program pelatih: fase ${pr.fase||'–'}, ${pr.sesi||'–'} sesi/minggu × ${pr.dur||'–'} menit, intensitas ${(pr.intens||'–').toLowerCase()}`)}if(k.load7){lv=Math.max(lv,1);p.push(`beban 7 hari ${f1(k.load7,0)} AU`)}if(k.acwr!=null){lv=Math.max(lv,k.acwr>1.5?3:k.acwr>1.3||k.acwr<0.8?2:1);p.push(`ACWR ${f1(k.acwr,2)}`)}if(ob){if(/Kurang/.test(ob.energi||''))lv=Math.max(lv,3);p.push(`observasi pelatih ${fmtS(ob.d)}: energi ${(ob.energi||'–').toLowerCase()}, performa ${(ob.perf||'–').toLowerCase()}`)}
  D.push({k:'beban',n:'Beban & program latihan',lv,txt:p.join('; ')||'Pelatih belum mengisi program latihan.',src:[(pr||ob)&&'pelatih',k.load7&&'atlet']})}
 {let lv=Math.max(L(c.s[3]),L(c.s[5]));if(c.rf.length)lv=4;const mg=byType(a,'mingguan')[0];if(mg&&!S.coach)itemFlags(mg).filter(f=>/haid/i.test(f[1])).forEach(f=>lv=Math.max(lv,f[0]));const p=[];
  if(S.coach)p.push(lv>=3?'Ada temuan kesehatan yang ditangani nutrisionis/dokter.':lv?'Tidak ada temuan kesehatan berarti.':'Belum dinilai.');
  else{if(num(get(a,'lab.ferr'))!=null)p.push(`feritin ${f1(num(get(a,'lab.ferr')),0)} µg/L`);if(c.vitdN!=null)p.push(`25(OH)D ${f1(c.vitdN,0)} nmol/L`);if(c.s[5]!=null)p.push(`skor klinis/REDs ${c.s[5]}/3`);if(c.rf.length)p.push('red flag: '+c.rf.join(', '))}
  D.push({k:'kesehatan',n:'Kesehatan, biokimia & REDs',lv,txt:p.join('; ')||'Belum dinilai.',src:['gizi',mg&&'atlet']})}
 {const an=supAnalyze(supRows(a),a);const top=[...new Set(an.R.flatMap(x=>x.F.filter(f=>f[0]>=2).map(f=>f[1])))];
  D.push({k:'suplemen',n:'Suplemen',lv:an.n?an.lv:(lastSupReport(a)?1:0),txt:an.n?`${an.n} produk, ${an.cert} tersertifikasi pihak ketiga${an.D.length?', '+an.D.length+' Grup D':''}${an.unv?', '+an.unv+' belum diverifikasi':''}${top.length?'. '+top.slice(0,2).join('; '):''}`:lastSupReport(a)?'Atlet melaporkan tidak memakai suplemen.':'Belum ada data suplemen.',src:[(a.supp||[]).length&&'gizi',lastSupReport(a)&&'atlet']})}
 {const pf=byType(a,'performa').filter(i=>dayDiff(i.d,t)<=45),ob=byType(a,'observasi')[0];let lv=0;const p=[];
  if(pf.length){const dn=pf.filter(i=>i.banding==='Menurun'),up=pf.filter(i=>i.banding==='Meningkat');lv=dn.length?3:1;p.push(pf.slice(0,3).map(i=>`${i.tes||'tes'} ${i.hasil??'–'} ${i.unit||''} (${(i.banding||'–').toLowerCase()})`).join(', '));if(up.length&&!dn.length)p.push('tren membaik')}
  if(ob&&ob.perf){lv=Math.max(lv,ob.perf==='Menurun'?3:1);if(!pf.length)p.push('observasi pelatih: performa '+ob.perf.toLowerCase())}
  D.push({k:'performa',n:'Performa',lv,txt:p.join('; ')||'Belum ada tes performa dari pelatih.',src:[lv&&'pelatih']})}
 {let lv=0;const p=[];if(k.n14||k.last){lv=k.comp14>=70?1:k.comp14>=40?2:3;p.push(`kepatuhan check-in ${f1(k.comp14,0)}%`)}if(c.s[6]!=null&&!S.coach){lv=Math.max(lv,c.s[6]+1);if(c.s[6])p.push(`skor perilaku ${c.s[6]}/3`)}const mg=byType(a,'mingguan')[0];if(mg&&tx(mg.plan))p.push('kendala: '+tx(mg.plan));
  D.push({k:'kepatuhan',n:'Kepatuhan & perilaku',lv,txt:p.join('; ')||'Belum ada data.',src:[k.last&&'atlet',c.s[6]!=null&&'gizi']})}
 D.forEach(d=>d.src=[...new Set(d.src.filter(Boolean))]);
 return D;
}
function gaps(a){const t=today(),k=ckStats(a,S.C.get(a.id)),G=[];
 if(!k.last||dayDiff(k.last.d,t)>=3)G.push(['atlet','Check-in harian '+(k.last?'terhenti '+dayDiff(k.last.d,t)+' hari':'belum ada')]);
 if(!byType(a,'makan').some(i=>dayDiff(i.d,t)<=14))G.push(['atlet','Catatan makan 14 hari terakhir']);
 if(!lastSupReport(a)&&!(a.supp||[]).length)G.push(['atlet','Daftar suplemen (merek, dosis, frekuensi)']);
 if(!byType(a,'latihan').some(i=>dayDiff(i.d,t)<=14))G.push(['pelatih','Program latihan 14 hari terakhir']);
 if(!byType(a,'performa').some(i=>dayDiff(i.d,t)<=60))G.push(['pelatih','Tes performa 60 hari terakhir']);
 if(!byType(a,'keringat').some(i=>dayDiff(i.d,t)<=90)&&calc(a).sweatPct==null)G.push(['atlet','Uji keringat']);
 if(num(get(a,'lab.ferr'))==null)G.push(['gizi','Pemeriksaan lab (feritin, Hb, vitamin D)']);
 const ch=adimeChecks(a);if(ch.pct<100)G.push(['gizi',`Catatan ADIME baru ${f1(ch.pct,0)}% lengkap`]);
 return G}
const ROLEN={atlet:'Atlet',pelatih:'Pelatih',gizi:'Nutrisionis/Dietisien'};
function conclude(a){
 const c=calc(a),D=domains(a),G=gaps(a),recs=genRecs(a,D);
 const lv=Math.max(c.lv,...D.map(d=>d.lv));
 const prob=D.filter(d=>d.lv>=3).sort((x,y)=>y.lv-x.lv),watch=D.filter(d=>d.lv===2),good=D.filter(d=>d.lv===1);
 const pr=byType(a,'latihan')[0];
 const P=[];
 P.push(`${a.name||'Atlet'} (${[a.sport,a.nomor].filter(Boolean).join(' · ')||'cabor belum diisi'}${pr&&pr.fase?', fase '+pr.fase.toLowerCase():''}) secara keseluruhan berada pada Level ${lv} ${LV[lv].n.toLowerCase()} (${LV[lv].t.toLowerCase()}). Kesimpulan ini membaca ${D.filter(d=>d.lv).length} dari ${D.length} area analisis yang sudah punya data dari atlet, pelatih dan nutrisionis.`);
 if(prob.length)P.push(`Masalah utama: ${prob.map(d=>d.n.toLowerCase()+' ('+d.txt.split('; ')[0]+')').join('; ')}.`);
 if(watch.length)P.push(`Perlu dipantau: ${watch.map(d=>d.n.toLowerCase()).join(', ')}.`);
 if(good.length)P.push(`Sudah baik: ${good.map(d=>d.n.toLowerCase()).join(', ')}.`);
 if(c.rf.length&&!S.coach)P.push(`Ada red flag (${c.rf.join(', ')}); program gizi berjalan bersamaan dengan rujukan dokter olahraga.`);
 if(G.length)P.push(`Data yang masih kurang: ${G.map(g=>g[1].toLowerCase()+' ('+ROLEN[g[0]].toLowerCase()+')').join('; ')}.`);
 if(recs.length)P.push(`Prioritas program: ${recs.slice(0,3).map(r=>r.t.toLowerCase()).join('; ')}. Evaluasi ulang ${fmtD(c.next)}.`);
 return {lv,D,G,P,prob,good,watch,recs}
}

/* ===== Rekomendasi program ===== */
const r0=x=>Math.round(x/10)*10;
function genRecs(a,D){
 D=D||domains(a);const c=calc(a),k=ckStats(a,S.C.get(a.id)),wt=num(get(a,'an.wt'))||k.wtLast,R=[],dl=Object.fromEntries(D.map(d=>[d.k,d.lv]));
 const pr=byType(a,'latihan')[0],sw=byType(a,'keringat')[0],swr=sw?sweatOf(sw):{};const kat=katOf(a.sport);
 const add=(key,pri,area,t,det,pj,dur,ind,med)=>R.push({key,pri,area,t,det:det.filter(Boolean),pj,dur,ind,med:!!med});
 if((c.s[0]??0)>=1){const eee=num(get(a,'tr.eee')),tgt=c.ffm&&eee!=null?40*c.ffm+eee:null;add('energi',(c.s[0]>=2?3:2),'Energi','Naikkan asupan energi sampai EA ≥40 kcal/kg FFM',[tgt?`Target asupan sekitar ${f1(r0(tgt),0)} kkal/hari (40 × FFM ${f1(c.ffm)} kg + energi latihan ${f1(eee,0)} kkal).`:'Tambah 300–500 kkal/hari.','Tambahkan 1–2 snack padat energi di antara latihan (roti isi, susu, pisang, kacang).','Jangan melewatkan makan setelah sesi latihan.'],['Nutrisionis','Atlet'],'4 minggu','BB harian stabil, EA dihitung ulang tiap 2 minggu',false)}
 if(c.choPct!=null&&c.choPct<90&&wt){add('kh',c.choPct<75?3:2,'Karbohidrat',`Penuhi karbohidrat ${c.band[0]}–${c.band[1]} g/kg/hari`,[`Setara ${f1(r0(c.band[0]*wt),0)}–${f1(r0(c.band[1]*wt),0)} g/hari untuk BB ${f1(wt)} kg; saat ini ${f1(c.choKg)} g/kg.`,'Sebelum latihan: 1–4 g/kg, 1–4 jam sebelumnya.','Latihan >60–90 menit: 30–60 g KH per jam (minuman olahraga, gel, pisang).','Sesuaikan porsi nasi/kentang dengan berat-ringannya sesi hari itu.'],['Nutrisionis','Atlet'],'2–4 minggu','KH g/kg dari catatan makan, wellness, RPE',false)}
 if(c.proPct!=null&&c.proPct<90&&wt){add('pro',2,'Protein','Penuhi protein 1,4–2,0 g/kg/hari, dibagi rata',[`Setara ${f1(r0(1.4*wt),0)}–${f1(r0(2*wt),0)} g/hari; saat ini ${f1(c.proKg)} g/kg.`,`Sekitar ${f1(0.3*wt,0)} g protein tiap makan, 4–5 kali sehari.`,'20–40 g protein dalam 1 jam setelah latihan (susu, telur, ayam, tempe).'],['Nutrisionis','Atlet'],'4 minggu','Protein g/kg, massa bebas lemak',false)}
 if((dl.hidrasi||0)>=2){const rt=swr.rate;add('cairan',dl.hidrasi>=3?3:2,'Hidrasi','Jalankan rencana minum individual',[rt!=null?`Minum ${f1(r0(rt*800),0)}–${f1(r0(rt*1000),0)} mL per jam latihan (laju keringat ${f1(rt,2)} L/jam).`:'Lakukan uji keringat untuk menghitung kebutuhan minum per jam.','Setelah latihan: 1,25–1,5 L per kg BB yang hilang, dengan sedikit garam.','Cek warna urine pagi; target warna 1–3.',kat==='kelas'?'Hindari dehidrasi untuk turun kelas.':''],['Atlet','Pelatih'],'2 minggu','Kehilangan BB per sesi <2%, warna urine ≤3',false)}
 if(k.dwt!=null&&k.dwt<=-2&&!get(a,'an.planned'))add('bb',3,'Berat badan','Hentikan penurunan berat badan yang tidak direncanakan',[`BB turun ${f1(-k.dwt)}% dalam 4 minggu.`,'Naikkan energi dan periksa catatan makan bersama nutrisionis.','Pelatih memantau tanda kelelahan dan mempertimbangkan beban latihan.'],['Nutrisionis','Pelatih','Atlet'],'2 minggu','BB pagi stabil (±1%)',false);
 const fe=num(get(a,'lab.ferr'));if(fe!=null&&fe<35)add('besi',fe<15?4:3,'Zat besi','Perbaiki status zat besi',[`Feritin ${f1(fe,0)} µg/L.`,'Makan sumber besi heme (daging merah, hati, ikan) 3–4 kali/minggu, bersama vitamin C.','Suplemen besi sesuai resep dokter/nutrisionis, idealnya selang sehari pagi hari.','Jangan minum teh/kopi dalam 1 jam setelah makan sumber besi.','Periksa ulang feritin dalam 8–12 minggu.'],['Nutrisionis','Atlet'],'8–12 minggu','Feritin >35–50 µg/L',true);
 if(c.vitdN!=null&&c.vitdN<75)add('vitd',c.vitdN<50?3:2,'Vitamin D','Naikkan status vitamin D',[`25(OH)D ${f1(c.vitdN,0)} nmol/L (target ≥75).`,'Paparan sinar matahari 10–20 menit di lengan/kaki, di luar jam latihan.','Suplemen vitamin D 1.000–2.000 IU/hari atau sesuai resep.','Periksa ulang dalam 3 bulan.'],['Nutrisionis','Atlet'],'12 minggu','25(OH)D ≥75 nmol/L',true);
 if((c.s[5]??0)>=2||c.rf.length)add('reds',4,'Kesehatan','Rujuk ke dokter olahraga untuk skrining REDs',['Gunakan REDs CAT2 untuk penilaian risiko.',c.rf.length?'Red flag: '+c.rf.join(', ')+'.':'','Pelatih menyesuaikan beban latihan sesuai keputusan dokter.','Nutrisionis memastikan energi cukup sebelum beban dinaikkan lagi.'],['Nutrisionis','Pelatih'],'segera','Hasil pemeriksaan dokter, siklus haid, EA',true);
 if(k.acwr!=null&&k.acwr>1.5)add('beban',3,'Latihan','Turunkan lonjakan beban latihan',[`ACWR ${f1(k.acwr,2)} (rentang aman 0,8–1,3).`,'Kurangi volume minggu depan 10–20% atau tambah hari pemulihan.','Naikkan KH pada hari berat dan pastikan makan setelah latihan.'],['Pelatih','Nutrisionis'],'1–2 minggu','ACWR 0,8–1,3, wellness ≥70%',false);
 if((dl.pulih||0)>=2)add('pulih',dl.pulih>=3?3:2,'Pemulihan','Perbaiki pemulihan dan tidur',[k.sleep7!=null?`Tidur rata-rata ${f1(k.sleep7)} jam; target 8–10 jam.`:'','Makanan pemulihan dalam 1 jam setelah latihan: KH 1–1,2 g/kg + protein 20–40 g.','Batasi layar 1 jam sebelum tidur; kafein tidak setelah jam 14.00.',k.well7!=null?`Wellness 7 hari ${f1(k.well7,0)}%; pelatih menyesuaikan intensitas bila <50%.`:''],['Atlet','Pelatih'],'2 minggu','Wellness ≥70%, tidur ≥8 jam',false);
 const an=supAnalyze(supRows(a),a);
 if(an.D.length)add('supD',4,'Suplemen','Hentikan suplemen Grup D sekarang',[...an.D.map(x=>`${x.cat[1]}${x.r.merk?' merek '+x.r.merk:''}: risiko doping/kesehatan.`),'Ganti dengan makanan atau produk Grup A tersertifikasi bila memang dibutuhkan.'],['Nutrisionis','Pelatih','Atlet'],'segera','Tidak ada produk Grup D di laporan berikutnya',false);
 const bad=an.R.filter(x=>x.g!=='D'&&x.F.some(f=>f[0]>=2));
 if(bad.length)add('supP',3,'Suplemen','Rapikan pemakaian suplemen',bad.map(x=>`${x.cat[1]}${x.r.merk?' ('+x.r.merk+')':''}: ${x.F.filter(f=>f[0]>=2).map(f=>f[1].toLowerCase()).join('; ')}.`).concat(['Pilih produk bersertifikat pihak ketiga (Informed Sport / NSF).','Catat merek, dosis dan frekuensi setiap perubahan di formulir Suplemen.']),['Nutrisionis','Atlet'],'2 minggu','Semua suplemen terverifikasi dan tersertifikasi',false);
 if(pr){const im={Ringan:1,Sedang:2,Berat:3,'Sangat berat':4}[pr.intens];if(im&&String(im)!==String(get(a,'tr.int')||'2')&&wt){const b=CHO[im];add('periodisasi',2,'Periodisasi',`Samakan target gizi dengan program latihan pelatih`,[`Program pelatih: ${pr.sesi||'–'} sesi/minggu, ${pr.dur||'–'} menit, intensitas ${pr.intens.toLowerCase()}, fase ${(pr.fase||'–').toLowerCase()}.`,`Target KH menjadi ${b[0]}–${b[1]} g/kg (${f1(r0(b[0]*wt),0)}–${f1(r0(b[1]*wt),0)} g/hari) pada minggu ini.`,'Nutrisionis memperbarui intensitas di asesmen ADIME agar perhitungan selaras.'],['Nutrisionis','Pelatih'],'mingguan','Target KH sesuai beban latihan',false)}
  if(pr.komp&&dayDiff(today(),pr.komp)>=0&&dayDiff(today(),pr.komp)<=21){const n=dayDiff(today(),pr.komp);add('kompetisi',3,'Kompetisi',`Siapkan rencana gizi kompetisi (${n} hari lagi, ${fmtD(pr.komp)})`,[kat==='tahan'?`Carb loading 10–12 g/kg (${wt?f1(r0(10*wt),0)+'–'+f1(r0(12*wt),0)+' g':''}) 36–48 jam sebelum lomba.`:'KH 1–4 g/kg 1–4 jam sebelum bertanding.',kat==='kelas'?'Target berat kelas dicapai bertahap (≤1% per minggu); tidak ada dehidrasi akut.':'','Uji coba menu hari pertandingan saat latihan, bukan pada hari-H.','Siapkan bekal makanan dan minuman untuk perjalanan.'],['Nutrisionis','Pelatih','Atlet'],`${n} hari`,'Rencana hari-H tertulis dan sudah diuji',false)}}
 if(k.comp14<70&&(k.n14||k.last))add('kepatuhan',2,'Kepatuhan','Tingkatkan kepatuhan check-in harian',[`Kepatuhan 14 hari ${f1(k.comp14,0)}%; target ≥80%.`,'Pelatih mengingatkan check-in sebelum sesi pagi.','Atlet mengisi check-in setelah bangun dan berkemih, ±1 menit.'],['Pelatih','Atlet'],'2 minggu','Kepatuhan ≥80%',false);
 const pfd=byType(a,'performa').filter(i=>i.banding==='Menurun'&&dayDiff(i.d,today())<=45);if(pfd.length)add('performa',3,'Performa','Evaluasi bersama penurunan performa',[`Tes menurun: ${pfd.map(i=>(i.tes||'tes')+' '+(i.hasil??'')+' '+(i.unit||'')).join(', ')}.`,'Pelatih dan nutrisionis meninjau energi, tidur dan beban latihan 2 minggu terakhir.','Ulangi tes setelah 3–4 minggu perbaikan program.'],['Pelatih','Nutrisionis'],'4 minggu','Hasil tes kembali naik',false);
 gaps(a).filter(g=>g[0]!=='gizi').slice(0,2).forEach((g,i)=>add('data'+i+g[0],1,'Data',`Lengkapi data: ${g[1].toLowerCase()}`,['Data ini dibutuhkan agar analisis dan rekomendasi lebih tepat.'],[ROLEN[g[0]]],'1 minggu','Data masuk di dasbor',false));
 if(!R.some(r=>r.pri>=2))add('pertahankan',1,'Umum','Pertahankan pola makan dan latihan saat ini',['Semua area utama dalam batas baik.','Lanjutkan check-in harian dan laporan mingguan.'],['Atlet'],'4 minggu','Level tetap 1–2',false);
 return R.sort((x,y)=>y.pri-x.pri);
}
const PST=[['usulan','Usulan'],['disetujui','Disetujui'],['berjalan','Berjalan'],['selesai','Selesai'],['ditolak','Ditolak']];
const stOf=(a,key)=>((a.prog||{})[key]||{}).st||'usulan';
function allRecs(a){const gen=genRecs(a),keys=new Set(gen.map(r=>r.key));const extra=Object.entries(a.prog||{}).filter(([k,p])=>!keys.has(k)&&p.snap&&['disetujui','berjalan','selesai'].includes(p.st)).map(([k,p])=>({...p.snap,key:k,old:true}));return [...gen,...(a.progX||[]).map(r=>({...r,custom:true})),...extra]}

/* ===== Komentar pelatih & nutrisionis ===== */
const STANCE={setuju:['Setuju',1],ubah:['Perlu diubah',2],tolak:['Tidak setuju',4]};
const komenOf=(aid,rec)=>[...S.M.values()].filter(m=>m.ath===aid&&(rec==null||m.rec===rec)).sort((x,y)=>x.at-y.at);
function thread(a,rec){
 const L=komenOf(a.id,rec);const can=['admin','gizi','pelatih'].includes(S.role);
 return `<div class="thr">${L.map(m=>`<div class="cm"><div class="cmh"><b>${esc(m.name||'Tanpa nama')}</b><span class="rolepill2">${esc(m.role||'')}</span>${m.stance&&STANCE[m.stance]?`<span class="tag" style="background:color-mix(in oklab,var(--l${STANCE[m.stance][1]}) 16%,transparent);color:var(--l${STANCE[m.stance][1]})">${STANCE[m.stance][0]}</span>`:''}<span class="hint" style="margin:0">${fmtT(m.at)}</span>${m.byId===(S.uid||'lokal')&&can?`<button class="ghost sm" data-kdel="${esc(m.id)}" style="margin-left:auto">Hapus</button>`:''}</div>${m.text?`<p>${esc(m.text)}</p>`:''}</div>`).join('')}
 ${can?`<div class="cmf"><label class="sr" for="kt-${esc(rec)}">Komentar</label><textarea id="kt-${esc(rec)}" rows="2" placeholder="Komentar ${S.role==='pelatih'?'pelatih':'nutrisionis'} untuk ${rec==='_kesimpulan'?'kesimpulan ini':'rekomendasi ini'}"></textarea><div class="row" style="margin:6px 0 0">${rec!=='_kesimpulan'?Object.entries(STANCE).map(([k,[l]])=>`<button class="ghost sm" data-kst="${esc(rec)}|${k}">${l}</button>`).join(''):''}<button class="pri sm" data-kadd="${esc(rec)}">Kirim komentar</button></div></div>`:''}</div>`;
}
function stanceSum(a,rec){const L=komenOf(a.id,rec).filter(m=>m.stance);const last={};L.forEach(m=>last[m.byId]=m);const v=Object.values(last);return v.map(m=>`<span class="tag" style="background:color-mix(in oklab,var(--l${STANCE[m.stance][1]}) 16%,transparent);color:var(--l${STANCE[m.stance][1]})">${esc(m.role)}: ${STANCE[m.stance][0].toLowerCase()}</span>`).join(' ')}

/* ===== Views ===== */
function domGrid(D){return `<div class="doms">${D.map(d=>`<div class="dom" style="--c:var(--l${d.lv})"><div class="dh"><b>${esc(d.n)}</b>${d.lv?chip(d.lv):'<span class="tag">Belum ada data</span>'}</div><p>${esc(d.txt)}</p><div class="srcs">${d.src.map(s=>`<span>${ROLEN[s]||esc(s)}</span>`).join('')||'<span class="hint">–</span>'}</div></div>`).join('')}</div>`}
function recCard(a,r,i){
 const st=stOf(a,r.key),p=(a.prog||{})[r.key]||{},nm=['admin','gizi'].includes(S.role),mask=S.coach&&r.med,ncm=komenOf(a.id,r.key).length,open=S.open.has('rec'+r.key);
 return `<div class="rec" style="--c:var(--l${r.pri})"><div class="rh"><div><span class="rn">${i+1}</span><b>${esc(r.t)}</b><div class="hint" style="margin:2px 0 0"><span class="tag">${esc(r.area)}</span> ${chip(r.pri)} ${r.custom?'<span class="tag">Dibuat nutrisionis</span>':''}${r.old?'<span class="tag">Kondisi sudah membaik</span>':''}</div></div><div class="rs">${nm?`<label class="sr" for="ps-${esc(r.key)}">Status</label>${sel(`id="ps-${esc(r.key)}" data-pst="${esc(r.key)}"`,st,PST)}`:`<span class="pst p-${st}">${PST.find(x=>x[0]===st)[1]}</span>`}</div></div>
 ${mask?'<p class="hint">Rincian medis hanya untuk nutrisionis/dietisien; pelatih tetap bisa berkomentar.</p>':`<ul>${(p.snap&&['disetujui','berjalan','selesai'].includes(st)&&!r.old?r.det:r.det).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}
 <dl class="rmeta"><div><dt>Penanggung jawab</dt><dd>${esc(r.pj.join(', '))}</dd></div><div><dt>Durasi</dt><dd>${esc(r.dur)}</dd></div><div><dt>Indikator pantau</dt><dd>${esc(r.ind)}</dd></div>${p.by?`<div><dt>Status oleh</dt><dd>${esc(p.by)} · ${fmtT(p.at)}</dd></div>`:''}</dl>
 ${p.note?`<div class="note"><b>Penyesuaian nutrisionis</b>${esc(p.note)}</div>`:''}
 ${nm?`<details><summary class="hint" style="cursor:pointer">Tulis penyesuaian untuk atlet</summary><div class="f" style="margin-top:6px"><textarea id="pn-${esc(r.key)}" rows="2">${esc(p.note||'')}</textarea></div><div class="row" style="margin:6px 0 0"><button class="ghost sm" data-pnote="${esc(r.key)}">Simpan penyesuaian</button>${r.custom?`<button class="ghost sm" data-pxdel="${esc(r.key)}">Hapus rekomendasi</button>`:''}</div></details>`:''}
 <div class="rf"><div>${stanceSum(a,r.key)}</div><button class="ghost sm" data-ropen="${esc(r.key)}" aria-expanded="${open}">${open?'Tutup komentar':`Komentar (${ncm})`}</button></div>${open?thread(a,r.key):''}</div>`;
}
function progText(a){const cn=conclude(a),recs=allRecs(a);return `KESIMPULAN & PROGRAM – ${a.name} (${clubName(a.club)})\n\n${cn.P.join('\n\n')}\n\n${a.concl&&a.concl.text?'Catatan nutrisionis: '+a.concl.text+'\n\n':''}REKOMENDASI\n${recs.map((r,i)=>`${i+1}. ${r.t} [${PST.find(x=>x[0]===stOf(a,r.key))[1]}]\n${r.det.map(d=>'   - '+d).join('\n')}\n   PJ: ${r.pj.join(', ')} · Durasi: ${r.dur} · Indikator: ${r.ind}`).join('\n')}`}
function rProgram(v){
 const a=cur();if(!a){v.innerHTML='';return}
 const cn=conclude(a),recs=allRecs(a),nm=['admin','gizi'].includes(S.role);
 const team=vis().map(x=>{const c2=conclude(x);const rs=allRecs(x);return {x,c2,rs,ok:rs.filter(r=>['disetujui','berjalan'].includes(stOf(x,r.key))).length,cm:komenOf(x.id).length}}).sort((p,q)=>q.c2.lv-p.c2.lv);
 v.innerHTML=`<div class="bar">${picker()}<button class="ghost" data-copy="progTxt">Salin kesimpulan & program</button></div><textarea id="progTxt" class="sr" readonly>${esc(progText(a))}</textarea>
 <details class="card" ${S.teamOpen?'open':''} id="teamDet"><summary style="cursor:pointer"><h3 style="display:inline">Ringkasan kesimpulan semua atlet (${team.length})</h3></summary><div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th>Atlet</th><th>Level akhir</th><th>Masalah utama</th><th class="r">Rekomendasi</th><th class="r">Disetujui/berjalan</th><th class="r">Komentar</th></tr></thead><tbody>${team.map(t=>`<tr><td data-l="Atlet"><a href="#" class="nm" data-pick="${esc(t.x.id)}">${esc(t.x.name)}</a><div class="hint" style="margin:0">${esc(t.x.sport||'')}</div></td><td data-l="Level">${chip(t.c2.lv)}</td><td data-l="Masalah">${esc(t.c2.prob.map(d=>d.n).join(', ')||'–')}</td><td data-l="Rekomendasi" class="r">${t.rs.length}</td><td data-l="Disetujui" class="r">${t.ok}</td><td data-l="Komentar" class="r">${t.cm}</td></tr>`).join('')}</tbody></table></div></details>
 <div class="phead" style="--lv:var(--l${cn.lv})"><div><h2>${esc(a.name)}</h2><div class="m">${esc([clubName(a.club),a.sport,a.nomor].filter(Boolean).join(' · '))}</div><div class="m">Dibaca dari semua input atlet, pelatih dan nutrisionis/dietisien</div></div><div><div class="lvn">${cn.lv}</div><div class="lvt">Level ${LV[cn.lv].n} · ${LV[cn.lv].t}</div></div></div>
 ${linkStrip(a,'program')}
 <div class="card"><h3>Analisis terpadu</h3><p class="hint">Sembilan area dinilai dari data yang masuk. Label di bawah tiap kartu menunjukkan siapa yang mengisi datanya.</p>${domGrid(cn.D)}</div>
 <div class="card concl" style="--c:var(--l${cn.lv})"><h3>Kesimpulan keseluruhan</h3>${cn.P.map(p=>`<p>${esc(p)}</p>`).join('')}
  ${cn.G.length?`<h4 style="font-size:15px;margin:14px 0 6px">Data yang perlu dilengkapi</h4><ul class="kf">${cn.G.map(g=>`<li><span class="tag">${ROLEN[g[0]]}</span> ${esc(g[1])}</li>`).join('')}</ul>`:''}
  ${a.concl&&a.concl.text?`<div class="note"><b>Catatan nutrisionis · ${esc(a.concl.by||'')} ${fmtT(a.concl.at)}${a.concl.share?' · dibagikan ke atlet':''}</b>${esc(a.concl.text)}</div>`:''}
  ${nm?`<details style="margin-top:10px"><summary class="hint" style="cursor:pointer">${a.concl&&a.concl.text?'Ubah':'Tulis'} catatan kesimpulan nutrisionis</summary><div class="f" style="margin-top:6px"><textarea id="cnTxt" rows="3">${esc(a.concl&&a.concl.text||'')}</textarea></div><label class="cb"><input type="checkbox" id="cnShare" ${a.concl&&a.concl.share?'checked':''}> Tampilkan ke atlet di “Program saya”</label><div class="row" style="margin:6px 0 0"><button class="pri sm" id="cnSave">Simpan catatan</button></div></details>`:''}
  <h4 style="font-size:15px;margin:16px 0 6px">Diskusi kesimpulan (${komenOf(a.id,'_kesimpulan').length})</h4>${thread(a,'_kesimpulan')}</div>
 <div class="card"><div class="chead"><div><h3>Rekomendasi program untuk atlet</h3><p class="hint">Disusun otomatis dari analisis di atas, diurutkan dari prioritas tertinggi. ${nm?'Ubah status menjadi “Disetujui” atau “Berjalan” agar muncul di dasbor atlet.':'Pelatih dan nutrisionis bisa memberi komentar dan sikap (setuju, perlu diubah, tidak setuju).'}</p></div><div class="hint" style="margin:0">${recs.filter(r=>['disetujui','berjalan'].includes(stOf(a,r.key))).length}/${recs.length} disetujui/berjalan</div></div>
  <div class="recs">${recs.map((r,i)=>recCard(a,r,i)).join('')}</div>
  ${nm?`<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">+ Tambah rekomendasi sendiri</summary><div class="grid" style="margin-top:10px"><div class="f" style="grid-column:1/-1"><label for="px-t">Judul</label><input id="px-t"></div><div class="f" style="grid-column:1/-1"><label for="px-d">Rincian (satu baris satu poin)</label><textarea id="px-d" rows="3"></textarea></div><div class="f"><label for="px-pj">Penanggung jawab</label><input id="px-pj" value="Nutrisionis, Atlet"></div><div class="f"><label for="px-dur">Durasi</label><input id="px-dur" value="2 minggu"></div><div class="f"><label for="px-ind">Indikator pantau</label><input id="px-ind"></div><div class="f"><label for="px-pri">Prioritas</label>${sel('id="px-pri"','2',[['1','Level 1'],['2','Level 2'],['3','Level 3'],['4','Level 4']])}</div></div><div class="row"><button class="pri sm" id="pxAdd">Tambah rekomendasi</button></div></details>`:''}</div>`;
}
function rProgSaya(v){
 const a=S.A.get(athId());if(!a){v.innerHTML='<div class="card empty" style="margin-top:18px"><p>Program muncul setelah pendaftaran Anda diterima UKM.</p></div>';return}
 const cn=conclude(a),recs=allRecs(a).filter(r=>['disetujui','berjalan','selesai'].includes(stOf(a,r.key)));
 v.innerHTML=`<div class="phead" style="--lv:var(--l${cn.lv});margin-top:18px"><div><h2>Program saya</h2><div class="m">${esc([clubName(a.club),a.sport].filter(Boolean).join(' · '))}</div><div class="m">Disusun nutrisionis/dietisien bersama pelatih dari data yang Anda kirim.</div></div><div><div class="lvn">${cn.lv}</div><div class="lvt">Level ${LV[cn.lv].n}</div></div></div>
 ${linkStrip(a,'progsaya')}
 ${a.concl&&a.concl.text&&a.concl.share?`<div class="card"><h3>Pesan dari nutrisionis</h3><p style="white-space:pre-line">${esc(a.concl.text)}</p><p class="hint">${esc(a.concl.by||'')} · ${fmtT(a.concl.at)}</p></div>`:''}
 <div class="card"><h3>Program yang harus dijalankan</h3>${recs.length?`<div class="recs">${recs.map((r,i)=>{const p=(a.prog||{})[r.key]||{},st=stOf(a,r.key);return `<div class="rec" style="--c:var(--l${r.pri})"><div class="rh"><div><span class="rn">${i+1}</span><b>${esc(r.t)}</b><div class="hint" style="margin:2px 0 0"><span class="tag">${esc(r.area)}</span></div></div><span class="pst p-${st}">${PST.find(x=>x[0]===st)[1]}</span></div><ul>${r.det.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${p.note?`<div class="note"><b>Catatan nutrisionis</b>${esc(p.note)}</div>`:''}<dl class="rmeta"><div><dt>Bersama</dt><dd>${esc(r.pj.join(', '))}</dd></div><div><dt>Durasi</dt><dd>${esc(r.dur)}</dd></div><div><dt>Yang dipantau</dt><dd>${esc(r.ind)}</dd></div></dl></div>`}).join('')}</div>`:'<p class="hint">Belum ada program yang disetujui nutrisionis. Terus isi check-in dan data lain agar analisisnya lengkap.</p>'}</div>
 <div class="card"><h3>Data yang masih perlu Anda isi</h3>${cn.G.filter(g=>g[0]==='atlet').map(g=>`<p style="margin:0 0 6px">• ${esc(g[1])}</p>`).join('')||'<p class="hint">Semua data dari Anda sudah lengkap.</p>'}<div class="row"><button class="pri" data-view="inAtlet">Isi data</button></div></div>`;
}
function rInGizi(v){
 const a=cur();if(!a){v.innerHTML='';return}
 const ch=adimeChecks(a);
 v.innerHTML=`<div class="nutritionLead"><h2>Input nutrisionis</h2>
 <button class="textKey" data-view="program">Kesimpulan & program →</button></div>
 <div class="card"><div class="chead"><div><h3>Asesmen ADIME</h3><p class="hint">Pilih langkah untuk mengisi atau meninjau data.</p></div><span class="pct">${f1(ch.pct,0)}% lengkap</span></div><div class="steps" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${STP.map(([k,n,tab])=>{const o=ch.open.filter(x=>x.step===k);return `<button class="stc ck-${ch.st[k]}" style="text-align:left;cursor:pointer" data-fix="${esc(a.id)}|${tab}"><h4>${stN(k)} · ${n}</h4><div class="top1">${o.length?o.slice(0,2).map(x=>esc(x.text)).join('<br>'):'Lengkap'}</div></button>`}).join('')}</div></div>
 <details class="card"><summary>Riwayat kiriman atlet dan pelatih</summary>${linkStrip(a,'inGizi')}</details>
 ${supCard(a,true)}
 <div class="card"><h3>Isi formulir lain atas nama atlet</h3><p class="hint">Hasil pengukuran di klinik atau lapangan bisa dimasukkan di sini; otomatis terhubung ke analisis.</p><div id="giziForm"></div></div>`;
 rIsi($('giziForm'),FT_ALL,true);
}
