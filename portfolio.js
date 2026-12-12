// Fictional valuations for the design preview. All figures are in USD.
const investments = [
  {name:'Atlas Technology',code:'AT',group:'Stocks',value:328500,pnl:28450,units:1500,entry:200.03333,price:219},
  {name:'Global Income Note 2029',code:'GI',group:'Bonds',value:310000,pnl:-4850,units:300000,entry:104.95,price:103.33333},
  {name:'Horizon Multi-Asset Fund',code:'HF',group:'Funds',value:280000,pnl:14200,units:2000,entry:132.9,price:140},
  {name:'Northstar Healthcare',code:'NH',group:'Stocks',value:196000,pnl:12400,units:2000,entry:91.8,price:98},
  {name:'Equity Index Futures',code:'EF',group:'Derivatives',value:25500,pnl:-14500,units:10,entry:5829,price:5800},
  {name:'Index Call Option',code:'IC',group:'Derivatives',value:16000,pnl:2250,units:20,entry:6.875,price:8}
];
const accounts = [
  {name:'Trading',number:'7916',value:1284630.75,cash:125200.75,interest:3430,power:78200.75,change:61500,deposit:20000,margin:18450,items:investments},
  {name:'Income',number:'2408',value:250000,cash:35000,interest:0,power:35000,change:3250,deposit:0,margin:0,
   items:[{name:'Global Income Note 2028',code:'GI',group:'Bonds',value:215000,pnl:4200,units:200000,entry:105.4,price:107.5}]}
];
const portfolioState={account:0,hidden:false,filter:'All',sort:'Value',holding:0,range:1,point:null,statementDate:0};
function resetPortfolioPreview(id){
  Object.assign(portfolioState,{hidden:id===7,account:0,filter:'All',sort:'Value',holding:0,range:1,point:null,statementDate:0});
}
function dollars(amount,decimal=true){
  const value=Math.abs(amount).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:decimal?2:0,maximumFractionDigits:decimal?2:0});
  return portfolioState.hidden?'••••••':(amount<0?'−':'')+value;
}
function changeText(value){
  return portfolioState.hidden?'••••••':(value>=0?'+':'')+dollars(value);
}
function percent(value,total){
  return portfolioState.hidden?'•••':(100*value/total).toFixed(2)+'%';
}
function chartPoints(a){
  const amounts=a===accounts[0]
    ? [1102300,1118200,1090850,1134500,1140900,1130820,1145300,1168100,1150600,1172950,1160500,1207200,1198800,1202400,1183300,1212350,1234550,1223130.75,1248050,1236440,1269170,1264200,1271100,a.value]
    : [226000,224500,228730,230060,228890,231020,233650,232208,232770,234500,233650,236220,237990,238500,237620,239490,241100,246750,248520,247095,249130,248590,249010,a.value];
  const dates=['11 Dec 2025','9 Jan 2026','6 Feb','6 Mar','3 Apr','1 May','11 Jun','19 Jun','3 Jul','17 Jul','7 Aug','21 Aug','4 Sep','18 Sep','2 Oct','16 Oct','30 Oct','13 Nov','18 Nov','23 Nov','27 Nov','2 Dec','7 Dec','11 Dec'];
  return amounts.map((value,index)=>({value,date:index<2?dates[index]:dates[index]+' 2026'}));
}
function trend(a,style,{points=chartPoints(a),select=false,navy=false}={}){
  if(portfolioState.hidden) return '<div class="masked-chart">Balance hidden</div>';
  const floor=Math.min(...points.map(p=>p.value)),span=Math.max(...points.map(p=>p.value))-floor;
  const height=select?165:68;
  const coordinates=points.map(({value},i)=>[7+306*i/(points.length-1),height-9-(height-20)*(value-floor)/span]);
  const path=coordinates.map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join(' ');
  const fillId='fill-'+style+(select?'-point':'');
  const currentPoint=portfolioState.point ?? points.length-1;
  const [x,y]=coordinates[select?currentPoint:points.length-1];
  const markers=select?coordinates.map(([cx,cy],index)=>`<circle cx="${cx}" cy="${cy}" r="3.8" fill="currentColor"/>
    <circle class="hit-point" data-point="${index}" cx="${cx}" cy="${cy}" r="11" fill="transparent"><title>${points[index].date} · ${dollars(points[index].value)}</title></circle>`).join(''):'';
  return `<svg class="pv-trend ${navy?'on-navy':''}" aria-label="Account value from ${points[0].date} to ${points.at(-1).date}" role="img" viewBox="0 0 320 ${height}" preserveAspectRatio="none">
    <defs><linearGradient id="${fillId}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    ${[.2,.5,.8].map(fraction=>`<path d="M7 ${height*fraction}H313" stroke="currentColor" opacity=".17" stroke-dasharray="3 4"/>`).join('')}
    <path d="${path} V${height} H7Z" fill="url(#${fillId})"/>
    <path d="${path}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" vector-effect="non-scaling-stroke"/>
    ${select?`<path d="M${x} ${y}V${height}" stroke="currentColor" opacity=".55" stroke-dasharray="3 4"/>`:''}
    ${markers}<g pointer-events="none"><circle cx="${x}" cy="${y}" r="8" fill="currentColor" opacity=".23"/><circle cx="${x}" cy="${y}" r="4" fill="currentColor"/></g>
  </svg>`;
}
function portfolioScreen(id,style,ui){
  const {icon,cta,row,section,dark}=ui;
  const s=portfolioState, a=accounts[s.account];
  const hidden=s.hidden;
  const horizon=style==='horizon',prism=style==='prism';
  const accountName=`${a.name} · •• ${a.number}`;
  const valuation=id===13?chartPoints(a).at(-1-s.statementDate).date:'11 Dec 2026';
  const shortChange=hidden?'••••':`+${dollars(a.change,false)} · +${percent(a.change,a.value-a.change)}`;
  const amount=dollars(a.value);
  const control=`<button class="pv-account" data-go="6">${accountName} ${icon('chevron-down',16)}</button>`;
  const privacy=`<button class="pv-eye" data-privacy aria-label="${hidden?'Show':'Hide'} balances">${icon(hidden?'eye-off':'eye',21)}</button>`;
  const logo=`<img src="assets/logo_${dark||horizon?'dark':'light'}.png" alt="AFC" width="94">`;
  const bell=`<button aria-label="Notifications" class="round-key bell" data-go="43">${icon('bell',22)}</button>`;
  const avatar='<button data-go="46" aria-label="Profile" class="pv-avatar">KH</button>';
  const top=`<div class="pv-top">${logo}<div>${bell}${avatar}</div></div>`;
  const dataRow=(key,value)=>`<div class="pv-fact"><span>${key}</span><strong>${value}</strong></div>`;
  const heading=(title,target,action='See all')=>`<div class="pv-heading"><h3>${title}</h3><button data-go="${target}">${action} ${icon('chevron-right',16)}</button></div>`;
  const accountPicker=`<div class="pv-picker">${control}${privacy}</div>`;
  const date=`<span>As of ${valuation}</span>`;
  const gain=`<span class="pv-gain">${icon('trending-up',17)}${shortChange}</span>`;
  const chartCard=`<div class="pv-card">
    ${accountPicker}
    <button data-go="48" class="pv-value"><span>Portfolio value · USD</span>
      <b>${amount}</b><div>${gain} <small>since 13 Nov</small></div>
      ${trend(a,style,{navy:true})}
      <div class="pv-card-bottom">${date}<span>Value history ${icon('arrow-up-right',15)}</span></div>
    </button>
  </div>`;
  const margin=!a.margin?'':`<div class="pv-margin">
    <button class="pv-alert" data-go="59">
      <i>${icon('triangle-alert',21)}</i>
      <span><strong>Margin call${hidden?'':' · '+dollars(a.margin,false)}</strong><small>Action needed by 14 Dec</small></span>
    </button>
    <button class="pv-call" data-go="52" aria-label="Call my advisor">${icon('phone',17)}${prism?'':'Advisor'}</button>
  </div>`;
  const shortcuts=`<div class="pv-quick">${[[49,'Statements','file-text'],[9,'Holdings','chart-pie'],[18,'Trade','arrow-left-right'],[33,'Car Financing','car-front']].map(([target,title,name])=>
    `<button data-go="${target}"><span>${icon(name,23)}</span>${title}</button>`).join('')}</div>`;
  const advisor=`<div class="pv-advisor">
    <button data-go="52"><i>${icon('headset',22)}</i><span><small>Your advisor</small><b>Advisory Desk</b></span></button>
    <button data-go="52" aria-label="Call advisor">${icon('phone',19)}</button>
    <button data-go="39" aria-label="Ask AFC">${icon('messages-square',19)}</button>
    <button data-go="32" aria-label="Email AFC">${icon('mail',19)}</button>
  </div>`;
  const article=`${heading('Latest insights',19)}<button class="pv-story" data-go="51" data-ed-article="0"><img src="assets/about/markets.jpg" alt=""><span><small>Economy · 12 Nov 2026</small><strong>Inflation and your purchasing power</strong></span>${icon('chevron-right',19)}</button>`;
  const categories=['Stocks','Bonds','Funds','Derivatives','Cash & interest'];
  const classTotals=categories.map((group,i)=>({
    group,index:i,total:i===4?a.cash+a.interest:a.items.filter(h=>h.group===group).reduce((sum,h)=>sum+h.value,0)
  })).filter(item=>item.total);
  function allocation(compact){
    if(hidden) return '<div class="pv-surface masked-chart">Allocation hidden</div>';
    let offset=0;
    const segments=classTotals.map(({group,index,total})=>{
      const pct=100*total/a.value;
      const arc=`<circle class="pv-c${index}" cx="70" cy="70" r="57" fill="none" stroke="var(--slice)" stroke-width="19" pathLength="100" stroke-dasharray="${pct-.85} 100" stroke-dashoffset="${-offset}" data-group="${group}"><title>${group} · ${percent(total,a.value)}</title></circle>`;
      offset+=pct;
      return arc;
    });
    const key=classTotals.map(({group,index,total})=>`<button class="pv-c${index}" data-group="${group}"><i></i><span>${group}</span>${compact?'':`<small>${dollars(total)}</small>`}<b>${percent(total,a.value)}</b></button>`);
    return `<div class="pv-surface pv-allocation ${compact?'compact':''}">
      <div class="pv-wheel"><svg viewBox="0 0 140 140" role="img" aria-label="Asset allocation">${segments.join('')}</svg>
        <button data-go="12"><b>${classTotals.length}</b>${compact?'Classes':'Asset classes'}</button></div>
      <div class="pv-key">${key.join('')}</div>
    </div>`;
  }
  function home(){
    if(horizon) return `<div class="pv-sky">
      ${top}<div class="pv-sky-head">${control}${privacy}</div>
      <button class="pv-sky-value" data-go="48">
        <span>Portfolio value · USD</span><b>${amount}</b>
        <span>${gain} since 13 Nov</span>
      </button>
      <div class="pv-sky-meta">${date}<button data-go="48">View history ${icon('arrow-up-right',15)}</button></div>
    </div><div class="pv-sky-body">${shortcuts}${margin}${advisor}${article}</div>`;
    if(prism) return `<div class="pv-prism-top">${avatar}<div>Good morning,<strong>Karim</strong></div>${bell}</div>
      <div class="pv-plain">
        ${accountPicker}
        <button class="pv-balance" data-go="48"><b>${amount}</b><span>${gain} since 13 Nov</span></button>
        <div class="pv-plain-bottom">Portfolio value · USD ${date}</div>
      </div>
      ${margin}${heading('Asset allocation',12,'Details')}${allocation(true)}
      ${shortcuts}${heading('Top holdings',9)}${holdingList(a.items.slice(0,2))}${advisor}${article}`;
    return `${top}<h2 class="pv-welcome">Good morning, Karim</h2>${chartCard}${margin}${shortcuts}${advisor}${article}`;
  }
  function holdingList(items,byExposure=false){
    if(!items.length) return `<p class="pv-note">No holdings match these filters.</p><button class="ui-action" data-reset-filter>Reset filters</button>`;
    return `<div class="pv-list">${items.map(h=>`<button data-holding="${a.items.indexOf(h)}" style="--weight:${hidden?0:h.value/a.value*100}%" class="pv-c${categories.indexOf(h.group)}">
      <i class="pv-c${categories.indexOf(h.group)}">${h.code}</i>
      <span>${h.name}<small>${h.group} · ${percent(byExposure?exposure(h):h.value,a.value)}</small></span>
      <span>${dollars(byExposure?exposure(h):h.value,false)}<small class="${hidden||byExposure?'':h.pnl<0?'loss':'profit'}">${byExposure?'Exposure':changeText(h.pnl)}</small></span></button>`).join('')}</div>`;
  }
  const baseInfo=`<div class="pv-meta">${control}${privacy}</div><p class="pv-asof">USD · Valued as of ${valuation}</p>`;
  const totals=a.items.reduce((sum,h)=>sum+h.value,0);
  const unrealized=a.items.reduce((sum,h)=>sum+h.pnl,0);
  const portfolioLinks=`<div class="pv-links">${[[9,'Holdings','layers'],[12,'Allocation','chart-pie'],[49,'Statements','files']].map(([to,title,name])=>`<button data-go="${to}">${icon(name,19)}${title}</button>`).join('')}</div>`;
  const facts=`<div class="pv-surface">${dataRow('Invested assets',dollars(totals))}${dataRow('Cash balance',dollars(a.cash))}${a.interest?dataRow('Accrued interest',dollars(a.interest)):''}${dataRow('Net asset value',amount)}${dataRow('Buying power',dollars(a.power))}${dataRow('Unrealized gain',changeText(unrealized))}</div>`;
  const subnav=`${row(8,'Portfolio breakdown','Figures and top exposures','list-tree')}${row(14,'Exposure and cash','Cash available and collateral','wallet')}${row(48,'Value history','Compare valuations','chart-line')}`;
  const transactions=`<div class="pv-surface">${dataRow('Change in value',changeText(a.change))}${dataRow('Net deposits',dollars(a.deposit))}${dataRow('Investment gain',changeText(a.change-a.deposit))}</div>`;
  const actions=`${row(52,'Talk to my advisor','Call or request a callback','phone')}${row(39,'Ask AFC','Get help reading your statement','message-square')}`;
  switch(id){
    case 4: case 7:return home();
    case 5:return `${prism?`${baseInfo}<button data-go="48" class="pv-balance"><b>${amount}</b>${gain}</button>${allocation(true)}`:chartCard}
      ${margin}${portfolioLinks}${heading('Account summary',8,'Details')}${facts}
      ${section('Since 13 Nov 2026')}${transactions}
      <p class="pv-note">The investment gain excludes deposits and withdrawals.</p>${subnav}${actions}`;
    case 6: case 58:return `<div class="pv-mast"><span>Combined value · USD</span><b>${dollars(accounts[0].value+accounts[1].value)}</b>2 accounts · ${valuation}</div>
      ${section(id===6?'Choose an account':'Included accounts')}
      ${accounts.map((item,index)=>`<button class="pv-surface pv-choose" data-account="${index}">
        <div>${icon(index?'landmark':'chart-no-axes-combined',22)} ${item.name} · •• ${item.number}
        ${s.account===index?icon('circle-check',20):icon('chevron-right',18)}</div>
        <b>${dollars(item.value)}</b>
        <small>USD · ${valuation}</small>
        ${item.margin?'<em>Margin call · Action needed</em>':''}</button>`).join('')}
      ${id===6?row(58,'All accounts','View the combined balance','layers'):row(59,'Trading account needs attention','View the outstanding margin call','triangle-alert')}`;
    case 8:return `${baseInfo}${facts}<p class="pv-note">Unrealized gain or loss compares the latest valuation with the purchase cost of investments you still own.</p>
      ${section('Top holdings by exposure')}${holdingList([...a.items].sort((x,y)=>exposure(y)-exposure(x)).slice(0,3),true)}
      ${row(14,'How exposure works','See futures and cash details','info')}${cta(13,'Original statement')}`;
    case 9:{
      const positions=a.items.filter(h=>s.filter==='All'||h.group===s.filter);
      if(s.sort==='Name')positions.sort((x,y)=>x.name.localeCompare(y.name));
      if(s.sort==='Gain')positions.sort((x,y)=>y.pnl-x.pnl);
      return `${baseInfo}${prism?`<div class="pv-strip"><div><small>Invested assets</small><b>${dollars(totals,false)}</b></div><div><small>Unrealized gain</small><b>${changeText(unrealized)}</b></div></div>`:''}<label class="pv-search">${icon('search',20)}<input type="search" data-search-holdings placeholder="Search holdings" aria-label="Search holdings"></label>
        <div class="pv-filterbar"><button data-go="10">${icon('sliders-horizontal',17)} ${s.filter==='All'?'Filter & sort':s.filter} · ${s.sort}</button>
        ${s.filter!=='All'||s.sort!=='Value'?'<button data-reset-filter>Reset</button>':`<span>${positions.length} positions</span>`}</div>
        ${holdingList(positions)}<p class="pv-note" data-empty-search hidden>No matching holdings</p><p class="pv-note">Each position shows its share of account value and its unrealized gain or loss.</p>${portfolioLinks}${actions}`;
    }
    case 10:{
      const chip=(name,key)=>`<button data-pv-choice="${key}" data-value="${name}" aria-pressed="${s[key]===name}">${name}</button>`;
      const count=a.items.filter(h=>s.filter==='All'||h.group===s.filter).length;
      return `${baseInfo}${section('Asset class')}<div class="pv-chips">${['All',...new Set(a.items.map(h=>h.group))].map(item=>chip(item,'filter')).join('')}</div>
        ${section('Sort by')}<div class="pv-chips">${['Value','Gain','Name'].map(item=>chip(item,'sort')).join('')}</div>
        <p class="pv-note">Value and gain show the highest figure first. Name sorts from A to Z.</p>
        ${cta(9,`Show ${count} ${count===1?'holding':'holdings'}`)}<button class="pv-reset" data-reset-filter>Reset</button>`;
    }
    case 11:{
      const h=a.items[s.holding]||a.items[0];
      const priceSuffix=h.group==='Bonds'?'% of face value':'';
      const price=value=>hidden?'••••':priceSuffix?value.toFixed(2)+'%':dollars(value);
      return `${baseInfo}<div class="pv-mast">${h.group} · ${h.name}<b>${dollars(h.value)}</b>Estimated value</div>
        <div class="pv-surface">${dataRow('Unrealized gain / loss',changeText(h.pnl))}${dataRow('Portfolio weight',percent(h.value,a.value))}${dataRow('Exposure',dollars(exposure(h)))}${dataRow(h.group==='Bonds'?'Face value':'Quantity',hidden?'••••':h.units.toLocaleString('en-US'))}${dataRow('Entry price',price(h.entry))}${dataRow('Valuation price',price(h.price))}</div>
        <p class="pv-note">${h.code==='EF'?hidden?'Exposure is the size of the position controlled by your contracts.':'10 contracts × 5,800 points × $50 per point gives $2.9 million of exposure. A futures contract can control more than its account value.':priceSuffix?'Bond prices are shown as a percentage of face value.':'Unrealized gain or loss is the change in the value of your open position since purchase.'}</p>${cta(52,'Discuss with my advisor')}`;
    }
    case 12:return `${baseInfo}${section('By asset class')}${allocation(false)}
      <p class="pv-note">Select a class to see its holdings. Weights use the total account value, including cash and accrued interest.</p>${portfolioLinks}${row(14,'Exposure and cash','','wallet')}`;
    case 14:return `${baseInfo}${section('Cash in USD')}<div class="pv-surface">
      ${dataRow('Cash balance',dollars(a.cash))}${dataRow('Held as collateral',dollars(a.cash-a.power))}${dataRow('Available cash',dollars(a.power))}</div>
      ${section('Exposure vs. account value')}<div class="pv-surface">${a.items.map(h=>dataRow(h.name,percent(exposure(h),a.value))).join('')}</div>
      <p class="pv-note">${a.margin?'A futures contract controls a larger investment for a smaller cash deposit. Its exposure can exceed 100% of the account value.':'Each percentage compares exposure to the total account value.'}</p>${actions}`;
    case 48:{
      const dates=chartPoints(a).slice([0,-18,-7][s.range]);
      const selection=s.point??dates.length-1;
      const selected=dates[selection]||dates.at(-1);
      const delta=selected.value-dates[0].value;
      return `${baseInfo}<div class="pv-surface pv-history">
        <div class="pv-chips">${['1 year','6 months','Since 13 Nov'].map((title,index)=>`<button data-range="${index}" aria-pressed="${s.range===index}">${title}</button>`).join('')}</div>
        <p>${selected.date} · USD</p><b>${dollars(selected.value)}</b>
        <span>${changeText(delta)} since ${dates[0].date}</span>${trend(a,style,{points:dates,select:true})}
        <div class="pv-axis"><span>${dates[0].date}</span><span>${dates.at(-1).date}</span></div>
        ${hidden?'':`<input type="range" aria-label="Select valuation date" min="0" max="${dates.length-1}" value="${selection}" data-history>`}</div>
        ${section('Since 13 Nov 2026')}${transactions}
        <p class="pv-note">${a.deposit?'A deposit on 18 Nov increased the account balance. The investment gain excludes this deposit.':'There were no deposits or withdrawals during this period.'}</p>${row(49,'Statements','','files')}`;
    }
    case 49:return `${baseInfo}${section('Portfolio valuations')}<label class="pv-year">Statement year<select aria-label="Statement year" data-year><option value="all">All years</option><option>2026</option><option>2025</option></select></label><div class="pv-list">${[...chartPoints(a)].reverse().map((p,i)=>
      `<button data-statement="${i}" data-issued="${p.date.slice(-4)}"><i>${icon('file-text',20)}</i><span>${p.date}<small>${accountName} · PDF</small></span>${icon('chevron-right',18)}</button>`).join('')}</div>
      ${row(45,'Statement notifications','','bell')}`;
    case 13:{
      const p=chartPoints(a).at(-1-s.statementDate);
      return `${baseInfo}${hidden?'<p class="pv-note">Show balances to read the statement.</p>':`
        <div class="pv-paper"><img src="assets/logo_light.png" alt="AFC" width="84">
          <h3>Portfolio valuation</h3><p>${p.date} · USD · ${accountName}</p>
          ${dataRow('Account value',dollars(p.value))}
          ${s.statementDate===0?`${dataRow('Invested assets',dollars(totals))}${dataRow('Cash balance',dollars(a.cash))}${dataRow('Accrued interest',dollars(a.interest))}<h4>Holdings</h4>${a.items.map(h=>dataRow(h.name,dollars(h.value))).join('')}`:''}
          <small>Design preview · 1 / 1</small></div>
        <button class="ui-action" data-download>${icon('printer',20)} Print or save PDF</button>`}${row(49,'All statements','','files')}`;
    }
    case 59:return `<div class="pv-warning"><span>${icon('triangle-alert',24)} Action needed</span><b>${dollars(accounts[0].margin)}</b>Trading · •• 7916 · Due 14 Dec 2026</div>
      ${section('What this means')}<p class="pv-note">The trading account needs additional collateral. Contact your advisor to discuss how to cover the outstanding amount.</p>${cta(52,'Call my advisor')}${row(32,'Contact AFC','','phone')}`;
    case 60:return `<div class="pv-surface pv-offline">${icon('wifi-off',38)}<h3>Unable to update</h3><p>Check your connection and try again.</p>${cta(5,'Try again')}</div>${row(32,'Contact AFC','','phone')}`;
  }
}
function exposure(holding){
  return holding.code==='EF'?holding.units*holding.price*50:holding.value;
}

