// Inspect visible text on solid backgrounds. Photos and gradients need visual review.
() => {
  const canvas = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
  const colors = new Map(), backgrounds = new Map(), failures = new Map();
  let checked = 0;
  function rgb(value) {
    if (!colors.has(value)) {
      canvas.clearRect(0,0,1,1);
      canvas.fillStyle = value;
      canvas.fillRect(0,0,1,1);
      colors.set(value, [...canvas.getImageData(0,0,1,1).data]);
    }
    return colors.get(value);
  }
  const blend = (fg,bg,opacity=1) => fg.slice(0,3).map((v,i)=>bg[i]+(v-bg[i])*fg[3]*opacity/255);
  function background(el) {
    if (!el) return [255,255,255];
    if (!backgrounds.has(el)) {
      const style = getComputedStyle(el), color = rgb(style.backgroundColor);
      const base = color[3]===255 ? color : background(el.parentElement);
      const result = style.backgroundImage!=='none' && !el.matches('.ckfoot') ? null
        : base && blend(color,base);
      backgrounds.set(el,result);
    }
    return backgrounds.get(el);
  }
  function luminance(c) {
    return c.slice(0,3).reduce((sum,v,i)=>{
      v /= 255;
      return sum + [0.2126,0.7152,0.0722][i]*(v<=0.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    },0);
  }
  const hex = c => c.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  function check(el, style, sample, bg) {
    if (!bg || !sample) return;
    const color = rgb(el.tagName==='text'?style.fill:style.color);
    const fg = blend(color,bg,Number(style.opacity));
    const a=luminance(fg), b=luminance(bg);
    const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    checked++;
    // Use the normal-text AA threshold even for headings.
    if (ratio>=4.5) return;
    const pair = hex(fg)+'/'+hex(bg);
    if (!failures.has(pair)) {
      const selector = [el.parentElement,el].map(node=>node.localName+(node.id?'#'+node.id:node.classList.length?'.'+[...node.classList].join('.'):'')).join(' ');
      failures.set(pair, [pair, +ratio.toFixed(2), selector, sample.trim().slice(0,35)]);
    }
  }
  for (const el of document.querySelectorAll('body *')) {
    if (!el.getClientRects().length || el.closest('.sr,.toast:not(.on),[hidden]') ||
        !el.checkVisibility({visibilityProperty:true,opacityProperty:true})) continue;
    const css=getComputedStyle(el);
    const text=[...el.childNodes].find(n=>n.nodeType===3 && n.nodeValue.trim())?.nodeValue;
    check(el,css,text || (el.matches('select,input,textarea') && el.value),background(el));
    if (el.matches('input[placeholder],textarea[placeholder]'))
      check(el,getComputedStyle(el,'::placeholder'),el.placeholder,background(el));
    if (el.matches('[data-l]') && getComputedStyle(el,'::before').content!=='none')
      check(el,getComputedStyle(el,'::before'),el.dataset.l,background(el));
  }
  return {checked, failures:[...failures.values()]};
}
