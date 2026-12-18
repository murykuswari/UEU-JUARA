import shutil
from make import *
def check(s):
 return '''() => [...document.querySelectorAll('.sheet')].flatMap(e=>{
 const gap=e.querySelector('footer').getBoundingClientRect().top-e.querySelector('main').getBoundingClientRect().bottom;
 if(gap<12) {'''+s+''';return [[e.id,Math.round(gap)]]}return [];})'''
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 t=b.new_page()
 t.emulate_media(media='print')
 with zipfile.ZipFile(OUT/'ESA-JUARA-per-peran.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
  for r in [None]+roles:
   content,seq=render(r)
   if not r:(OUT/'Panduan-ESA-JUARA.html').write_text(content)
   t.set_content(content,timeout=60000)
   t.evaluate('document.fonts.ready')
   assert t.evaluate('Array.from(document.images).every(x=>!x.src||x.naturalWidth>0)')
   gaps=t.evaluate(check('e.classList.add("compact")'))
   if gaps: print('compact',gaps,flush=True)
   gaps=t.evaluate(check(''))
   if gaps: print('need fix',gaps,flush=True)
   raw=t.pdf(prefer_css_page_size=True,print_background=True,tagged=True)
   doc=fitz.open(stream=raw,filetype='pdf')
   print(r,doc.page_count,len(seq),sum(len(p.get_links()) for p in doc),flush=True)
   assert len(doc)==len(seq)
   title={'sampul':'ESA JUARA','daftar':'Daftar isi','peran':'Pilih peran Anda','bantuan':'Bantuan dan keamanan'}
   toc=[]
   prev=''
   for i,k in enumerate(seq,1):
    if k in title:toc.append([1,title[k],i])
    else:
     g=pages[k][0]
     if not r and g!=prev:
      toc.append([1,g,i]);prev=g
     toc.append([1 if r else 2,pages[k][1],i])
   doc.set_toc(toc)
   doc.set_metadata({'title':'ESA JUARA · Panduan '+(r or 'semua peran'),'subject':'Panduan bergambar penggunaan dasbor ESA JUARA'})
   f='Panduan-ESA-JUARA'+('-'+r.replace('/','-').replace(' ','-') if r else '')+'.pdf'
   data=doc.tobytes(garbage=3,deflate=True)
   if not r or r=='Atlet':(OUT/f).write_bytes(data)
   if r:z.writestr(f,data)
   doc.close()
 b.close()
