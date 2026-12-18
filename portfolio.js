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
  {name:'Trading',number:'7916',value:1284630.75,cash:125200.75,interest:3430,power:78200.75,collateral:47000,margin:18450,items:investments},
  {name:'Income',number:'2408',value:250000,cash:35000,interest:0,power:35000,collateral:0,margin:0,
   items:[{name:'Global Income Note 2028',code:'GI',group:'Bonds',value:215000,pnl:4200,units:200000,entry:105.4,price:107.5}]}
];
const portfolioState={};
function resetPortfolioPreview(id){
  Object.assign(portfolioState,{hidden:id===7,account:0,filter:'All',sort:'Value',holding:0,range:0,point:null});
}
resetPortfolioPreview(4);
function availableCash(a){return a.cash-a.collateral}
function dollars(amount,decimal=true){
  const value=Math.abs(amount).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:decimal?2:0,maximumFractionDigits:decimal?2:0});
  return portfolioState.hidden?'••••••':(amount<0?'−':'')+value;
}
function changeText(value,decimal=true){
  return portfolioState.hidden?'••••••':(value>=0?'+':'')+dollars(value,decimal);
}
function percent(value,total){
  return portfolioState.hidden?'•••':(100*value/total).toFixed(2)+'%';
}
function signedRate(rate){
  return portfolioState.hidden?'••••':(rate>0?'+':rate<0?'−':'')+percent(Math.abs(rate),1);
}
function holdingRate(h){
  // Use the price change relative to entry, including for contracts where exposure differs from margin.
  return (h.price-h.entry)/h.entry;
}
const returnPeriods=['Since inception','2026 YTD','2025'];
// Example valuations only. Each row records the balance AFTER the signed external
// flow at the same instant. Changing value alone cannot identify cash flows.
// Date | Trading NAV | Income NAV | Trading flow | Income flow
const snapshots=[
  ['2024-12-31',1000000,210000],
  ['2025-01-31',1021200,211005],
  ['2025-02-28',1035720,214970],
  ['2025-03-31',1023150,212650],
  ['2025-04-30',1050500,215620],
  ['2025-05-30',1040200,220800,0,3500],
  ['2025-06-30',1077600,221000,20000],
  ['2025-07-31',1062500,223100],
  ['2025-08-29',1081100,221250],
  ['2025-09-30',1079600,225450],
  ['2025-10-31',1098240,227950],
  ['2025-11-28',1091150,225210],
  ['2025-12-31',1102300,226000],
  ['2026-01-30',1118200,224500],
  ['2026-02-27',1090850,228730,-15000],
  ['2026-03-31',1134500,230060],
  ['2026-04-30',1140900,228890,0,-2500],
  ['2026-05-29',1130820,231020],
  ['2026-06-30',1168100,233650],
  ['2026-07-31',1150600,232770],
  ['2026-08-31',1172950,234500],
  ['2026-09-30',1207200,237990],
  ['2026-10-30',1183300,241100],
  ['2026-11-13',1223130.75,246750],
  ['2026-11-18',1248050,248520,20000],
  ['2026-11-23',1236440,247095],
  ['2026-11-27',1269170,249130],
  ['2026-12-02',1264200,248590],
  ['2026-12-07',1271100,249010],
  ['2026-12-11',accounts[0].value,accounts[1].value]
];
const portfolioDate=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const valuationDate=portfolioDate.format(new Date(snapshots.at(-1)[0]));
function portfolioPerformance(a,range=portfolioState.range){
  const column=accounts.indexOf(a)+1;
  const rows=snapshots.filter(([day])=>range===0||(range===1?day>='2025-12-31':day<='2025-12-31'));
  const opening=rows[0][column],origin=Date.parse(rows[0][0]),duration=Date.parse(rows.at(-1)[0])-origin;
  let factor=1,deposits=0,withdrawals=0;
  const points=rows.map((row,i)=>{
    const value=row[column],flow=i?row[column+2]||0:0;
    // Geometrically link each pre-flow closing NAV to its prior post-flow opening NAV.
    if(i)factor*=(value-flow)/rows[i-1][column];
    deposits+=Math.max(flow,0);
    withdrawals+=Math.max(-flow,0);
    const date=portfolioDate.format(new Date(row[0]));
    return {date,value,rate:factor-1,deposits,withdrawals,gain:value-opening-deposits+withdrawals,time:(Date.parse(row[0])-origin)/duration};
  });
  return {...points.at(-1),opening,points,label:returnPeriods[range],start:points[0].date,end:points.at(-1).date};
}
function trend(a,style,{points=portfolioPerformance(a).points,select=false,navy=false}={}){
  if(portfolioState.hidden)return '<div class="masked-chart">Performance hidden</div>';
  const floor=Math.min(0,...points.map(p=>p.rate)),ceiling=Math.max(0,...points.map(p=>p.rate));
  const height=select?140:68,span=ceiling-floor||1;
  const coordinates=points.map(p=>[8+304*p.time,height-10-(height-22)*(p.rate-floor)/span]);
  const line=coordinates.map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join(' ');
  const fillId='growth-'+style+(select?'-point':'');
  const [x,y]=coordinates[select?portfolioState.point:null]||coordinates.at(-1);
  const focus=select?`<path d="M${x} 6V${height-6}" stroke="currentColor" opacity=".55" stroke-dasharray="3 3"/>`:'';
  return `<svg class="pv-trend ${navy?'on-navy':''}" aria-label="Time-weighted return from ${points[0].date} to ${points.at(-1).date}" role="img" viewBox="0 0 320 ${height}" preserveAspectRatio="none">
    <defs><linearGradient id="${fillId}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".27"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    ${[.13,.5,.87].map(fraction=>`<path d="M8 ${height*fraction}H312" stroke="currentColor" opacity=".18" stroke-dasharray="3 4"/>`).join('')}
    <path d="${line} V${height} H8Z" fill="url(#${fillId})"/>
    <path d="${line}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" vector-effect="non-scaling-stroke"/>
    ${focus}<circle cx="${x}" cy="${y}" r="8" fill="currentColor" opacity=".24"/><circle cx="${x}" cy="${y}" r="4.2" fill="currentColor"/>
  </svg>`;
}
function portfolioScreen(id,style,ui){
  const {icon,cta,row,section,dark}=ui;
  const s=portfolioState, a=accounts[s.account];
  const hidden=s.hidden;
  const horizon=style==='horizon',prism=style==='prism';
  const accountName=`${a.name} · •• ${a.number}`;
  const valuation=valuationDate;
  const performance=portfolioPerformance(a);
  const amount=dollars(a.value);
  const control=`<button class="pv-account" data-go="6">${accountName} ${icon('chevron-down',16)}</button>`;
  const privacy=`<button class="pv-eye" data-privacy aria-label="${hidden?'Show':'Hide'} balances">${icon(hidden?'eye-off':'eye',21)}</button>`;
  const dataRow=(key,value)=>`<div class="pv-fact"><span>${key}</span><strong>${value}</strong></div>`;
  const heading=(title,target,action='See all')=>`<div class="pv-heading"><h3>${title}</h3><button data-go="${target}">${action} ${icon('chevron-right',16)}</button></div>`;
  const accountPicker=`<div class="pv-picker">${control}${privacy}</div>`;
  const date=`<span>As of ${valuation}</span>`;
  const margin=!a.margin?'':`<div class="pv-margin">
    <button class="pv-alert" data-go="59">
      <i>${icon('triangle-alert',21)}</i>
      <span><strong>Margin call${hidden?'':' · '+dollars(a.margin,false)}</strong><small>Action needed by 14 Dec</small></span>
    </button>
    <button class="pv-call" data-go="52" aria-label="Call my advisor">${icon('phone',17)}${prism?'':'Advisor'}</button>
  </div>`;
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
  function holdingList(items,byExposure=false){
    if(!items.length) return `<p class="pv-note">No holdings match these filters.</p><button class="ui-action" data-reset-filter>Reset filters</button>`;
    const denominator=byExposure?Math.max(a.value,...items.map(exposure)):a.value;
    return `<div class="pv-list">${items.map(h=>`<button data-holding="${a.items.indexOf(h)}" style="--weight:${hidden?0:(byExposure?exposure(h):h.value)/denominator*100}%" class="pv-c${categories.indexOf(h.group)}">
      <i class="pv-c${categories.indexOf(h.group)}">${h.code}</i>
      <span>${h.name}<small>${h.group} · ${percent(byExposure?exposure(h):h.value,a.value)}</small></span>
      <span>${dollars(byExposure?exposure(h):h.value,false)}<small class="${hidden||byExposure?'':h.pnl<0?'loss':'profit'}">${byExposure?'Exposure':`${changeText(h.pnl,false)} · ${signedRate(holdingRate(h))}`}</small></span></button>`).join('')}</div>`;
  }
  const totals=a.items.reduce((sum,h)=>sum+h.value,0);
  const unrealized=a.items.reduce((sum,h)=>sum+h.pnl,0);
  const baseInfo=`<div class="pv-meta">${control}${prism?`<span>USD · ${valuation}</span>`:''}${privacy}</div>
    ${prism?'':`<p class="pv-asof">USD · Valued as of ${valuation}</p>`}`;
  const portfolioLinks=`<div class="pv-links">${[[9,'Holdings','layers'],[12,'Allocation','chart-pie'],[49,'Latest PV','file-text']].map(([to,title,name])=>`<button data-go="${to}">${icon(name,19)}${title}</button>`).join('')} </div>`;
  const summary=[
    ['Invested assets',dollars(totals)],['Cash balance',dollars(a.cash)],
    ['Buying power',dollars(a.power)],['Unrealized P&L',changeText(unrealized)]
  ];
  const rangeControls=()=>returnPeriods.map((title,index)=>`<button data-range="${index}" aria-pressed="${s.range===index}">${title}</button>`).join('');
  const facts=`<div class="pv-surface pst-facts">
      ${summary.map(([title,value])=>dataRow(title,value)).join('')}
      ${a.interest?dataRow('Accrued interest',dollars(a.interest)):''}
      ${dataRow('Net asset value',amount)}</div>`;
  const actions=`${row(52,'Talk to my advisor','Call or request a callback','phone')}${row(39,'Ask AFC','Get help reading your valuation','message-square')}`;
  const shell=(body,cls='')=>`<div class="pst pst-${id} ${cls}">${body}</div>`;
  const metrics=items=>`<div class="pst-metrics">${items.map(([title,value])=>`<div><small>${title}</small><b>${value}</b></div>`).join('')}</div>`;
  const graphic=(items)=>hidden?'':`<div class="pst-band" aria-hidden="true">${items.filter(item=>item.total>0).map(({total,index})=>`<i style="flex:${total}" class="pv-c${index}"></i>`).join('')}</div>`;
  const badge=(label,value,meta='')=>`<div class="pst-badge"><span>${label}</span><b>${value}</b>${meta?`<span>${meta}</span>`:''}</div>`;
  const panorama=(title,value,meta,photo='horizon.png')=>`<div class="pst-panorama" style="--photo:url('assets/about/${photo}')">${accountPicker}${badge(title,value,meta)}</div>`;
  const allocationList=()=>classTotals.map(({group,index,total})=>`<button data-group="${group}" class="pst-weight pv-c${index}">
    <span>${group}</span><small>${dollars(total)}</small><b>${percent(total,a.value)}</b>
    <i style="--fraction:${100*total/a.value}%"></i></button>`).join('');
  const exposureNote=a.margin?'Futures can control more than the account value. That’s why exposure can exceed 100%.':'Exposure is the size of a position compared with your account value.';
  switch(id){

    case 5:{
      const valueTitle=badge('Portfolio value · USD',amount,`Available cash ${dollars(availableCash(a))}`);
      const returnChip=`<button class="pv-return-link" data-go="48">
        ${horizon?'':`<span>${performance.label}</span>`}
        <b>${signedRate(performance.rate)}</b> ${icon('arrow-up-right',17)}</button>`;
      const summaryBlock=`${heading('Account summary',8,'Breakdown')}${metrics(summary)}`;
      const analysis=`${heading('Asset allocation',12,'Details')}${allocation(true)}`;
      const shortcut=`<button data-go="48" class="pv-spark">
          ${trend(a,style,{navy:!horizon&&!prism})}
          <span class="pv-axis"><span>${performance.start}</span><span>${performance.end}</span></span></button>`;
      const period=`<div class="pv-chips pv-overview-ranges">${rangeControls()}</div>`;
      const nav=`${row(14,'Exposure and cash','View cash and collateral','wallet')}${actions}`;
      if(horizon)return shell(`${panorama('Portfolio value · USD',amount,`Available cash ${dollars(availableCash(a))}`)}
        <div class="pst-float">${portfolioLinks}</div>${margin}
        <div class="pv-heading pv-return-score"><h3>Performance</h3>${returnChip}</div>
        ${shortcut}${period}<p class="pv-note pv-explain">Returns exclude deposits and withdrawals.</p>${analysis}${summaryBlock}${nav}`);
      if(prism)return shell(`${baseInfo}
        <div class="pv-split">${valueTitle}
          <button class="pv-tile" data-go="48">${signedRate(performance.rate)} ${trend(a,style)}<small>${performance.label}</small></button></div>
        ${margin}${portfolioLinks}${analysis}${summaryBlock}${nav}`);
      return shell(`<div class="pv-card pv-overview">
          ${accountPicker}${valueTitle}
          <div class="pv-heading pv-return-score"><h3>Performance</h3>${returnChip}</div>${shortcut}
        </div>${margin}${portfolioLinks}${summaryBlock}${analysis}${nav}`);
    }
    case 6: case 58:{
      const combined=accounts.reduce((sum,item)=>sum+item.value,0);
      const segment=accounts.map((item,index)=>({index,total:item.value}));
      const all=id===58;
      const total=`<div class="pst-sum">
        <div class="pst-cap">${icon('wallet',19)} Combined value · USD ${privacy}</div>
        <b>${dollars(combined)}</b><span>${accounts.length} accounts · As of ${valuation}</span>
        ${prism||all?graphic(segment):''}</div>`;
      const cards=accounts.map((item,index)=>{
        const selected=s.account===index;
        const weight=percent(item.value,combined);
        const label=all?`${weight} of total`:`•• ${item.number} · USD`;
        const change=signedRate(portfolioPerformance(item,0).rate);
        return `<button class="pst-wallet pv-c${index}" data-account="${index}" aria-pressed="${selected}">
          <div class="pst-wallet-top"><i>${icon(index?'landmark':'chart-no-axes-combined',22)}</i>
          <span><strong>${item.name}${all?' · •• '+item.number:''}</strong><small>${label}</small></span>
          ${icon(!all&&selected?'circle-check':'chevron-right',20)}</div>
          <b>${dollars(item.value)}</b>
          <small>${change} since inception</small>
          ${prism&&!hidden?`<div class="pst-track"><i style="width:${weight}"></i></div>`:''}
          ${item.margin?`<em>${icon('triangle-alert',15)} Margin call · Action needed</em>`:''}
        </button>`;
      });
      const bottom=all?row(59,'Trading account needs attention','View margin call','triangle-alert'):row(58,'All accounts','View both accounts together','layers');
      return shell(`${total}${section(all?'Share of total value':'Choose an account')}
        <div class="pst-wallets">${cards.join('')}</div>${bottom}`);
    }
    case 8:{
      const composition=graphic([{index:0,total:totals},{index:1,total:a.cash+a.interest}]);
      const details=`<div class="pst-total">${badge('Net asset value',amount)}${composition}
        <div class="pst-pair"><span>Invested ${percent(totals,a.value)}</span><span>Cash & interest ${percent(a.cash+a.interest,a.value)}</span></div></div>`;
      const largest=holdingList([...a.items].sort((x,y)=>exposure(y)-exposure(x)).slice(0,3),true);
      const breakdown=horizon?`${panorama('Net asset value · USD',amount,date,'why-afc.jpg')}<div class="pst-float">${metrics(summary)}</div>`
        :`${baseInfo}${prism?details+metrics(summary):facts}`;
      return shell(`${breakdown}${heading('Top holdings by exposure',14,'Details')}${largest}
        <p class="pv-note">${exposureNote} Unrealized gain or loss compares the latest value with the original cost of your open positions.</p>
        ${row(14,'How exposure works','See futures and cash details','info')}${cta(13,'Latest valuation PDF')}`);
    }
    case 9:{
      const positions=a.items.filter(h=>s.filter==='All'||h.group===s.filter);
      if(s.sort==='Name') positions.sort((x,y)=>x.name.localeCompare(y.name));
      if(s.sort==='Gain') positions.sort((x,y)=>y.pnl-x.pnl);
      const search=`<label class="pv-search">${icon('search',19)}<input type="search" data-search-holdings placeholder="Search holdings" aria-label="Search holdings"></label>`;
      const filters=`<button data-go="10">${icon('sliders-horizontal',17)} ${s.filter==='All'?'Filter & sort':s.filter} · ${s.sort}</button>`;
      const active=s.filter!=='All'||s.sort!=='Value';
      const reset=active?'<button data-reset-filter>Reset</button>':`<span>${positions.length} ${positions.length===1?'position':'positions'}</span>`;
      const controls=horizon?`${panorama('Invested assets · USD',dollars(totals),date,'towers.jpg')}
        <div class="pst-float">${search}</div><div class="pv-filterbar">${filters}${reset}</div>`
        :prism?`${baseInfo}${metrics([summary[0],summary[3]])}
        <div class="pv-filterbar">${search}${filters}</div>${active?reset:''}`
        :`${baseInfo}${search}<div class="pv-filterbar">${filters}${reset}</div>`;
      return shell(`${controls}${holdingList(positions)}
        <p class="pv-note" data-empty-search hidden>No matching holdings</p>
        <p class="pv-note">The second line shows unrealized P&L in dollars and as a percentage.</p>${portfolioLinks}${actions}`);
    }
    case 10:{
      const classes=['All',...new Set(a.items.map(h=>h.group))];
      const names={All:'layers',Stocks:'chart-candlestick',Bonds:'landmark',Funds:'blocks',Derivatives:'git-branch'};
      const countFor=name=>a.items.filter(h=>name==='All'||h.group===name).length;
      const count=countFor(s.filter);
      const options=classes.map(name=>`<button data-pv-choice="filter" data-value="${name}" aria-pressed="${s.filter===name}">
        ${icon(names[name],20)}<span>${name}</span><small>${countFor(name)}</small>
        ${icon(s.filter===name?'circle-check':'circle',18)}</button>`).join('');
      const sort=`<div class="pv-chips">${['Value','Gain','Name'].map(name=>`<button data-pv-choice="sort" data-value="${name}" aria-pressed="${s.sort===name}">${name} ${icon(name==='Name'?'arrow-down-a-z':'arrow-down-wide-narrow',16)}</button>`).join('')}</div>`;
      const filters=`${section('Asset class')}<div class="pst-options">${options}</div>`;
      const sorts=`${section('Sort by')}${sort}`;
      return shell(`${baseInfo}${prism?sorts+filters:filters+sorts}
        <p class="pv-note">${s.sort==='Name'?'Holdings are listed from A to Z.':'Highest '+s.sort.toLowerCase()+' first.'}</p>
        <div class="pst-apply"><button class="pv-reset" data-reset-filter>Reset</button>${cta(9,`Show ${count} ${count===1?'holding':'holdings'}`)}</div>`);
    }
    case 11:{
      const h=a.items[s.holding]||a.items[0];
      const bond=h.group==='Bonds';
      const price=value=>hidden?'••••':bond?value.toFixed(2)+'%':dollars(value);
      const unitLabel=bond?'Face value':'Quantity';
      const units=hidden?'••••':h.units.toLocaleString('en-US');
      const pnl=`<span class="pv-change ${hidden?'':h.pnl<0?'loss':'profit'}">${changeText(h.pnl)} <span>${signedRate(holdingRate(h))}</span></span>`;
      const summary=`<div class="pst-instrument">
        <i>${h.code}</i><div><strong>${h.name}</strong><small>${h.group} · USD</small></div></div>`;
      const value=badge('Estimated value',dollars(h.value));
      const priceBar=(title,value)=>`<div><span>${title}</span><b>${price(value)}</b>
        ${hidden?'':`<i style="width:${100*value/Math.max(h.entry,h.price)}%"></i>`}</div>`;
      const prices=`<div class="pst-prices">${priceBar('Entry price',h.entry)}${priceBar('Valuation price',h.price)}</div>`;
      const metricsList=[['Unrealized P&L',pnl],['Portfolio weight',percent(h.value,a.value)],['Exposure',dollars(exposure(h))],[unitLabel,units]];
      const quote=horizon?panorama(h.name,dollars(h.value),`Estimated value · ${valuation}`,'towers.jpg')
        :`${baseInfo}<div class="pst-quote">${summary}${value}</div>`;
      const position=prism?`${prices}${metrics(metricsList)}`:horizon?`<div class="pst-float">${metrics(metricsList)}</div>${prices}`
        :`<div class="pv-surface">${metricsList.map(([key,val])=>dataRow(key,val)).join('')}${dataRow('Entry price',price(h.entry))}${dataRow('Valuation price',price(h.price))}</div>`;
      let explanation='The percentage shows the change in price since you opened this position.';
      if(bond) explanation='Bond prices are shown as a percentage of face value.';
      if(h.code==='EF') explanation=hidden?'Exposure is the size of the position controlled by your contracts.':'10 contracts × 5,800 points × $50 per point gives $2.9 million of exposure.';
      return shell(`${quote}${position}<p class="pv-note">${explanation}</p>${cta(52,'Discuss with my advisor')}`);
    }
    case 12:{
      const chart=prism?`<div class="pst-treemap">
        ${classTotals.map(({group,index,total})=>`<button class="pv-c${index}" data-group="${group}" aria-label="${group} · ${percent(total,a.value)}" style="--share:${100*total/a.value}%">
           <b>${percent(total,a.value)}</b><i></i><span>${group==='Cash & interest'?'Cash + int.':group}</span>
        </button>`).join('')}</div>`:graphic(classTotals);
      const rows=hidden?'<div class="pv-surface masked-chart">Allocation hidden</div>':`<div class="pst-weights">${chart}${allocationList()}</div>`;
      const main=horizon?`${panorama('By asset class · USD',amount,date,'harbor.jpg')}<div class="pst-float">${rows}</div>`
        :`${baseInfo}${section('By asset class')}${prism?rows:allocation(false)}`;
      return shell(`${main}<p class="pv-note">Choose an asset class to see your holdings. Totals include cash and interest.</p>${portfolioLinks}${row(14,'Exposure and cash','','wallet')}`);
    }
    case 14:{
      const balance=`<div class="pst-total">${badge('Available cash · USD',dollars(availableCash(a)))}
        ${graphic([{total:availableCash(a),index:0},{total:a.collateral,index:1}])}
        ${dataRow('Held as collateral',dollars(a.collateral))}${dataRow('Cash balance',dollars(a.cash))}</div>`;
      const top=horizon?`${panorama('Available cash · USD',dollars(availableCash(a)),date,'why-afc.jpg')}
        <div class="pst-float">${metrics([['Cash balance',dollars(a.cash)],['Held as collateral',dollars(a.collateral)]])}</div>`:baseInfo+balance;
      const maxExposure=Math.max(...a.items.map(exposure));
      const exposureRows=a.items.map(h=>`<div class="pst-exposure pv-c${categories.indexOf(h.group)}">
        ${dataRow(h.name,percent(exposure(h),a.value))}
        ${prism&&!hidden?`<i style="width:${exposure(h)/maxExposure*100}%"></i>`:''}</div>`);
      return shell(`${top}${section('Exposure vs. account value')}<div class="pv-surface">${exposureRows.join('')}</div>
        <p class="pv-note">${exposureNote}</p>${actions}`);
    }
    case 48:{
      const {points,start,end,opening}=performance;
      const selected=points[s.point]||points.at(-1);
      const focus=`<div class="pv-live">
        <div class="pv-reading">
          <div><small>Time-weighted return</small><b class="${!hidden&&selected.rate<0?'loss':''}">${signedRate(selected.rate)}</b></div>
          <div><small>${selected.date}</small><strong>${dollars(selected.value)}</strong></div>
        </div>
        ${trend(a,style,{points,select:true})}
      </div>`;
      const scrub=hidden?focus:`<div class="pv-scrub" data-history role="slider" tabindex="0" aria-label="Select valuation date"
        aria-valuemin="0" aria-valuemax="${points.length-1}" aria-valuenow="${points.indexOf(selected)}" aria-valuetext="${selected.date}, ${signedRate(selected.rate)}">${focus}</div>`;
      const chart=`<div class="pv-surface pv-history">
        <div class="pv-chips">${rangeControls()}</div>
        ${scrub}
        <div class="pv-axis"><span>${start}</span>${hidden?'':`<span>${icon('move-horizontal',14)} Slide</span>`}<span>${end}</span></div>
      </div>`;
      const table=`<div class="pv-flow">
        <h3>${start} – ${selected.date}</h3>
        <div class="pv-surface pv-cash-flow ${hidden?'':selected.gain<0?'loss':'profit'}">
          ${dataRow('Opening value',dollars(opening))}
          ${dataRow('Deposits',changeText(selected.deposits))}
          ${dataRow('Withdrawals',dollars(-selected.withdrawals))}
          ${dataRow(selected.gain<0?'Investment loss':'Investment gain',changeText(selected.gain))}
          ${dataRow('Closing value',dollars(selected.value))}
        </div>
      </div>`;
      const explanation=`<p class="pv-note pv-twr-info">${icon('info',16)}<span>Returns exclude deposits and withdrawals.</span></p>`;
      return shell(`<div class="pst-chart">${accountPicker}${chart}</div>${table}${explanation}${row(49,'Latest valuation','','file-text')}`);
    }
    case 49:{
      const checked=`<span class="pv-verified">${icon('circle-check',17)} Validated</span>`;
      const info=`<div class="pv-valuation-title"><h3>Portfolio valuation</h3>${checked}</div>`;
      const overview=`<div class="pv-value-summary">${dataRow('Invested assets',dollars(totals))}${dataRow('Cash balance',dollars(a.cash))}${dataRow('Accrued interest',dollars(a.interest))}${dataRow('Net asset value',amount)}</div>`;
      const read=`<button class="ui-action" data-go="13">${icon('file-text',20)} View PDF ${icon('arrow-up-right',17)}</button>`;
      const tools=`${row(48,'Performance','View returns over time','chart-line')}${row(45,'Valuation alerts','Manage notifications','bell')}`;
      if(horizon)return shell(`${panorama('Portfolio valuation · USD',valuation,checked,'towers.jpg')}
          <div class="pst-float pv-surface">${overview}${read}</div>${tools}`);
      if(prism)return shell(`${baseInfo}${info}
        <button data-go="13" class="pv-doc-preview">${icon('file-text',32)}<span>${valuation}<small>${accountName} · PDF</small></span>${icon('arrow-up-right',19)}</button>
        ${overview}${read}${tools}`);
      return shell(`${accountPicker}
        <div class="pv-surface pv-validated">
          ${info}
          <div class="pv-doc-title">${icon('file-text',28)}<div><strong>${valuation}</strong><small>USD · ${accountName}</small></div></div>
          ${overview}${read}
        </div>${tools}`);
    }
    case 13:{
      const statement=`<div class="pv-paper"><header><img src="assets/logo_light.png" alt="AFC" width="82"><span>${accountName}</span></header>
        <h3>Portfolio valuation</h3><p>${valuation} · USD · Validated</p>
        <div class="pst-doc-total">Account value <b>${amount}</b></div>
        ${dataRow('Invested assets',dollars(totals))}${dataRow('Cash balance',dollars(a.cash))}${dataRow('Accrued interest',dollars(a.interest))}
        <h4>Holdings</h4>${a.items.map(h=>dataRow(h.name,dollars(h.value))).join('')}
        <footer>Arab Finance Corporation <span>1 / 1</span></footer></div>`;
      const exportPDF=`<button class="ui-action" data-download>${icon('printer',20)} Print or save PDF</button>`;
      if(hidden) return `${baseInfo}<p class="pv-note">Show balances to read the valuation.</p>${row(49,'Latest valuation','','file-text')}`;
      return `${baseInfo}${prism?exportPDF:''}${statement}${prism?'':exportPDF}${row(48,'View performance','','chart-line')}`;
    }
    case 59:{
      const notice=`<div class="pv-warning"><span>${icon('triangle-alert',24)} Action needed</span>
        <b>${dollars(accounts[0].margin)}</b>Trading · •• 7916 · Due 14 Dec 2026</div>`;
      const desk=`<button class="pst-advisor" data-go="52"><span><small>Your advisor</small><b>Advisory Desk</b></span>${icon('phone',22)}</button>`;
      const summary=prism?`<div class="pst-due">
        <div>${icon('triangle-alert',24)} Additional collateral needed <b>${dollars(accounts[0].margin)}</b></div>
        ${metrics([['Trading account','•• 7916'],['Due by','14 Dec 2026']])}</div>`:notice;
      const details=`${section('What this means')}<p class="pv-note">The trading account needs additional collateral. Contact your advisor to discuss how to cover the outstanding amount before the deadline.</p>`;
      const contact=row(32,'Contact AFC','','phone');
      if(horizon) return shell(`${summary}${desk}${details}${contact}`);
      if(prism) return shell(`${summary}${details}${row(52,'Talk to my advisor','Call or request a callback','headset')}${contact}`);
      return shell(`${summary}${details}${cta(52,'Call my advisor')}${contact}`);
    }
    case 60:return shell(`<div class="pv-surface pv-offline">${icon('wifi-off',38)}<h3>Unable to update</h3><p>Check your connection and try again.</p>${cta(5,'Try again')}</div>${row(32,'Contact AFC','','phone')}`);
  }
}

