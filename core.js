'use strict';
/* ================= constants ================= */
const LV={1:{n:'Hijau',t:'Optimal',w:10},2:{n:'Kuning',t:'Risiko ringan',w:4},3:{n:'Oranye',t:'Masalah sedang',w:2},4:{n:'Merah',t:'Masalah berat',w:1}};
const CHO={1:[3,5,'ringan (teknik/skill)'],2:[5,7,'sedang (~1 jam/hari)'],3:[6,10,'tinggi (1–3 jam/hari)'],4:[8,12,'sangat tinggi (>4–5 jam/hari)']};
const DOM=[['A1','Energi & EA'],['A2','Makronutrien'],['A3','Antropometri'],['A4','Biokimia'],['A5','Hidrasi'],['A6','Klinis & REDs'],['A7','Perilaku']];
const URINE=['#fdfbe3','#fbf6b4','#f6ee8a','#efe064','#e6cd3f','#d8b52b','#c49a1f','#a97d16'];
const ROLES={admin:'Admin',biro:'Biro Kemahasiswaan',kabag:'Kabag Prestasi',adminkm:'Admin Kemahasiswaan',pengurus:'Pengurus UKM',gizi:'Nutrisionis/Dietisien',pelatih:'Pelatih',psikolog:'Psikolog',fisio:'Fisioterapis',atlet:'Atlet'};

/* ================= helpers ================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{if(v===''||v==null||typeof v==='boolean')return null;const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:null};
const f1=(v,d=1)=>v==null||!isFinite(v)?'–':Number(v).toLocaleString('id-ID',{maximumFractionDigits:d,minimumFractionDigits:d});
const get=(o,p)=>p.split('.').reduce((x,k)=>x==null?undefined:x[k],o);
const set=(o,p,v)=>{const ks=p.split('.');let x=o;ks.slice(0,-1).forEach(k=>{if(typeof x[k]!=='object'||x[k]===null)x[k]={};x=x[k]});x[ks.at(-1)]=v};
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ds(new Date());
const pd=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const t=pd(s);t.setDate(t.getDate()+n);return ds(t)};
const dayDiff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const fmtD=s=>s?pd(s).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'–';
const fmtS=s=>s?pd(s).toLocaleDateString('id-ID',{day:'numeric',month:'short'}):'–';
const fmtT=ts=>ts?new Date(ts).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'–';
const chip=l=>l?`<span class="chip" style="--c:var(--l${l})">${l} · ${LV[l].n}</span>`:'<span class="chip">belum</span>';
const uid=()=>'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
const tx=p=>String(p??'').trim();
const avg=a=>{const v=a.filter(x=>x!=null&&isFinite(x));return v.length?v.reduce((x,y)=>x+y,0)/v.length:null};
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2000)}

/* ================= sports (cabang olahraga) ================= */
const KAT=[['tahan','Ketahanan'],['kuat','Kekuatan & tenaga'],['kelas','Beladiri & kelas berat badan'],['regu','Permainan beregu'],['raket','Raket'],['estetik','Estetika & kelentukan'],['presisi','Presisi & keterampilan'],['air','Akuatik'],['para','Para-olahraga'],['lain','Lainnya / buatan klub']];
const KAT_NOTE={tahan:'Kebutuhan karbohidrat tinggi dan risiko LEA pada volume besar.',kuat:'Fokus protein, kreatin teruji, dan karbohidrat cukup untuk sesi intensif.',kelas:'Risiko turun berat badan cepat dan dehidrasi menjelang penimbangan.',regu:'Periodisasi karbohidrat mengikuti jadwal pertandingan; recovery antar-laga.',raket:'Turnamen beruntun: recovery cepat dan hidrasi di antara laga.',estetik:'Risiko tinggi LEA, REDs dan pola makan terganggu karena tekanan berat/penampilan.',presisi:'Kebutuhan energi relatif rendah; perhatikan kafein, hidrasi dan fokus.',air:'Keringat tidak terasa di air; latihan dua kali sehari menuntut energi tinggi.',para:'Kebutuhan energi sangat individual; sesuaikan dengan kondisi disabilitas.',lain:'Kategori belum ditentukan; nilai beban latihan secara individual.'};
const CABOR=[
 ...['Atletik – lari jarak menengah','Atletik – lari jarak jauh','Atletik – maraton','Atletik – jalan cepat','Atletik – lari lintas alam','Lari trail / ultra','Balap sepeda – jalan raya','Balap sepeda – gunung (MTB)','Balap sepeda – trek daya tahan','Triatlon','Duatlon','Akuatlon','Dayung','Kano / kayak','Pentatlon modern','Orienteering','Ski lintas alam','Skating kecepatan'].map(n=>[n,'tahan']),
 ...['Atletik – lari sprint','Atletik – lari gawang','Atletik – estafet','Atletik – lompat jauh / jangkit','Atletik – lompat tinggi','Atletik – lompat galah','Atletik – tolak peluru','Atletik – lempar cakram','Atletik – lempar lembing','Atletik – lontar martil','Atletik – dasalomba / saptalomba','Balap sepeda – trek sprint','Balap sepeda – BMX','Panjat tebing','Skateboard','Sepatu roda','Selancar angin','CrossFit / kebugaran fungsional'].map(n=>[n,'kuat']),
 ...['Angkat besi','Angkat berat','Judo','Karate','Taekwondo','Tinju','Gulat','Pencak silat – tanding','Wushu – sanda','Kickboxing','Muaythai','Sambo','Jujitsu','Kempo','Kurash','Mixed martial arts','Hapkido','Aikido','Dayung ringan (lightweight)','Balap kuda (joki)'].map(n=>[n,'kelas']),
 ...['Sepak bola','Futsal','Sepak bola pantai','Bola basket','Bola basket 3x3','Bola voli','Bola voli pantai','Bola tangan','Hoki lapangan','Hoki es','Rugby 7','Rugby 15','Sepak takraw','Bisbol','Sofbol','Kriket','Netball','Kabaddi','Floorball','Lacrosse','Ultimate frisbee','Polo'].map(n=>[n,'regu']),
 ...['Bulu tangkis','Tenis','Tenis meja','Soft tenis','Squash','Padel','Pickleball'].map(n=>[n,'raket']),
 ...['Senam artistik','Senam ritmik','Senam trampolin','Senam aerobik','Parkour','Loncat indah','Renang artistik','Seluncur indah','Dansa olahraga','Breaking','Binaraga','Wushu – taolu','Pencak silat – seni (TGR)','Karate – kata','Taekwondo – poomsae','Cheerleading'].map(n=>[n,'estetik']),
 ...['Panahan','Menembak','Golf','Biliar','Bowling','Petanque','Woodball','Gateball','Catur','Bridge','E-sport','Berkuda – ketangkasan','Layar','Balap motor','Balap mobil / karting','Olahraga dirgantara (paralayang, terjun payung)','Drum band / marching (olahraga)'].map(n=>[n,'presisi']),
 ...['Renang','Renang perairan terbuka','Polo air','Selam','Selancar','Ski air / wakeboard','Arung jeram','Perahu naga','Renang lifesaving'].map(n=>[n,'air']),
 ...['Para atletik','Para renang','Para bulu tangkis','Para tenis meja','Para angkat berat','Para panahan','Para bersepeda','Para judo','Para catur','Para menembak','Boccia','Goalball','Bola voli duduk','Bola basket kursi roda','Tenis kursi roda','Sepak bola CP / amputasi','Para dayung','Para kano','Para taekwondo','Para triatlon'].map(n=>[n,'para'])
];
const CMAP=new Map(CABOR.map(([n,k])=>[n.toLowerCase(),k]));
function katOf(s){s=tx(s).toLowerCase();if(!s)return 'lain';if(CMAP.has(s))return CMAP.get(s);const b=s.split(/\s+[–-]\s+/)[0];if(CMAP.has(b))return CMAP.get(b);const hit=CABOR.find(([n])=>n.toLowerCase().startsWith(b+' –')&&!/atletik|balap sepeda|pencak|wushu|karate|taekwondo/i.test(b));return hit?hit[1]:'lain'}
const katName=k=>(KAT.find(x=>x[0]===k)||KAT.at(-1))[1];

