const screens = [
  '', 'Welcome', 'Sign in', 'Enter your email code', 'Client home', 'Portfolio', 'Your accounts',
  'Hidden balances', 'Portfolio breakdown', 'Holdings', 'Filter & sort', 'Holding details',
  'Asset allocation', 'Portfolio statement', 'Exposure & cash', 'Explore AFC', 'Services',
  'Our services', 'Online trading', 'Insights', 'Advisory Desk', 'Economic sectors', 'Articles',
  'About AFC', 'Who we are', 'Our history', 'Why AFC', 'Senior management', 'Corporate governance',
  'Careers', 'Support', 'Frequently asked questions', 'Contact AFC', 'Car Financing', 'Your details',
  'Income and vehicle', 'Loan term', 'Review and consent', 'Application received', 'Ask AFC',
  'Ask AFC', 'Answer source', 'Ask AFC', 'Notifications', 'Notification details',
  'Notification preferences', 'Profile', 'Account settings', 'Value history', 'Statements',
  'Biometric unlock', 'Article', 'Your advisor', 'Service details', 'Ask AFC', 'Sign out',
  'Incorrect code', 'Guest profile', 'Your investments', 'Margin call', 'Portfolio unavailable'
];
const labels = {40:'Assistant answer',42:'Voice question',54:'Advisor handoff',58:'All accounts',60:'Offline portfolio'};
const label = id => labels[id] || screens[id];
const groups = {
  'Client access':[1,2,3,56,50,4],
  'Portfolio':[5,6,58,7,8,48,9,10,11,12,14,49,13,59,60],
  'Services & insights':[15,16,17,53,18,19,20,21,22,51],
  'About AFC':[23,24,25,26,27,28,29],
  'Support':[30,31,32,52],
  'Car Financing':[33,34,35,36,37,38],
  'Ask AFC':[39,40,41,42,54],
  'Notifications & profile':[43,44,45,46,47,55,57]
};
const order = Object.values(groups).flat();
const paths = {home:4,portfolio:5,'explore-support':15,'about-afc':23,'car-financing':33,'ask-afc':39,'notifications-settings':43,'welcome-sign-in':1};
const styles = {classic:'Classic',horizon:'Horizon',prism:'Prism'};
const $ = selector => document.querySelector(selector);
const picker = $('#picker');
const stage = $('#stage');
const narrow = matchMedia('(max-width:820px)');
let current = 4;
let appearance = 'light';
let focusStyle = 'all';
let mobileStyle = 'classic';
let trail = [];
let guest = false;
let themeChoice = 'light';
let messageTimeout;

