const $ = s => document.querySelector(s);
const album=$('#album'), viewer=$('#viewer'), picker=$('#picker');
const names=Object.keys(styles), modes=['light','dark'];
const highlights=[1,4,5,48,9,10,49,33,37,46];
const sections={
  'Highlights':highlights,
  ...Object.fromEntries(Object.entries(groups).map(([name,ids])=>[name,ids.filter(id=>!highlights.includes(id))]))
};
const sequence=Object.values(sections).flat();
const root=document.documentElement;
const preference=matchMedia('(prefers-color-scheme: dark)');
const src=(id,style,mode)=>imagePath(id,style,mode)+'?v=4';
const thumb=(id,style,mode)=>imagePath(id,style,mode).replace('screens/','previews/').replace('.png','.webp?v=4');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const filename=(id,style,mode)=>'AFC-'+styles[style]+'-'+cap(mode)+'-'+String(id).padStart(2,'0')+'-'+label(id).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png';
const description=(id,style,mode)=>label(id)+' · '+styles[style]+' · '+cap(mode);
let design,appearance,current=1,picture,toastTimer;
function symbol(name,size=19){
  const nodes=lucide.icons[name];
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${nodes.map(([tag,attrs])=>`<${tag} ${Object.entries(attrs).map(([key,value])=>`${key}="${value}"`).join(' ')}/>`).join('')}</svg>`;
}
const buttonIcon=(node,name,title)=>{
  node.innerHTML=symbol(name);
  if(title){node.title=title;node.setAttribute('aria-label',title)}
};
const setButtons=(selector,key,value)=>{
  document.querySelectorAll(selector).forEach(button=>button.setAttribute('aria-pressed',button.dataset[key]===value));
};
const groupOf=id=>Object.keys(groups).find(name=>groups[name].includes(id));
function download(id,style,mode,caption=false){
  const text='Download '+description(id,style,mode);
  return `<a class="tool save" href="${src(id,style,mode)}" download="${filename(id,style,mode)}" aria-label="${text}" title="${text}">${symbol('Download',17)}${caption?cap(mode):''}</a>`;
}
function imageFrame(id,style,mode){
  const title=description(id,style,mode);
  return `<div class="frame">
    <button class="preview" data-show="${id}" data-template="${style}" data-appearance="${mode}" aria-label="Enlarge ${title}">
      <img src="${thumb(id,style,mode)}" width="585" height="1266" loading="lazy" decoding="async" alt="${title}">
    </button>${appearance==='both'?download(id,style,mode,true):''}
  </div>`;
}
function tryDesign(id){
  const title=({48:'Try chart',9:'Try filters',33:'Try calculator'})[id];
  if(!title)return '';
  const query=new URLSearchParams();
  if(design!=='all')query.set('design',design);
  if(appearance==='dark')query.set('mode','dark');
  return `<a class="demo" href="templates.html?v=4#${id}${query.size?'?'+query:''}" aria-label="${title} in the design preview">${symbol('MousePointerClick',16)}${title}</a>`;
}
function figure(id,style){
  const all=design==='all', both=appearance==='both';
  return `<figure ${all?'':`data-id="${id}"`}>
    <figcaption><span class="name">${all?styles[style]:label(id)}</span>
    ${all?'':tryDesign(id)}${both?'':download(id,style,appearance)}</figcaption>
    ${both?`<div class="pair">${modes.map(mode=>imageFrame(id,style,mode)).join('')}</div>`:imageFrame(id,style,appearance)}
  </figure>`;
}
function draw(){
  root.dataset.design=design;
  root.dataset.mode=appearance;
  $('.brand img').src='assets/logo_'+(appearance==='dark'?'dark':'light')+'.png';
  $('meta[name="theme-color"]').content=appearance==='dark'?'#0c1424':'#f6f5f2';
  setButtons('[data-style]','style',design);
  setButtons('.modes button','mode',appearance);
  album.innerHTML=design==='all' ? sequence.map(id=>`<article class="wall" data-id="${id}">
    <div class="legend">
      <h2>${label(id)}</h2>
      <div class="meta">${tryDesign(id)||`<span class="category">${groupOf(id)}</span>`}
      <button class="tool" data-share="${id}" title="Copy screen link" aria-label="Copy link to ${label(id)}">${symbol('Link2',18)}</button></div>
    </div>
    <div class="triptych">${names.map(style=>figure(id,style)).join('')}</div>
  </article>`).join('') : Object.entries(sections).map(([name,ids])=>
    `<section class="group"><h2>${name}</h2>${ids.map(id=>figure(id,design)).join('')}</section>`).join('');
}
function link(id){
  const params=new URLSearchParams();
  if(design!=='all')params.set('design',design);
  if(appearance!=='light')params.set('mode',appearance);
  return '#'+id+(params.size?'?'+params:'');
}
function jump(id,change=true){
  current=id;
  if(change)history.replaceState(null,'',link(id));
  const target=$('[data-id="'+id+'"]');
  if(id===1)window.scrollTo(0,0);
  else target.scrollIntoView({block:'start',inline:'nearest'});
  const row=target.querySelector('.triptych');
  if(row)row.scrollLeft=0;
}
function fromHash(){
  let [key,raw]=location.hash.slice(1).split('?');
  const query=new URLSearchParams(raw), mode=query.get('mode');
  const id=sequence.includes(Number(key))?Number(key):Object.hasOwn(paths,key)?paths[key]:1;
  design=names.includes(query.get('design'))?query.get('design'):'all';
  appearance=mode==='system'?(preference.matches?'dark':'light'):['dark','both'].includes(mode)?mode:'light';
  draw();jump(id,false);
}
function choose(style,mode){
  const changed=design!==style || appearance!==mode;
  if(!changed)return;
  design=style;appearance=mode;
  draw();jump(current);
}
function list(){
  const filter=$('.search input').value.trim().toLowerCase();
  $('.results').innerHTML=Object.entries(groups).map(([name,ids])=>{
    const match=ids.filter(id=>(name+' '+label(id)+' '+screens[id]+' '+artwork[id]).toLowerCase().includes(filter));
    return match.length?`<h3>${name}</h3>${match.map(id=>`<button data-go="${id}" aria-current="${current===id}">${label(id)}${symbol('ChevronRight',16)}</button>`).join('')}`:'';
  }).join('')||'<p>No matching screens</p>';
}
function zoom(on){
  viewer.classList.toggle('zoomed',on);
  buttonIcon($('#zoom'),on?'ZoomOut':'ZoomIn',on?'Fit to screen':'Zoom in');
  $('#canvas').scrollTop=0;
}
function show(id,style,mode){
  picture={id,style,mode};
  $('#title').textContent=label(id);
  $('#subtitle').textContent=styles[style]+' · '+cap(mode);
  buttonIcon($('#theme'),mode==='light'?'Moon':'Sun','View in '+(mode==='dark'?'light':'dark')+' mode');
  const image=$('#original');
  image.alt=description(id,style,mode);
  image.src=thumb(id,style,mode);
  const png=new Image();png.src=src(id,style,mode);
  const requested=picture;
  png.decode().then(()=>{if(requested===picture)image.src=png.src}).catch(()=>toast('Full image unavailable'));
  $('#save').href=png.src;
  $('#save').download=filename(id,style,mode);
  setButtons('[data-variant]','variant',style);
  zoom(false);
  if(!viewer.open)viewer.showModal();
}
function step(offset){
  const i=(sequence.indexOf(picture.id)+offset+sequence.length)%sequence.length;
  show(sequence[i],picture.style,picture.mode);
}
function toast(message){
  const status=$('#toast');status.textContent=message;status.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>status.hidden=true,2000);
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button,a,dialog');
  if(!target)return;
  const data=target.dataset;
  if(target===picker&&event.target===picker){
    const box=picker.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)picker.close();
  }
  if(target.classList.contains('demo')){
    const screen=Number(target.closest('[data-id]').dataset.id);
    history.replaceState(null,'',link(screen));
  }
  if(data.style){
    const next=design==='all' && data.style!=='all' && appearance==='light'?'both':appearance;
    choose(data.style,next);
  }
  if(data.mode)choose(design,data.mode);
  if(data.go){picker.close();jump(Number(data.go))}
  if(data.show)show(Number(data.show),data.template,data.appearance);
  if(data.step)step(Number(data.step));
  if(data.variant)show(picture.id,data.variant,picture.mode);
  if('close' in data)target.closest('dialog').close();
  if(data.share){
    const url=location.href.split('#')[0]+link(Number(data.share));
    navigator.clipboard?.writeText(url).then(()=>toast('Link copied')).catch(()=>window.prompt('Screen link',url));
  }
  if(target.id==='theme')show(picture.id,picture.style,picture.mode==='dark'?'light':'dark');
  if(target.id==='zoom'||event.target.id==='original')zoom(!viewer.classList.contains('zoomed'));
  if(event.target.id==='canvas')viewer.close();
  if(target.id==='browse'){
    $('.search input').value='';list();picker.showModal();$('.results').scrollTop=0;
  }
  if(target.id==='top'||target.classList.contains('brand')){event.preventDefault();jump(1)}
});
$('.search input').addEventListener('input',list);
document.addEventListener('keydown',event=>{
  if(picker.open&&event.key==='Enter'&&event.target.tagName==='INPUT'){
    event.preventDefault();$('.results button')?.click();
  }
  if(viewer.open){
    if(event.key==='ArrowLeft')step(-1);
    if(event.key==='ArrowRight')step(1);
  }
});
let start;
viewer.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
viewer.addEventListener('touchend',e=>{
  if(!start||viewer.classList.contains('zoomed'))return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.6)step(dx<0?1:-1);
  start=null;
},{passive:true});
let frame;
window.addEventListener('scroll',()=>{
  if(frame)return;
  frame=requestAnimationFrame(()=>{
    frame=null;
    $('#top').hidden=scrollY<innerHeight*.7;
    const bar=$('header').getBoundingClientRect().bottom+62;
    const previous=$('[data-id="'+current+'"]')?.getBoundingClientRect();
    if(previous&&previous.top<=bar&&previous.bottom>bar)return;
    const next=Array.from(album.querySelectorAll('[data-id]')).find(el=>el.getBoundingClientRect().bottom>bar);
    if(next)current=Number(next.dataset.id);
  });
},{passive:true});
window.addEventListener('hashchange',fromHash);
$('.search').insertAdjacentHTML('afterbegin',symbol('Search'));
$('#browse').insertAdjacentHTML('afterbegin',symbol('LayoutGrid',17));
$('#variants').innerHTML=names.map(s=>`<button data-variant="${s}">${styles[s]}</button>`).join('');
buttonIcon($('#top'),'ArrowUp');
buttonIcon($('#save'),'Download');
buttonIcon($('[data-step="-1"]'),'ChevronLeft');
buttonIcon($('[data-step="1"]'),'ChevronRight');
document.querySelectorAll('[data-close]').forEach(node=>buttonIcon(node,'X'));
for(const [m,i] of Object.entries({light:'Sun',dark:'Moon',both:'Columns2'}))buttonIcon($('.modes [data-mode="'+m+'"]'),i);
history.scrollRestoration='manual';
fromHash();
