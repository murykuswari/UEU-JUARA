'use strict';
/* ===== Ekspor ke Google Drive (konektor Google Drive milik penampil) ===== */
const GD='Google Drive',GFOLDER='ESA JUARA ekspor';
S.drv={busy:false,log:[],folder:null,err:'',opt:{ring:true,ck:true,vis:true,kir:true,sup:true,prog:true,json:true}};
let mcpNS=null;
(async()=>{try{mcpNS=await window.claude?.use?.('mcp')}catch(e){mcpNS=null}if(S.view==='ekspor'&&!busy())render()})();
const D_OPT=[['ring','Ringkasan atlet (Google Sheets)'],['ck','Check-in harian (Google Sheets)'],['vis','Kunjungan ADIME (Google Sheets)'],['kir','Kiriman atlet & pelatih (Google Sheets)'],['sup','Suplemen: merek, dosis, frekuensi (Google Sheets)'],['prog','Kesimpulan & program (Google Docs)'],['json','Cadangan lengkap (JSON)']];
function csvRing(){return csv([['UKM','atlet','cabor','nomor','kategori','level_akhir','masalah_utama','kelengkapan_adime_%','bb_kg','lemak_%','ea','kh_gkg','pro_gkg','feritin','vitd_nmol','kepatuhan_checkin_14h_%','wellness_7h_%','acwr','jumlah_suplemen','rekomendasi','disetujui_berjalan','evaluasi_ulang']].concat(vis().map(a=>{const c=calc(a),k=ckStats(a,S.C.get(a.id)),cn=conclude(a),rs=allRecs(a);return [clubName(a.club),a.name,a.sport,a.nomor,katName(katOf(a.sport)),cn.lv,cn.prob.map(d=>d.n).join('; '),f1(adimeChecks(a).pct,0),get(a,'an.wt'),get(a,'an.bf'),c.ea&&c.ea.toFixed(1),c.choKg&&c.choKg.toFixed(2),c.proKg&&c.proKg.toFixed(2),get(a,'lab.ferr'),c.vitdN&&c.vitdN.toFixed(0),k.comp14&&k.comp14.toFixed(0),k.well7&&k.well7.toFixed(0),k.acwr&&k.acwr.toFixed(2),supRows(a).length,rs.length,rs.filter(r=>['disetujui','berjalan'].includes(stOf(a,r.key))).length,c.next]})))}
function csvCk(){return csv([['UKM','atlet','tanggal','bb','urine','tidur_jam','kualitas_tidur','lelah','nyeri','mood','nafsu_makan','wellness','menit','rpe','makan','minum_L','sakit','gi','cedera','pusing','oleh','catatan']].concat(vis().flatMap(x=>sortCk(S.C.get(x.id)).map(i=>[clubName(x.club),x.name,i.d,i.wt,i.urine,i.sleepH,i.sleepQ,i.fatigue,i.sore,i.mood,i.appetite,wellOf(i)?.toFixed(0),i.min,i.rpe,i.meals,i.fluid,i.ill?1:0,i.gi?1:0,i.inj?1:0,i.dizzy?1:0,i.by,i.note]))))}
function csvVis(){return csv([['UKM','atlet','cabor','tanggal','bb','lemak','ffm','ea','kh_gkg','pro_gkg','feritin','vitd_nmol','usg','skor','level']].concat(vis().flatMap(x=>(x.visits||[]).map(y=>[clubName(x.club),x.name,x.sport,y.d,y.wt,y.bf,y.ffm&&y.ffm.toFixed(1),y.ea&&y.ea.toFixed(1),y.cho&&y.cho.toFixed(2),y.pro&&y.pro.toFixed(2),y.ferr,y.vitd,y.usg,y.sc,y.lv]))))}
function csvKir(){return csv([['UKM','atlet','jenis','tanggal','dikirim','oleh','isi','dibaca','umpan_balik']].concat(vis().flatMap(x=>(S.C.get(x.id)||[]).filter(i=>typeOf(i)!=='harian').map(i=>[clubName(x.club),x.name,FT[typeOf(i)].l,i.d,i.ts?new Date(i.ts).toISOString():'',i.by,typeOf(i)==='suplemen'?(i.rows||[]).map(r=>`${supName(r)} ${r.merk||''} ${r.dosis||''}${r.unit||''} ${r.frek||''}x/mgg`).join(' | '):fieldsOf(i).map(([k,l])=>l+': '+showVal(i,k)).filter(s=>!/: $/.test(s)).join(' | '),x.rev&&x.rev[i.id]?'ya':'tidak',x.rev&&x.rev[i.id]?x.rev[i.id].note||'':'']))))}
function csvSup(){return csv([['UKM','atlet','sumber_data','jenis','grup_ais','merek','dosis','satuan','frek_per_minggu','total_per_minggu','waktu','sertifikasi','sumber_anjuran','tujuan','analisis']].concat(vis().flatMap(a=>supAnalyze(supRows(a),a).R.map(x=>[clubName(a.club),a.name,x.r.src==='atlet'?'laporan atlet':'terverifikasi nutrisionis',x.cat[1],x.g,x.r.merk,x.r.dosis,x.u,x.r.frek,x.wk!=null?+x.wk.toFixed(2):'',x.r.waktu,x.r.sert,x.r.sumber,x.r.tujuan,x.F.map(f=>f[1]).join('; ')]))))}
function txtProg(){return vis().map(progText).join('\n\n'+'='.repeat(60)+'\n\n')}
function jsonAll(){const as=vis();return JSON.stringify({diekspor:new Date().toISOString(),UKM:[...new Set(as.map(x=>x.club))].map(id=>S.K.get(id)).filter(Boolean),atlet:as,cek:Object.fromEntries(as.map(x=>[x.id,S.C.get(x.id)||[]])),komentar:[...S.M.values()].filter(m=>as.some(a=>a.id===m.ath))})}
const listOf=p=>Array.isArray(p)?p:Array.isArray(p?.files)?p.files:Array.isArray(p?.items)?p.items:Array.isArray(p?.results)?p.results:[];
const idOf=p=>p&&(p.id||p.fileId||p.file?.id);
function drvMsg(e){const c=e&&e.code;return c==='server_not_connected'||c==='selection_required'?'Google Drive belum terhubung. Tambahkan di claude.ai → Settings → Connectors, lalu coba lagi.':c==='needs_reauth'?'Sambungan Google Drive kedaluwarsa. Sambungkan ulang di claude.ai → Settings → Connectors.':c==='approval_required'?'Halaman ini perlu izin untuk memakai Google Drive. Klik tombol lagi dan pilih Izinkan.':c==='not_in_manifest'?'Google Drive dimatikan untuk halaman ini. Aktifkan lagi dari izin konektor halaman.':c==='blocked_by_policy'?'Alat Google Drive ini tidak tersedia untuk akun Anda.':c==='held_export'?(e.message||'Konektor tidak bisa dipakai di halaman ini.'):c==='tool_error'?'Google Drive menolak: '+(e.message||'').slice(0,200):'Gagal menghubungi Google Drive'+(e&&e.message?': '+e.message.slice(0,160):'')+'. Sebagian file mungkin sudah tersimpan; periksa folder di Drive sebelum mencoba lagi.'}
async function driveFolder(){
 if(S.drv.folder)return S.drv.folder;
 const r=await mcpNS.callTool(GD,'search_files',{query:`title = '${GFOLDER}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,pageSize:5,excludeContentSnippets:true},{cache:false});
 const hit=listOf(r.payload).find(f=>idOf(f));if(hit){S.drv.folder=idOf(hit);return S.drv.folder}
 const c=await mcpNS.callTool(GD,'create_file',{title:GFOLDER,contentMimeType:'application/vnd.google-apps.folder'},{cache:false});
 S.drv.folder=idOf(c.payload);if(!S.drv.folder)throw {code:'tool_error',message:'folder tidak terbentuk'};return S.drv.folder;
}
async function driveExport(){
 const D=S.drv;if(D.busy||!mcpNS)return;D.busy=true;D.err='';D.log=[];render();
 const stamp=new Date().toLocaleString('sv-SE').slice(0,16).replace(' ',' '),scope=S.club?clubName(S.club):'Semua UKM';
 const jobs=[];const o=D.opt;
 if(o.ring)jobs.push([`Ringkasan atlet – ${scope} – ${stamp}`,csvRing,'text/csv',false]);
 if(o.ck)jobs.push([`Check-in harian – ${scope} – ${stamp}`,csvCk,'text/csv',false]);
 if(o.vis)jobs.push([`Kunjungan ADIME – ${scope} – ${stamp}`,csvVis,'text/csv',false]);
 if(o.kir)jobs.push([`Kiriman atlet & pelatih – ${scope} – ${stamp}`,csvKir,'text/csv',false]);
 if(o.sup)jobs.push([`Suplemen – ${scope} – ${stamp}`,csvSup,'text/csv',false]);
 if(o.prog)jobs.push([`Kesimpulan & program – ${scope} – ${stamp}`,txtProg,'text/plain',false]);
 if(o.json)jobs.push([`Cadangan ADIME-Atlet – ${scope} – ${stamp}.json`,jsonAll,'application/json',true]);
 try{
  const fid=await driveFolder();
  for(const [title,fn,mime,raw] of jobs){
   const text=fn();const bytes=new TextEncoder().encode(text).length;
   if(bytes>900000){D.log.push([title,'lewati',`terlalu besar (${f1(bytes/1e6,1)} MB); pilih satu UKM saja`]);render();continue}
   try{await mcpNS.callTool(GD,'create_file',{title,parentId:fid,textContent:text,contentMimeType:mime,...(raw?{disableConversionToGoogleType:true}:{})},{cache:false});D.log.push([title,'ok',''])}
   catch(e){D.log.push([title,'gagal',drvMsg(e)]);if(['server_not_connected','needs_reauth','approval_required','not_in_manifest','blocked_by_policy','held_export','not_granted','capability_disabled'].includes(e&&e.code)){D.err=drvMsg(e);break}}
   render();
  }
  const ok=D.log.filter(l=>l[1]==='ok').length;if(ok)toast(ok+' file tersimpan di Google Drive');
 }catch(e){D.err=drvMsg(e);if(e&&['not_in_manifest','tool_error'].includes(e.code))S.drv.folder=null}
 D.busy=false;render();
}
function driveCard(){
 const D=S.drv,n=vis().length;
 if(!mcpNS)return `<div class="card"><h3>Simpan ke Google Drive</h3><p class="hint" style="margin:0">Tersedia saat halaman dibuka di claude.ai dengan akun yang sudah menghubungkan Google Drive (Settings → Connectors). File disimpan ke Drive milik akun yang menekan tombol.</p></div>`;
 return `<div class="card"><div class="chead"><div><h3>Simpan ke Google Drive</h3><p class="hint">Data ${n} atlet ${esc(S.club?clubName(S.club):'dari semua UKM yang Anda kelola')} disimpan ke folder <b>${GFOLDER}</b> di Google Drive akun Anda. Tabel menjadi Google Sheets, kesimpulan menjadi Google Docs. Setiap ekspor membuat file baru bertanda waktu; file lama tidak ditimpa.</p></div></div>
 <div class="two" style="gap:4px 18px">${D_OPT.map(([k,l])=>`<label class="cb"><input type="checkbox" data-dopt="${k}" ${D.opt[k]?'checked':''} ${D.busy?'disabled':''}> ${l}</label>`).join('')}</div>
 <p class="hint" style="margin-top:10px">Data ini berisi informasi kesehatan atlet. Simpan hanya di Drive yang aksesnya terbatas pada staf UKM.</p>
 <div class="row"><button class="pri" id="drvGo" ${D.busy||!n?'disabled':''}>${D.busy?'Menyimpan…':'Simpan ke Google Drive'}</button>${D.folder?`<a class="ghost" style="display:inline-flex;align-items:center;padding:8px 14px;border-radius:10px;border:1px solid var(--line);text-decoration:none;color:inherit" href="https://drive.google.com/drive/folders/${encodeURIComponent(D.folder)}" target="_blank" rel="noopener">Buka folder di Drive</a>`:''}</div>
 ${D.err?`<p class="warn">${esc(D.err)}</p>`:''}
 ${D.log.length?`<ul class="kf" style="margin-top:10px">${D.log.map(([t,s,m])=>`<li><span class="tag ${s==='ok'?'':'or'}">${s==='ok'?'Tersimpan':s==='lewati'?'Dilewati':'Gagal'}</span> ${esc(t)}${m?` <span class="hint">— ${esc(m)}</span>`:''}</li>`).join('')}</ul>`:''}</div>`;
}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.dopt;if(k)S.drv.opt[k]=e.target.checked});
document.addEventListener('click',e=>{const t=e.target.closest('#drvGo');if(t){driveExport()}});