/* ================= ADIME assessment form ================= */
const SEX=[['P','Perempuan'],['L','Laki-laki']];
const FORM=[
 {t:'1. Identitas, klub & beban latihan',h:'Riwayat klien (CH-1) dan data latihan dari pelatih. Cabor yang belum ada di daftar bisa diketik lalu disimpan sebagai cabor baru klub.',f:[
  ['name','Nama / ID atlet','text'],['club','UKM','club'],['sport','Cabang olahraga','cabor'],['nomor','Nomor / posisi / kelas','text'],['sex','Jenis kelamin','sel',SEX],['dob','Tanggal lahir','date'],
  ['comp','Tingkat','sel',[['Klub','Klub'],['Daerah','Daerah'],['Nasional','Nasional'],['Internasional','Internasional']]],
  ['phase','Fase musim','sel',[['Off-season','Off-season'],['Pra-musim umum','Pra-musim umum'],['Pra-musim khusus','Pra-musim khusus'],['Kompetisi','Kompetisi'],['Transisi / cedera','Transisi / cedera'],['Perjalanan / Ramadan','Perjalanan / Ramadan']]],
  ['date','Tanggal asesmen','date'],['tr.sessions','Sesi latihan','num','/minggu'],['tr.dur','Durasi per sesi','num','menit'],
  ['tr.int','Beban latihan','sel',[['1','Ringan – teknik/skill'],['2','Sedang – ~1 jam/hari'],['3','Tinggi – 1–3 jam/hari'],['4','Sangat tinggi – >4 jam/hari']]],
  ['tr.eee','Energi latihan (EEE)','num','kkal/hari'],['tg.wlo','Target BB bawah','num','kg'],['tg.whi','Target BB atas','num','kg']],out:'o1'},
 {t:'2. Asupan makan (FH)',h:'Rata-rata food record 3 hari (2 hari latihan + 1 hari libur). Catatan makan kiriman atlet ada di menu Data masuk.',f:[
  ['in.ei','Energi','num','kkal'],['in.cho','Karbohidrat','num','g'],['in.pro','Protein','num','g'],['in.fat','Lemak','num','g'],['in.fluid','Cairan','num','L'],['in.supp','Catatan suplemen (rincian merek, dosis, frekuensi di menu Input nutrisionis)','text']],out:'o2'},
 {t:'3. Antropometri & komposisi tubuh (AD)',h:'Ukur pagi, setelah berkemih, pakaian minimal.',f:[
  ['an.ht','Tinggi badan','num','cm'],['an.wt','Berat badan hari ini','num','kg'],['an.wtPrev','Berat badan 4 minggu lalu','num','kg'],['an.bf','Lemak tubuh','num','%'],['an.ffm','FFM terukur (opsional)','num','kg'],
  ['an.bfOut','%lemak vs rentang cabor','sel',[['ok','Dalam rentang'],['slight','Sedikit di luar'],['far','Jauh di luar']]],['an.planned','Perubahan BB memang direncanakan','chk']],out:'o3'},
 {t:'4. Biokimia (BD)',h:'Feritin naik saat infeksi/inflamasi akut; ulang bila ada sakit dalam 2 minggu terakhir.',f:[
  ['lab.hb','Hemoglobin','num','g/dL'],['lab.ferr','Feritin','num','µg/L'],['lab.vitd','25(OH)D','num'],['lab.vunit','Satuan 25(OH)D','sel',[['nmol','nmol/L'],['ng','ng/mL']]],['lab.date','Tanggal lab','date'],['lab.hbLow','Hb di bawah nilai normal lab','chk']],out:'o4'},
 {t:'5. Hidrasi',h:'USG urine pagi pertama; timbang sebelum dan sesudah satu sesi latihan khas (bisa diambil dari uji keringat kiriman atlet).',f:[
  ['hy.usg','Berat jenis urine (USG)','num'],['hy.pre','BB sebelum sesi','num','kg'],['hy.post','BB sesudah sesi','num','kg'],['hy.drink','Cairan diminum saat sesi','num','L'],['hy.urine','Urine saat sesi','num','L'],['hy.dur','Durasi sesi','num','jam']],out:'o5'},
 {t:'6. Klinis & skrining REDs (PD)',h:'LEAF-Q untuk perempuan (berisiko bila ≥8); untuk laki-laki, libido rendah adalah butir LEAM-Q paling diskriminatif.',f:[
  ['cl.leafq','Skor LEAF-Q','num'],['cl.libido','Libido rendah (laki-laki)','chk'],['cl.oligo','Haid tidak teratur / oligomenore','chk'],['cl.gi','Keluhan GI kronis','chk'],['cl.ill','Sering sakit / infeksi berulang','chk'],['cl.fatigue','Kelelahan menetap, performa stagnan','chk'],
  ['cl.amen','Amenore ≥3 bulan','chk'],['cl.bsi','Riwayat cedera tulang stres','chk'],['cl.bmd','BMD rendah (DXA)','chk']],out:'o6'},
 {t:'7. Perilaku & lingkungan',h:'SCOFF skor 0–5; skor ≥2 perlu penilaian lanjut gangguan makan.',f:[
  ['bh.scoff','Skor SCOFF','num'],['bh.know','Pengetahuan gizi kurang','chk'],['bh.ready','Belum siap berubah','chk'],['bh.access','Akses/biaya makanan terbatas','chk'],['bh.cut','Praktik turun berat badan cepat','chk'],['bh.supp','Suplemen tanpa uji pihak ketiga','chk']],out:'o7'},
 {t:'Red flag tambahan',h:'Red flag otomatis menjadikan atlet Level 4 dan perlu rujukan dokter olahraga.',f:[
  ['rf.comp','Muntah, pencahar, diuretik, atau puasa ekstrem','chk'],['rf.hr','Denyut istirahat <40/menit bergejala, pingsan, hipotensi ortostatik','chk'],['rf.groupD','Memakai suplemen AIS Grup D / zat berisiko doping','chk'],['rf.menarche','Belum haid pada usia 15 tahun','chk'],['rf.dehyd','Dehidrasi ekstrem untuk turun kelas','chk']],out:'o8'}
];
const INTV=[['iv.goals','Tujuan SMART (maks. 3)'],['iv.nd','ND – rencana makan, makanan olahraga, suplemen'],['iv.ec','E/C – topik edukasi, metode konseling'],['iv.rc','RC – koordinasi dan rujukan']];
const fid=p=>'f-'+p.replace(/\./g,'-');
const BANK={
 A1:[['Asupan energi inadekuat (NI-1.2)','beban latihan tinggi tanpa penyesuaian asupan dan jadwal makan yang tidak teratur'],['Prediksi asupan energi suboptimal (NI-1.4)','rencana perjalanan kompetisi / camp dengan akses makanan terbatas']],
 A2:[['Asupan karbohidrat inadekuat (NI-5.8.1)','kepercayaan bahwa karbohidrat menaikkan berat badan'],['Asupan protein inadekuat (NI-5.7.1)','distribusi protein tidak merata antar waktu makan']],
 A3:[['Penurunan berat badan tidak diinginkan (NC-3.2)','asupan energi tidak mengimbangi peningkatan volume latihan'],['Kenaikan berat badan tidak diinginkan (NC-3.4)','asupan tidak disesuaikan saat volume latihan turun']],
 A4:[['Nilai lab terkait gizi berubah – status besi (NC-2.2)','asupan besi heme rendah dan kehilangan besi akibat latihan/haid'],['Asupan vitamin inadekuat – vitamin D (NI-5.9.1)','paparan matahari rendah dan asupan vitamin D kurang']],
 A5:[['Asupan cairan inadekuat (NI-3.1)','laju keringat tinggi di iklim panas tanpa strategi minum terencana']],
 A6:[['Asupan energi inadekuat (NI-1.2) dengan risiko REDs','ketersediaan energi rendah berkepanjangan'],['Pola makan tidak teratur/disordered (NB-1.5)','tekanan berat badan/estetika dalam cabor']],
 A7:[['Defisit pengetahuan gizi (NB-1.1)','belum pernah mendapat edukasi gizi olahraga'],['Asupan makanan/zat tidak aman (NB-3.1)','memakai suplemen tanpa uji pihak ketiga']]
};
const PK={
 1:{nd:['Rencana makan periodisasi standar cabor','Makanan olahraga sesuai sesi'],e:['Edukasi kelompok 1x per fase: piring atlet, hidrasi, recovery'],c:['Tidak perlu konseling khusus'],rc:['Laporan ringkas ke pelatih']},
 2:{nd:['Penyesuaian target spesifik (snack antar-sesi, recovery 1–1,2 g KH/kg/jam)','Strategi minum per sesi'],e:['Edukasi individu 1–2 sesi + materi tertulis'],c:['Wawancara motivasional singkat'],rc:['Info target ke pelatih & S&C']},
 3:{nd:['Rencana makan individual tertulis','Fortifikasi makanan','Suplemen medis (besi, vit D) atas instruksi dokter'],e:['Edukasi individu tiap kontak','Latih keterampilan: belanja, masak, makan di luar'],c:['Konseling terstruktur (CBT/MI)','Target SMART mingguan'],rc:['Rapat kasus dengan pelatih, dokter, psikolog']},
 4:{nd:['Rencana pemulihan energi: naikkan EI dan/atau turunkan EEE','Makan diawasi bila perlu'],e:['Edukasi keluarga/pendamping'],c:['Konseling bersama psikolog/psikiater bila gangguan makan'],rc:['Rujuk dokter olahraga','Modifikasi latihan sesuai REDs CAT2','Izin kembali berlatih dari dokter']}
};

