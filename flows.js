// The gallery displays fictional details. It has no credential, loan submission or microphone access.
const flowLoan = { price: 24000, down: 35, months: 36, consent: false };
const flowPreferences = { statements: true, markets: true, offers: false, quiet: false, biometric: true };

function financingValues(example) {
  const { price, down, months } = example;
  const deposit = price * down / 100;
  const principal = price - deposit;
  // The calculator uses an illustrative 8% annual rate for this local design preview.
  const rate = 0.08 / 12;
  const payment = principal * rate / (1 - (1 + rate) ** -months);
  const dollars = value => '$' + Math.round(value).toLocaleString('en-US');
  return {
    price: dollars(price), principal: dollars(principal), deposit: dollars(deposit),
    down: `${dollars(deposit)} (${down}%)`, months: `${months} months`, payment: dollars(payment)
  };
}

function flowScreen(id, style, ui) {
  const { icon, row, cta, section, dark } = ui;
  const values = financingValues(flowLoan);
  const cinema = style === 'horizon';
  const prism = style === 'prism';
  const lightLogo = dark || cinema;
  const logo = `<img class="flow-logo" src="assets/logo_${lightLogo ? 'dark' : 'light'}.png" alt="Arab Finance Corporation">`;
  const mark = (symbol, size = 25) => `<span class="flow-mark">${icon(symbol, size)}</span>`;
  const link = (to, text, symbol) =>
    `<button class="flow-link" data-go="${to}">${symbol ? icon(symbol, 18) : ''}${text}</button>`;
  const note = text => `<p class="flow-note">${text}</p>`;
  const title = text => `<h2 class="flow-title">${text}</h2>`;
  const panel = content => `<div class="flow-panel">${content}</div>`;
  const label = text => `<div class="flow-label">${text}</div>`;
  const tiles = items => `<div class="flow-tiles">${items.map(([target,name,symbol]) =>
    `<button data-go="${target}">${icon(symbol, 23)}<span>${name}</span>${icon('arrow-up-right',15)}</button>`
  ).join('')}</div>`;
  const lead = (text, symbol) => `<div class="flow-lead">${icon(symbol,19)}${text}</div>`;
  const field = (name, content, symbol) =>
    `<div class="flow-field"><span>${name}</span><div>${content}${icon(symbol, 19)}</div></div>`;
  const authHeader = to => `<div class="flow-authbar">
    <button data-go="${to}" aria-label="Go back">${icon('arrow-left', 23)}</button>${logo}
    <button data-go="30" aria-label="Help">${icon('circle-help', 22)}</button></div>`;
  // Credential fields are artwork only. The public preview cannot collect or send credentials.
  const signIn = () => {
    const credentials = `<div class="flow-credentials">
      <div class="flow-input">${icon('user-round',20)}<span>Username</span></div>
      <div class="flow-input">${icon('lock-keyhole',19)}<span>Password</span>${icon('eye-off',20)}</div>
      <div class="flow-assist">${link(2,'Forgot your password?')}</div>
      <div class="flow-open">${cta(3,'Sign in')}
        <button class="flow-touch" aria-label="Sign in with fingerprint" data-go="50">${icon('fingerprint',26)}</button>
      </div>
    </div>`;
    const options = `<div class="flow-discover">
      ${[[16,'Our services','layout-grid'],[33,'Car financing','car-front']].map(([to,name,symbol])=>
        `<button data-go="${to}">${icon(symbol,20)}${name}${icon('arrow-up-right',16)}</button>`
      ).join('')}
    </div>`;
    if (prism) return `<div class="flow-landing">${logo}
      <div class="flow-prism-head">
        <div>${lead('Client access','shield-check')}${title('Sign in<br>to AFC')}</div>
        <div class="flow-entry-art"><i></i><i></i><i></i></div>
      </div>
      ${credentials}${section('Explore AFC')}${options}</div>`;
    if (cinema) return `<div class="flow-landing">
      <div class="flow-seaside">${logo}${title('Welcome back')}</div>
      ${credentials}${options}</div>`;
    return `<div class="flow-landing">
      <div class="flow-brandbar">${logo}${link(30,'Help','circle-help')}</div>
      <div class="flow-coast">${title('Welcome back')}</div>
      ${credentials}${options}</div>`;
  };
  const person = (guest = false) =>
    `<div class="flow-person"><span>${guest ? icon('user-round', 30) : 'KH'}</span>
    <div><strong>${guest ? 'Guest access' : 'Karim Haddad'}</strong>
    <small>${guest ? 'Explore AFC services and research' : 'k••••@example.com'}</small></div></div>`;
  const step = number => prism
    ? `<div class="flow-meter"><span style="--progress:${number * 100 / 3}%"><b>${number}/3</b></span>
        <div>${label('Car financing')}<strong>${['Applicant details','Income and vehicle','Final review'][number-1]}</strong></div>
        ${icon('car',28)}</div>`
    : `<div class="flow-steps"><div class="flow-step"><span>Car financing</span><span>Step ${number} of 3</span></div>
      <div class="flow-progress">${[1,2,3].map(n => `<i class="${n <= number ? 'is-done' : ''}"></i>`).join('')}</div></div>`;
  const total = (name, value) => `<div class="flow-pair"><span>${name}</span><b>${value}</b></div>`;
  const output = key => `<span data-flow-value="${key}">${values[key]}</span>`;
  const range = (key, name, min, max, increment) =>
    `<label class="flow-range"><span>${name}${output(key)}</span>
      <input type="range" data-flow-range="${key}" min="${min}" max="${max}" step="${increment}" value="${flowLoan[key]}"
        style="--slider:${100*(flowLoan[key]-min)/(max-min)}%" aria-valuetext="${values[key]}"></label>`;
  const termChoices = () => `<div class="flow-terms" aria-label="Loan term">${[12,24,36].map(n =>
    `<button data-flow-term="${n}" aria-pressed="${flowLoan.months === n}">${n} months</button>`).join('')}</div>`;
  const calculator = () => `<div class="flow-calculator">
      <div class="flow-estimate" aria-live="polite">
      ${prism ? `<div class="flow-share" style="--share:${flowLoan.down}%"><span><b>${flowLoan.down}%</b>down</span></div>` : ''}
      ${label('Estimated payment')}
      <strong>${output('payment')} <small>/ month</small></strong>
      <span>${output('principal')} financed over ${output('months')}</span></div>
      <div class="flow-controls">${range('price','Vehicle price',12000,48000,1000)}
      ${range('down','Down payment · min. 30%',30,70,5)}
      <div class="flow-term-label">Loan term</div>${termChoices()}</div>
      ${note('Estimate based on an illustrative annual rate of 8%. Fees and insurance are excluded.')}</div>`;
  const plan = () => `<div class="flow-plan">
    <div><small>Estimated monthly payment</small><strong>${values.payment} <span>for ${values.months}</span></strong></div>
    ${link(36, 'Edit', 'pencil')}</div>`;
  const previous = typeof trail !== 'undefined' ? trail.at(-1)?.id : undefined;
  const editing = previous === 37;
  const home = typeof guest !== 'undefined' && guest ? 1 : 4;
  const reviewGroup = (to, name, body) => panel(
    `<div class="flow-pair flow-edit"><strong>${name}</strong>${link(to, 'Edit')}</div>${body}`
  );
  const toggle = (key, name, caption = '') =>
    `<label class="flow-toggle"><span>${name}${caption ? `<small>${caption}</small>` : ''}</span>
      <input type="checkbox" role="switch" data-flow-pref="${key}" ${flowPreferences[key] ? 'checked' : ''}></label>`;
  const notification = (to, symbol, labelText, message, time, urgent = false) =>
    `<button class="flow-notice${urgent ? ' flow-urgent' : ''}" data-go="${to}">${mark(symbol, 19)}
      <span><span class="flow-line"><strong>${labelText}</strong><time>${time}</time></span>
      <span>${message}</span></span></button>`;
  const query = 'How do I read my statement?';
  const composer = () =>
    `<div class="flow-composer"><div>
      <button data-go="40" class="flow-type">Ask a question</button>
      <button data-go="42" aria-label="Ask by voice">${icon('mic', 21)}</button>
      <button data-go="40" class="flow-send" aria-label="Send question">${icon('arrow-up', 21)}</button>
      </div>${note('Keep account numbers and sign-in codes private.')}</div>`;
  const voiceBars = [8,17,26,13,19,37,29,18,9,19,35,48,27,15,10,26,42,57,39,21,15,32,25,12,7,18,33,42,22,11,16,27,44,32,18,8,14,23,10];

  function content() {
    switch (id) {
      case 1:
        return signIn();
      case 2:
        return `${authHeader(1)}<div class="flow-access">
          ${prism ? lead('Account access','shield-check') : mark('lock-keyhole') }
          ${title('Sign-in help')}
          <p>Forgot your username or password? Contact AFC for help getting back into your account.</p>
          ${cta(32,'Contact AFC')}
          ${link(1,'Back to sign-in')}</div>
          <div class="flow-guest-tip"><strong>Need help with a code?</strong>
          ${note('Check the inbox and spam folder for the email address you registered with AFC.')}
          ${link(31,'All questions','arrow-up-right')}</div>`;
      case 3:
      case 56:
        return `${authHeader(1)}<div class="flow-access">
          ${prism ? lead('Email verification','mail-check') : mark('mail-check')}
          ${title('Enter your email code')}
          <p>Enter the six-digit code sent to <b>k••••@example.com</b>.</p>
          ${link(1,'Use another account')}
          <div class="flow-code${id === 56 ? ' flow-error' : ''}">${(id === 56 ? '234109' : '283410').split('').map(n => `<span>${n}</span>`).join('')}</div>
          ${id === 56 ? `<p class="flow-error">${icon('circle-alert', 18)}That code is incorrect or has expired.</p>` : note('You can paste the code from your email.')}
          ${prism ? '<div class="flow-entry-actions">' : ''}
          ${cta(id === 56 ? 3 : 4, id === 56 ? 'Send a new code' : 'Verify code')}
          ${id === 56 ? link(30,'Get help') : '<button class="flow-link" data-demo="A new code would be sent to your email.">Resend code</button>'}
          ${prism ? '</div>' : ''}
          </div>`;
      case 50:
        if (prism) return `${authHeader(1)}<div class="flow-scan">
          ${lead('Biometric unlock','shield-check') }${title('Welcome back, Karim')}
          <p>Use your fingerprint to unlock AFC.</p>
          <button data-go="4" aria-label="Unlock"><i>${icon('fingerprint',88)}</i></button>
          <div class="flow-entry-actions">${cta(4,'Unlock')}${link(1,'Password','lock-keyhole')}</div>
          ${link(1,'Cancel')}</div>`;
        return `${authHeader(1)}<div class="flow-unlock">
          <div class="flow-finger">${icon('fingerprint', 65)}</div>
          ${title('Welcome back, Karim')}
          <p>Use your fingerprint to unlock AFC.</p>
          ${cta(4, 'Unlock')}${link(1,'Use your password')}
          ${link(1,'Cancel')}</div>`;
      case 33:
        return `${prism ? lead('Loan calculator','calculator') :
          `<div class="flow-road"><img src="assets/about/coupe.png" alt="">
          <span>Loan calculator</span></div>`}
          ${calculator()}
          ${cta(34,'Start application')}
          ${note('We’ll use these figures in your application.')}
          ${link(32,'Contact AFC','phone')}`;
      case 34:
        return `${step(1)}
          ${plan()}
          <div class="flow-fields">
          ${field('Full name','Karim Haddad','user-round')}
          ${field('Email address','karim@example.com','mail')}
          ${field('Mobile number','+961 70 ••• 426','phone')}
          ${field('Employment','Employed','chevron-down')}</div>
          ${editing ? cta(37,'Save changes') : cta(35,'Continue')}`;
      case 35:
        return `${step(2)}
          <div class="flow-fields">${field('Monthly income (USD)','$3,200','wallet')}
          ${field('Vehicle','2023 Toyota Corolla','car')}</div>
          ${note('New and eligible used vehicles from 2017 onwards.')}
          ${plan()}
          ${panel(total('Vehicle price', values.price) + total('Down payment',values.down) +
            total('Amount to finance',values.principal))}
          ${cta(37,editing ? 'Save changes' : 'Review application')}`;
      case 36:
        return `${calculator()}
          ${[34,35,37].includes(previous) ? '<button class="ui-action" data-back>Save changes</button>' : cta(37,'Review application')}`;
      case 37:
        return `${step(3)}
          ${reviewGroup(34,'Contact', '<p>Karim Haddad<br>karim@example.com<br>+961 70 ••• 426</p>')}
          ${reviewGroup(35,'Income and vehicle',total('Monthly income','$3,200') + total('Vehicle','2023 Toyota Corolla'))}
          ${reviewGroup(36,'Financing',total('Vehicle price', values.price) + total('Down payment',values.down)
            + total('Amount to finance',values.principal) + total('Estimated payment', values.payment+' × '+flowLoan.months+' months'))}
          <label class="flow-consent"><input type="checkbox" data-flow-consent ${flowLoan.consent ? 'checked' : ''}>
          <span>I confirm these details are correct and agree that AFC may contact me about this application.</span></label>
          <button class="flow-link" data-demo="AFC’s privacy notice would open here.">Privacy notice</button>
          <button class="flow-submit" data-go="38" ${flowLoan.consent ? '' : 'disabled'}>Submit application</button>`;
      case 38:
        return `${cinema ? '<div class="flow-success-art"></div>' : ''}
          <div class="flow-complete">${prism ? lead('Application received','circle-check') : mark('check', 38)}
          ${title('Thank you, Karim')}
          <p>AFC will review your application and contact you about the next steps.</p>
          <button class="flow-reference" data-flow-copy>${label('Application reference')}
          <span>AFC-CF-12486 ${icon('copy', 18)}</span></button>
          ${prism ? panel(total('Vehicle','2023 Toyota Corolla') + total('Financing',values.principal)
            + total('Loan term',values.months)) : ''}
          ${note('Give this reference when you contact the team about your application.')}
          ${cta(home, 'Back to Home')}${link(32,'Contact AFC','phone')}</div>`;
      case 39:
        if (prism) return `<div class="flow-chat">
          ${lead('AFC assistant','messages-square')}
          ${title('What would you<br>like to know?')}
          <p>Ask about services or your portfolio statement.</p>
          ${tiles([[40,query,'file-text'],[52,'Request a portfolio review','calendar-days'],
            [2,'Find my email code','mail'],[32,'Talk to AFC','phone']])}
          ${composer()}</div>`;
        return `<div class="flow-chat"><div class="flow-ask">
          ${mark('messages-square', 31)}${title('How can I help?')}
          <p>Ask about AFC services or your portfolio statement.</p></div>
          ${row(40,query,'','file-text')}
          ${row(52,'How can I request a portfolio review?','','calendar-days')}
          ${row(2,'Where can I find my sign-in code?','','mail')}
          ${link(32,'Talk to the AFC team','phone')}${composer()}</div>`;
      case 40:
      case 54:
        return `<div class="flow-chat">${prism ? lead('Your question','message-circle') : ''}
          <div class="flow-message">${id === 40 ? query : 'Should I sell my shares?'}</div>
          <div class="flow-response">
            <strong>${icon('messages-square', 18)} Ask AFC</strong>
            ${prism && id === 40 ? `<ol class="flow-answer">
              <li>Check the account and valuation date.</li>
              <li>The total includes investments, cash and accrued interest.</li>
              <li>Compare each holding’s cost with its value on that date.</li></ol>
              ${row(41,'AFC source','Reading your statement','book-open')}`
            : id === 40 ? `<p>Start with the valuation date and account number. The total value includes investments, cash and any accrued interest.</p>
            <p>Under Holdings, compare each investment’s cost with its value on that date.</p>
            ${row(41,'AFC source','Reading your statement','book-open')}` :
            '<p>Your advisor can discuss whether a sale fits your goals and the risks you want to take.</p><p>I can help explain the figures on your statement.</p>'}
            ${prism ? '' : link(52,'Talk to an advisor','phone')}</div>
            ${prism ? tiles([[52,'Talk to an advisor','phone'], id === 54 ? [40,query,'file-text'] : [13,'Open statement','file-text']])
              : id === 54 ? link(40,query,'file-text') : link(13,'Open statement','file-text')}
            ${composer()}</div>`;
      case 41:
        return `<div class="flow-source"><div class="flow-source-heading">${mark('book-open')}
          ${label('AFC · Client FAQ')}
          ${title('Reading your statement')}
          ${note('Example statement dated 11 Dec 2026')}</div>
          <h3>What is the valuation date?</h3>
          <p>It’s the date used to price the investments in the statement. Prices may have changed since then.</p>
          <h3>What does the total include?</h3>
          <p>Your account value includes your investments, cash and any accrued interest. Your holdings show how much each investment was worth on the valuation date.</p>
          ${cta(40,'Back to answer')}${link(31,'See all questions')}</div>`;
      case 42:
        return `<div class="flow-voice">
          <div class="flow-wave" aria-hidden="true">${voiceBars.map(h=>`<i style="height:${h}px"></i>`).join('')}</div>
          <strong data-flow-voice-status>Listening</strong>
          <p class="flow-words">“${query}”</p>
          <p class="flow-note" data-flow-voice-help>Pause to review your words before sending.</p>
          <div class="flow-actions">
            <button data-go="39" aria-label="Discard voice draft">${icon('x',24)}</button>
            <button data-flow-pause aria-label="Pause listening">${icon('pause',25)}${icon('mic',25)}</button>
            <button class="flow-send" data-go="40" aria-label="Send question">${icon('arrow-up',26)}</button>
          </div>
          ${link(39,'Type instead','keyboard')}
          ${note('Keep account numbers and sign-in codes private.')}</div>`;
      case 43:
        if (prism || cinema) return `<div class="flow-priority">
          ${notification(44,'triangle-alert','Margin call','Trading account •• 7916','11 Dec',true)}
          ${notification(47,'shield-check','New sign-in','Android device in Beirut','11 Dec')}</div>
          ${section('Earlier')}
          <div class="flow-timeline">
          ${notification(13,'file-text','Valuation ready','Your latest valuation is available.','11 Dec')}
          ${notification(51,'newspaper','AFC Insights','Inflation and your purchasing power','12 Nov')}
          ${notification(33,'car','Car financing','Options for new and used cars.','4 Nov')}</div>`;
        return `${section('Needs attention')}
          ${panel(notification(44,'triangle-alert','Margin call','Trading account •• 7916','11 Dec',true)
            + notification(47,'shield-check','New sign-in','Android device in Beirut','11 Dec'))}
          ${section('Earlier')}
          ${panel(notification(13,'file-text','Valuation ready','Your latest valuation is available.','11 Dec')
            + notification(51,'newspaper','AFC Insights','Inflation and your purchasing power','12 Nov')
            + notification(33,'car','Car financing','Explore options for new and used cars.','4 Nov'))}`;
      case 44:
        if (prism) return `${lead('Margin call · Action needed','triangle-alert')}
          <div class="flow-due">${note('Trading account •• 7916')}<strong>${dollars(accounts[0].margin)}</strong></div>
          <div class="flow-dates">${total('Issued','11 Dec 2026') + total('Due','14 Dec 2026')}</div>
          ${section('What happens next?')}
          <p>Contact your advisor to discuss how to cover the outstanding amount before the deadline.</p>
          ${tiles([[52,'Call my advisor','phone'],[59,'View margin call','chart-pie']])}`;
        return `<div class="flow-alert">
          ${mark('triangle-alert')}${label('Action needed')}
          ${title('Margin call')}
          <p>Trading account •• 7916</p>
          <strong>${dollars(accounts[0].margin)}</strong>
          <p>Due 14 Dec 2026</p></div>
          ${section('What happens next?')}
          <p>Contact your advisor to discuss how to cover the outstanding amount before the deadline.</p>
          ${note('Issued 11 Dec 2026')}
          ${cta(52,'Call my advisor')}${link(59,'View margin call','chart-pie')}`;
      case 45:
        return `${prism || cinema ? '' : section('Always on')}
          ${panel(`<div class="flow-fixed">${icon('shield-check',23)}<div>${prism || cinema ? label('Always on') : ''}<strong>Account and security alerts</strong>
          ${note('Includes margin calls, sign-ins and application status updates.')}</div></div>`)}
          ${section('Choose your updates')}
          ${panel(toggle('statements','Portfolio valuations') + toggle('markets','Market updates') + toggle('offers','Offers and announcements'))}
          ${section('Delivery')}
          ${panel(toggle('quiet','Quiet hours','10 pm to 7 am for optional alerts'))}
          ${note('Balances and account details stay hidden on the lock screen.')}`;
      case 46:
        if (cinema || prism) return `${person()}
          ${cinema ? `<div class="flow-float">${tiles([[47,'Settings','settings'],[43,'Alerts','bell'],[13,'Valuation','file-text']])}</div>
          ${row(52,'Your advisor','Request a portfolio review','headphones')}
          ${row(39,'Ask AFC','','messages-square')}${row(30,'Support','','circle-help')}${row(23,'About AFC','','landmark')}`
          : `${tiles([[47,'Account settings','settings'],[43,'Notifications','bell'],[13,'Valuation','file-text'],[52,'Your advisor','headphones']])}
          ${section('Help and information')}${row(39,'Ask AFC','','messages-square')}
          ${row(30,'Support','','circle-help')}${row(23,'About AFC','','landmark')}`}
          ${link(55,'Sign out','log-out')}`;
        return `${person()}
          ${row(47, 'Account settings', 'Security and appearance', 'settings')}
          ${row(43, 'Notifications', '','bell')}
          ${row(13, 'Latest valuation', '','file-text')}
          ${section('Help and information')}
          ${row(52,'Your advisor','','headphones')}
          ${row(39,'Ask AFC','','messages-square')}
          ${row(30,'Support','','circle-help')}
          ${row(23,'About AFC','','landmark')}
          ${link(55,'Sign out','log-out')}`;
      case 47:
        return `${person()}${section('Appearance')}
          <div class="flow-appearance">
          ${[['light','Light','sun'],['dark','Dark','moon'],['system','Device','smartphone']].map(([theme, name, symbol]) =>
            `<button data-theme="${theme}" aria-pressed="${theme === (ui.theme || (dark ? 'dark' : 'light'))}">${prism ? '<i></i>' : icon(symbol, 21)}${name}</button>`).join('')}</div>
          ${section('Privacy and security')}
          ${panel(toggle('biometric','Biometric unlock','Ask every time I reopen AFC'))}
          ${prism ? tiles([[45,'Alert preferences','bell'],[7,'Balance privacy','eye-off']])
            : row(45,'Notification preferences','','bell') + row(7,'Balance privacy','','eye-off')}
          ${note('Prices reflect the date of the latest validated statement.')}
          ${link(55,'Sign out','log-out')}`;
      case 55:
        return `${cinema ? '<div class="flow-exit-art"></div>' : ''}
          <div class="flow-signout">${prism ? person() : mark('log-out')}
          ${title('Sign out of AFC?')}
          <p>You’ll need to sign in again. Any PDF you’ve saved will stay in Downloads.</p>
          ${prism ? `<div class="flow-entry-actions">${cta(1,'Sign out')}${link(46,'Cancel')}</div>`
            : cta(1,'Sign out') + link(46,'Cancel')}</div>`;
      case 57:
        if (cinema || prism) return `${person(true)}${cta(1,'Sign in')}
          ${section('Explore')}
          ${tiles([[16,'Our services','layout-grid'],[19,'Insights','newspaper'],[33,'Car financing','car'],[23,'About AFC','landmark']])}
          ${section('Support')}${row(31,'Frequently asked questions','','circle-help')}${row(32,'Contact AFC','','phone')}`;
        return `${person(true)}${cta(1,'Sign in')}
          ${section('Explore')}
          ${row(16,'Our services','','layout-grid')}
          ${row(19,'Insights','','newspaper')}
          ${row(33,'Car financing','','car')}
          ${row(23,'About AFC','','landmark')}
          ${section('Support')}
          ${row(31,'Frequently asked questions','','circle-help')}
          ${row(32,'Contact AFC','','phone')}`;
      default:
        return '';
    }
  }

  return `<div class="flow-page flow-screen-${id}">${content()}</div>`;
}

