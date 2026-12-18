'use strict';
/* ================= ESA JUARA · Mental atlet ================= */
Object.assign(S,{PSR:new Map(),mtf:null,mtDone:null,mtRes:null,mtLv:0,mtQ:''});
const MLV=['Belum ada','Hijau','Kuning','Oranye','Merah'];
const MTT={1:'Optimal',2:'Waspada',3:'Perlu intervensi',4:'Rujukan klinis'};
const MMSG={1:'Kondisimu baik. Pertahankan rutinitas tidur, makan, dan pemulihanmu.',2:'Ada sedikit tanda lelah atau tekanan. Jaga istirahat dan cerita ke pelatih bila berlanjut.',3:'Kondisimu perlu perhatian. Tim pelatih atau psikolog akan mengajakmu berdiskusi.',4:'Terima kasih sudah jujur. Tim psikolog akan segera menghubungimu.'};
const MMEAN={1:'Kondisimu berada di zona optimal.',2:'Ada tanda awal kelelahan atau tekanan yang perlu kamu perhatikan.',3:'Kondisimu sedang kurang baik dan perlu perhatian bersama tim.',4:'Kondisimu perlu segera dibicarakan dengan tim pendamping.'};
const MBASE={1:['Pertahankan rutinitas tidur 7–9 jam, makan teratur, dan cukup minum.','Lanjutkan latihan sesuai program.'],2:['Perhatikan kualitas tidurmu malam ini.','Sampaikan ke pelatih bila kondisi ini bertahan lebih dari 2–3 hari.','Tambahkan pemulihan aktif ringan seperti peregangan atau jalan santai.'],3:['Bicarakan kondisimu dengan pelatih sebelum latihan berikutnya.','Minta penyesuaian intensitas latihan bila perlu.','Lakukan relaksasi napas lambat sebelum tidur.'],4:['Beri tahu pelatih atau psikolog tim hari ini.','Utamakan istirahat dan pemulihan.','Jangan memaksakan latihan berat sebelum berdiskusi dengan tim.']};
const CRISIS1='Kamu tidak sendirian. Bila saat ini kamu merasa tidak aman atau ingin menyakiti diri, segera hubungi <b>112</b> (darurat) atau layanan kesehatan jiwa <b>119 ext 8</b>, dan beri tahu orang terdekat atau pelatihmu sekarang.';
const CRISIS2='Kamu menjawab pernah berpikir menyakiti diri atau lebih baik mati. Kamu tidak sendirian, dan perasaan ini bisa ditangani. Bila saat ini kamu merasa tidak aman, segera hubungi <b>112</b> atau layanan kesehatan jiwa <b>119 ext 8</b>, dan beri tahu orang terdekat atau pelatihmu sekarang. Psikolog tim juga akan menghubungimu.';
const band=(v,a,b,c)=>v<=a?1:v<=b?2:v<=c?3:4;
const sumA=a=>a.reduce((x,y)=>x+(+y||0),0);
const meanA=a=>a.length?sumA(a)/a.length:0;
const r1=x=>Math.round(x*10)/10;
const w3=(v,a,b,lo,mid,hi)=>v<=a?lo:v<b?mid:hi;
const L07=['Sama sekali tidak','','','Sedang','','','Sepenuhnya'];
const CKREC=['Kemampuan fisik terasa rendah: diskusikan beban latihan dengan pelatih fisik dan pastikan asupan energimu cukup.','Fokus menurun: coba 5 menit latihan pernapasan atau tugas konsentrasi singkat sebelum latihan.','Emosi kurang stabil: tulis jurnal singkat atau ceritakan ke orang yang kamu percaya.','Belum merasa pulih: prioritaskan tidur dan sesi pemulihan aktif.','Otot pegal atau nyeri: lakukan pendinginan dan peregangan; laporkan ke fisioterapis bila nyeri berlanjut.','Kurang bersemangat: gunakan pemanasan dinamis dan musik penyemangat; perhatikan bila berlangsung lama.','Emosi negatif tinggi: kenali pemicunya dan lakukan napas lambat (tarik 4 hitungan, buang 6 hitungan).','Merasa kewalahan: susun prioritas harian dan bicarakan beban latihan atau kuliah dengan pelatih.'];
const MOODN={V:'Energi (vigor)',T:'Ketegangan',D:'Murung',A:'Marah',F:'Kelelahan',C:'Kebingungan'};
const MOODREC={T:'Ketegangan tinggi: latih pernapasan lambat dan relaksasi otot progresif 10 menit sehari.',D:'Suasana hati murung: luangkan waktu untuk kegiatan yang kamu sukai dan bicara dengan orang terdekat.',A:'Mudah marah: kenali pemicunya dan beri jeda sebelum merespons.',F:'Kelelahan tinggi: diskusikan beban latihan dan pastikan tidurmu cukup.',C:'Pikiran kacau: buat daftar prioritas dan kerjakan satu hal dalam satu waktu.'};
const PROF={Iceberg:'Energi tinggi dan perasaan negatif rendah. Pola ini umum pada atlet dalam kondisi mental yang baik.',Surface:'Semua perasaan berada di tingkat sedang dan tidak ada yang menonjol. Pantau perubahannya minggu depan.',Submerged:'Semua perasaan, termasuk energi, sedang rendah. Kamu mungkin merasa datar atau kurang bergairah.','Shark fin':'Perasaan negatif rendah tetapi kelelahan tinggi. Biasanya ini tanda kelelahan fisik akibat beban latihan.','Inverse Everest':'Beberapa perasaan negatif meningkat dan energi menurun. Ada tekanan yang mulai terasa.','Inverse iceberg':'Energi rendah dan perasaan negatif tinggi. Pola ini berkaitan dengan distres dan kelelahan berlebih.'};
function moodProf(m){const neg=['T','D','A','F','C'].map(k=>m[k]),mn=meanA(neg),V=m.V;
 if(V<=6&&mn>=8)return['Inverse iceberg',4];if(mn>=6)return['Inverse Everest',3];
 if(m.F>=9&&Math.max(m.T,m.D,m.A,m.C)<=6)return['Shark fin',2];if(V<=6&&Math.max(...neg)<=6)return['Submerged',2];
 if(V>=9&&Math.max(...neg)<=6)return['Iceberg',1];return['Surface',V>=7&&mn<=5?1:2]}
