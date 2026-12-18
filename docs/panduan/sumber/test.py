import shutil
from make import *
from zipfile import ZipFile
def validate(data,seq):
 doc=fitz.open(stream=data,filetype='pdf')
 assert len(doc)==len(seq)
 for k,p in zip(seq,doc):
  for a in p.get_links():
   assert a.get('page',-1)>=0 and seq[a['page']]==a['nameddest'],(k,a)
  if k in pages:
   assert len(p.get_images())>=2,k
   assert 'PERLU DIPERIKSA' in p.get_text()
validate((OUT/'Panduan-ESA-JUARA.pdf').read_bytes(),['sampul','peran','daftar']+ids+['bantuan'])
with ZipFile(OUT/'ESA-JUARA-per-peran.zip') as z:
 assert z.testzip() is None and len(z.namelist())==len(roles)
 for name,r in zip(z.namelist(),roles):
  validate(z.read(name),['sampul','daftar']+paths[r]+['bantuan'])
 print('PDFs ok',len(z.namelist())+1)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 t=b.new_page(viewport={'width':375,'height':804})
 t.set_default_timeout(4000)
 t.on("pageerror",lambda e:print("ERROR",e))
 t.set_content((OUT/'Panduan-ESA-JUARA.html').read_text(),timeout=45000)
 t.evaluate("document.fonts.ready")
 for w in [320,375,768,900,1400]:
  t.set_viewport_size(dict(width=w,height=820))
  assert t.evaluate('document.documentElement.scrollWidth') <= w, w
 t.set_viewport_size(dict(width=375,height=804))
 for r in roles:
  t.select_option("#r",label=r)
  assert t.locator('.step:visible').evaluate_all('l=>l.map(e=>e.id)')==paths[r]
 t.select_option('#r',label='Atlet')
 t.fill('#q','wellness')
 assert t.locator('#wellness').is_visible()
 t.click('#wellness figure button')
 assert t.locator('dialog').is_visible()
 t.click('dialog img')
 t.click('dialog button')
 t.click('#reset')
 t.click('.cta')
 t.locator('#peran nav a[href="#signup"]').click()
 t.wait_for_timeout(300)
 assert t.url.endswith('#signup')
 print(t.locator('#signup').bounding_box(),t.url[:30])
 b.close()