// All three handsets follow the same account and privacy choices.
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-privacy],[data-group],[data-account],[data-range],[data-point],[data-pv-choice],[data-reset-filter],[data-statement],[data-holding],[data-download]');
  if(!target) return;
  const data=target.dataset;
  const s=portfolioState;
  if('privacy' in data){
    s.hidden=!s.hidden;
    if(current===4 || current===7) current=s.hidden?7:4;
  }else if(data.account){
    Object.assign(s,{account:Number(data.account),holding:0,point:null,filter:'All',statementDate:0});
    const previous=trail.at(-1)?.id;
    return go([4,7,49,9].includes(previous)?previous:5);
  }else if(data.group){
    if(data.group==='Cash & interest') return go(14);
    s.filter=data.group;
    return go(9);
  }else if(data.holding){
    s.holding=Number(data.holding);
    return go(11);
  }else if(data.statement){
    s.statementDate=Number(data.statement);
    return go(13);
  }else if(data.pvChoice){
    s[data.pvChoice]=data.value;
  }else if('resetFilter' in data){
    s.filter='All';
    s.sort='Value';
  }else if(data.range){
    s.range=Number(data.range);
    s.point=null;
  }else if(data.point) s.point=Number(data.point);
  else if('download' in data){
    const sheet=target.closest('.device').querySelector('.pv-paper');
    if(!sheet || s.hidden) return;
    sheet.classList.add('print-sheet');
    window.print();
    sheet.classList.remove('print-sheet');
    return;
  }
  updateView(rememberPositions());
});