const MOODW=[['T','panik'],['V','lincah'],['C','bingung'],['F','letih'],['D','murung'],['D','patah semangat'],['A','kesal'],['F','kehabisan tenaga'],['C','kacau pikiran'],['F','mengantuk'],['A','sakit hati'],['D','tidak bahagia'],['T','cemas'],['T','khawatir'],['V','berenergi'],['D','sengsara'],['C','linglung'],['T','gugup'],['A','marah'],['V','aktif'],['F','lelah'],['A','mudah tersinggung'],['V','siaga'],['C','ragu-ragu']];
const MINST={
 checkin:{name:'Check-in harian',desc:'Pemulihan dan stres hari ini, 8 pertanyaan (berbasis dimensi SRSS).',freq:1,mins:1,intro:'Seberapa sesuai dengan kondisimu SAAT INI?',scale:[0,6],labels:L07,
  items:[['R','Kemampuan fisik: aku merasa kuat, bertenaga, dan siap bergerak'],['R','Kemampuan mental: aku merasa fokus dan mudah berkonsentrasi'],['R','Keseimbangan emosi: aku merasa tenang dan terkendali'],['R','Secara keseluruhan aku merasa sudah pulih dan segar'],['S','Ototku terasa pegal, kaku, atau nyeri'],['S','Aku merasa lesu, malas, atau kurang termotivasi'],['S','Aku merasa kesal, sedih, atau tertekan'],['S','Secara keseluruhan aku merasa terbebani dan kewalahan']].map(([s,t])=>({s,t})),
  score(a){const R=r1(meanA(a.slice(0,4))),Sx=r1(meanA(a.slice(4,8)));const lv=R<=2&&Sx>=4?4:R<=2||Sx>=4?3:R>=4&&Sx<=2?1:2;return {sc:{R,S:Sx},lv,txt:`Pemulihan ${R} · Stres ${Sx}`}}},
 mood:{name:'Mood mingguan',desc:'24 kata perasaan, profil mood ala BRUMS. Sekitar 2 menit.',freq:7,mins:2,intro:'Seberapa kamu merasakan hal ini SAAT INI?',scale:[0,4],labels:['Sama sekali tidak','Sedikit','Sedang','Cukup banyak','Sangat'],
  items:MOODW.map(([s,w])=>({s,t:'Aku merasa '+w})),
  score(a){const m={T:0,D:0,A:0,V:0,F:0,C:0};MOODW.forEach(([s],i)=>m[s]+=+a[i]||0);const [p,lv]=moodProf(m);return {sc:{...m,TMD:m.T+m.D+m.A+m.F+m.C-m.V,prof:p},lv,txt:`Profil ${p} · Vigor ${m.V} · Kelelahan ${m.F}`}}},
 ready:{name:'Kesiapan tanding',desc:'3 pertanyaan cepat 30–60 menit sebelum bertanding (format MRF).',freq:0,mins:1,intro:'Pilih angka yang paling menggambarkan dirimu sekarang.',scale:[1,11],labels:[],
  items:[{s:'K',t:'Pikiranku saat ini…',lo:'Tenang',hi:'Sangat khawatir'},{s:'S',t:'Badanku saat ini…',lo:'Rileks',hi:'Sangat tegang'},{s:'P',t:'Keyakinanku untuk tampil baik…',lo:'Sangat ragu',hi:'Sangat yakin'}],
  score(a){const [K,Sx,P]=a.map(Number);const lv=P>=8&&K<=7&&Sx<=7?1:(K>=8||Sx>=8)&&P<=4?3:2;return {sc:{K,S:Sx,P},lv,txt:`Cemas pikiran ${K} · badan ${Sx} · Yakin ${P}`}}},
 skrining:{name:'Skrining kesehatan mental',desc:'PHQ-9 (suasana hati) dan GAD-7 (kecemasan), 2 minggu terakhir. Sekitar 3 menit.',freq:14,mins:3,clin:1,intro:'Selama 2 minggu terakhir, seberapa sering kamu terganggu oleh hal berikut?',scale:[0,3],labels:['Tidak pernah','Beberapa hari','Lebih dari separuh hari','Hampir setiap hari'],
  items:['Kurang berminat atau tidak senang melakukan sesuatu','Merasa sedih, murung, atau putus asa','Sulit tidur, mudah terbangun, atau tidur terlalu banyak','Merasa lelah atau kurang bertenaga','Nafsu makan berkurang atau makan berlebihan','Merasa buruk tentang diri sendiri, merasa gagal, atau mengecewakan diri sendiri atau keluarga','Sulit berkonsentrasi, misalnya saat membaca atau menonton','Bergerak atau berbicara sangat lambat, atau sebaliknya sangat gelisah','Berpikir lebih baik mati atau ingin menyakiti diri sendiri'].map(t=>({s:'P',t})).concat(['Merasa gugup, cemas, atau tegang','Tidak mampu menghentikan atau mengendalikan rasa khawatir','Terlalu mengkhawatirkan berbagai hal','Sulit untuk rileks','Sangat gelisah sehingga sulit duduk diam','Mudah kesal atau tersinggung','Merasa takut seolah-olah sesuatu yang buruk akan terjadi'].map(t=>({s:'G',t}))),
  score(a){const p=sumA(a.slice(0,9)),g=sumA(a.slice(9,16)),i9=+a[8]||0;const lv=i9>0?4:Math.max(band(p,4,9,14),band(g,4,9,14));return {sc:{PHQ9:p,GAD7:g,butir9:i9},lv,flag:i9>0,txt:`PHQ-9 ${p} · GAD-7 ${g}`+(i9>0?' · butir 9 positif':'')}}}
};
const MRISK=['checkin','mood','ready','skrining'],MBASEI=['checkin','mood','skrining'];
function mtExplain(e){const sc=e.sc||{},lv=e.lv,o={head:'',meters:[],why:MMEAN[lv]||'',focus:[],recs:[]};
 if(e.inst==='checkin'){const {R,S:Sx}=sc;o.head=`Pemulihanmu ${w3(R,2,4,'rendah','sedang','baik')} (${f1(R)} dari 6) dan stresmu ${w3(Sx,2,4,'rendah','sedang','tinggi')} (${f1(Sx)} dari 6).`;o.meters=[{n:'Pemulihan',v:R,max:6},{n:'Stres',v:Sx,max:6,neg:1}];
  (e.ans||[]).forEach((v,i)=>{if((i<4&&v<=2)||(i>=4&&v>=4)){o.focus.push(MINST.checkin.items[i].t.split(':')[0]+` (${v}/6)`);o.recs.push(CKREC[i])}});
  o.why+=R>=4&&Sx<=2?' Tubuh dan pikiranmu tampak sudah pulih dari beban latihan.':Sx>=4?' Tingkat stres yang tinggi bisa menurunkan kualitas latihan bila tidak diimbangi pemulihan.':R<=2?' Pemulihanmu belum cukup untuk beban latihan yang berat.':' Keseimbangan antara beban dan pemulihan masih bisa ditingkatkan.'}
 else if(e.inst==='mood'){o.head=`Profil mood-mu: ${sc.prof}.`;o.why=(PROF[sc.prof]||'')+' '+(MMEAN[lv]||'');o.meters=['V','T','D','A','F','C'].map(k=>({n:MOODN[k],v:sc[k],max:16,neg:k!=='V'}));
  ['T','D','A','F','C'].filter(k=>sc[k]>=7).sort((a,b)=>sc[b]-sc[a]).forEach(k=>{o.focus.push(`${MOODN[k]} ${sc[k]}/16`);o.recs.push(MOODREC[k])});
  if(sc.V<=6){o.focus.push(`Energi ${sc.V}/16`);o.recs.push('Energi rendah: periksa pola tidur dan makan; pemanasan dinamis membantu menaikkan aktivasi.')}}
 else if(e.inst==='ready'){const {K,S:Sx,P}=sc;o.head=`Kecemasan pikiran ${K}, ketegangan badan ${Sx}, dan keyakinan ${P} (skala 1–11).`;o.meters=[{n:'Cemas (pikiran)',v:K,max:11,neg:1},{n:'Tegang (badan)',v:Sx,max:11,neg:1},{n:'Keyakinan',v:P,max:11}];
  o.why=lv===1?'Kamu cukup tenang dan yakin. Ini kondisi yang mendukung penampilan terbaik.':(K>=8||Sx>=8)&&P<=4?'Rasa cemas tinggi sementara keyakinan rendah. Kondisi ini dapat mengganggu fokus saat bertanding.':'Sebagian aspek kesiapanmu sudah baik, sebagian masih bisa diperkuat.';
  if(K>=8){o.focus.push('Pikiran cemas');o.recs.push('Alihkan fokus dari hasil ke proses: tetapkan 1–2 target teknis untuk pertandingan ini.','Gunakan kata kunci singkat seperti "fokus" atau "tenang" saat pikiran mulai berlari.')}
  if(Sx>=8){o.focus.push('Badan tegang');o.recs.push('Lakukan napas lambat (tarik 4, buang 6) selama 2 menit, lalu pemanasan untuk menyalurkan ketegangan.')}
  if(P<=5){o.focus.push('Keyakinan rendah');o.recs.push('Bayangkan kembali penampilan terbaikmu selama 1–2 menit dan ulangi kalimat positif yang kamu percayai.')}
  if(K<=3&&Sx<=3&&P<8)o.recs.push('Bila terasa kurang bersemangat, naikkan aktivasi dengan pemanasan cepat atau musik.');if(lv===1)o.recs.push('Pertahankan rutinitas pra-tanding yang sudah terbukti berhasil.')}
 else if(e.inst==='skrining'){const p=sc.PHQ9,g=sc.GAD7;const wp=p<=4?'minimal':p<=9?'ringan':p<=14?'sedang':p<=19?'cukup berat':'berat',wg=g<=4?'minimal':g<=9?'ringan':g<=14?'sedang':'berat';
  o.head=`Gejala suasana hati (PHQ-9) ${wp} dengan skor ${p} dari 27, dan gejala kecemasan (GAD-7) ${wg} dengan skor ${g} dari 21.`;o.meters=[{n:'PHQ-9',v:p,max:27,neg:1},{n:'GAD-7',v:g,max:21,neg:1}];const mx=Math.max(p,g);
  o.why=(mx<=4?'Gejala yang kamu laporkan sangat sedikit.':mx<=9?'Ada beberapa gejala ringan. Ini cukup umum, terutama saat masa padat.':'Gejala yang kamu laporkan cukup banyak dan layak dibicarakan dengan tenaga profesional.')+' Skrining ini bukan diagnosis.';
  o.recs.push(...(mx<=4?['Pertahankan kebiasaan baikmu; skrining berikutnya sekitar 2 minggu lagi.']:mx<=9?['Jaga rutinitas tidur, kegiatan yang menyenangkan, dan dukungan teman atau keluarga.','Isi skrining lagi 2 minggu mendatang untuk melihat perubahannya.']:['Temui psikolog tim untuk asesmen lebih lanjut; ini langkah wajar, bukan tanda lemah.','Ceritakan kondisimu ke orang yang kamu percaya.']))}
 o.recs=[...new Set([...o.recs,...(MBASE[lv]||[])])].slice(0,6);o.help=e.flag?'crisis':lv>=4?'refer':'';return o}

