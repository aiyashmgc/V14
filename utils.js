// ===== utils.js (shared) =====

// UUID v4 generator
function generateUUID(){
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c=>{
    const r = Math.random()*16|0, v = c==='x'? r : (r&0x3|0x8);
    return v.toString(16);
  });
}

// Debounce
function debounce(fn, wait){
  let t; return (...args)=>{ clearTimeout(t); t = setTimeout(()=>fn.apply(this,args), wait); };
}

// Date helpers (dd/mm/yyyy)
function parseDateDMY(str){
  if(!str) return null;
  const [dd,mm,yyyy] = str.split('/').map(n=>parseInt(n,10));
  if(!dd||!mm||!yyyy) return null;
  return new Date(yyyy, mm-1, dd);
}
function formatDateDMY(date){
  if(!(date instanceof Date)) return '';
  const dd = String(date.getDate()).padStart(2,'0');
  const mm = String(date.getMonth()+1).padStart(2,'0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}
function toISODate(dmy){
  const d = parseDateDMY(dmy);
  if(!d) return '';
  const tzless = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  return tzless.toISOString().slice(0,10);
}
function fromISODate(iso){
  if(!iso) return '';
  const d = new Date(iso);
  return formatDateDMY(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
}
function monthLabel(date){
  return date.toLocaleString(undefined, { month:'long', year:'numeric' });
}

// diff days
function diffDays(a,b){
  const A = Date.UTC(a.getFullYear(),a.getMonth(),a.getDate());
  const B = Date.UTC(b.getFullYear(),b.getMonth(),b.getDate());
  return Math.floor((B-A)/(1000*60*60*24));
}
function addDays(d, n){ const x = new Date(d); x.setDate(x.getDate()+n); return x; }

// Download page as image
function downloadPageAsImage(filename='download.png'){
  html2canvas(document.body, { scrollY: -window.scrollY }).then(canvas=>{
    canvas.toBlob(blob=>{
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  });
}

// Build month span segments across a range (minDate, totalDays)
function buildMonthSegments(minDate, totalDays){
  const segments = [];
  let startIdx = 0;
  let startMonth = addDays(minDate, 0);
  for(let i=0; i<totalDays; i++){
    const d = addDays(minDate, i);
    if(i===0){ startMonth = d; }
    const next = addDays(minDate, i+1);
    const changed = next.getMonth() !== d.getMonth() || i===totalDays-1;
    if(changed){
      const endIdx = (i===totalDays-1) ? i : i;
      const len = endIdx - startIdx + 1;
      const label = monthLabel(startMonth);
      segments.push({ start:startIdx, len, label });
      startIdx = i+1;
      startMonth = next;
    }
  }
  return segments;
}

// Color helpers
function shadeColor(hex, percent){
  // percent: -100..100 (negative=darken, positive=lighten)
  let c = hex.replace('#','');
  if(c.length===3){ c = c[0]+c[0]+c[1]+c[1]+c[2]+c[2]; }
  const num = parseInt(c, 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.min(255, Math.max(0, Math.round(r + (255 - r) * (percent/100))));
  g = Math.min(255, Math.max(0, Math.round(g + (255 - g) * (percent/100))));
  b = Math.min(255, Math.max(0, Math.round(b + (255 - b) * (percent/100))));
  const toHex = v => v.toString(16).padStart(2,'0');
  return '#' + toHex(r) + toHex(g) + toHex(b);
}
function hashString(s){
  let h = 0; for(let i=0;i<s.length;i++){ h = ((h<<5)-h) + s.charCodeAt(i); h |= 0; }
  return Math.abs(h);
}
function taskVariantColor(base, id){
  const options = [0, 10, 18, 26]; // lightening levels
  const lvl = options[ hashString(id) % options.length ];
  return shadeColor(base, lvl);
}