document.addEventListener('input',event=>{
  const el=event.target;
  if(el.hasAttribute('data-year')){
    for(const choice of document.querySelectorAll('[data-year]')) choice.value=el.value;
    for(const item of document.querySelectorAll('[data-issued]')) item.hidden=el.value!=='all' && item.dataset.issued!==el.value;
  }
  if(el.hasAttribute('data-search-holdings')){
    const query=el.value.trim().toLowerCase();
    stage.querySelectorAll('.screen-main').forEach(screen=>{
      const hits=screen.querySelectorAll('[data-holding]');
      const empty=screen.querySelector('[data-empty-search]');
      const search=screen.querySelector('[data-search-holdings]');
      if(search!==el) search.value=el.value;
      for(const item of hits) item.hidden=!item.textContent.toLowerCase().includes(query);
      empty.hidden=Array.from(hits).some(hit=>!hit.hidden);
    });
  }
  if(el.hasAttribute('data-history')){
    portfolioState.point=Number(el.value);
    stage.querySelectorAll('.showcase').forEach(showcase=>{
      const copy=document.createElement('div');
      copy.innerHTML=portfolioScreen(48,showcase.dataset.name,ui);
      const card=showcase.querySelector('.pv-history');
      const next=copy.querySelector('.pv-history');
      for(const selector of ['p','b','span','.pv-trend']){
        const part=':scope > '+selector;
        card.querySelector(part).replaceWith(next.querySelector(part));
      }
      card.querySelector('[data-history]').value=el.value;
    });
  }
});