/* ================= ADIME calculation ================= */
function calc(a){
 const g=p=>get(a,p),n=p=>num(g(p)),c={};
 const wt=n('an.wt'),ht=n('an.ht'),bf=n('an.bf');
 let ffm=n('an.ffm');if(ffm==null&&wt!=null&&bf!=null)ffm=wt*(1-bf/100);c.ffm=ffm;
 c.bmi=wt&&ht?wt/((ht/100)**2):null;
 c.age=null;if(g('dob')){const b=pd(g('dob')),t=new Date();c.age=t.getFullYear()-b.getFullYear()-((t.getMonth()<b.getMonth()||(t.getMonth()===b.getMonth()&&t.getDate()<b.getDate()))?1:0)}
 const ei=n('in.ei'),eee=n('tr.eee');c.ea=ei!=null&&eee!=null&&ffm?(ei-eee)/ffm:null;
 c.band=CHO[g('tr.int')||'2'];
 c.choKg=n('in.cho')!=null&&wt?n('in.cho')/wt:null;c.proKg=n('in.pro')!=null&&wt?n('in.pro')/wt:null;
 c.choPct=c.choKg!=null?c.choKg/c.band[0]*100:null;c.proPct=c.proKg!=null?c.proKg/1.4*100:null;
 c.fatPct=n('in.fat')!=null&&ei?n('in.fat')*9/ei*100:null;
 c.wchg=wt!=null&&n('an.wtPrev')?(wt-n('an.wtPrev'))/n('an.wtPrev')*100:null;
 const pre=n('hy.pre'),post=n('hy.post');
 c.sweatPct=pre&&post!=null?(pre-post)/pre*100:null;
 c.sweatRate=pre&&post!=null&&n('hy.dur')?((pre-post)+(n('hy.drink')||0)-(n('hy.urine')||0))/n('hy.dur'):null;
 const vd=n('lab.vitd');c.vitdN=vd==null?null:(g('lab.vunit')==='ng'?vd*2.5:vd);
 c.rmr=ffm?500+22*ffm:null;
 const s=[];
 s[0]=c.ea==null?null:c.ea>=40?0:c.ea>=30?1:c.ea>=25?2:3;
 const pc=[c.choPct,c.proPct].filter(v=>v!=null);const mp=pc.length?Math.min(...pc):null;
 s[1]=mp==null?null:mp>=90?0:mp>=75?1:mp>=50?2:3;
 if(c.wchg==null&&c.bmi==null)s[2]=null;else{const loss=c.wchg!=null&&c.wchg<0?-c.wchg:0;let v=loss>=10?3:loss>=5?2:loss>=2?1:0;if(g('an.planned')&&loss<5)v=0;const bo=g('an.bfOut');if(bo==='slight')v=Math.max(v,1);if(bo==='far')v=Math.max(v,2);if(c.bmi!=null&&c.bmi<17.5&&(c.age==null||c.age>=18))v=3;s[2]=v}
 const fe=n('lab.ferr');let b=null;if(fe!=null)b=fe>50?0:fe>=35?1:fe>=15?2:3;if(c.vitdN!=null){const v=c.vitdN>=75?0:c.vitdN>=50?1:c.vitdN>=30?2:3;b=Math.max(b??0,v)}if(g('lab.hbLow'))b=3;s[3]=b;
 const u=n('hy.usg');let h=null;if(u!=null)h=u<1.020?0:u<1.025?1:u<1.030?2:3;if(c.sweatPct!=null){const v=c.sweatPct<1?0:c.sweatPct<2?1:c.sweatPct<3?2:3;h=Math.max(h??0,v)}s[4]=h;
 c.screen=(g('sex')==='P'&&(n('cl.leafq')??0)>=8)||(g('sex')==='L'&&!!g('cl.libido'));
 const sec=['oligo','gi','ill','fatigue'].filter(k=>g('cl.'+k)).length,prim=['amen','bsi','bmd'].some(k=>g('cl.'+k));
 s[5]=prim?3:((c.screen&&sec>=1)||sec>=2)?2:(c.screen||sec===1)?1:0;
 const bc=['know','ready','access','cut','supp'].filter(k=>g('bh.'+k)).length;
 s[6]=(n('bh.scoff')??0)>=2||bc>=3?3:bc;
 c.s=s;c.total=s.reduce((t,v)=>t+(v??0),0);c.missing=s.map((v,i)=>v==null?DOM[i][0]:null).filter(Boolean);
 const rf=[];
 if(g('cl.amen'))rf.push('Amenore ≥3 bulan');if(g('rf.menarche'))rf.push('Belum haid pada usia 15 tahun');if(g('cl.bsi'))rf.push('Riwayat cedera tulang stres');
 if(g('lab.hbLow'))rf.push('Hb di bawah normal');if(fe!=null&&fe<15)rf.push('Feritin <15 µg/L');
 if(c.wchg!=null&&c.wchg<=-10)rf.push('BB turun ≥10%');if(c.bmi!=null&&c.bmi<17.5&&(c.age==null||c.age>=18))rf.push('IMT <17,5');
 if((n('bh.scoff')??0)>=2&&g('rf.comp'))rf.push('SCOFF ≥2 dengan perilaku kompensasi');else if(g('rf.comp'))rf.push('Perilaku kompensasi');
 if(g('rf.hr'))rf.push('Tanda kardiovaskular');if(g('rf.groupD'))rf.push('Suplemen Grup D / berisiko doping');if(g('rf.dehyd'))rf.push('Dehidrasi ekstrem untuk turun kelas');
 c.rf=rf;
 const c2=s.filter(v=>v===2).length;
 c.lA=(rf.length||s.includes(3)||c.total>=10)?4:(c2>=2||c.total>=6)?3:(c2===1||c.total>=3)?2:1;
 const act=(a.pes||[]).filter(p=>p.status==='aktif');
 c.lD=act.length?Math.max(...act.map(p=>+p.level||1)):(c.lA===1?1:null);
 c.lI=Math.max(act.length?c.lD:c.lA,rf.length?4:1);
 const rows=(a.me||[]).filter(r=>r.st);const pts={t:1,m:.5,s:0,w:-1};
 if(rows.length){const sum=rows.reduce((t,r)=>t+pts[r.st],0);c.mePct=sum/rows.length*100;const worse=rows.filter(r=>r.st==='w').length;
  c.lM=(c.mePct<30||get(a,'me2.newRF')||worse>=2)?4:(c.mePct<60||worse>=1)?3:c.mePct<90?2:1}else{c.mePct=null;c.lM=null}
 c.lv=Math.max(c.lA,c.lD||1,c.lI,c.lM||1);
 const base=get(a,'me2.date')||g('date')||today();c.next=addDays(base,LV[c.lv].w*7);
 return c;
}
function visitOf(a){const c=calc(a);return {d:get(a,'me2.date')||a.date||today(),wt:num(get(a,'an.wt')),bf:num(get(a,'an.bf')),ffm:c.ffm,ea:c.ea,cho:c.choKg,pro:c.proKg,ferr:num(get(a,'lab.ferr')),vitd:c.vitdN,usg:num(get(a,'hy.usg')),sw:c.sweatPct,leafq:num(get(a,'cl.leafq')),s:c.s,sc:c.total,a:c.lA,dd:c.lD,i:c.lI,m:c.lM,lv:c.lv}}