function exposure(holding){
  return holding.code==='EF'?holding.units*holding.price*50:holding.value;
}

// All three handsets follow the same account and privacy choices.
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-privacy],[data-group],[data-account],[data-range],[data-pv-choice],[data-reset-filter],[data-holding],[data-download]');
  if(!target) return;
  const data=target.dataset;
  const s=portfolioState;
  if('privacy' in data){
    s.hidden=!s.hidden;
    if(current===4 || current===7) current=s.hidden?7:4;
  }else if(data.account){
    Object.assign(s,{account:Number(data.account),holding:0,point:null,filter:'All'});
    const previous=trail.at(-1)?.id;
    if([4,5,7,8,9,10,12,13,14,48,49].includes(previous))return goBack();
    return go(5);
  }else if(data.group){
    if(data.group==='Cash & interest') return go(14);
    s.filter=data.group;
    return go(9);
  }else if(data.holding){
    s.holding=Number(data.holding);
    return go(11);
  }else if(data.pvChoice){
    s[data.pvChoice]=data.value;
  }else if('resetFilter' in data){
    s.filter='All';
    s.sort='Value';
  }else if(data.range){
    s.range=Number(data.range);
    s.point=null;
  }else if('download' in data){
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
});

// Keep the slider itself stable while a drag updates each design and the cash flow table.
function previewReturn(index){
  if(portfolioState.hidden||portfolioState.point===index)return;
  portfolioState.point=index;
  for(const showcase of stage.querySelectorAll('.showcase')){
    const track=showcase.querySelector('[data-history]');
    if(!track)continue;
    const copy=document.createElement('div');
    copy.innerHTML=portfolioScreen(48,showcase.dataset.name,ui);
    for(const part of ['.pv-live','.pv-flow'])showcase.querySelector(part).replaceWith(copy.querySelector(part));
    for(const key of ['aria-valuenow','aria-valuetext'])track.setAttribute(key,copy.querySelector('[data-history]').getAttribute(key));
  }
}
function inspectReturn(event){
  const track=event.target.closest('[data-history]');
  if(!track)return;
  if(event.type==='pointerdown'){
    if(!event.isPrimary||event.button!==0)return;
    track.setPointerCapture(event.pointerId);
  }
  if(!track.hasPointerCapture(event.pointerId))return;
  const rect=track.querySelector('svg').getBoundingClientRect();
  const fraction=((event.clientX-rect.left)/rect.width*320-8)/304;
  const {points}=portfolioPerformance(accounts[portfolioState.account]);
  const closest=points.reduce((i,point,j)=>Math.abs(point.time-fraction)<Math.abs(points[i].time-fraction)?j:i,0);
  previewReturn(closest);
}
document.addEventListener('pointerdown',inspectReturn);
document.addEventListener('pointermove',inspectReturn);
document.addEventListener('keydown',event=>{
  if(!event.target.matches('[data-history]'))return;
  const at=Number(event.target.getAttribute('aria-valuenow'));
  const last=Number(event.target.getAttribute('aria-valuemax'));
  const keys={ArrowLeft:at-1,ArrowRight:at+1,ArrowDown:at-1,ArrowUp:at+1,Home:0,End:last};
  if(!Object.hasOwn(keys,event.key))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  previewReturn(Math.max(0,Math.min(keys[event.key],last)));
});
