const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const node = (name, cls='', text='') => {
  const el=document.createElement(name);
  el.className=cls;
  el.textContent=text;
  return el;
};
const paths = {
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.83q-1 .35-1 2M12 17h.01',
  folder:'M3 19V5h7l2 2h8v3M3 19l3-9h16l-3 9H3z',
  stack:'M4 4v16M9 4v16m5-15 6 14',
  down:'m5 9 7 7 7-7',
  play:'M7 4v16l13-8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',
  back:'M4 9a8.5 8.5 0 1 1 0 8M4 4v5h5',
  forward:'M20 9a8.5 8.5 0 1 0 0 8m0-13v5h-5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12',
  muted:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  mark:'M5 21V5q0-2 2-2h8M19 15v6l-7-4-7 4M19 4v7m-3.5-3.5h7',
  flag:'M5 21V4q0-1 1-1h12q1 0 1 1v17l-7-4z',
  undo:'M4 11l5-5m-5 5 5 5M4 11h11q6 0 6 7',
  delete:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15.2 15.2 21 21',
  save:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 12l3 3 6-6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  close:'M5 5l14 14M5 19 19 5'
};
function drawIcon(el,key) {
  const fill=['flag','play','pause'].includes(key)?'currentColor':'none';
  const number=['back','forward'].includes(key)?
    '<path d="M14 10h-4v3h2a2 2 0 1 1-2 3" fill="none" stroke-width="1.45"/>':'';
  el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="'+fill+'"><path d="'+paths[key]+'"/>'+number+'</svg>';
}
all('[data-i]').forEach(el=>drawIcon(el,el.dataset.i));
const audio=$('audio');
const tracks=[];
let active, lang='en', storageOK=true, loading=false, banner, playFrame;
const prefix='LXReelNib.';
try {
  if(localStorage.getItem(prefix+'lang')==='zh-CN') lang='zh-CN';
  localStorage.setItem(prefix+'probe','1');
  localStorage.removeItem(prefix+'probe');
} catch {storageOK=false}
const t=(key,vars={})=>words[lang][key].replace(/\{(\w+)\}/g,(_,k)=>vars[k]);
const demo=track=>track.id==='practice';
const title=track=>demo(track)?t('demoName'):track.name;
const counter=n=>n===1?t('one'):t('count',{n});
const label=(el,key)=>{
  el.setAttribute('aria-label',t(key));
  el.title=t(key);
};
function notice(key,vars={}) {
  banner=key?[key,vars]:null;
  $('#notice').hidden=!key;
  $('#notice span').textContent=key?t(key,vars):'';
}
$('#notice button').onclick=()=>notice();
function status() {
  const problem=active?.changed?'conflict':active?.damaged?'damaged':!storageOK?'session':'';
  $('#warning').hidden=!problem;
  $('#warning').textContent=problem?t(problem):'';
  $('#status').textContent=t(problem?'temporary':'saved');
  drawIcon($('.foot i'),problem?'help':'save');
}
function translate(l,remember=false){
  lang=l;
  document.documentElement.lang=l;
  document.title='LXReelNib · '+t('title');
  if(remember)try {localStorage.setItem(prefix+'lang',l)}catch{storageOK=false}
  $('#en').setAttribute('aria-pressed',l==='en');
  $('#zh').setAttribute('aria-pressed',l==='zh-CN');
  all('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  all('[data-label]').forEach(el=>label(el,el.dataset.label));
  all('[data-ph]').forEach(el=>el.placeholder=t(el.dataset.ph));
  if(banner) notice(...banner);
  if(active) render();
  status();
}
$('#en').onclick=()=>translate('en',true);
$('#zh').onclick=()=>translate('zh-CN',true);

// Synthesize a soft, non-pitched series of noise pulses in memory.
function practice(){
  const rate=12000, samples=rate*24;
  const data=new ArrayBuffer(44+samples*2), view=new DataView(data);
  const put=(p,s)=>[...s].forEach((c,j)=>view.setUint8(p+j,c.charCodeAt(0)));
  const u16=(p,v)=>view.setUint16(p,v,true);
  const u32=(p,v)=>view.setUint32(p,v,true);
  put(0,'RIFF');u32(4,data.byteLength-8);put(8,'WAVEfmt ');u32(16,16);
  u16(20,1);u16(22,1);u32(24,rate);u32(28,2*rate);u16(32,2);u16(34,16);
  put(36,'data');u32(40,samples*2);
  const pulses=[
    [1.25,.86,.88],[2.2,.62,.64],[3.6,1.25,.56],[5.15,1.3,.93],[6.5,.42,.39],
    [7.5,.46,.8],[8.02,.33,.68],[8.45,.51,.97],[9.13,.54,.52],[9.78,.64,.63],
    [10.53,1.32,.93],[12.08,.59,.68],[12.86,.8,.54],[15.12,1.02,.78],
    [16.37,.47,.45],[17.05,1.13,.96],[18.28,.5,.72],[19.02,.8,.57],
    [20.25,.92,.83],[21.3,.6,.55],[22.05,.51,.39],[22.85,.7,.23]
  ];
  let seed=8,low=0;
  for(const [at,width,gain] of pulses)for(let i=0;i<rate*width;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    low=.8*low+.2*(seed/4294967296-.5);
    const envelope=Math.sin(Math.PI*i/(rate*width))**.72;
    view.setInt16(44+2*(Math.round(at*rate)+i),low*13000*gain*envelope,true);
  }
  return new Blob([data],{type:'audio/wav'});
}
function makeTrack(file,id,duration){
  const sample=id==='practice';
  const track={file,id,duration,name:file.name,pos:sample?8.95:0,marks:[],selected:null,removed:null};
  if(sample) track.marks=[1.25,7.5,14,20.25].map((at,i)=>({at,tag:'',text:'',tagKey:i+1,textKey:i+1}));
  let raw;
  if(storageOK)try{raw=localStorage.getItem(prefix+id)}catch{storageOK=false}
  track.snapshot=raw;
  if(raw!==null && raw!==undefined)try{
    const saved=Reel.restore(raw,duration);
    if(sample){
      const original=JSON.parse(raw);
      saved.marks.forEach((mark,i)=>{
        for(const key of ['tagKey','textKey']){
          const index=original.marks[i][key];
          if([1,2,3,4].includes(index))mark[key]=index;
        }
      });
    }
    Object.assign(track,saved);
    track.resumed=true;
  }catch{track.damaged=true}
  track.selected=track.marks.filter(m=>m.at<=track.pos).at(-1)||track.marks[0];
  return track;
}
function save() {
  if(!active || active.damaged || active.changed || !storageOK)return;
  try{
    const {pos,marks}=active;
    const key=prefix+active.id;
    const next=JSON.stringify({pos,marks});
    if(next===active.snapshot)return;
    if(localStorage.getItem(key)!==active.snapshot){
      active.changed=true;status();return;
    }
    localStorage.setItem(key,next);
    active.snapshot=next;
  }catch{storageOK=false;status()}
}
function textFor(mark){return mark.textKey?t('sample'+mark.textKey):mark.text}
function tagFor(mark){return mark.tagKey?t('label'+mark.tagKey):mark.tag}
function readDuration(file){
  return new Promise((resolve,reject)=>{
    const probe=new Audio(), url=URL.createObjectURL(file);
    const done=()=>{
      const d=probe.duration;
      clearTimeout(timer);
      probe.onloadedmetadata=probe.onerror=null;
      probe.removeAttribute('src');probe.load();URL.revokeObjectURL(url);
      if(Number.isFinite(d)&&d>0)resolve(d);else reject(new Error('Unsupported audio'));
    };
    const timer=setTimeout(done,20000);
    probe.preload='metadata';probe.onloadedmetadata=probe.onerror=done;probe.src=url;
  });
}
async function openFiles(files) {
  if(loading||!files.length)return;
  loading=true;document.body.dataset.loading='true';
  $('#open').disabled=$('#library').disabled=true;
  const accepted=new Set(), failed=[];
  for(const [i,file] of files.entries()){
    notice('loading',{i:i+1,n:files.length});
    try{
      const duration=await readDuration(file);
      const id=await Reel.identity(file);
      let track=tracks.find(item=>item.id===id);
      if(!track){track=makeTrack(file,id,duration);tracks.push(track)}
      accepted.add(track);
    }catch{failed.push(file.name)}
  }
  const [first]=accepted;
  if(first) activate(first);
  if(failed.length)notice('bad',{files:failed.join(', ')});
  else if(accepted.size!==files.length)notice('duplicate');
  else if(accepted.size>1)notice('loaded',{n:accepted.size});
  else if(first?.resumed)notice('restored',{time:Reel.time(first.pos,true)});
  else notice();
  $('#open').disabled=$('#library').disabled=false;
  loading=false;document.body.dataset.loading='false';
}
$('#files').onchange=e=>{
  const files=Array.from(e.target.files);e.target.value='';
  openFiles(files);
};
$('#open').onclick=()=>$('#files').click();
$('#more').onclick=()=>{$('#libraryDialog').close();$('#files').click()};
document.addEventListener('dragover',e=>{
  e.preventDefault();
  if(e.dataTransfer.types.includes('Files')&&!$('dialog[open]'))$('#drop').hidden=false;
});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#drop').hidden=true});
document.addEventListener('drop',e=>{
  e.preventDefault();$('#drop').hidden=true;
  if(!$('dialog[open]')) openFiles(Array.from(e.dataTransfer.files));
});

// Limit decoded PCM memory. The calibrated seek ruler also works without peaks.
async function waveform(track) {
  if(track.decoding || track.peaks || track.ruler)return;
  if(track.file.size>32*1024*1024 || track.duration>600){track.ruler=true;return}
  track.decoding=true;
  try{
    const context=new OfflineAudioContext(1,1,12000);
    const decoded=await context.decodeAudioData(await track.file.arrayBuffer());
    const points=new Float32Array(1400);
    let max=0;
    for(let channel=0;channel<decoded.numberOfChannels;channel++){
      const data=decoded.getChannelData(channel);
      for(let i=0;i<data.length;i++){
        const j=Math.floor(i*points.length/data.length);
        points[j]=Math.max(points[j],Math.abs(data[i]));
        max=Math.max(max,points[j]);
      }
    }
    if(max>0)track.peaks=points.map(v=>v/max);
    else track.ruler=true;
  }catch{track.ruler=true}
  track.decoding=false;
  if(active===track)paint();
}
function paint(){
  const canvas=$('canvas');
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||!active)return;
  const dpr=window.devicePixelRatio||1;
  canvas.width=w*dpr;canvas.height=h*dpr;
  const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  const color=ctx.createLinearGradient(0,0,w,0);
  color.addColorStop(0,'#ac73eb');color.addColorStop(.34,'#d68eef');
  color.addColorStop(.65,'#ff8e9e');color.addColorStop(1,'#ffb355');
  const peaks=active.peaks;
  const count=Math.floor(w/4.6);
  ctx.lineCap='round';ctx.lineWidth=2.65;ctx.strokeStyle=color;
  for(let i=0;i<count;i++){
    const x=(i+.5)*w/count;
    let v=0;
    if(peaks){
      for(let j=Math.floor(i*peaks.length/count);j<(i+1)*peaks.length/count;j++)v=Math.max(v,peaks[j]);
    }
    const half=peaks?1+v*(h/2-4):(i%10===0?22:i%5===0?13:6);
    ctx.beginPath();ctx.moveTo(x,h/2-half);ctx.lineTo(x,h/2+half);ctx.stroke();
  }
  $('#hint').textContent=t(active.ruler?'limit':demo(active)?'hint':'resume');
}
new ResizeObserver(paint).observe($('canvas'));
function clock(){
  const pos=active.pos;
  $('#seek').value=pos;
  $('#seek').setAttribute('aria-valuetext',Reel.time(pos,true));
  $('#now').textContent=Reel.time(pos,true);
  $('#cursor').style.left=pos/active.duration*100+'%';
}
function seek(pos){
  if(!active || audio.readyState<1 || $('#mark').disabled)return;
  active.pos=Math.max(0,Math.min(pos,active.duration));
  audio.currentTime=active.pos;
  clock();save();
}
function controls(){
  label($('#play'),audio.paused?'play':'pause');
  drawIcon($('#play i'),audio.paused?'play':'pause');
  label($('#mute'),audio.muted?'unmute':'mute');
  drawIcon($('#mute i'),audio.muted?'muted':'sound');
}
function sync(){
  if(active && audio.readyState>=1 && !audio.seeking && !$('#mark').disabled){
    active.pos=Math.min(audio.currentTime,active.duration);clock();
  }
}
function frame(){
  sync();
  if(!audio.paused)playFrame=requestAnimationFrame(frame);
}
function toggle(){
  if(audio.paused)audio.play().catch(error=>{if(error.name!=='AbortError')notice('error')});
  else audio.pause();
}
audio.onplay=()=>{controls();cancelAnimationFrame(playFrame);frame()};
audio.onpause=()=>{controls();cancelAnimationFrame(playFrame);sync();save()};
audio.onended=()=>{sync();save();controls()};
audio.onerror=()=>{notice('error');controls()};
audio.onloadedmetadata=()=>{
  audio.currentTime=active.pos;audio.playbackRate=Number($('#speed').value);
  $('#mark').disabled=false;
  clock();
};
window.addEventListener('pagehide',()=>{sync();save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){sync();save()}});
setInterval(()=>{if(!audio.paused){sync();save()}},2000);
$('#play').onclick=toggle;
$('#back').onclick=()=>seek(active.pos-5);
$('#forward').onclick=()=>seek(active.pos+5);
$('#seek').oninput=e=>seek(Number(e.target.value));
$('#mute').onclick=()=>{audio.muted=!audio.muted;controls()};
$('#speed').onchange=e=>audio.playbackRate=Number(e.target.value);
function activate(track){
  if(active){
    sync();audio.pause();save();URL.revokeObjectURL(audio.src);
  }
  active=track;
  $('#search').value='';
  $('#mark').disabled=true;
  audio.src=URL.createObjectURL(active.file);
  waveform(track);
  render();
}
function render(){
  $('#name').textContent=title(active);
  $('#source').textContent=demo(active)?t('demo'):t('content')+' · '+active.id.slice(0,10);
  $('#source').title=demo(active)?t('demo'):active.id;
  $('#fileCount').textContent=tracks.length>1?'· '+(tracks.length-1):'';
  $('#end').textContent=Reel.time(active.duration);
  $('#seek').max=active.duration;
  const scale=$('#scale');
  scale.replaceChildren();
  for(let i=0;i<=4;i++)scale.append(node('span','',Reel.time(active.duration*i/4,active.duration<4)));
  clock();controls();paint();list();editor();status();
}
function tint(at) {
  const palette=[['#f0e6fc','#663298','#c695ff'],['#f7e4f3','#8b336f','#f298d5'],
    ['#fee7e4','#a22c47','#ff9399'],['#ffebd8','#92450e','#ffb564']];
  return palette[Math.min(3,Math.floor(4*at/active.duration))];
}
function stamp(el,mark) {
  const [wash,shade]=tint(mark.at);
  el.style.setProperty('--wash',wash);el.style.setProperty('--shade',shade);
  const icon=node('i');drawIcon(icon,'flag');
  el.replaceChildren(icon,Reel.time(mark.at,true));
}
function list(scroll=false){
  const query=$('#search').value.trim().toLowerCase();
  const entries=$('#entries'),pins=$('#pins');
  const previous=entries.scrollTop;
  entries.replaceChildren();pins.replaceChildren();
  let current;
  for(const mark of active.marks){
    const pin=node('span');
    pin.style.left=mark.at/active.duration*100+'%';
    pin.style.setProperty('--pin',tint(mark.at)[2]);pins.append(pin);
    const tag=tagFor(mark), text=textFor(mark), when=Reel.time(mark.at,true);
    if(query&&![tag,text,when].join(' ').toLowerCase().includes(query))continue;
    const button=node('button','entry');
    const time=node('span','stamp');stamp(time,mark);
    button.append(time,node('strong','',tag||(!text?t('untitled'):'')),node('span','body',text));
    button.setAttribute('aria-label',[t('jump',{time:when}),tag,text].join(' '));
    if(active.selected===mark){button.setAttribute('aria-current','true');current=button}
    button.onclick=()=>{
      active.selected=mark;seek(mark.at);
      entries.querySelector('[aria-current]')?.removeAttribute('aria-current');
      button.setAttribute('aria-current','true');editor();
    };
    entries.append(button);
  }
  if(!entries.childElementCount) entries.append(node('p','',t(query?'none':'empty')));
  entries.scrollTop=previous;
  if(scroll&&current){
    const rect=current.getBoundingClientRect(),bounds=entries.getBoundingClientRect();
    if(rect.bottom>bounds.bottom)entries.scrollTop+=rect.bottom-bounds.bottom;
    if(rect.top<bounds.top)entries.scrollTop-=bounds.top-rect.top;
  }
  $('#count').textContent=active.marks.length;
  $('#export').disabled=!active.marks.length&&!tracks.some(item=>!demo(item)&&item.marks.length);
}
function editor(){
  const m=active.selected;
  for(const id of ['form','stamp','delete'])$('#'+id).hidden=!m;
  $('#undo').hidden=!active.removed;
  $('#editorEmpty').hidden=!!m;
  if(!m)return;
  stamp($('#stamp'),m);
  $('#tag').value=tagFor(m);$('#note').value=textFor(m);
  $('#length').textContent=$('#note').value.length+' / 500';
}
function add(mark){
  active.marks.push(mark);
  active.marks.sort((a,b)=>a.at-b.at);
  active.selected=mark;
  $('#search').value='';
  save();list(true);editor();
  $('#live').textContent=t('new',{time:Reel.time(mark.at,true)});
}
$('#mark').onclick=()=>{sync();add({at:active.pos,tag:'',text:''})};
$('#search').oninput=()=>list();
$('#delete').onclick=()=>{
  const i=active.marks.indexOf(active.selected);
  active.removed=active.marks.splice(i,1)[0];
  active.selected=active.marks[i]||active.marks[i-1];
  save();list();editor();
  $('#live').textContent=t('removed');
  $('#undo').focus({preventScroll:true});
};
$('#undo').onclick=()=>{
  const mark=active.removed;
  active.removed=null;add(mark);$('#tag').focus({preventScroll:true});
};
for(const [field,key] of [['tag','tag'],['note','text']]){
  $('#'+field).oninput=e=>{
    const mark=active.selected;
    delete mark[key+'Key'];mark[key]=e.target.value;
    $('#length').textContent=$('#note').value.length+' / 500';
    save();list();
  };
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||$('dialog[open]')||
    e.target.matches('textarea,select,input:not([type=range])'))return;
  if(e.key.toLowerCase()==='m'){
    if(!e.repeat)$('#mark').click();
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    seek(active.pos+(e.key==='ArrowLeft'?-1:1));
  }else if(e.key.toLowerCase()==='k'||(e.code==='Space'&&!e.target.closest('button'))){
    if(!e.repeat)toggle();
  }else return;
  e.preventDefault();
});
all('.close').forEach(el=>el.onclick=()=>el.closest('dialog').close());
$('#help').onclick=()=>$('#guideDialog').showModal();
$('#library').onclick=()=>{
  const box=$('#tracks');box.replaceChildren();
  for(const track of tracks){
    const btn=node('button','recording');
    if(active===track)btn.setAttribute('aria-current','true');
    const info=node('span','',title(track));
    info.append(node('small','',[demo(track)?t('demo'):track.id.slice(0,10),
      Reel.time(track.pos)+' / '+Reel.time(track.duration),counter(track.marks.length)].join(' · ')));
    btn.append(info);
    btn.onclick=()=>{$('#libraryDialog').close();notice();if(track!==active)activate(track)};
    box.append(btn);
  }
  $('#libraryDialog').showModal();
};
function selection(){
  return $('#scope').value==='current'?[active]:tracks.filter(item=>!demo(item)&&item.marks.length);
}
function updateTotal(){
  const n=selection().reduce((sum,track)=>sum+track.marks.length,0);
  $('#total').textContent=counter(n);
  $('#csv').disabled=$('#md').disabled=n===0;
}
$('#scope').onchange=updateTotal;
$('#export').onclick=()=>{
  $('#scope').options[1].disabled=!tracks.some(item=>!demo(item)&&item.marks.length);
  $('#scope').value=active.marks.length?'current':'all';
  updateTotal();
  $('#exportDialog').showModal();
};
function download(kind){
  const data=selection().map(track=>({
    name:title(track),id:track.id,marks:track.marks.map(m=>({at:m.at,tag:tagFor(m),text:textFor(m)}))
  }));
  const csv=kind==='csv';
  const content=(csv?Reel.csv:Reel.markdown)(data,words[lang]);
  const link=node('a');
  link.href=URL.createObjectURL(new Blob([content],{type:csv?'text/csv;charset=utf-8':'text/markdown;charset=utf-8'}));
  link.download='LXReelNib-'+(data.length>1?'batch':data[0].id.slice(0,10))+'.'+kind;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  $('#exportDialog').close();notice('downloaded');
}
$('#csv').onclick=()=>download('csv');
$('#md').onclick=()=>download('md');
translate(lang);
tracks.push(makeTrack(practice(),'practice',24));
activate(tracks[0]);