// Mirror a choice across all visible phones so each concept shows the same figures.
function updateFinancing() {
  flowLoan.consent = false;
  const values = financingValues(flowLoan);
  for (const field of document.querySelectorAll('[data-flow-value]')) {
    field.textContent = values[field.dataset.flowValue];
  }
  for (const term of document.querySelectorAll('[data-flow-term]')) {
    term.setAttribute('aria-pressed', Number(term.dataset.flowTerm) === flowLoan.months);
  }
  for (const range of document.querySelectorAll('[data-flow-range]')) {
    const key = range.dataset.flowRange;
    range.value = flowLoan[key];
    range.style.setProperty('--slider', (100 * (flowLoan[key] - range.min) / (range.max - range.min)) + '%');
    range.setAttribute('aria-valuetext',values[key]);
  }
  for (const chart of document.querySelectorAll('.flow-share')) {
    chart.style.setProperty('--share', flowLoan.down + '%');
    chart.querySelector('b').textContent = flowLoan.down + '%';
  }
}

document.addEventListener('input', event => {
  const target = event.target;
  if (!target.closest('.flow-page')) return;
  if (target.hasAttribute('data-flow-range')) {
    flowLoan[target.dataset.flowRange] = Number(target.value);
    updateFinancing();
  }
  if (target.hasAttribute('data-flow-pref')) {
    flowPreferences[target.dataset.flowPref] = target.checked;
    for (const control of document.querySelectorAll('[data-flow-pref]')) {
      control.checked = flowPreferences[control.dataset.flowPref];
    }
  }
  if (target.hasAttribute('data-flow-consent')) {
    flowLoan.consent = target.checked;
    for (const control of document.querySelectorAll('[data-flow-consent]')) control.checked = target.checked;
    for (const submit of document.querySelectorAll('.flow-submit')) submit.disabled = !target.checked;
  }
});