/* ================= ADIME completeness checks ================= */
const STP=[['A','Asesmen','asesmen'],['D','Diagnosis','diagnosis'],['I','Intervensi','intervensi'],['M','Monitoring','monitoring']];
const STL={ok:['✓','Lengkap'],warn:['!','Perlu dilengkapi'],miss:['✕','Wajib diperbaiki']};
const stN=k=>k==='M'?'M/E':k;
const CODE={'A-id':'Identitas belum lengkap','A-dom':'Domain asesmen belum terisi','D-none':'Belum ada PES aktif','D-inc':'PES belum lengkap P-E-S','D-max':'PES aktif lebih dari 3','D-unc':'Domain bermasalah tanpa PES','I-goal':'Tujuan SMART belum ditulis','I-plan':'Rencana ND/E-C/RC belum ditulis','I-pk':'Paket intervensi belum dijalankan','I-rf':'Red flag belum dirujuk','M-ind':'Belum ada indikator monitoring','M-st':'Indikator belum dinilai','M-vis':'Kunjungan belum disimpan','M-late':'Jadwal pantau terlewat'};
const pcol=p=>p>=100?1:p>=75?2:p>=50?3:4;
function adimeChecks(a){
 const c=calc(a),L=[],t=today(),add=(code,ok,sev,text,tab)=>L.push({code,step:code[0],ok:!!ok,sev,text,tab});
 const idm=[['name','nama'],['club','UKM'],['sport','cabor'],['sex','jenis kelamin'],['dob','tanggal lahir'],['phase','fase musim'],['date','tanggal asesmen']].filter(([p])=>!tx(get(a,p))).map(x=>x[1]);
 add('A-id',!idm.length,1,idm.length?'Identitas belum lengkap: '+idm.join(', '):'Identitas, klub dan fase musim terisi','asesmen');
 const mi=c.missing;
 add('A-dom',!mi.length,mi.length>=3?2:1,mi.length?'Domain belum terisi: '+mi.map(d=>d+' '+DOM.find(x=>x[0]===d)[1]).join(', '):'Ketujuh domain asesmen terisi','asesmen');
 const act=(a.pes||[]).filter(p=>p.status==='aktif');
 add('D-none',c.lA===1||act.length,2,act.length?`${act.length} PES aktif`:c.lA===1?'Level asesmen 1: tidak ada diagnosis gizi':`Level asesmen ${c.lA} tetapi belum ada PES aktif`,'diagnosis');
 if(act.length){const inc=act.filter(p=>!tx(p.p)||!tx(p.e)||!tx(p.s)).length;
  add('D-inc',!inc,1,inc?`${inc} PES belum lengkap (Problem, Etiologi, Tanda)`:'Setiap PES lengkap P-E-S','diagnosis');
  add('D-max',act.length<=3,1,act.length>3?`${act.length} PES aktif, anjuran maksimal 3`:'Jumlah PES aktif wajar (≤3)','diagnosis')}
 const unc=DOM.filter((d,i)=>c.s[i]>=2&&!act.some(p=>p.dom===d[0])).map(d=>d[0]);
 add('D-unc',!unc.length,1,unc.length?'Domain skor ≥2 belum punya PES: '+unc.join(', '):'Domain bermasalah sudah terdiagnosis','diagnosis');
 const goals=tx(get(a,'iv.goals'));
 add('I-goal',goals,c.lv>1?2:1,goals?'Tujuan SMART tertulis':'Tujuan SMART belum ditulis','intervensi');
 const mp=INTV.slice(1).filter(([p])=>!tx(get(a,p))).map(([,l])=>l.split(' –')[0]);
 add('I-plan',!mp.length,1,mp.length?'Rencana belum ditulis: '+mp.join(', '):'Rencana ND, E/C dan RC tertulis','intervensi');
 const pk=PK[c.lI],keys=['nd','e','c','rc'].flatMap(k=>pk[k].map((_,i)=>c.lI+k+i)),done=keys.filter(k=>a.done&&a.done[k]).length;
 add('I-pk',done>0,1,`Paket I-${c.lI}: ${done} dari ${keys.length} komponen dijalankan`,'intervensi');
 if(c.rf.length){const ok=/rujuk/i.test(get(a,'iv.rc')||'');add('I-rf',ok,2,ok?'Red flag sudah dirujuk ke dokter':'Ada red flag tetapi rujukan (RC) belum ditulis','intervensi')}
 const me=(a.me||[]).filter(r=>tx(r.ind));
 if(act.length||me.length)add('M-ind',me.length,2,me.length?`${me.length} indikator dipantau`:'Belum ada indikator untuk PES aktif','monitoring');
 if(me.length){const un=me.filter(r=>!r.st).length;add('M-st',!un,1,un?`${un} dari ${me.length} indikator belum dinilai`:'Semua indikator sudah dinilai','monitoring')}
 const lastV=(a.visits||[]).map(x=>x.d).sort().at(-1),vd=get(a,'me2.date')||a.date;
 add('M-vis',lastV&&(!vd||lastV>=vd),1,!lastV?'Belum ada kunjungan tersimpan ke riwayat':vd&&lastV<vd?`Kunjungan ${fmtS(vd)} belum disimpan ke riwayat`:`Kunjungan terakhir tersimpan ${fmtS(lastV)}`,'monitoring');
 const late=dayDiff(c.next,t);
 add('M-late',late<=0,late>7?2:1,late>0?`Jadwal pantau terlewat ${late} hari (${fmtS(c.next)})`:`Pantau berikutnya ${fmtS(c.next)}`,'monitoring');
 const open=L.filter(x=>!x.ok),st={};
 STP.forEach(([k])=>{const f=open.filter(x=>x.step===k);st[k]=f.some(x=>x.sev===2)?'miss':f.length?'warn':'ok'});
 const info={A:[`${7-mi.length}/7 domain`,`Skor ${c.total}/21 · Level A ${c.lA}`],
  D:[act.length?`${act.length} PES aktif`:c.lA===1?'Tidak perlu PES':'Belum ada PES',`Level D ${c.lD??'–'}`],
  I:[`Paket I-${c.lI}`,`${done}/${keys.length} komponen · ${goals?'tujuan ada':'tujuan belum'}`],
  M:[c.mePct!=null?`Capaian ${f1(c.mePct,0)}%`:me.length?'Belum dinilai':'Belum ada indikator',late>0?`terlewat ${late} hari`:`pantau ${fmtS(c.next)}`]};
 return {c,L,open,crit:open.filter(x=>x.sev===2).length,st,info,late,act,lastV,pct:L.filter(x=>x.ok).length/L.length*100};
}

/* ================= self-report forms (athlete / coach fill) ================= */
const FT={
 harian:{l:'Check-in harian',h:'Sekitar 1 menit. Isi setiap pagi setelah bangun dan berkemih.'},
 makan:{l:'Catatan makan',h:'Tulis apa yang dimakan dan diminum dalam satu hari, sejelas mungkin (jenis, porsi, cara masak).',f:[['d','Tanggal','date'],['dayType','Jenis hari','sel',['Latihan','Latihan ganda','Libur','Pertandingan','Perjalanan']],['b','Sarapan (jam, menu, porsi)','area'],['s1','Snack pagi','area'],['l','Makan siang','area'],['s2','Snack sore / sebelum latihan','area'],['tr','Makan & minum saat latihan','area'],['post','Setelah latihan','area'],['dn','Makan malam','area'],['s3','Snack malam','area'],['drink','Total minum','num','L'],['supp','Suplemen hari ini','text'],['note','Catatan','area']]},
 keringat:{l:'Uji keringat',h:'Timbang tanpa pakaian/handuk kering sebelum dan sesudah satu sesi latihan. Catat semua yang diminum dan urine selama sesi.',f:[['d','Tanggal','date'],['sess','Jenis sesi','text'],['pre','BB sebelum latihan','num','kg'],['post','BB sesudah latihan','num','kg'],['drink','Minum selama latihan','num','L'],['urine','Urine selama latihan','num','L'],['dur','Durasi latihan','num','jam'],['temp','Suhu lingkungan','num','°C'],['note','Catatan','area']]},
 mingguan:{l:'Laporan mingguan',h:'Ringkasan satu minggu latihan, kesehatan dan suplemen.',f:[['d','Tanggal (akhir minggu)','date'],['sess','Sesi latihan minggu ini','num','sesi'],['dur','Rata-rata durasi sesi','num','menit'],['load','Beban latihan','sel',['Ringan','Sedang','Berat','Sangat berat']],['comp','Pertandingan minggu ini','sel',['Tidak ada','1 laga','2–3 laga','Turnamen']],['cycle','Haid minggu ini','sel',['Ya','Tidak','Tidak relevan']],['cycleReg','Siklus haid 3 bulan terakhir','sel',['Teratur','Tidak teratur','Tidak haid ≥3 bulan','Tidak relevan']],['supp','Perubahan suplemen minggu ini (rincian di formulir Suplemen)','area'],['symp','Keluhan (sakit, cedera, GI, pusing)','area'],['plan','Kesulitan menjalankan rencana makan','area'],['note','Catatan untuk nutrisionis','area']]},
 suplemen:{l:'Suplemen',h:'Tulis semua suplemen yang dipakai sekarang: jenis, merek, dosis per kali minum dan berapa kali per minggu. Daftar terakhir otomatis terisi ulang, cukup ubah yang berubah.',f:[['d','Tanggal','date'],['note','Catatan','area']]},
 latihan:{l:'Program latihan',h:'Diisi pelatih tiap minggu. Dipakai nutrisionis untuk menyesuaikan target energi dan karbohidrat.',f:[['d','Minggu mulai','date'],['fase','Fase latihan','sel',['Persiapan umum','Persiapan khusus','Pra-kompetisi','Kompetisi','Transisi']],['sesi','Sesi per minggu','num','sesi'],['dur','Durasi rata-rata per sesi','num','menit'],['intens','Intensitas','sel',['Ringan','Sedang','Berat','Sangat berat']],['jenis','Komponen dominan','sel',['Ketahanan','Kekuatan','Kecepatan/power','Teknik-taktik','Campuran']],['ganda','Hari latihan ganda','num','hari'],['komp','Kompetisi berikutnya','date'],['target','Target berat / kelas','text'],['fokus','Fokus & catatan program','area']]},
 performa:{l:'Tes performa',h:'Hasil tes fisik atau teknik. Penurunan performa dibaca bersama data gizi.',f:[['d','Tanggal tes','date'],['tes','Nama tes (mis. Beep test, 1RM squat, sprint 30 m)','text'],['hasil','Hasil','num'],['unit','Satuan','text'],['banding','Dibanding tes sebelumnya','sel',['Meningkat','Sama','Menurun','Pertama kali']],['note','Catatan','area']]},
 observasi:{l:'Observasi pelatih',h:'Pengamatan pelatih tentang energi, performa dan kebiasaan makan atlet.',f:[['d','Tanggal','date'],['energi','Energi saat latihan','sel',['Sangat baik','Baik','Cukup','Kurang','Sangat kurang']],['perf','Performa','sel',['Meningkat','Stabil','Menurun']],['cedera','Cedera / nyeri','sel',['Tidak ada','Ringan','Sedang','Berat']],['makan','Kebiasaan makan/minum yang terlihat','area'],['note','Catatan untuk nutrisionis','area']]},
 tubuh:{l:'Data tubuh',h:'Ukur pagi hari setelah berkemih, sebelum makan.',f:[['d','Tanggal','date'],['ht','Tinggi badan','num','cm'],['wt','Berat badan','num','kg'],['bf','Lemak tubuh (bila diukur)','num','%'],['how','Cara ukur','sel',['Timbangan biasa','Timbangan BIA','Skinfold','DXA','Lainnya']],['note','Catatan','area']]}
};
const HF=[['wt','Berat badan pagi','kg'],['urine','Warna urine','skala 1–8'],['sleepH','Lama tidur','jam'],['sleepQ','Kualitas tidur','1–5'],['fatigue','Tingkat lelah','1–5'],['sore','Nyeri otot','1–5'],['mood','Mood','1–5'],['appetite','Nafsu makan','1–5'],['min','Latihan kemarin','menit'],['rpe','Rasa berat latihan (RPE)','1–10'],['meals','Jumlah makan','kali'],['fluid','Total minum','L'],['ill','Sakit / flu',''],['gi','Keluhan perut / GI',''],['inj','Nyeri tulang / cedera',''],['dizzy','Pusing / lemas',''],['period','Haid hari ini',''],['note','Catatan','']];
const typeOf=i=>i.t||'harian';
function fieldsOf(i){const t=typeOf(i);return t==='harian'?HF.map(([k,l,u])=>[k,l,u]):FT[t].f.filter(f=>f[0]!=='d').map(([k,l,,u])=>[k,l,typeof u==='string'?u:''])}
function showVal(i,k){const v=i[k];if(v===true)return 'Ya';if(v===false)return 'Tidak';if(v==null||v==='')return '';if(k==='period')return v==='ya'?'Ya':v==='tidak'?'Tidak':'Tidak relevan';if(typeof v==='number')return f1(v,Number.isInteger(v)?0:k==='usg'?3:1);return String(v)}
function filled(i){if(typeOf(i)==='suplemen'){const r=i.rows||[];return [r.filter(x=>x.jenis&&tx(x.merk)&&x.dosis!==''&&x.dosis!=null&&x.frek!==''&&x.frek!=null).length,r.length]}const f=fieldsOf(i).filter(([k])=>!['ill','gi','inj','dizzy'].includes(k));const n=f.filter(([k])=>showVal(i,k)!=='').length;return [n,f.length]}
function itemFlags(i){const F=[],t=typeOf(i);
 if(t==='harian'){const w=wellOf(i);if(num(i.urine)>=6)F.push([3,'Urine pekat (warna '+i.urine+')']);else if(num(i.urine)>=5)F.push([2,'Urine agak pekat']);if(w!=null&&w<50)F.push([3,'Wellness '+f1(w,0)+'%']);if(num(i.sleepH)!=null&&num(i.sleepH)<=5)F.push([2,'Tidur ≤5 jam']);if(i.ill)F.push([2,'Sakit/flu']);if(i.gi)F.push([2,'Keluhan GI']);if(i.inj)F.push([3,'Nyeri tulang/cedera']);if(i.dizzy)F.push([3,'Pusing/lemas']);if(num(i.rpe)>=9)F.push([2,'RPE '+i.rpe])}
 if(t==='keringat'){const s=sweatOf(i);if(s.pct!=null){F.push([s.pct>=3?3:s.pct>=2?2:1,'Kehilangan BB '+f1(s.pct)+'%']);if(s.rate!=null)F.push([1,'Laju keringat '+f1(s.rate,2)+' L/jam'])}}
 if(t==='mingguan'){if(i.cycleReg==='Tidak haid ≥3 bulan')F.push([4,'Tidak haid ≥3 bulan']);else if(i.cycleReg==='Tidak teratur')F.push([3,'Siklus haid tidak teratur']);if(tx(i.symp))F.push([2,'Ada keluhan']);if(tx(i.supp))F.push([1,'Memakai suplemen'])}
 if(t==='suplemen'){const r=i.rows||[];if(!r.length)F.push([1,'Tidak memakai suplemen']);r.forEach(x=>{const c=SUPM.get(x.jenis);if(c&&c[2]==='D')F.push([4,'Grup D: '+c[1]])});const nc=r.filter(x=>!['Informed Sport / Choice','NSF Certified for Sport','Sertifikasi pihak ketiga lain'].includes(x.sert)).length;if(nc)F.push([2,nc+' produk tanpa sertifikasi pihak ketiga']);const inc=r.filter(x=>!tx(x.merk)||x.dosis===''||x.frek==='').length;if(inc)F.push([2,inc+' baris belum lengkap'])}
 if(t==='latihan'){if(i.intens==='Sangat berat')F.push([2,'Intensitas sangat berat']);if(i.komp&&dayDiff(today(),i.komp)>=0&&dayDiff(today(),i.komp)<=21)F.push([2,'Kompetisi '+dayDiff(today(),i.komp)+' hari lagi'])}
 if(t==='performa'&&i.banding==='Menurun')F.push([3,'Performa menurun']);
 if(t==='observasi'){if(/Kurang/.test(i.energi||''))F.push([3,'Energi '+i.energi.toLowerCase()]);if(i.perf==='Menurun')F.push([3,'Performa menurun']);if(['Sedang','Berat'].includes(i.cedera))F.push([3,'Cedera '+i.cedera.toLowerCase()])}
 if(t==='makan'){const slots=['b','l','dn'].filter(k=>!tx(i[k])).length;if(slots)F.push([2,slots+' makan utama kosong']);if(num(i.drink)!=null&&num(i.drink)<2)F.push([2,'Minum <2 L'])}
 return F}