function icon(name, size=20) {
  const id = name.replace(/(^|-)([a-z0-9])/g, (_,dash,ch) => ch.toUpperCase());
  const nodes = lucide.icons[id];
  if (!nodes) console.warn('Unknown icon', name);
  const parts = (nodes || lucide.icons.Circle).map(([tag,attrs]) =>
    `<${tag} ${Object.entries(attrs).map(([key,val]) => `${key}="${val}"`).join(' ')}/>`);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${parts.join('')}</svg>`;
}
const ui = {
  icon,
  get dark(){return appearance === 'dark'},
  get theme(){return themeChoice},
  row(id,title,subtitle='',name='chevron-right'){
    return `<button class="ui-row" data-go="${id}">${name==='chevron-right'?'':icon(name,22)}<span><strong>${title}</strong>${subtitle?`<small>${subtitle}</small>`:''}</span>${icon('chevron-right',17)}</button>`;
  },
  cta(id,title){return `<button class="ui-action" data-go="${id}">${title}</button>`},
  section(title){return `<h3 class="ui-title">${title}</h3>`}
};
function statusBar(){
  return `<div class="status" aria-hidden="true"><span>9:41</span><i class="island"></i><div><span class="bars"><i></i><i></i><i></i><i></i></span>${icon('wifi',17)}<i class="battery"></i></div></div>`;
}
function navigation(style,id){
  const home=[4,'Home','house'], portfolio=[5,'Portfolio','chart-no-axes-combined'];
  const profile=[46,'Profile','user-round'], explore=[15,'Explore','compass'];
  const tabs={
    classic:[home,portfolio,[19,'Insights','newspaper'],[16,'Services','layout-grid'],profile],
    horizon:[home,portfolio,[49,'Statements','files'],explore,profile],
    prism:[home,portfolio,[52,'Advisor','messages-square'],explore,profile]
  };
  let active=15;
  if ([4,7].includes(id)) active=4;
  else if ([5,6,8,9,10,11,12,13,14,48,49,58,59,60].includes(id)) active=style==='horizon' && [13,49].includes(id)?49:5;
  else if ([43,44,45,46,47,55,57].includes(id)) active=46;
  else if(style==='prism' && id===52) active=52;
  else if(style==='classic') active=[19,20,21,22,51].includes(id)?19:[23,24,25,26,27,28,29,30,31,32,52].includes(id)?46:16;
  const visitors=[[1,'Home','house'],[2,'Portfolio','chart-no-axes-combined'],[19,'Insights','newspaper'],[16,'Services','layout-grid'],[57,'Profile','user-round']];
  if(guest) active=[19,20,21,22,51].includes(id)?19:[23,24,25,26,27,28,29,30,31,32].includes(id)?57:16;
  const links=(guest?visitors:tabs[style]).map(([target,title,name])=>
    `<button data-go="${target}" aria-current="${target===active}">${icon(name,22)}${title}</button>`);
  return `<nav class="dock" aria-label="App screens">${links.join('')}</nav>`;
}
function deviceScreen(style,mode){
  const deviceUI={...ui,dark:mode==='dark',theme:themeChoice==='system'?'system':mode};
  const id=current;
  let content;
  if ([4,5,6,7,8,9,10,11,12,13,14,48,49,58,59,60].includes(id)) content=portfolioScreen(id,style,deviceUI);
  else if ((id>=15 && id<=32) || [51,52,53].includes(id)) content=exploreScreen(id,style,deviceUI);
  else content=flowScreen(id,style,deviceUI);
  const access=[1,2,3,50,56].includes(id);
  const home=id===4 || id===7;
  const title=screens[id];
  const bar=home || access ? '' : `<div class="app-heading">
    <button data-back aria-label="Back">${icon('arrow-left',23)}</button>
    <h2 class="${title.length>18?'long-title':''}">${title}</h2>
    ${guest?`<button data-go="2" aria-label="Sign in">${icon('log-in',21)}</button>`:id===43?`<button data-go="45" aria-label="Preferences">${icon('sliders-horizontal')}</button>`:
      `<button class="bell" data-go="43" aria-label="Notifications">${icon('bell',21)}</button>`}
  </div>`;
  const dock=!access && ![6,10,13,34,35,36,37,38,39,40,41,42,54,55,57].includes(id);
  return `<div class="device ${style} ${deviceUI.dark?'dark':''} ${home?'is-home':''}" data-screen="${id}">
    ${statusBar()}${bar}
    <div class="screen-main" tabindex="0" aria-label="${styles[style]} · ${label(id)}">${content}</div>
    ${dock?navigation(style,id):''}<div class="home-line"></div>
  </div>`;
}
function fit(){
  for(const handset of document.querySelectorAll('.handset')){
    handset.style.transform=`scale(${handset.parentElement.getBoundingClientRect().width/410})`;
  }
}
function render(positions={}){
  const selected=narrow.matches?mobileStyle:focusStyle;
  const paired=selected!=='all' && !narrow.matches && appearance==='both';
  const displayMode=paired?'both':ui.dark?'dark':'light';
  document.documentElement.toggleAttribute('data-dark',ui.dark);
  document.body.classList.toggle('paired',paired);
  document.body.classList.toggle('focused',selected!=='all');
  $('.identity img').src=`assets/logo_${ui.dark?'dark':'light'}.png`;
  document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===displayMode));
  $('#open-picker').innerHTML=`${icon('layout-grid',17)}<span>${label(current)}</span>${icon('chevron-down',16)}`;
  $('.designs').innerHTML=Object.entries({all:'Compare',...styles}).map(([key,title])=>
    `<button data-style="${key}" aria-pressed="${key===selected}">${key==='all'?icon('columns-3',16):''}${title}</button>`).join('');
  const devices=paired
    ? [[selected,'Light','light'],[selected,'Dark','dark']]
    : Object.entries(styles).filter(([style])=>selected==='all'||style===selected)
        .map(([style,title])=>[style,title,displayMode]);
  stage.innerHTML=devices.map(([style,title,mode])=>`<section class="showcase" data-name="${style}" aria-label="${title}">
      ${paired?'':`<button class="title-control" data-style="${style}" aria-label="Open ${title}">${title} ${icon('maximize-2',15)}</button>`}
      <div class="slot"><div class="handset">${deviceScreen(style,mode)}</div></div>
    </section>`).join('');
  fit();
  document.querySelectorAll('.showcase').forEach(el=>el.querySelector('.screen-main').scrollTop=positions[el.dataset.name]||0);
}
function urlForView(){
  const query=new URLSearchParams();
  if(themeChoice!=='light') query.set('mode',themeChoice);
  if(guest) query.set('guest','1');
  if(current===51) query.set('item',selectedStory);
  if(current===53) query.set('item',selectedService);
  if(portfolioState.account) query.set('account',portfolioState.account);
  if(portfolioState.hidden) query.set('privacy','hide');
  if(current===11) query.set('item',portfolioState.holding);
  if(current===13) query.set('item',portfolioState.statementDate);
  const style=narrow.matches?mobileStyle:focusStyle;
  if(style!=='all') query.set('design',style);
  return `#${current}${query.size?'?'+query:''}`;
}
function fromHash(){
  const [slug,params]=location.hash.slice(1).split('?');
  const query=new URLSearchParams(params);
  const style=query.get('design');
  current=order.includes(Number(slug))?Number(slug):Object.hasOwn(paths,slug)?paths[slug]:4;
  themeChoice=['dark','system','both'].includes(query.get('mode'))?query.get('mode'):'light';
  appearance=effectiveTheme(themeChoice);
  focusStyle=Object.hasOwn(styles,style)?style:'all';
  mobileStyle=focusStyle==='all'?'classic':focusStyle;
  trail=[];
  guest=query.get('guest')==='1'||[1,2,3,56,57].includes(current);
  resetPortfolioPreview(current);
  const item=Number(query.get('item'));
  if(query.get('account')==='1') portfolioState.account=1;
  if(query.get('privacy')==='hide') portfolioState.hidden=true;
  if(Number.isInteger(item) && item>=0){
    if(current===51 && item<afcStories.length) selectedStory=item;
    if(current===53 && item<afcServices.length) selectedService=item;
    const a=accounts[portfolioState.account];
    if(current===11 && item<a.items.length) portfolioState.holding=item;
    if(current===13 && item<chartPoints(a).length) portfolioState.statementDate=item;
  }
  render();
}
function rememberPositions(){
  return Object.fromEntries(Array.from(document.querySelectorAll('.showcase'),el=>
    [el.dataset.name,el.querySelector('.screen-main').scrollTop]));
}
function updateView(positions={}){
  history.replaceState(null,'',urlForView());
  render(positions);
}
function go(id,fromPicker=false){
  if(!order.includes(id)) return;
  if(fromPicker) guest=false;
  if([1,2,3,56,57].includes(id)) guest=true;
  if([4,50].includes(id)) guest=false;
  if(guest && [5,6,7,8,9,10,11,12,13,14,43,44,45,46,47,48,49,58,59].includes(id)) id=2;
  if(id!==current) trail.push({id:current,positions:rememberPositions(),story:selectedStory,service:selectedService,guest});
  if(id===1 || id===4 && [3,50].includes(current)) trail=[];
  if(trail.length>80) trail.shift();
  if(id===7) portfolioState.hidden=true;
  if(id===4 && [1,3,50,55,56].includes(current)) resetPortfolioPreview(4);
  if(id===4 && portfolioState.hidden) id=7;
  current=id;
  updateView();
}
function goBack(){
  const previous=trail.pop();
  current=previous?.id||4;
  if(previous){
    selectedStory=previous.story;
    selectedService=previous.service;
    guest=previous.guest;
  }
  if([4,7].includes(current)) current=portfolioState.hidden?7:4;
  updateView(previous?.positions);
}
function effectiveTheme(mode){
  if(mode!=='system') return mode;
  return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
}
function setMode(mode){
  const positions=rememberPositions();
  themeChoice=mode;
  appearance=effectiveTheme(mode);
  updateView(positions);
}
function notify(message){
  clearTimeout(messageTimeout);
  $('#feedback').textContent=message;
  $('#feedback').hidden=false;
  messageTimeout=setTimeout(()=>$('#feedback').hidden=true,3200);
}
function step(delta){
  go(order[(order.indexOf(current)+delta+order.length)%order.length],true);
}
function listScreens(){
  const q=$('#find').value.toLowerCase().trim();
  $('#list').innerHTML=Object.entries(groups).map(([category,ids])=>{
    const result=ids.filter(id=>(category+' '+label(id)).toLowerCase().includes(q));
    if(!result.length) return '';
    return `<section><h3>${category}</h3>${result.map(id=>
      `<button data-go="${id}" aria-current="${id===current}">${label(id)}</button>`).join('')}</section>`;
  }).join('')||'<p>No matching screens</p>';
}
$('#previous').innerHTML=icon('chevron-left',21);
$('#previous').onclick=()=>step(-1);
$('#next').innerHTML=icon('chevron-right',21);
$('#next').onclick=()=>step(1);
$('#share').innerHTML=icon('link',19);
$('#share').onclick=async()=>{
  const address=location.href.split('#')[0]+urlForView();
  try{await navigator.clipboard.writeText(address);notify('Link copied')}
  catch{window.prompt('Copy the link',address)}
};
$('#close-picker').innerHTML=icon('x',22);
$('#close-picker').onclick=()=>picker.close();
$('#search-row').insertAdjacentHTML('afterbegin',icon('search',19));
$('#find').oninput=listScreens;
$('#open-picker').onclick=()=>{
  $('#find').value='';
  listScreens();
  picker.showModal();
  $('#list [aria-current=true]')?.scrollIntoView({block:'center'});
};
picker.onclick=event=>{
  if(event.target!==picker) return;
  const bounds=picker.getBoundingClientRect();
  if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) picker.close();
};
document.addEventListener('click',event=>{
  const control=event.target.closest('[data-style],[data-mode],[data-go],[data-back],[data-demo],[data-theme]');
  if(!control) return;
  const data=control.dataset;
  if(data.style){
    const positions=rememberPositions();
    focusStyle=data.style;
    if(focusStyle==='all' && appearance==='both') themeChoice=appearance='light';
    if(data.style!=='all') mobileStyle=data.style;
    updateView(positions);
  }else if(data.mode || data.theme) setMode(data.mode || data.theme);
  else if(data.go){
    const fromPicker=picker.open;
    if(fromPicker){
      if(data.go==='4') portfolioState.hidden=false;
      if(data.go==='13') portfolioState.statementDate=0;
      picker.close();
    }
    go(Number(data.go),fromPicker);
  }else if('back' in data) goBack();
  else if(data.demo) notify(data.demo);
});
document.addEventListener('keydown',event=>{
  if(picker.open || event.target.closest('input,textarea,select,[role=slider]'))return;
  if(event.key==='ArrowRight') step(1);
  if(event.key==='ArrowLeft') step(-1);
  if(event.key==='Escape' && !narrow.matches && focusStyle!=='all'){
    focusStyle='all';
    if(appearance==='both') themeChoice=appearance='light';
    updateView(rememberPositions());
  }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{
  if(themeChoice==='system') setMode('system');
});
window.addEventListener('hashchange',fromHash);
window.addEventListener('resize',fit);
narrow.addEventListener('change',()=>render(rememberPositions()));
fromHash();
