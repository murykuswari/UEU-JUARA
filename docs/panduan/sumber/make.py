from pathlib import Path
import json, re, base64, zipfile,html
from playwright.sync_api import sync_playwright
import fitz
from functools import cache
OUT=Path('..')
OUT.mkdir(exist_ok=True,parents=True)
@cache
def uri(path):
 p=Path(path)
 return 'data:'+{'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[p.suffix]+';base64,'+base64.b64encode(p.read_bytes()).decode()
def fmt(s):
 return re.sub(r'\*\*(.*?)\*\*',r'<strong>\1</strong>',html.escape(s))
pages={}
for l in (Path('pages').read_text()+'\n'+Path('extra.pages').read_text()).replace('Masuk dengan akun kampus','Masuk ke ESA JUARA').splitlines():
 if not l.strip():continue
 if l.count('|')==3:
  k,group,title,route=l.split('|')
  lines=[]
  pages[k]=(group,title,route,lines)
 else:lines.append(fmt(l))
for k,p in pages.items():assert len(p[-1]) in (5,6),(k,len(p[-1]))
ids=list(pages)[:-3]
ids[ids.index('msend'):ids.index('msend')]=['mood','screen']
ids.insert(ids.index('coach'),'officebio')
roles=list(dict.fromkeys(pages[k][0] for k in ids if pages[k][0] not in ('Umum','Staf')))
descriptions=['Lengkapi profil dan asesmen, catat latihan, lalu baca umpan balik.','Susun jadwal UKM dan catat pengamatan setelah latihan.','Tinjau kiriman, catat ADIME dan bagikan program gizi.','Tinjau hasil mental, catat sesi dan kirim pesan kepada atlet.','Periksa kesiapan fisik, nilai keluhan dan sampaikan arahan.','Cek anggota dan jadwal pada UKM yang ditugaskan.','Pantau keanggotaan dan rencana latihan seluruh UKM.','Telusuri profil, prestasi dan jadwal lintas UKM.','Cocokkan NIM dan data studi atlet di semua UKM.','Tinjau indikator kesehatan, kelola UKM dan unduh laporan.','Kelola seluruh fungsi Admin serta persetujuan dan penugasan akun.']
assert len(roles)==len(descriptions)
paths={}
for i,r in enumerate(roles):
 common=['login','phone']
 if i==0: p=['signup']+common+ids[ids.index('bio'):ids.index('team')]
 else:
  p=(['team'] if i<9 else [])+common+['staffbio' if i<5 else 'officebio','photo']
  if i<5:p+=['coach']
  p+=[k for k in ids if pages[k][0]==r]
  if i==10:p+=[k for k in ids if pages[k][0]=='Admin']
  if i in (9,10):p+=['plan','off']
  if i==1:p+=['program']
  if 5<=i<=8 and i!=6:p+=['bureau']
 paths[r]=p+['demo']
print(len(ids),roles,flush=True)
faq=[
('Saya tidak bisa masuk.','Pastikan Anda membuka alamat server dari pengelola. Gunakan email dan kata sandi ESA JUARA. Staf harus menunggu persetujuan. Jika lupa kata sandi, hubungi pengelola sistem. Versi ini belum menyediakan pemulihan mandiri atau kode OTP.'),
('Kelengkapan saya masih di bawah 5/5.','Buka Kuesioner. Periksa profil, kontak dan studi, serta asesmen gizi. Untuk mental, kirim check-in, mood dan skrining. Untuk risiko cedera, simpan riwayat, wellness dan keluhan mingguan. Pastikan tiap formulir sudah dikirim hingga muncul konfirmasi.'),
('Atlet atau jadwal tidak terlihat.','Periksa peran, filter UKM dan minggu. Cari dengan NIM jika tersedia. Tunggu semua perubahan tersimpan, lalu muat ulang. Jika tetap kosong, konfirmasikan penugasan kepada admin utama atau jadwal kepada pelatih.'),
('Perubahan saya belum muncul di akun lain.','Tunggu sampai proses penyimpanan selesai. Bila muncul pesan gagal, periksa koneksi dan status akun sebelum mencoba lagi. Di akun penerima, muat ulang halaman. Demo lokal menyimpan data hanya pada peramban yang digunakan.'),
('Apakah pelatih menerima pesan klinis?','Pada versi server yang diuji, sebagian data asesmen dan pesan pendamping tidak tampil di akun pelatih. Konfirmasikan arahan latihan yang penting melalui saluran resmi dan pastikan diterima. Bagikan hanya informasi yang diperlukan dan diizinkan.'),
('Kapan saya perlu bantuan langsung?','Jika muncul tanda bahaya, kondisi memburuk atau Anda merasa tidak aman, segera hubungi tenaga profesional atau layanan darurat setempat. Skor aplikasi membantu pemantauan. Keputusan klinis memerlukan pemeriksaan tenaga berwenang.')]
logo=uri('../../../logo-ueu.png')
css=Path('style.css').read_text().replace('FONTDATA',uri('../../../jakarta.woff2')).replace('HERODATA',uri('../../../sprint.webp'))
def render(role=None):
 keys=paths[role] if role else ids
 title='Panduan '+(role or 'pengguna')
 prefix=['sampul']+([] if role else ['peran'])+['daftar']
 seq=prefix+keys+['bantuan']
 num={k:str(i+1).zfill(2) for i,k in enumerate(seq)}
 def sheet(k,label,body,cls=''):
  return f'''<section id="{k}" class="sheet {cls}"><header><img alt="Universitas Esa Unggul" src="{logo}"><span>{label}</span></header><main>{body}</main><footer><b>ESA <em>JUARA</em></b><a href="#daftar">Daftar isi</a>{'' if role else '<a href="#peran">Peran</a>'}<a href="#bantuan">Bantuan</a><span>{num[k]} / {len(seq)}</span></footer></section>'''
 intro=descriptions[roles.index(role)] if role else 'Dari pendaftaran atlet hingga evaluasi latihan dan pengelolaan akses.'
 first='daftar' if role else 'peran'
 out=[sheet('sampul','Panduan bergambar  /  Versi multiakun',f'''
 <div class="hero"><small>UNIVERSITAS ESA UNGGUL</small><h1>ESA <i>JUARA</i></h1></div>
 <div class="covertext"><div class="tag">PANDUAN PENGGUNA</div><h2>{role or 'Panduan semua peran'}</h2><p>{intro}</p>
 <a class="cta" href="#{first}">{'Mulai membaca' if role else 'Pilih peran Anda'} &nbsp; →</a>
 <div class="stats"><div><b>{len(keys)}</b>tangkapan layar</div><div><b>{len(keys)}</b>contoh penggunaan</div><div><b>{len(seq)}</b>halaman</div></div>
 <aside><strong>Sebelum mulai</strong><br>Gunakan alamat server resmi dari pengelola kampus. Gambar diambil dari aplikasi dengan akun simulasi. Nama, foto ilustrasi dan jawaban hanya contoh. Ikuti format tanggal di perangkat Anda.</aside>
 </div>''','cover')]
 if not role:
  directory=''.join(f'<a href="#{k}"><b>{r}</b><span>{desc}</span><strong>{num[k]} →</strong></a>' for r,desc in zip(roles,descriptions) for k in [next(j for j in keys if pages[j][0]==r)])
  out.append(sheet('peran','Mulai di sini',f'''<h2>Pilih peran Anda</h2>
  <p>Tekan nama peran untuk membuka tugas utamanya. Untuk akun baru, ikuti tautan pendaftaran di bawah ini.</p>
  <nav><a href="#login">Masuk</a><a href="#signup">Daftar atlet</a><a href="#team">Ajukan akun staf</a><a href="#demo">Demo lokal</a></nav>
  <div class="directory">{directory}</div><aside>Sepuluh peran tersedia di dasbor. <strong>Admin utama</strong> memakai akun Admin khusus yang dibuat saat server disiapkan. Hanya akun ini yang dapat mengatur peran pengguna.</aside>'''))
 toc=''
 links=keys+['bantuan']
 count=(len(links)+1)//2 if len(links)>16 else len(links)
 for pos in range(0,len(links),count):
  toc+='<div>'+''.join(f'<a href="#{k}"><b>{num[k]}</b><span>{pages[k][1] if k!="bantuan" else "Bantuan dan keamanan"}</span></a>' for k in links[pos:pos+count])+'</div>'
 out.append(sheet('daftar',role or 'Semua peran',f'''<h2>Daftar isi</h2><p>Pilih judul untuk langsung membuka langkahnya. Gunakan tautan di bawah tiap halaman untuk kembali ke daftar ini.</p><div class="toc {"short" if role else ""}">{toc}</div>'''))
 for k in keys:
  g,t,route,l=pages[k]
  label=g if not role else role
  if role and g!=role: label+=' &nbsp; / &nbsp; '+('Contoh tampilan '+g if g not in ['Umum','Staf'] else g)
  if k=='bureau' and role and role!='Biro Kemahasiswaan':
   l=['Pilih UKM sesuai cakupan akses. Gambar memperlihatkan contoh dari akun Biro Kemahasiswaan. Pastikan nama UKM dan minggu sudah tepat.',l[1],'Konfirmasikan perubahan kepada pelatih sebelum menginformasikan jadwal kepada anggota.', 'UKM Renang memiliki tiga sesi di kolam kampus. Periksa hari dan waktu sesi sebelum memberi tahu anggota.',l[-1]]
  if k=='login' and role in ('Admin','Admin utama'):
   l=l[:2]+[('Gunakan akun khusus yang dibuat saat server disiapkan. Pastikan menu <strong>Kelola akses</strong> muncul.' if role=='Admin utama' else 'Admin utama menetapkan peran <strong>Admin</strong> pada akun Anda. Setelah peran diubah, masuk kembali dan periksa cakupan UKM.')]+['Gambar menampilkan formulir yang sama untuk seluruh pengguna. Masukkan email Anda sendiri dan jaga kerahasiaan kata sandi.', 'Periksa nama dan peran. Jika akses tidak sesuai, hubungi pengelola sistem.']
  instructions=''.join('<li><span>'+s+'</span></li>' for s in l[:-2])
  out.append(sheet(k,label,f'''<h2>{t}</h2><div class="route">{fmt(route)}</div>
  <div class="walk"><figure><button title="Perbesar gambar" aria-label="Perbesar tangkapan layar {t}"><img src="{uri('img/'+k+'.jpg')}" alt="{t} di ESA JUARA"></button></figure><ol>{instructions}</ol></div>
  <div class="notes"><aside><small>CONTOH</small>{l[-2]}</aside><aside><small>PERLU DIPERIKSA</small>{l[-1]}</aside></div>''','step '+('portrait' if k in ['photo','grant','change','phone'] else '')+(' dense' if len(l)>5 else '')))
 out.append(sheet('bantuan','Bantuan', '<h2>Bantuan dan keamanan</h2><div class="faq">'+''.join(f'<article><strong>{t}</strong>{d}</article>' for t,d in faq)+'</div><aside><strong>Jaga kerahasiaan</strong> &nbsp; Gunakan akun sendiri dan keluar setelah selesai. Jangan mengirimkan kata sandi, jawaban asesmen atau foto identitas melalui grup umum.</aside><p class="version">Acuan tampilan · ESA JUARA  /  UEU-JUARA  /  72c5be2</p>'))
 opts=''.join(f'<option>{r}</option>' for r in roles)
 controls=f'''<div class="tools"><a href="#sampul">ESA <i>JUARA</i></a><select aria-label="Pilih peran" id="r"><option value="">Semua peran</option>{opts}</select><input aria-label="Cari panduan" type="search" id="q" placeholder="Cari langkah atau menu…"><button id="reset">Atur ulang</button><span id="status" aria-live="polite"></span></div>
 <dialog><button>Tutup ×</button><img alt="Tampilan diperbesar"></dialog>''' if not role else ''
 return f'<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ESA JUARA · {title}</title><style>{css}</style><body>{controls}<div id="book">'+''.join(out)+'</div>'+('' if role else '<script>const paths='+json.dumps(paths)+';'+Path('reader.js').read_text()+'</script>')+'</body></html>',seq