function sweatOf(i){const pre=num(i.pre),post=num(i.post),dur=num(i.dur);return {pct:pre&&post!=null?(pre-post)/pre*100:null,rate:pre&&post!=null&&dur?((pre-post)+(num(i.drink)||0)-(num(i.urine)||0))/dur:null}}

/* ================= check-in analytics ================= */
const WELL=[['sleepQ','Kualitas tidur',false],['fatigue','Kesegaran',true],['sore','Bebas nyeri otot',true],['mood','Mood',false],['appetite','Nafsu makan',false]];
const wellOf=i=>{const v=WELL.map(([k,,inv])=>{const x=num(i[k]);return x==null?null:(inv?6-x:x)}).filter(x=>x!=null);return v.length?(v.reduce((a,b)=>a+b,0)/v.length-1)/4*100:null};
const sortCk=items=>(items||[]).filter(i=>typeOf(i)==='harian').sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
function ckStats(a,items){
 const it=sortCk(items),t=today(),st={};
 const inDays=n=>it.filter(i=>dayDiff(i.d,t)<n&&dayDiff(i.d,t)>=0);
 st.last=it.at(-1)||null;st.n7=inDays(7).length;st.n14=inDays(14).length;st.comp14=st.n14/14*100;
 const w7=inDays(7).map(wellOf).filter(x=>x!=null);st.well7=w7.length?w7.reduce((x,y)=>x+y,0)/w7.length:null;
 st.urine7=avg(inDays(7).map(i=>num(i.urine)));st.sleep7=avg(inDays(7).map(i=>num(i.sleepH)));
 const wts=it.filter(i=>num(i.wt)!=null);st.wtLast=wts.at(-1)?num(wts.at(-1).wt):null;
 const w28=wts.filter(i=>dayDiff(i.d,t)<=28&&dayDiff(i.d,t)>=21);st.wt28=w28.length?num(w28[0].wt):(wts.length>1?num(wts[0].wt):null);
 st.dwt=st.wtLast!=null&&st.wt28?(st.wtLast-st.wt28)/st.wt28*100:null;
 const ld=d=>{const x=it.find(i=>i.d===d);return x&&num(x.min)!=null&&num(x.rpe)!=null?num(x.min)*num(x.rpe):0};
 const l7=[...Array(7)].map((_,k)=>ld(addDays(t,-k))),l28=[...Array(28)].map((_,k)=>ld(addDays(t,-k)));
 st.load7=l7.reduce((x,y)=>x+y,0);const ch=l28.reduce((x,y)=>x+y,0)/4;st.acwr=ch>0&&st.load7>0?st.load7/ch:null;
 const m=st.load7/7,sd=Math.sqrt(l7.reduce((x,y)=>x+(y-m)**2,0)/7);st.mono=sd>0?m/sd:null;
 const sig=[];
 if(wts.length>=4){const l=num(wts.at(-1).wt),prev=wts.slice(-8,-1).map(i=>num(i.wt));const mm=prev.reduce((x,y)=>x+y,0)/prev.length;const chg=(l-mm)/mm*100;if(chg<=-2)sig.push([3,`BB turun ${f1(-chg)}% vs rata-rata 7 hari`]);}
 const l3=it.slice(-3);if(l3.filter(i=>num(i.urine)>=5).length>=2)sig.push([2,'Urine pekat (warna ≥5) di 2 dari 3 check-in terakhir']);
 if(l3.length===3&&l3.every(i=>{const w=wellOf(i);return w!=null&&w<50}))sig.push([3,'Wellness <50% tiga check-in berturut-turut']);
 if(st.acwr!=null&&st.acwr>1.5)sig.push([3,`Lonjakan beban latihan (ACWR ${f1(st.acwr,2)})`]);
 const r3=it.filter(i=>dayDiff(i.d,t)<=3);if(r3.some(i=>i.ill))sig.push([2,'Melaporkan sakit/flu']);if(r3.some(i=>i.gi))sig.push([2,'Melaporkan keluhan GI']);if(r3.some(i=>i.inj))sig.push([3,'Melaporkan nyeri tulang/cedera']);
 if(!st.last)sig.push([2,'Belum ada check-in']);else if(dayDiff(st.last.d,t)>=3)sig.push([2,`Tidak check-in ${dayDiff(st.last.d,t)} hari`]);
 if(get(a,'sex')==='P'&&it.length&&dayDiff(it[0].d,t)>=35){const per=it.filter(i=>i.period==='ya'&&dayDiff(i.d,t)<=35);if(!per.length)sig.push([3,'Tidak ada catatan haid dalam 35 hari'])}
 st.sig=sig.sort((x,y)=>y[0]-x[0]);
 return st;
}

