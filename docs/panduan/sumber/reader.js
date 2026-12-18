const bureauItem=document.querySelector("#bureau li:first-child span"),bureauText=bureauItem.innerHTML;const bureauLast=document.querySelector("#bureau li:last-child span"),bureauTail=bureauLast.innerHTML;
const el=id=>document.getElementById(id),q=el("q"),r=el("r"),book=el("book"),dlg=document.querySelector("dialog"),pic=dlg.querySelector('img');
const steps=Array.from(book.querySelectorAll(".step"));
const all=Array.from(book.children);
const terms=new Map(steps.map(s=>[s,s.textContent.toLowerCase()]));
function filter(){
 const words=q.value.toLowerCase().trim().split(/\s+/);
 const group=r.value,active=group||q.value.trim();
 const limited=group==="Pengurus UKM";bureauItem.innerHTML=limited?"Pilih UKM yang ditugaskan kepada Anda. Gambar ini adalah contoh tampilan jadwal dari akun Biro Kemahasiswaan.":bureauText;bureauLast.innerHTML=limited?"Konfirmasikan jadwal kepada pelatih sebelum membagikannya kepada anggota.":bureauTail;
 if(!active){all.forEach(s=>{s.hidden=false;book.append(s)});}
 else {
 all.forEach(s=>s.hidden=true);
 const order=group?paths[group].map(el):steps;
 for(const s of order){ if(words.every(w=>terms.get(s).includes(w))){s.hidden=false;book.append(s)} }
 el('bantuan').hidden=false;book.append(el('bantuan'));
 }
 el('status').textContent=steps.filter(s=>!s.hidden).length+' topik';
}
function update(){filter();window.scrollTo(0,0)}
q.oninput=r.onchange=update;
function clearFilters(){q.value=r.value="";update()}
el('reset').onclick=clearFilters;
document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{
 const dest=el(a.hash.slice(1));if(dest.hidden)clearFilters();
});
document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{
 pic.src=b.firstChild.src;pic.alt=b.firstChild.alt;pic.classList.remove('big');dlg.showModal();dlg.scrollTo(0,0);
});
pic.onclick=()=>pic.classList.toggle('big');
dlg.querySelector('button').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};filter();