/* ---------- data & status ---------- */
const mtItems=id=>(S.MT.get(id)||[]).slice().sort((a,b)=>a.ts-b.ts);
function mtLatest(id,inst,days=30){const lim=addDays(today(),-days);return mtItems(id).filter(e=>e.inst===inst&&e.date>=lim).at(-1)}
const mtFullRole=()=>['admin','psikolog','atlet'].includes(S.role);
function mtStatus(id,coach){const ps=S.PS.get(id)||{};const lim=addDays(today(),-30),E=mtItems(id);
 const parts=(coach?['checkin','mood','ready']:MRISK).map(k=>mtLatest(id,k)).filter(Boolean);
 let lv=parts.reduce((m,e)=>Math.max(m,e.lv),0);const flag=E.some(e=>e.flag&&e.date>=lim);
 const pend=flag||!!ps.dampingi||['skrining'].some(k=>{const e=mtLatest(id,k);return e&&e.lv>=3});
 if(!coach){if(flag)lv=4;if(ps.ovr)lv=+ps.ovr}return {lv,parts,flag,pend,ps}}
function mtStreak(id){const d=new Set(mtItems(id).filter(e=>e.inst==='checkin').map(e=>e.date));let n=0,x=today();if(!d.has(x))x=addDays(x,-1);while(d.has(x)){n++;x=addDays(x,-1)}return n}
function mtAlerts(id){const st=mtStatus(id,false),A=[];if(st.flag)A.push([4,'Skrining: butir 9 PHQ-9 positif, hubungi hari ini']);else if(st.lv===4)A.push([4,'Level Merah pada instrumen terbaru']);
 const ck=mtItems(id).filter(e=>e.inst==='checkin').slice(-3);if(ck.length===3&&ck.every(e=>e.lv>=3))A.push([3,`Check-in Oranye/Merah ${ck.length} hari berturut-turut`]);return A}
function mentalSum(id){const full=mtFullRole();const st=mtStatus(id,!full);
 if(!st.parts.length&&!st.flag)return {lv:0,label:'Belum ada data',short:'Belum ada',txt:'Belum ada isian mental. Mulai dari check-in harian dan mood mingguan.',recs:[],coach:st.pend&&!full?'Pendampingan psikolog':undefined};
 const worst=st.parts.slice().sort((a,b)=>b.lv-a.lv)[0];const ex=worst?mtExplain(worst):{recs:[]};
 const recs=[];if(S.role==='atlet'&&st.ps.toAth)recs.push('Pesan psikolog: '+st.ps.toAth);if(S.role==='pelatih'&&st.ps.toCoach)recs.push('Pesan psikolog: '+st.ps.toCoach);recs.push(...ex.recs);
 const lv=st.lv;return {lv,label:`Level ${lv} · ${MTT[lv]}`,short:MLV[lv],txt:st.parts.map(e=>MINST[e.inst].name+': '+e.txt).join('; ')+(full&&st.flag?' · perlu kontak psikolog hari ini':'')+(!full&&st.pend?' · dalam pendampingan psikolog':''),recs:[...new Set(recs)].slice(0,4),coach:!full&&st.pend?'Pendampingan':undefined}}
function mentalBaseDone(id){const E=S.MT.get(id)||[];return MBASEI.every(k=>E.some(e=>e.inst===k))}
function mentalBadge(){if(S.role==='atlet'){const id=meId();return id&&!mtItems(id).some(e=>e.inst==='checkin'&&e.date===today())?1:0}
 if(['admin','psikolog'].includes(S.role))return vis().filter(a=>mtAlerts(a.id).length).length;return 0}