/* ================= sample data ================= */
function genSamples(){
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const t=today(),mk=(o)=>Object.assign({pes:[],me:[],me2:{},iv:{},done:{},visits:[],rf:{},bh:{scoff:0},cl:{},rev:{},sample:true},o);
 const K=[{id:'klub-rajawali',name:'Klub Rajawali (contoh)',kota:'Jakarta',cabor:['Lari 24 jam'],sample:true},{id:'klub-samudra',name:'Klub Samudra (contoh)',kota:'Surabaya',cabor:[],sample:true}];
 const R='klub-rajawali',SM='klub-samudra';
 const recs=[
  mk({id:'contoh-rina',club:R,name:'Rina (contoh)',sex:'P',dob:'2004-03-12',sport:'Atletik – lari jarak jauh',nomor:'10.000 m',comp:'Nasional',phase:'Pra-musim khusus',date:t,tr:{sessions:10,dur:95,int:'3',eee:900},tg:{wlo:49,whi:51},
   in:{ei:2150,cho:260,pro:78,fat:60,fluid:2.2},an:{ht:162,wt:48.5,wtPrev:50.3,bf:16,bfOut:'ok'},lab:{hb:12.6,ferr:22,vitd:58,vunit:'nmol'},hy:{usg:1.024,pre:48.9,post:47.8,drink:0.4,urine:0,dur:1.5},cl:{leafq:10,oligo:true,fatigue:true},
   pes:[{p:'Nilai lab terkait gizi berubah – status besi (NC-2.2)',e:'asupan besi heme rendah dan kehilangan besi akibat latihan volume tinggi serta haid',s:'Feritin 22 µg/L, kelelahan menetap',level:3,status:'aktif',dom:'A4'},{p:'Asupan energi inadekuat (NI-1.2) dengan risiko REDs',e:'dua sesi per hari tanpa snack antar-sesi',s:'EA 30,7 kcal/kg FFM, BB turun 3,6%/4 mgg, LEAF-Q 10',level:3,status:'aktif',dom:'A6'},{p:'Asupan cairan inadekuat (NI-3.1)',e:'tidak membawa botol minum saat latihan jalan raya',s:'USG 1,024; kehilangan BB 2,2% per sesi',level:3,status:'aktif',dom:'A5'}],
   iv:{goals:'1) EA ≥40 kcal/kg FFM dalam 4 minggu (2 snack 300 kkal antar-sesi).\n2) Feritin >35 µg/L dalam 12 minggu.\n3) Kehilangan BB per sesi <2%.',nd:'Snack pasca sesi pagi: roti + susu cokelat 400 mL. Besi oral sesuai resep dokter.',ec:'Konseling MI 2 minggu sekali.',rc:'Rujuk dokter olahraga untuk evaluasi REDs dan terapi besi.'},
   me:[{ind:'EA (kcal/kg FFM/hari)',b:'30,7',t:'≥40',n:'',st:''},{ind:'Feritin (µg/L)',b:'22',t:'>35',n:'',st:''}],
   visits:[{d:addDays(t,-84),wt:50.6,bf:17,ffm:42,ea:38.2,cho:6.1,pro:1.6,ferr:34,vitd:66,usg:1.018,leafq:6,s:[1,0,0,1,0,1,1],sc:4,a:2,dd:2,i:2,m:null,lv:2},{d:addDays(t,-42),wt:50.3,bf:16.5,ffm:42,ea:34.1,cho:5.7,pro:1.6,ferr:28,vitd:60,usg:1.021,leafq:8,s:[1,1,0,2,1,1,1],sc:7,a:3,dd:3,i:3,m:3,lv:3},{d:t,wt:48.5,bf:16,ffm:40.7,ea:30.7,cho:5.4,pro:1.6,ferr:22,vitd:58,usg:1.024,leafq:10,s:[1,1,1,2,2,2,0],sc:9,a:3,dd:3,i:3,m:null,lv:3}]}),
  mk({id:'contoh-bima',club:R,name:'Bima (contoh)',sex:'L',dob:'2001-07-30',sport:'Bulu tangkis',nomor:'Tunggal putra',comp:'Internasional',phase:'Kompetisi',date:addDays(t,-15),tr:{sessions:9,dur:120,int:'3',eee:850},tg:{wlo:69,whi:71},
   in:{ei:3300,cho:430,pro:130,fat:95,fluid:3.5},an:{ht:176,wt:70,wtPrev:70.4,bf:11,bfOut:'ok'},lab:{hb:15.1,ferr:85,vitd:30,vunit:'ng'},hy:{usg:1.017,pre:70.2,post:69.3,drink:1,urine:0.2,dur:2},
   iv:{goals:'Pertahankan EA ≥40 dan recovery antar-laga.',nd:'Menu hari laga teruji; recovery 1–1,2 g KH/kg/jam.',ec:'Edukasi makan saat perjalanan.',rc:'Laporan ringkas ke pelatih.'},done:{'1nd0':true,'1e0':true},
   me:[{ind:'Kehilangan BB per sesi (%)',b:'1,3',t:'<1',n:'0,8',st:'t'}],me2:{date:addDays(t,-15)},
   visits:[{d:addDays(t,-99),wt:70.8,bf:12,ffm:62.3,ea:41,cho:6.3,pro:1.9,ferr:80,vitd:72,usg:1.019,s:[0,0,0,1,1,0,0],sc:2,a:1,dd:1,i:1,m:null,lv:1},{d:addDays(t,-15),wt:70,bf:11,ffm:62.3,ea:39.3,cho:6.1,pro:1.9,ferr:85,vitd:75,usg:1.017,s:[1,0,0,0,1,0,0],sc:2,a:1,dd:1,i:1,m:1,lv:1}]}),
  mk({id:'contoh-sari',club:SM,name:'Sari (contoh)',sex:'P',dob:'2006-11-02',sport:'Angkat besi',nomor:'Kelas 59 kg',comp:'Nasional',phase:'Kompetisi',date:addDays(t,-6),tr:{sessions:8,dur:110,int:'2',eee:600},tg:{wlo:58,whi:59},
   in:{ei:2000,cho:250,pro:120,fat:55,fluid:2.5},an:{ht:156,wt:59.6,wtPrev:61.2,bf:20,bfOut:'ok',planned:true},lab:{hb:13.4,ferr:41,vitd:48,vunit:'nmol'},hy:{usg:1.026,pre:60,post:59.4,drink:0.6,urine:0,dur:1.8},cl:{leafq:5},bh:{scoff:0,cut:true},
   pes:[{p:'Asupan cairan inadekuat (NI-3.1)',e:'membatasi minum menjelang penimbangan',s:'USG 1,026',level:3,status:'aktif',dom:'A5'}],
   iv:{goals:'Turun ke 59 kg secara bertahap (≤0,5 kg/minggu) tanpa dehidrasi akut.',nd:'Defisit 300 kkal/hari, protein 2,0 g/kg.',ec:'Edukasi bahaya dehidrasi akut.',rc:'Koordinasi pelatih soal jadwal penimbangan.'},done:{'3nd0':true,'3c1':true},
   me:[{ind:'BB (kg)',b:'61,2',t:'59',n:'59,6',st:'m'},{ind:'USG',b:'1,028',t:'<1,020',n:'1,026',st:'m'}],me2:{date:addDays(t,-6)},
   visits:[{d:addDays(t,-48),wt:61.2,bf:21,ffm:48.3,ea:33,cho:4.3,pro:1.9,ferr:44,vitd:50,usg:1.028,leafq:4,s:[1,1,0,1,2,0,1],sc:6,a:3,dd:3,i:3,m:null,lv:3},{d:addDays(t,-6),wt:59.6,bf:20,ffm:47.7,ea:29.4,cho:4.2,pro:2,ferr:41,vitd:48,usg:1.026,leafq:5,s:[2,1,0,2,2,0,1],sc:8,a:3,dd:3,i:3,m:3,lv:3}]})
 ];
 const V=(d,wt,bf,ffm,ea,cho,pro,ferr,vitd,usg,leafq,s,lv)=>({d:addDays(t,d),wt,bf,ffm,ea,cho,pro,ferr,vitd,usg,leafq,s,sc:s.reduce((x,y)=>x+y,0),a:lv,dd:lv,i:lv,m:null,lv});
 recs.push(
  mk({id:'contoh-dimas',club:R,name:'Dimas (contoh)',sex:'L',dob:'2003-05-21',sport:'Sepak bola',nomor:'Gelandang',comp:'Nasional',phase:'Kompetisi',date:addDays(t,-9),tr:{sessions:7,dur:100,int:'3',eee:750},tg:{wlo:67,whi:69},
   in:{ei:2900,cho:340,pro:125,fat:100,fluid:3},an:{ht:174,wt:68,wtPrev:68.5,bf:12,bfOut:'ok'},lab:{hb:15,ferr:60,vitd:70,vunit:'nmol'},hy:{usg:1.022,pre:68.3,post:67.3,drink:1,urine:0,dur:1.6},bh:{scoff:0,know:true},
   pes:[{p:'Asupan karbohidrat inadekuat (NI-5.8.1)',e:'kepercayaan bahwa nasi membuat berat badan naik',s:'KH 5,0 g/kg (target 6–10)',level:2,status:'aktif',dom:'A2'}],
   iv:{goals:'Naikkan KH ke ≥6 g/kg pada hari latihan berat dan H-1 pertandingan.',nd:'Tambah 1 porsi nasi/roti di makan siang dan malam; snack KH sebelum latihan.',ec:'Edukasi kelompok tim: fuel for the work required.',rc:'Info pelatih fisik.'},me2:{date:addDays(t,-9)},
   visits:[V(-60,68.6,12.5,60,37.8,5.3,1.8,62,68,1.021,null,[1,1,0,1,1,0,1],2),V(-9,68,12,59.8,35.9,5,1.8,60,70,1.022,null,[1,1,0,1,1,0,1],2)]}),
  mk({id:'contoh-ayu',club:SM,name:'Ayu (contoh)',sex:'P',dob:'2005-08-14',sport:'Renang',nomor:'200 m gaya bebas',comp:'Nasional',phase:'Pra-musim umum',date:addDays(t,-12),tr:{sessions:11,dur:130,int:'4',eee:1100},tg:{wlo:59,whi:61},
   in:{ei:3000,cho:420,pro:105,fat:80,fluid:2.8},an:{ht:168,wt:60,wtPrev:60.3,bf:20,bfOut:'ok'},lab:{hb:13.2,ferr:55,vitd:55,vunit:'nmol'},hy:{usg:1.015,pre:60.2,post:59.8,drink:.5,urine:0,dur:2},cl:{leafq:6},bh:{scoff:0},
   pes:[{p:'Asupan vitamin inadekuat – vitamin D (NI-5.9.1)',e:'latihan di kolam indoor pagi dan sore, paparan matahari rendah',s:'25(OH)D 55 nmol/L',level:2,status:'aktif',dom:'A4'}],
   iv:{goals:'25(OH)D ≥75 nmol/L dalam 12 minggu.',nd:'Ikan berlemak 2x/minggu, susu fortifikasi; suplemen vit D atas arahan dokter.',ec:'Edukasi sumber vitamin D.',rc:'Konsultasi dokter tim.'},done:{'2nd0':true},me:[{ind:'25(OH)D (nmol/L)',b:'55',t:'≥75',n:'',st:''}],me2:{date:addDays(t,-12)},
   visits:[V(-75,60.4,20.5,48,38.5,6.8,1.7,58,48,1.016,5,[1,1,0,2,0,0,0],2),V(-12,60,20,48,39.6,7,1.75,55,55,1.015,6,[1,1,0,1,0,0,0],2)]}),
  mk({id:'contoh-fajar',club:R,name:'Fajar (contoh)',sex:'L',dob:'2002-01-09',sport:'Pencak silat – tanding',nomor:'Kelas C',comp:'Nasional',phase:'Kompetisi',date:addDays(t,-4),tr:{sessions:9,dur:110,int:'3',eee:700},tg:{wlo:63,whi:64},
   in:{ei:2300,cho:210,pro:110,fat:60,fluid:2},an:{ht:168,wt:63.8,wtPrev:66.5,bf:10,bfOut:'ok',planned:true},lab:{hb:15.4,ferr:70,vitd:80,vunit:'nmol'},hy:{usg:1.027,pre:64,post:62.9,drink:.3,urine:0,dur:1.8},bh:{scoff:0,cut:true,supp:true},
   pes:[{p:'Asupan energi inadekuat (NI-1.2)',e:'diet ketat menjelang penimbangan kelas',s:'EA 27,9 kcal/kg FFM, BB turun 4,1%/4 mgg',level:3,status:'aktif',dom:'A1'},{p:'Asupan cairan inadekuat (NI-3.1)',e:'membatasi minum untuk mengejar berat kelas',s:'',level:3,status:'aktif',dom:'A5'}],
   iv:{goals:'Capai berat kelas dengan penurunan ≤1%/minggu tanpa dehidrasi akut; USG <1,020.',nd:'Defisit moderat 300–400 kkal; KH tetap ≥4 g/kg hari latihan.',ec:'',rc:''},me2:{date:addDays(t,-4)},
   visits:[V(-38,66.5,11,59.2,33,4,1.8,72,78,1.023,null,[1,1,0,0,1,0,1],2)]}),
  mk({id:'contoh-nadia',club:SM,name:'Nadia (contoh)',sex:'P',dob:'2008-02-27',sport:'Senam ritmik',nomor:'Individu all-around',comp:'Nasional',phase:'Pra-musim khusus',date:addDays(t,-2),tr:{sessions:12,dur:150,int:'3',eee:650},tg:{wlo:45,whi:47},
   in:{ei:1500,cho:190,pro:70,fat:40,fluid:1.6},an:{ht:160,wt:45,wtPrev:46.8,bf:15,bfOut:'ok'},lab:{hb:12.4,ferr:28,vitd:60,vunit:'nmol'},hy:{usg:1.019,pre:45.3,post:44.9,drink:.4,urine:0,dur:2.5},cl:{leafq:13,amen:true,fatigue:true},bh:{scoff:1,know:true},
   pes:[{p:'Asupan energi inadekuat (NI-1.2) dengan risiko REDs',e:'tekanan estetika dan pembatasan makan',s:'EA 22,2 kcal/kg FFM, amenore 4 bulan, LEAF-Q 13',level:4,status:'aktif',dom:'A6'},{p:'Nilai lab terkait gizi berubah – status besi (NC-2.2)',e:'asupan daging rendah',s:'Feritin 28 µg/L',level:3,status:'aktif',dom:'A4'}],
   iv:{goals:'Pulihkan EA ≥45 kcal/kg FFM; kembali haid; feritin >35.',nd:'Tambah 500 kkal/hari bertahap; 3 makan + 3 snack.',ec:'Konseling bersama psikolog; edukasi orang tua.',rc:'Rujuk dokter olahraga (REDs CAT2), modifikasi latihan.'},done:{'4nd0':true,'4rc0':true},me:[{ind:'EA (kcal/kg FFM/hari)',b:'22,2',t:'≥45',n:'',st:''}],me2:{date:addDays(t,-2)},
   visits:[V(-56,46.8,16,39.3,27,4.5,1.6,34,62,1.018,10,[2,1,1,2,0,2,1],3),V(-2,45,15,38.3,22.2,4.2,1.6,28,60,1.019,13,[3,1,1,2,0,3,1],4)]}),
  mk({id:'contoh-rizky',club:R,name:'Rizky (contoh)',sex:'L',dob:'1999-10-03',sport:'Balap sepeda – jalan raya',nomor:'Road race',comp:'Internasional',phase:'Pra-musim khusus',date:addDays(t,-20),tr:{sessions:10,dur:200,int:'4',eee:1500},tg:{wlo:68,whi:70},
   in:{ei:4600,cho:720,pro:140,fat:120,fluid:5},an:{ht:178,wt:69,wtPrev:69.2,bf:9,bfOut:'ok'},lab:{hb:15.8,ferr:75,vitd:85,vunit:'nmol'},hy:{usg:1.016,pre:69.5,post:68.6,drink:1.6,urine:0,dur:3},bh:{scoff:0},
   iv:{goals:'Pertahankan KH 8–12 g/kg; latih 90 g KH/jam saat latihan panjang.',nd:'Gel + minuman olahraga teruji.',ec:'Edukasi kelompok.',rc:'Laporan pelatih.'},done:{'1nd0':true,'1nd1':true,'1e0':true,'1rc0':true},me:[{ind:'KH saat latihan (g/jam)',b:'60',t:'90',n:'90',st:'t'}],me2:{date:addDays(t,-20)},
   visits:[V(-90,69.6,9.5,63,47,9.8,2,72,80,1.017,null,[0,0,0,0,1,0,0],1),V(-20,69,9,62.8,49.4,10.4,2,75,85,1.016,null,[0,0,0,0,1,0,0],1)]})
 );
 const C={};
 const mkC=(w0,w1,base,skip,sex,period,ush=0)=>{const arr=[];for(let k=41;k>=0;k--){if(rnd()<skip&&k>0)continue;const d=addDays(t,-k),p=(41-k)/41,wt=w0+(w1-w0)*p+(rnd()-.5)*.5;const tired=base+(rnd()-.5)*1.6;
  arr.push({id:uid()+k,d,by:'atlet',ts:+pd(d)+7*36e5+Math.round(rnd()*36e5),wt:+wt.toFixed(1),urine:Math.max(1,Math.min(8,Math.round(3+(rnd()-.4)*3+ush))),sleepH:+(6+rnd()*2.5).toFixed(1),sleepQ:Math.max(1,Math.min(5,Math.round(4-tired/2+rnd()))),fatigue:Math.max(1,Math.min(5,Math.round(tired))),sore:Math.max(1,Math.min(5,Math.round(tired-.5+rnd()))),mood:Math.max(1,Math.min(5,Math.round(5-tired/1.6+rnd()*.8))),appetite:Math.max(1,Math.min(5,Math.round(4.2-tired/2.2+rnd()))),meals:Math.round(3+rnd()*2),fluid:+(2+rnd()*1.5).toFixed(1),min:Math.round(60+rnd()*90),rpe:Math.round(5+rnd()*3),ill:rnd()<.03,gi:rnd()<.05,inj:false,period:sex==='P'?(period&&((41-k)%28<5)?'ya':'tidak'):'',note:''})}return arr};
 C['contoh-rina']=mkC(50.4,48.3,3.4,.12,'P',false);
 C['contoh-bima']=mkC(70.3,70,2.3,.1,'L',false);
 C['contoh-sari']=mkC(61.3,59.4,2.8,.25,'P',true,1.2);
 C['contoh-dimas']=mkC(68.5,68,2.9,.15,'L',false,.6);
 C['contoh-ayu']=mkC(60.3,60,2.7,.1,'P',true);
 C['contoh-fajar']=mkC(66.4,63.7,3.4,.1,'L',false,1.6);
 C['contoh-nadia']=mkC(46.9,44.9,3.9,.2,'P',false);
 C['contoh-rizky']=mkC(69.3,69,2.5,.05,'L',false);
 const ts=(d,h)=>+pd(addDays(t,d))+h*36e5;
 C['contoh-rina'].push({id:'s-rina-k',t:'keringat',d:addDays(t,-2),by:'atlet',ts:ts(-2,10),sess:'Tempo 15 km jalan raya',pre:49.1,post:47.9,drink:.35,urine:0,dur:1.4,temp:31,note:'Lupa bawa botol kedua.'},
  {id:'s-rina-m',t:'makan',d:addDays(t,-1),by:'atlet',ts:ts(-1,21),dayType:'Latihan ganda',b:'05.30 roti tawar 2 lembar + selai, teh manis',s1:'',l:'12.30 nasi 1 centong, ayam goreng 1 potong, sayur bayam',s2:'15.30 pisang 1',tr:'air putih 500 mL',post:'',dn:'19.00 nasi 1 centong, tempe 2 potong, sup sayur',s3:'',drink:1.8,supp:'Tablet besi 1x',note:'Tidak sempat makan setelah sesi pagi.'});
 C['contoh-fajar'].push({id:'s-fajar-w',t:'mingguan',d:addDays(t,-3),by:'atlet',ts:ts(-3,20),sess:9,dur:110,load:'Berat',comp:'Tidak ada',cycle:'Tidak relevan',cycleReg:'Tidak relevan',supp:'Pembakar lemak (merek tidak jelas), 2 kapsul/hari',symp:'Pusing saat latihan sore',plan:'Sulit makan karena harus turun 1,5 kg sebelum penimbangan',note:''},
  {id:'s-fajar-t',t:'tubuh',d:addDays(t,-1),by:'pelatih',ts:ts(-1,7),ht:168,wt:63.4,bf:'',how:'Timbangan biasa',note:'Ditimbang pelatih sebelum latihan.'});
 C['contoh-nadia'].push({id:'s-nadia-m',t:'makan',d:addDays(t,-1),by:'atlet',ts:ts(-1,20),dayType:'Latihan',b:'Oat 3 sdm + air',s1:'',l:'Salad sayur, telur rebus 1',s2:'Apel 1',tr:'Air putih',post:'',dn:'Sup bening',s3:'',drink:1.4,supp:'',note:''});
 C['contoh-bima'].push({id:'s-bima-w',t:'mingguan',d:addDays(t,-6),by:'atlet',ts:ts(-6,19),sess:9,dur:120,load:'Berat',comp:'Turnamen',cycle:'Tidak relevan',cycleReg:'Tidak relevan',supp:'Minuman elektrolit saat laga',symp:'',plan:'Makan di hotel kurang karbohidrat saat sarapan',note:'Turnamen 4 hari.'});
 const sup=(jenis,merk,dosis,unit,frek,waktu,sert,sumber,tujuan)=>({id:uid(),jenis,merk,dosis,unit,frek,waktu,sert,sumber,tujuan:tujuan||''});
 const RA=id=>recs.find(r=>r.id===id);
 RA('contoh-rina').supp=[sup('besi','Ferro-Contoh','60','mg','4','Pagi','BPOM saja','Resep nutrisionis/dokter','Feritin rendah'),sup('cho','Gel Contoh','25','g','3','Saat latihan','Informed Sport / Choice','Resep nutrisionis/dokter','Long run')];
 RA('contoh-dimas').supp=[sup('kreatin','Kreatin Contoh','5','g','7','Setelah latihan','Informed Sport / Choice','Resep nutrisionis/dokter','Kekuatan'),sup('protein','Whey Contoh','30','g','5','Setelah latihan','NSF Certified for Sport','Resep nutrisionis/dokter','')];
 RA('contoh-bima').supp=[sup('elektrolit','Oralit Contoh','1','sachet','4','Saat latihan','BPOM saja','Resep nutrisionis/dokter','Laga')];
 C['contoh-rina'].push({id:'s-rina-s',t:'suplemen',d:addDays(t,-3),by:'atlet',ts:ts(-3,19),rows:[sup('besi','Ferro-Contoh','60','mg','4','Pagi','BPOM saja','Resep nutrisionis/dokter'),sup('cho','Gel Contoh','25','g','3','Saat latihan','Informed Sport / Choice','Resep nutrisionis/dokter'),sup('kafein','Kopi kapsul Contoh','200','mg','3','Sebelum latihan','Tidak ada / tidak tahu','Inisiatif sendiri','Fokus')],note:''},
  {id:'s-rina-l',t:'latihan',d:addDays(t,-4),by:'pelatih',ts:ts(-4,18),fase:'Pra-kompetisi',sesi:11,dur:100,intens:'Sangat berat',jenis:'Ketahanan',ganda:3,komp:addDays(t,16),target:'',fokus:'Blok volume terakhir sebelum kejuaraan nasional.'},
  {id:'s-rina-o',t:'observasi',d:addDays(t,-1),by:'pelatih',ts:ts(-1,18),energi:'Kurang',perf:'Menurun',cedera:'Ringan',makan:'Sering tidak membawa bekal setelah latihan pagi.',note:'Tempo run melambat 10 detik/km.'},
  {id:'s-rina-p',t:'performa',d:addDays(t,-6),by:'pelatih',ts:ts(-6,17),tes:'Time trial 5 km',hasil:17.9,unit:'menit',banding:'Menurun',note:'Sebelumnya 17,4 menit.'});
 C['contoh-fajar'].push({id:'s-fajar-s',t:'suplemen',d:addDays(t,-2),by:'atlet',ts:ts(-2,20),rows:[sup('burner','Slim-X (tanpa merek jelas)','2','kapsul','14','Pagi','Tidak ada / tidak tahu','Inisiatif sendiri','Turun berat'),sup('kafein','Pre-shot Contoh','300','mg','5','Sebelum latihan','Tidak ada / tidak tahu','Saran pelatih','')],note:'Dibeli online.'},
  {id:'s-fajar-l',t:'latihan',d:addDays(t,-5),by:'pelatih',ts:ts(-5,18),fase:'Kompetisi',sesi:9,dur:110,intens:'Berat',jenis:'Teknik-taktik',ganda:2,komp:addDays(t,9),target:'Kelas 60 kg',fokus:'Sparring dan simulasi pertandingan.'});
 C['contoh-dimas'].push({id:'s-dimas-l',t:'latihan',d:addDays(t,-3),by:'pelatih',ts:ts(-3,18),fase:'Persiapan khusus',sesi:6,dur:90,intens:'Sedang',jenis:'Campuran',ganda:0,komp:'',target:'',fokus:'Small-sided games.'},{id:'s-dimas-p',t:'performa',d:addDays(t,-10),by:'pelatih',ts:ts(-10,17),tes:'Yo-Yo IR1',hasil:1880,unit:'m',banding:'Meningkat',note:''});
 recs.find(r=>r.id==='contoh-bima').rev={'s-bima-w':{st:'dibaca',at:ts(-5,9),by:'Nutrisionis',note:'Terima kasih. Untuk sarapan hotel, tambah roti dan buah 2 porsi; bawa oat instan dari rumah.'}};
 const M=[{id:'km1',ath:'contoh-rina',club:R,rec:'energi',text:'Setuju. Minggu ini volume masih tinggi, jadi snack setelah sesi pagi wajib saya awasi.',stance:'setuju',role:'Pelatih',name:'Pelatih contoh',byId:'contoh-pelatih',at:ts(-1,20)},{id:'km2',ath:'contoh-rina',club:R,rec:'_kesimpulan',text:'Penurunan performa sejalan dengan EA rendah dan feritin. Prioritaskan energi dan besi sebelum menambah volume.',stance:'',role:'Nutrisionis/Dietisien',name:'Nutrisionis contoh',byId:'contoh-gizi',at:ts(0,8)}];
 return {recs,C,K,M};
}
function newRec(name,club){return {id:uid(),uid:null,club:club||'',name:name||'Atlet baru',date:today(),tr:{int:'2'},lab:{vunit:'nmol'},an:{bfOut:'ok'},pes:[],me:[],me2:{},iv:{},done:{},visits:[],rf:{},bh:{},cl:{},rev:{}}}