document.addEventListener('click', async event => {
  const button = event.target.closest('.flow-page button');
  if (!button || button.disabled) return;
  const page = button.closest('.flow-page');
  if (button.dataset.go === '34' || button.dataset.go === '35' || button.dataset.go === '38') {
    flowLoan.consent = false;
  }
  if (button.hasAttribute('data-flow-term')) {
    flowLoan.months = Number(button.dataset.flowTerm);
    updateFinancing();
  }
  if (button.hasAttribute('data-flow-pause')) {
    const paused = !page.classList.contains('flow-paused');
    for (const view of document.querySelectorAll('.flow-screen-42')) {
      view.classList.toggle('flow-paused', paused);
      view.querySelector('[data-flow-voice-status]').textContent = paused ? 'Paused' : 'Listening';
      view.querySelector('[data-flow-voice-help]').textContent = paused
        ? 'Tap the microphone to continue, or send your question.'
        : 'Pause to review your words before sending.';
      view.querySelector('[data-flow-pause]').setAttribute('aria-label', paused ? 'Resume listening' : 'Pause listening');
    }
  }
  if (button.hasAttribute('data-flow-copy')) {
    const label = button.querySelector('.flow-label');
    try {
      await navigator.clipboard.writeText('AFC-CF-12486');
      label.textContent = 'Reference copied';
    } catch {
      label.textContent = 'Select the reference to copy it';
    }
  }
});