/* ---------- grafik & elemen bersama ---------- */
function svgLine(days,series,max,opt={}){const W=640,H=opt.h||180,l=36,r=32,t=12,b=28,n=days.length;const X=i=>l+(n<2?0:i*(W-l-r)/(n-1)),Y=v=>t+(1-v/max)*(H-t-b);
 const ticks=opt.ticks||[0,max/2,max];const step=Math.max(1,Math.ceil(n/7));
 return `<svg viewBox="0 0 ${W} ${H}" class="lc" role="img" aria-label="${esc(opt.label||'Grafik')}">${ticks.map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end" font-size="15" fill="var(--mut)">${f1(v,0)}</text>`).join('')}
 ${days.map((d,i)=>(i%step===0&&n-i>step/2)||i===n-1?`<text x="${X(i)}" y="${H-6}" text-anchor="middle" font-size="15" fill="var(--mut)">${esc(fmtS(d))}</text>`:'').join('')}
 ${series.map(s=>{let seg=[],out='';s.v.forEach((v,i)=>{if(v==null){if(seg.length)out+=`<polyline fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" points="${seg.join(' ')}"/>`;seg=[]}else seg.push(X(i)+','+Y(v))});if(seg.length)out+=`<polyline fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" points="${seg.join(' ')}"/>`;return out+s.v.map((v,i)=>v==null?'':`<circle cx="${X(i)}" cy="${Y(v)}" r="3.2" fill="${s.c}"><title>${esc(fmtS(days[i]))}: ${f1(v)}</title></circle>`).join('')}).join('')}</svg>
 <div class="lgd">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`}
const lastDays=n=>Array.from({length:n},(_,i)=>addDays(today(),i-n+1));
function meterBars(ms){return `<div class="mbars">${ms.map(m=>`<div class="${m.neg?'neg':''}"><span>${esc(m.n)}</span><b><i style="width:${Math.max(2,Math.min(100,(m.v||0)/m.max*100))}%"></i></b><span class="num">${f1(m.v,1)}</span></div>`).join('')}</div>`}
const mtChip=(lv,t)=>lvChip(lv,lv?(t||MLV[lv]):(t||'Belum ada'));
function mtResultHTML(e,who){const x=mtExplain(e),I=MINST[e.inst],prev=mtItems(e.uid||'').filter(p=>p.inst===e.inst&&p.ts<e.ts).at(-1);
 const self=who==='atlet';let cmp='';if(prev){const d=e.lv-prev.lv;cmp=d<0?'Membaik dibanding isian sebelumnya.':d>0?'Menurun dibanding isian sebelumnya.':'Relatif stabil dibanding isian sebelumnya.'}
 return `<div class="card mres" style="--c:var(--l${e.lv})"><div class="chead"><div><h3>${esc(I.name)} · ${fmtT(e.ts)}</h3><p class="hint" style="margin:0">${esc(e.txt)}</p></div>${mtChip(e.lv)}</div>
 <p style="font-weight:600;margin:10px 0 4px">${esc(x.head)}</p><p style="margin:0 0 10px">${esc(x.why)}</p>
 ${x.help==='crisis'?`<div class="crisis">${self?CRISIS2:'<b>Butir 9 PHQ-9 positif.</b> Hubungi atlet hari ini dan ikuti protokol keselamatan. Layanan: 112 (darurat) · 119 ext 8 (kesehatan jiwa).'}</div>`:''}
 ${x.meters.length?meterBars(x.meters)+'<p class="hint" style="margin:6px 0 0">Bar biru: makin panjang makin baik. Bar jingga: makin panjang makin perlu diperhatikan.</p>':''}
 ${x.focus.length?`<h4>Yang paling menonjol</h4><div class="pills">${x.focus.map(f=>`<span>${esc(f)}</span>`).join('')}</div>`:''}
 <h4>Rekomendasi${self?' untukmu':''}</h4><ol class="mrecs">${x.recs.map(r=>`<li>${esc(r)}</li>`).join('')}</ol>
 ${cmp?`<p class="hint">${cmp}</p>`:''}
 <p class="note"><b>Kapan mencari bantuan:</b> ${x.help==='refer'||e.lv>=3?'hasil ini sebaiknya dibicarakan dengan psikolog tim dalam waktu dekat.':'bila perasaan tidak nyaman bertahan lebih dari 2 minggu atau mengganggu latihan, kuliah, atau tidur, bicarakan dengan psikolog tim.'} Hasil kuesioner adalah gambaran saat ini, bukan diagnosis.</p>
 ${e.note?`<p class="hint">Catatan atlet: “${esc(e.note)}”</p>`:''}</div>`}
function mtStatusFor(id,inst){const I=MINST[inst],L=mtItems(id).filter(e=>e.inst===inst),last=L.at(-1);
 if(!last)return ['Belum pernah',false];if(I.freq===1)return last.date===today()?['Sudah hari ini',true]:['Isi hari ini',false];if(I.freq===0)return ['Isi sebelum tanding',last.date===today()];
 const due=dayDiff(last.date,today())>=I.freq;return due?['Saatnya diisi',false]:['Sudah diisi '+fmtS(last.date),true]}
function mtInstCards(id){return `<div class="icards">${Object.entries(MINST).map(([k,I])=>{const [st,ok]=mtStatusFor(id,k);return `<div class="icard"><div><b>${esc(I.name)}</b><small>${esc(I.desc)}</small><small>${I.freq===1?'Setiap hari':I.freq===0?'Hari pertandingan':'Tiap '+I.freq+' hari'} · ±${I.mins} menit</small></div><div class="ifoot"><span class="tag ${ok?'':'or'}">${esc(st)}</span><button class="${ok?'ghost':'pri'} sm" data-mtstart="${k}">${ok?'Isi lagi':'Isi sekarang'}</button></div></div>`}).join('')}</div>`}

/* ---------- form kuesioner (satu pertanyaan per layar) ---------- */
function mtFormHTML(){const f=S.mtf,I=MINST[f.inst],n=I.items.length,[mn,mx]=I.scale;
 if(f.i>=n)return `<div class="card qform"><div class="qbar"><i style="width:100%"></i></div><h2>Hampir selesai</h2><p class="hint">${esc(I.name)} · ${n} pertanyaan terjawab.</p><div class="f"><label for="mtNote">Catatan untuk pelatih (opsional)</label><textarea id="mtNote" rows="3" placeholder="Misalnya: tidur kurang karena ujian, nyeri lutut kiri…">${esc(f.note||'')}</textarea></div><div class="row"><button class="ghost" data-mtnav="-1">Sebelumnya</button><button class="pri" id="mtSend">Kirim jawaban</button><button class="ghost" id="mtCancel">Batal</button></div></div>`;
 const it=I.items[f.i],a=f.ans[f.i],vals=[];for(let v=mn;v<=mx;v++)vals.push(v);const numeric=vals.length>5;
 return `<div class="card qform"><div class="qbar"><i style="width:${f.i/n*100}%"></i></div><p class="hint" style="margin:0">${esc(I.name)} · pertanyaan ${f.i+1} dari ${n}</p><p class="qintro">${esc(I.intro)}</p><h2 class="qt">${esc(it.t)}</h2>
 ${numeric?`<div class="qnum">${vals.map(v=>`<button class="${a===v?'on':''}" data-mta="${v}" aria-pressed="${a===v}">${v}</button>`).join('')}</div><div class="qends"><span>${mn} = ${esc(it.lo||I.labels[0]||'')}</span><span>${mx} = ${esc(it.hi||I.labels.at(-1)||'')}</span></div>`
 :`<div class="qopt">${vals.map((v,i)=>`<button class="${a===v?'on':''}" data-mta="${v}" aria-pressed="${a===v}"><b>${v}</b> ${esc(I.labels[i])}</button>`).join('')}</div>`}
 <div class="row"><button class="ghost" data-mtnav="-1" ${f.i?'':'disabled'}>Sebelumnya</button><button class="ghost" id="mtCancel">Batal</button>${a!=null?'<button class="ghost" data-mtnav="1">Lanjut</button>':''}</div><p class="hint">Tip: ketuk jawaban, layar maju otomatis.</p></div>`}
function mtFormRefresh(){const el=$('mtForm');if(el&&S.mtf)el.innerHTML=mtFormHTML()}
function mtSubmit(){const f=S.mtf,I=MINST[f.inst],id=meId();if(!id)return;const r=I.score(f.ans);const p=pr(id);
 const e={id:'e'+Date.now()+Math.random().toString(36).slice(2,6),uid:id,inst:f.inst,ts:Date.now(),date:today(),ans:f.ans.slice(),sc:r.sc,lv:r.lv,flag:!!r.flag,txt:r.txt,note:tx(($('mtNote')||{}).value||f.note||''),ukm:p.ukm||''};
 const items=(S.MT.get(id)||[]).concat(e);saveArea(S.MT,'mental',id,items,e.id);S.mtf=null;S.mtDone=e.id;toast(I.name+' terkirim');render();window.scrollTo({top:0})}

/* ---------- tampilan atlet ---------- */
function rMtIsi(v){const id=meId();
 if(S.mtf){v.innerHTML=`<div id="mtForm" style="margin-top:18px">${mtFormHTML()}</div>`;return}
 if(S.mtDone){const e=mtItems(id).find(x=>x.id===S.mtDone);if(e){v.innerHTML=`<div class="card done" style="--c:var(--l${e.lv});margin-top:18px"><div class="dbig">${MLV[e.lv]}</div><h2>${esc(MINST[e.inst].name)} terkirim</h2><p>${esc(MMSG[e.lv])}</p><p class="hint">${esc(e.txt)}</p>${e.flag?`<div class="crisis">${CRISIS1}</div>`:''}<div class="row"><button class="pri" data-mtres="${esc(e.id)}">Lihat hasil lengkapnya</button><button class="ghost" data-view="isi360">Kembali ke langkah pengisian</button><button class="ghost" data-view="mtSaya">Dasbor mental saya</button></div></div>`;return}}
 const base=MBASEI.map(k=>[k,mtItems(id).some(e=>e.inst===k)]);
 v.innerHTML=`<div class="hero sm"><div><h1>Isi data mental</h1><p>Jawabanmu dibaca psikolog tim. Pelatih hanya melihat ringkasan kesiapan harian, mood dan kesiapan tanding; hasil skrining kesehatan mental tidak ditampilkan ke pelatih.</p></div></div>
 <div class="card"><h3>Asesmen mental awal ${base.every(b=>b[1])?'<span class="tag">selesai</span>':''}</h3><p class="hint">Isi ketiganya sekali di awal: check-in harian, mood mingguan dan skrining kesehatan mental.</p><div class="steps5">${base.map(([k,ok],i)=>`<button class="st5 ${ok?'ok':''}" data-mtstart="${k}"><span>${ok?'✓':i+1}</span>${esc(MINST[k].name)}</button>`).join('')}</div></div>
 <div class="card"><h3>Kuesioner untukmu</h3>${mtInstCards(id)}</div>`}
function rMtSaya(v){const id=meId(),p=pr(id);
 if(S.mtRes){const e=mtItems(id).find(x=>x.id===S.mtRes);if(e){v.innerHTML=`<div class="bar"><button class="ghost" id="mtBack">← Dasbor mental saya</button></div>${mtResultHTML(e,'atlet')}`;return}}
 const st=mtStatus(id,false),ck=mtItems(id).filter(e=>e.inst==='checkin'),ckT=ck.find(e=>e.date===today()),md=mtItems(id).filter(e=>e.inst==='mood').at(-1),days=lastDays(14);
 const byD=d=>ck.filter(e=>e.date===d).at(-1);
 v.innerHTML=`<div class="hero sm"><div><h1>Mental · ${esc((p.name||'').split(' ')[0]||'Saya')}</h1><p>${esc([p.cabor,clubName(p.ukm)].filter(Boolean).join(' · '))}</p></div><div class="hstats"><div><b>${mtStreak(id)}</b><span>hari berturut-turut</span></div></div></div>
 ${st.flag?`<div class="crisis">${CRISIS2}</div>`:''}
 ${st.ps.toAth?`<div class="okbox"><b>Pesan psikolog:</b> ${esc(st.ps.toAth)}</div>`:''}
 <div class="kpis"><div class="kpi"><div class="t">Status 30 hari</div><div class="n">${mtChip(st.lv)}</div><div class="s">${st.lv?MTT[st.lv]:'Belum ada data'}</div></div><div class="kpi"><div class="t">Check-in hari ini</div><div class="n" style="font-size:22px">${ckT?'Sudah':'Belum'}</div><div class="s">${ckT?esc(ckT.txt):'Isi sebelum latihan'}</div></div><div class="kpi"><div class="t">Rangkaian check-in</div><div class="n">${mtStreak(id)}<small>hari</small></div><div class="s">berturut-turut</div></div><div class="kpi"><div class="t">Mood terakhir</div><div class="n" style="font-size:20px">${md?esc(md.sc.prof):'–'}</div><div class="s">${md?fmtD(md.date):'Belum diisi'}</div></div></div>
 <div class="card"><h3>Pemulihan dan stres, 14 hari</h3>${svgLine(days,[{n:'Pemulihan',c:'var(--blue)',v:days.map(d=>(byD(d)||{sc:{}}).sc.R??null)},{n:'Stres',c:'var(--or)',v:days.map(d=>(byD(d)||{sc:{}}).sc.S??null)}],6,{ticks:[0,2,4,6],label:'Pemulihan dan stres 14 hari'})}<p class="hint">Skala 0–6. Garis biru tinggi dan jingga rendah berarti kamu pulih dengan baik.</p></div>
 <div class="card"><h3>Kuesioner untukmu</h3>${mtInstCards(id)}</div>
 <div class="card"><h3>Hasil terakhirku</h3>${mtTable(mtItems(id).reverse().slice(0,8),'atlet')}</div>`}
function mtTable(L,who){return L.length?`<div class="scroll"><table class="stack"><thead><tr><th>Waktu</th><th>Kuesioner</th><th>Hasil</th>${who==='atlet'?'<th>Saran</th>':'<th>Catatan atlet</th>'}<th></th></tr></thead><tbody>${L.map(e=>{const x=mtExplain(e);return `<tr><td data-l="Waktu">${fmtT(e.ts)}</td><td data-l="Kuesioner">${esc(MINST[e.inst].name)}</td><td data-l="Hasil">${mtChip(e.lv)} <small>${esc(e.txt)}</small>${e.flag?' <span class="tag rd">butir 9</span>':''}</td><td data-l="${who==='atlet'?'Saran':'Catatan'}">${esc(who==='atlet'?(x.recs[0]||''):(e.note||''))}</td><td><button class="ghost sm" data-mtres="${esc(e.id)}">Lihat</button></td></tr>`}).join('')}</tbody></table></div>`:'<p class="hint" style="margin:0">Belum ada isian.</p>'}

/* ---------- tampilan psikolog ---------- */
function rMtPsi(v){const all=vis(),q=S.mtQ.toLowerCase();
 const rows=all.map(a=>({a,st:mtStatus(a.id,false),al:mtAlerts(a.id)}));const ci=rows.filter(r=>mtItems(r.a.id).some(e=>e.inst==='checkin'&&e.date===today())).length;
 const L=rows.filter(r=>(!S.mtLv||r.st.lv===S.mtLv)&&(!q||String(r.a.name).toLowerCase().includes(q))).sort((x,y)=>y.st.lv-x.st.lv||byName(x.a,y.a));const AL=rows.filter(r=>r.al.length);
 v.innerHTML=`<div class="hero sm"><div><h1>Dasbor psikolog</h1><p>${AL.filter(r=>r.st.lv>=4).length?`<b>${AL.filter(r=>r.st.lv>=4).length} atlet perlu rujukan.</b> `:''}${ci} dari ${all.length} atlet sudah check-in hari ini.</p></div><div class="hstats"><div><b>${all.length?f1(ci/all.length*100,0):0}%</b><span>check-in hari ini</span></div></div></div>
 <div class="kpis">${[1,2,3,4].map(l=>`<button class="kpi kbtn ${S.mtLv===l?'on':''}" data-mtlv="${l}" style="--c:var(--l${l})"><div class="t">${MLV[l]}</div><div class="n">${rows.filter(r=>r.st.lv===l).length}</div><div class="s">${MTT[l]}</div></button>`).join('')}</div>
 <div class="card ${AL.some(r=>r.st.flag)?'warnc':''}"><h3>Perlu tindak lanjut (${AL.length})</h3>${AL.length?`<ul class="attn">${AL.sort((x,y)=>y.al[0][0]-x.al[0][0]).map(r=>`<li>${avatar(pr(r.a.id),34)}<div><b>${esc(r.a.name)}</b><small>${esc(clubName(r.a.club))} · ${r.al.map(x=>esc(x[1])).join(' · ')}</small></div><button class="ghost sm" data-mtopen="${esc(r.a.id)}">Lihat</button></li>`).join('')}</ul>`:'<p class="hint" style="margin:0">Tidak ada.</p>'}</div>
 <div class="card"><div class="bar" style="margin-top:0"><label class="sr" for="mtQ">Cari</label><input id="mtQ" placeholder="Cari nama atlet" value="${esc(S.mtQ)}" style="max-width:260px">${S.mtLv?`<button class="ghost sm" data-mtlv="0">Tampilkan semua level</button>`:''}</div>
 <div class="scroll"><table class="stack"><thead><tr><th>Atlet</th><th>Status</th><th>Check-in hari ini</th><th>Mood</th><th>Skrining</th><th>Kesiapan tanding</th><th>Terakhir aktif</th></tr></thead><tbody>${L.map(({a,st})=>{const id=a.id,ck=mtItems(id).filter(e=>e.inst==='checkin'&&e.date===today()).at(-1),md=mtLatest(id,'mood',60),sk=mtLatest(id,'skrining',60),rd=mtLatest(id,'ready',60),last=mtItems(id).at(-1);
  return `<tr><td data-l="Atlet"><a href="#" class="pp" data-mtopen="${esc(id)}">${avatar(pr(id),30)}<span><b>${esc(a.name)}</b><small>${esc(clubName(a.club))}</small></span></a></td><td data-l="Status">${mtChip(st.lv)}${st.ps.ovr?' <span class="tag">override</span>':''}</td><td data-l="Check-in">${ck?mtChip(ck.lv,ck.txt):'<span class="hint">belum</span>'}</td><td data-l="Mood">${md?esc(md.sc.prof):'–'}</td><td data-l="Skrining">${sk?`${mtChip(sk.lv,`PHQ ${sk.sc.PHQ9} · GAD ${sk.sc.GAD7}`)}`:'–'}</td><td data-l="Kesiapan">${rd?mtChip(rd.lv):'–'}</td><td data-l="Terakhir">${last?fmtT(last.ts):'–'}</td></tr>`}).join('')||'<tr><td colspan="7">Tidak ada atlet.</td></tr>'}</tbody></table></div>
 <p class="hint">Status = level terburuk dari instrumen risiko dalam 30 hari terakhir; butir 9 PHQ-9 positif selalu Merah. Psikolog dapat menetapkan level manual di halaman detail.</p></div>`}
function rMtAtlet(v){const a=cur();if(!a){v.innerHTML='';return}const id=a.id,full=['admin','psikolog'].includes(S.role),st=mtStatus(id,!full),ps=st.ps;
 if(S.mtRes){const e=mtItems(id).find(x=>x.id===S.mtRes);if(e&&(full||!MINST[e.inst].clin)){v.innerHTML=`<div class="bar"><button class="ghost" id="mtBack">← ${esc(a.name)}</button></div>${mtResultHTML(e,'staf')}`;return}}
 const E=mtItems(id).filter(e=>full||!MINST[e.inst].clin),days=lastDays(30),ck=mtItems(id).filter(e=>e.inst==='checkin'),byD=d=>ck.filter(e=>e.date===d).at(-1),md=mtItems(id).filter(e=>e.inst==='mood').at(-1);
 const hidden=mtItems(id).length-E.length;const kt=S.KT.get(id)||{},pp=pr(id);const psr=S.PSR.get(id)||{};
 v.innerHTML=`<div class="bar">${picker()}</div>
 <div class="dhead">${avatar(pp,64)}<div><h2>${esc(a.name)}</h2><p class="hint" style="margin:0">${esc([clubName(a.club),pp.cabor,pp.sex==='P'?'Perempuan':pp.sex==='L'?'Laki-laki':''].filter(Boolean).join(' · '))}${full&&kt.hp?' · HP '+esc(kt.hp):''}</p></div>${mtChip(st.lv)}${st.pend&&!full?'<span class="tag">Dalam pendampingan psikolog</span>':''}</div>
 ${full&&st.flag?`<div class="crisis"><b>Butir 9 PHQ-9 positif dalam 30 hari terakhir.</b> Hubungi atlet hari ini${kt.hp?' ('+esc(kt.hp)+')':''} dan ikuti protokol keselamatan. Layanan: 112 (darurat) · 119 ext 8.</div>`:''}
 ${!full&&ps.toCoach?`<div class="okbox"><b>Pesan psikolog untuk pelatih:</b> ${esc(ps.toCoach)}</div>`:''}
 <div class="two"><div class="card"><h3>Pemulihan vs stres, 30 hari</h3>${svgLine(days,[{n:'Pemulihan',c:'var(--blue)',v:days.map(d=>(byD(d)||{sc:{}}).sc.R??null)},{n:'Stres',c:'var(--or)',v:days.map(d=>(byD(d)||{sc:{}}).sc.S??null)}],6,{ticks:[0,2,4,6],label:'Pemulihan vs stres 30 hari'})}</div>
 <div class="card"><h3>Mood terakhir</h3>${md?meterBars(['V','T','D','A','F','C'].map(k=>({n:MOODN[k],v:md.sc[k],max:16,neg:k!=='V'})))+`<p class="hint">Profil ${esc(md.sc.prof)} · ${fmtD(md.date)}. Skor mentah 0–16 per subskala.</p>`:'<p class="hint">Belum ada isian mood.</p>'}</div></div>
 ${full?`<div class="card"><h3>Catatan psikolog</h3><div class="grid"><div class="f" style="grid-column:1/-1"><label for="ps-toAth">Pesan untuk atlet (terlihat atlet)</label><textarea id="ps-toAth" rows="2">${esc(ps.toAth||'')}</textarea></div><div class="f" style="grid-column:1/-1"><label for="ps-toCoach">Pesan untuk pelatih (tanpa detail klinis)</label><textarea id="ps-toCoach" rows="2">${esc(ps.toCoach||'')}</textarea></div><div class="f"><label for="ps-ovr">Level manual</label><select id="ps-ovr"><option value="">Otomatis</option>${[1,2,3,4].map(l=>`<option value="${l}" ${+ps.ovr===l?'selected':''}>${l} · ${MLV[l]}</option>`).join('')}</select></div><div class="f"><label class="cb" style="margin-top:28px"><input type="checkbox" id="ps-damp" ${ps.dampingi?'checked':''}> Dalam pendampingan psikolog (pelatih melihat label ini)</label></div><div class="f" style="grid-column:1/-1"><label for="ps-priv">Catatan sesi (privat, hanya psikolog & admin)</label><textarea id="ps-priv" rows="4">${esc(psr.catatan||'')}</textarea></div></div><div class="row"><button class="pri" id="psSave">Simpan catatan</button>${ps.updatedAt?`<span class="hint" style="margin:0">Terakhir disimpan ${fmtT(ps.updatedAt)}${ps.byName?' oleh '+esc(ps.byName):''}</span>`:''}</div></div>`:''}
 <div class="card"><h3>Semua isian (${E.length})</h3>${mtTable(E.slice().reverse(),'staf')}${hidden?`<p class="hint">${hidden} isian skrining kesehatan mental hanya dapat dilihat di dasbor psikolog.</p>`:''}</div>`}

/* ---------- tampilan pelatih (non-klinis) ---------- */
function mtCoachLv(id){const ck=mtItems(id).filter(e=>e.inst==='checkin'&&e.date===today()).at(-1);if(!ck)return 0;let l=ck.lv;const md=mtLatest(id,'mood',8),rd=mtLatest(id,'ready',3);if(md)l=Math.max(l,md.lv);if(rd)l=Math.max(l,rd.lv);return l}
function rMtPel(v){const all=vis(),G={1:[],2:[],3:[],0:[]};all.forEach(a=>{const l=mtCoachLv(a.id);G[l>=3?3:l].push(a)});
 const days=lastDays(14),avgD=k=>days.map(d=>{const xs=all.map(a=>mtItems(a.id).filter(e=>e.inst==='checkin'&&e.date===d).at(-1)).filter(Boolean).map(e=>e.sc[k]);return xs.length?r1(meanA(xs)):null});
 const comp=days.map(d=>all.length?all.filter(a=>mtItems(a.id).some(e=>e.inst==='checkin'&&e.date===d)).length/all.length:0);
 const card=a=>{const id=a.id,ck=mtItems(id).filter(e=>e.inst==='checkin'&&e.date===today()).at(-1),md=mtLatest(id,'mood',14),rd=mtLatest(id,'ready',3),st=mtStatus(id,true),nt=mtItems(id).filter(e=>e.note&&!MINST[e.inst].clin&&dayDiff(e.date,today())<=4).at(-1);
  return `<div class="bcard"><a href="#" class="pp" data-mtopen="${esc(id)}">${avatar(pr(id),34)}<span><b>${esc(a.name)}</b><small>${esc(pr(id).cabor||'')}</small></span></a>${ck?meterBars([{n:'Pemulihan',v:ck.sc.R,max:6},{n:'Stres',v:ck.sc.S,max:6,neg:1}]):''}<small>Mood: ${md?esc(md.sc.prof):'–'}${rd?' · Kesiapan tanding: '+MLV[rd.lv]:''}</small>${st.pend?'<span class="tag">Dalam pendampingan psikolog</span>':''}${nt?`<q>${esc(nt.note)}</q>`:''}</div>`};
 const COL=[[1,'Siap latihan penuh','Jalankan program sesuai rencana.'],[2,'Latihan dengan pemantauan','Perhatikan respons selama sesi; ajak bicara singkat.'],[3,'Sesuaikan beban dan diskusikan','Pertimbangkan penyesuaian intensitas bersama atlet dan tim.'],[0,'Belum check-in hari ini','Ingatkan untuk mengisi sebelum latihan.']];
 v.innerHTML=`<div class="hero sm"><div><h1>Kesiapan mental tim</h1><p>${G[1].length} atlet siap latihan penuh, ${G[2].length+G[3].length} perlu penyesuaian hari ini.</p></div><div class="hstats"><div><b>${f1(comp.at(-1)*100,0)}%</b><span>check-in hari ini</span></div></div></div>
 <div class="kboard">${COL.map(([l,t,s])=>`<div class="bcol" style="--c:var(--l${l})"><h3>${t} <span>${G[l].length}</span></h3><p class="hint">${s}</p>${G[l].map(card).join('')||'<p class="hint">–</p>'}</div>`).join('')}</div>
 <div class="two"><div class="card"><h3>Rata-rata tim, 14 hari</h3>${svgLine(days,[{n:'Pemulihan',c:'var(--blue)',v:avgD('R')},{n:'Stres',c:'var(--or)',v:avgD('S')}],6,{ticks:[0,2,4,6],label:'Rata-rata tim'})}</div>
 <div class="card"><h3>Kepatuhan check-in</h3><div class="cstrip">${comp.map((c,i)=>`<i style="height:${Math.max(4,c*100)}%" title="${esc(fmtS(days[i]))}: ${f1(c*100,0)}%"></i>`).join('')}</div><p class="hint">Hari ini ${f1(comp.at(-1)*100,0)}% · rata-rata 14 hari ${f1(meanA(comp)*100,0)}%</p></div></div>
 <p class="hint">Pelatih melihat kesiapan harian, mood, dan kesiapan tanding. Skor skrining kesehatan mental tidak ditampilkan di sini; label “Dalam pendampingan psikolog” muncul bila psikolog perlu terlibat.</p>`}

/* ---------- registrasi tampilan ---------- */
const MT_VIEWS={admin:[['mtPsi','Dasbor psikolog'],['mtAtlet','Detail atlet'],['mtPel','Tampilan pelatih']],psikolog:[['mtPsi','Dasbor psikolog'],['mtAtlet','Detail & catatan']],pelatih:[['mtPel','Kesiapan mental tim'],['mtAtlet','Detail atlet']],gizi:[],fisio:[],atlet:[['mtSaya','Dasbor mental saya'],['mtIsi','Isi kuesioner']]};
const MT_NEEDS=['mtPsi','mtAtlet','mtPel'],MT_BASE='mtIsi',MT_ROUTINE=[['mtIsi','Check-in mental harian']];
Object.assign(VR,{mtIsi:rMtIsi,mtSaya:rMtSaya,mtPsi:rMtPsi,mtAtlet:rMtAtlet,mtPel:rMtPel});
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;
 if(t.dataset.mtstart){S.mtDone=null;S.mtRes=null;S.mtf={inst:t.dataset.mtstart,i:0,ans:[],note:''};if(S.view!=='mtIsi')go('mtIsi');else render();window.scrollTo({top:0});return}
 if(t.dataset.mta!=null&&S.mtf){const f=S.mtf,v=+t.dataset.mta;f.ans[f.i]=v;mtFormRefresh();const at=f.i;setTimeout(()=>{if(S.mtf===f&&f.i===at){f.i++;mtFormRefresh()}},180);return}
 if(t.dataset.mtnav&&S.mtf){const f=S.mtf;if(f.i>=MINST[f.inst].items.length){const n=$('mtNote');if(n)f.note=n.value}f.i=Math.max(0,Math.min(MINST[f.inst].items.length,f.i+ +t.dataset.mtnav));mtFormRefresh();return}
 if(t.id==='mtCancel'){S.mtf=null;render();return}
 if(t.id==='mtSend'){mtSubmit();return}
 if(t.dataset.mtres){e.preventDefault();S.mtRes=t.dataset.mtres;if(S.role==='atlet'){S.view='mtSaya'}render();window.scrollTo({top:0});return}
 if(t.id==='mtBack'){S.mtRes=null;render();return}
 if(t.dataset.mtopen){e.preventDefault();S.cur=t.dataset.mtopen;S.mtRes=null;go('mtAtlet');return}
 if(t.dataset.mtlv!=null){S.mtLv=+t.dataset.mtlv===S.mtLv?0:+t.dataset.mtlv;render();return}
 if(t.id==='psSave'){const a=cur();if(!a)return;const ps={...(S.PS.get(a.id)||{}),toAth:tx($('ps-toAth').value),toCoach:tx($('ps-toCoach').value),ovr:$('ps-ovr').value,dampingi:$('ps-damp').checked,by:S.uid||'lokal',byName:pr(meId()).name||S.meName||ROLES[S.role]};saveStaffDoc(S.PS,'psi',a.id,ps);saveStaffDoc(S.PSR,'psirah',a.id,{catatan:$('ps-priv').value,by:S.uid||'lokal'});toast('Catatan psikolog disimpan');render();return}
});
document.addEventListener('input',e=>{if(e.target.id==='mtQ'){S.mtQ=e.target.value;clearTimeout(tR);tR=setTimeout(()=>{render();const n=$('mtQ');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)}});

/* ---------- data contoh ---------- */
function mtDemo(ids,rnd){const PAT={good:{R:4.7,S:1.3,m:{T:2,D:1,A:1,F:3,C:1,V:12},q:[2,2],rd:[4,5,9]},tired:{R:4,S:2,m:{T:3,D:2,A:3,F:12,C:2,V:7},q:[5,3],rd:[5,6,7]},anx:{R:4,S:2.4,m:{T:10,D:3,A:2,F:4,C:6,V:9},q:[6,11],rd:[9,9,4]},burnout:{R:3,S:3.1,m:{T:4,D:6,A:5,F:7,C:4,V:5},q:[9,6],rd:[6,5,6]},distress:{R:2.1,S:4.3,m:{T:11,D:13,A:8,F:11,C:9,V:3},q:[16,12],rd:[8,7,4]},mild:{R:3.6,S:2.6,m:{T:5,D:3,A:3,F:6,C:3,V:8},q:[5,4],rd:[6,6,7]}};
 const order=['good','good','tired','good','mild','good','anx','good','good','burnout','good','mild'],cl=(v,a,b)=>Math.max(a,Math.min(b,Math.round(v)));
 const spread=(tot,n,mx)=>{const a=Array(n).fill(0);let t=Math.round(tot);let g=0;while(t>0&&g<500){const i=Math.floor(rnd()*n);if(a[i]<mx){a[i]++;t--}g++}return a};
 const mk=(id,inst,dago,ans,hr)=>{const I=MINST[inst],r=I.score(ans),d=addDays(today(),-dago);const ts=pd(d).getTime()+(hr||7)*36e5+Math.floor(rnd()*36e5);return {id:id+inst+dago,uid:id,inst,ts,date:d,ans,sc:r.sc,lv:r.lv,flag:!!r.flag,txt:r.txt,note:''}};
 const out={};ids.forEach((id,ix)=>{const pn=ix===6?'distress':order[ix%order.length],P=PAT[pn],E=[];
  for(let d=29;d>=0;d--){if(rnd()>0.88||(ix%5===3&&d===0))continue;const worse=pn==='tired'&&d<7?1:pn==='distress'?(29-d)/29*.6:0;const R=P.R-worse,Sx=P.S+worse;
   E.push(mk(id,'checkin',d,[0,1,2,3].map(()=>cl(R+(rnd()-.5)*1.6,0,6)).concat([0,1,2,3].map(()=>cl(Sx+(rnd()-.5)*1.6,0,6))),7))}
  [28,21,14,7,1].forEach(d=>{const sub={T:[],D:[],A:[],V:[],F:[],C:[]};Object.keys(sub).forEach(k=>{sub[k]=spread(P.m[k]+(rnd()-.5)*2,4,4)});const ans=MOODW.map(([s])=>sub[s].shift());E.push(mk(id,'mood',d,ans,20))});
  [26,12].forEach(d=>{const [p,g]=P.q.map(x=>Math.max(0,x-(d===26?3:0)));const ph=spread(p,8,3);const a9=pn==='distress'&&d===12?1:0;E.push(mk(id,'skrining',d,[...ph.slice(0,8),a9,...spread(g,7,3)],19))});
  [9,2].forEach(d=>E.push(mk(id,'ready',d,P.rd.map(x=>cl(x+(rnd()-.5)*2,1,11)),15)));
  const notes={tired:[2,'Latihan dua sesi, betis kanan pegal'],anx:[1,'Deg-degan menjelang seleksi'],burnout:[3,'Bosan dengan latihan, kurang semangat'],distress:[0,'Susah tidur seminggu ini, banyak pikiran'],mild:[4,'Kurang tidur karena ujian']};
  if(notes[pn]){const e=E.find(x=>x.inst==='checkin'&&x.date===addDays(today(),-notes[pn][0]));if(e)e.note=notes[pn][1]}
  out[id]=E});return out}
