// Shared portfolio examples, rendered with three different home layouts.
function clientHome(style,ui){
  const {icon,dark}=ui;
  const a=accounts[portfolioState.account], hide=portfolioState.hidden;
  const horizon=style==='horizon', prism=style==='prism';
  const p=portfolioPerformance(a);
  const username='Karim';
  const bell=`<button class="bell round-key" data-go="43" aria-label="Notifications">${icon('bell',21)}</button>`;
  const avatar=`<button class="ch-avatar" data-go="46" aria-label="Client profile">KH</button>`;
  const logo=`<img src="assets/logo_${dark||horizon?'dark':'light'}.png" width="100" alt="AFC">`;
  const advisor=`<button class="ch-advisor" data-go="52">
    <span class="ch-portrait" aria-hidden="true"></span>
    <span><small>Advisory Desk</small><b>Talk to your advisor</b></span>
    <i>${icon('phone',19)}</i>
  </button>`;
  const actions=`<div class="ch-actions">
    <button data-go="9">${icon('layers',19)}Holdings</button>
    <button data-go="13">${icon('file-text',19)}Latest valuation</button>
  </div>`;
  const account=`<button class="ch-selector" data-go="6">${a.name} · •• ${a.number} ${icon('chevron-down',15)}</button>`;
  const eye=`<button class="ch-eye" data-privacy aria-label="${hide?'Show':'Hide'} balances">${icon(hide?'eye-off':'eye',20)}</button>`;
  const selector=`<div class="ch-account">${account}${eye}</div>`;
  const total=`<button data-go="5" class="ch-total"><span>Portfolio value · USD <small>${valuationDate}</small></span><b>${dollars(a.value)}</b></button>`;
  const cash=`<button class="ch-cash" data-go="14"><span>Available cash</span><b>${dollars(availableCash(a))}</b></button>`;
  const period=`<div class="ch-ranges" role="group" aria-label="Performance period">
    ${returnPeriods.map((label,i)=>`<button data-range="${i}" aria-pressed="${portfolioState.range===i}">${label}</button>`).join('')}
  </div>`;
  const line=hide?`<div class="ch-hidden">${icon('eye-off',22)}Balances hidden</div>`:trend(a,style,{navy:style==='classic'});
  const chart=`<button class="ch-chart" data-go="48" aria-label="Open performance chart for ${a.name}">
    ${line}<span class="ch-dates"><span>${p.start}</span><span>${p.end}</span></span>
  </button>`;
  const rate=`<b class="ch-yield ${!hide&&p.rate<0?'ch-loss':''}">${hide?'':icon(p.rate<0?'trending-down':'trending-up',18)}${signedRate(p.rate)}</b>`;
  const returns=`<button data-go="48" class="ch-returns">
    <span>Investment return</span>${rate}${icon('arrow-up-right',17)}
  </button>`;
  const margin=a.margin?`<button class="ch-alert" data-go="59">
    ${icon('triangle-alert',20)}<span><b>Margin call${hide?'':' · '+dollars(a.margin,false)}</b><small>Action needed by 14 Dec</small></span>
    ${icon('chevron-right',19)}</button>`:'';
  if(horizon)return `<div class="ch-home">
    <div class="ch-cover">
      <div class="ch-top">${logo}${bell}${avatar}</div>
      ${selector}${total}${cash}
    </div>
    <div class="ch-report">${returns}${chart}${period}</div>
    ${margin}${advisor}
  </div>`;
  if(prism)return `<div class="ch-home">
    <div class="ch-top">${avatar}<div>Good morning,<b>${username}</b></div>${bell}</div>
    <div class="ch-topline">${selector}${total}</div>
    <div class="ch-stats">${cash}<button data-go="48"><span>Return · ${p.label}</span>${rate}</button></div>
    <div class="ch-report">
      <button class="ch-detail" data-go="48"><b>Performance</b>${icon('arrow-up-right',18)}</button>
      ${period}${chart}
    </div>
    ${margin}${advisor}
  </div>`;
  return `<div class="ch-home">
    <div class="ch-top">${logo}${bell}${avatar}</div>
    <h2>Good morning, ${username}</h2>
    <div class="ch-card">
      ${selector}${total}${cash}
      <div class="ch-report">${returns}${chart}${period}</div>
    </div>
    ${margin}${actions}${advisor}
  </div>`;
}
