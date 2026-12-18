'use strict';
// The circle is a preview. Export a square for cards and round avatars.

async function openCrop(file){
  const profile=S.edit;
  if(!profile?.p)return;
  if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024**2)){
    toast('Pilih JPG, PNG, atau WebP maksimal 8 MB.');return;
  }
  try{
    const url=file?(await shrink(file,960,true)).data:profile.k.sourcePhoto||photoUrl(profile.p);
    const img=await loadImg(url);
    if(!img||S.edit!==profile)throw Error();
    const init=file?{}:JSON.parse(profile.k.cropParams||'{}');
    const dialog=$('photoEditor');
    dialog.innerHTML=`<div class="panelHead"><h2 id="cropTitle">Atur foto profil</h2><button id="cancelCrop" class="toolKey" aria-label="Tutup">${esaIcon('x')}</button></div>
    <p>Geser foto agar wajah berada di tengah lingkaran.</p>
    <div class="cropViewport"><canvas id="cropCanvas" width="520" height="520" tabindex="0" aria-label="Geser foto dengan jari, mouse atau tombol panah"></canvas></div>
    <label class="cropZoom">Perbesar <input type="range" id="zoomPhoto" min="1" max="4" step="0.01" value="${Number(init.z)||1}"><output id="zoomLabel"></output></label>
    <div class="cropActions"><button id="rotatePhoto">Putar 90°</button><button id="resetPhoto">Atur ulang</button><button class="pri" id="applyPhoto">Gunakan foto</button></div>`;
    const canvas=$('cropCanvas'),ctx=canvas.getContext('2d');
    const state={x:0,y:0,z:1,turn:0,...init};

    function draw(){
      const swap=state.turn%2,w=swap?img.height:img.width,h=swap?img.width:img.height;
      const scale=520/Math.min(w,h)*state.z;
      const clamp=(v,m)=>Math.min(m,Math.max(-m,v));
      state.x=clamp(state.x,Math.max(0,(w*scale-520)/2));
      state.y=clamp(state.y,Math.max(0,(h*scale-520)/2));
      ctx.fillStyle='#fff';ctx.fillRect(0,0,520,520);
      ctx.save();ctx.translate(260+state.x,260+state.y);ctx.rotate(state.turn*Math.PI/2);ctx.scale(scale,scale);
      ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore();
      $('zoomPhoto').value=state.z;$('zoomLabel').textContent=Math.round(state.z*100)+'%';
    }
    let drag;
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,state.x,state.y]};
    canvas.onpointermove=e=>{
      if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
      const ratio=520/canvas.clientWidth;
      state.x=drag[2]+(e.clientX-drag[0])*ratio;state.y=drag[3]+(e.clientY-drag[1])*ratio;draw();
    };
    canvas.onlostpointercapture=()=>drag=null;
    canvas.onkeydown=e=>{
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(d){e.preventDefault();state.x+=d[0]*8;state.y+=d[1]*8;draw()}
    };
    $('zoomPhoto').oninput=e=>{
      const z=+e.target.value;
      state.x*=z/state.z;state.y*=z/state.z;state.z=z;draw();
    };
    $('rotatePhoto').onclick=()=>{const {x,y}=state;state.x=-y;state.y=x;state.turn=(state.turn+1)%4;draw()};
    $('resetPhoto').onclick=()=>{Object.assign(state,{x:0,y:0,z:1,turn:0});draw()};
    $('cancelCrop').onclick=()=>dialog.close();
    $('applyPhoto').onclick=()=>{
      profile.p.photo=canvas.toDataURL('image/jpeg',.89);
      profile.k.sourcePhoto=url;profile.k.cropParams=JSON.stringify(state);
      dialog.close();render();toast('Komposisi diterapkan. Simpan profil untuk menyelesaikan.');
    };
    dialog.onclose=()=>{dialog.innerHTML=''};
    dialog.showModal();draw();
  }catch{toast('Foto gagal dibaca. Pilih berkas gambar lain.')}
}
document.addEventListener('click',e=>{
  if(e.target.closest('#adjustPhoto'))openCrop();
  if(e.target.closest('#removePhoto')&&S.edit?.p){
    S.edit.p.photo='';delete S.edit.k.sourcePhoto;delete S.edit.k.cropParams;render();
  }
});
