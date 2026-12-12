// All examples are local to the gallery. No personal fields, microphone or network are used.
const flowLoan = { price: 24000, down: 35, months: 36, consent: false };
const flowPreferences = { statements: true, markets: true, offers: false, quiet: false, biometric: true };

function financingValues(example) {
  const { price, down, months } = example;
  const deposit = price * down / 100;
  const principal = price - deposit;
  // Illustrative amortized payment based on the 8% example in the design brief.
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
  const person = (guest = false) =>
    `<div class="flow-person"><span>${guest ? icon('user-round', 30) : 'KH'}</span>
    <div><strong>${guest ? 'Guest access' : 'Karim Haddad'}</strong>
    <small>${guest ? 'Explore AFC services and research' : 'k••••@example.com'}</small></div></div>`;
  const step = number => prism
    ? `<div class="flow-meter"><span style="--progress:${number * 25}%"><b>${number}/4</b></span>
        <div>${label('Car Financing')}<strong>${['Applicant profile','Vehicle details','Repayment plan','Final review'][number-1]}</strong></div>
        ${icon('car',28)}</div>`
    : `<div class="flow-steps"><div class="flow-step"><span>Car Financing</span><span>Step ${number} of 4</span></div>
      <div class="flow-progress">${[1,2,3,4].map(n => `<i class="${n <= number ? 'is-done' : ''}"></i>`).join('')}</div></div>`;
  const total = (name, value) => `<div class="flow-pair"><span>${name}</span><b>${value}</b></div>`;
  const output = key => `<span data-flow-value="${key}">${values[key]}</span>`;
  const range = (key, name, min, max, increment) =>
    `<label class="flow-range"><span>${name}${output(key)}</span>
      <input type="range" data-flow-range="${key}" min="${min}" max="${max}" step="${increment}" value="${flowLoan[key]}"></label>`;
  const termChoices = () => `<div class="flow-terms" aria-label="Loan term">${[12,24,36].map(n =>
    `<button data-flow-term="${n}" aria-pressed="${flowLoan.months === n}">${n} months</button>`).join('')}</div>`;
  const calculator = () => `<div class="flow-calculator">
      <div class="flow-estimate">
      ${prism ? `<div class="flow-share" style="--share:${flowLoan.down}%"><span><b>${flowLoan.down}%</b>down</span></div>` : ''}
      ${label('Estimated monthly payment')}
      <strong>${output('payment')} <small>/ month</small></strong>
      <span>${output('principal')} financed over ${output('months')}</span></div>
      <div class="flow-controls">${range('price','Vehicle price',12000,48000,1000)}
      ${range('down',cinema ? 'Down payment · min. 30%' : 'Down payment',30,70,5)}${termChoices()}</div>
      ${note('Illustration at 8% a year, excluding fees and insurance. AFC will confirm your rate.')}</div>`;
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
        if (prism) return `<div class="flow-entry">${logo}
          ${title('Welcome to AFC')}
          <p>Manage your investments and stay in touch with your advisor.</p>
          <div class="flow-entry-art"><i></i><i></i><i></i></div>
          ${cta(2,'Client sign-in')}
          ${tiles([[15,'Explore as a guest','compass'],[19,'Read insights','newspaper']])}</div>`;
        return `<div class="flow-welcome">
          <div class="flow-welcome-img">${logo}</div>
          <div class="flow-intro">${label('Arab Finance Corporation')}
          ${title('Welcome to AFC')}
          <p>View your investments, read your statements and reach your advisor.</p>
          ${cta(2,'Client sign-in')}
          ${link(15,'Explore as a guest','compass')}</div></div>`;
      case 2:
        return `${authHeader(1)}<div class="flow-access">
          ${prism ? lead('Client access','lock-keyhole') : mark('lock-keyhole')}${title('Sign in to AFC')}
          <p>Enter the email you use with AFC to get a six-digit code.</p>
          ${field('Email address','karim@example.com','mail')}
          ${prism ? `<div class="flow-entry-actions">${cta(3,'Continue')}${link(50,'Fingerprint','fingerprint')}</div>`
            : cta(3,'Continue') + link(50,'Use fingerprint','fingerprint')}</div>
          <div class="flow-guest-tip"><strong>New to AFC?</strong>
          ${note('Explore our investment services and market research as a guest.')}
          ${link(15,'Explore AFC','arrow-up-right')}</div>`;
      case 3:
      case 56:
        return `${authHeader(2)}<div class="flow-access">
          ${prism ? lead('Email verification','mail-check') : mark('mail-check')}
          ${title('Enter your email code')}
          <p>If <b>k••••@example.com</b> is registered with AFC, we’ve sent you a six-digit code.</p>
          ${link(2,'Use a different email')}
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
          <div class="flow-entry-actions">${cta(4,'Unlock')}${link(2,'Email code','mail')}</div>
          ${link(1,'Cancel')}</div>`;
        return `${authHeader(1)}<div class="flow-unlock">
          <div class="flow-finger">${icon('fingerprint', 65)}</div>
          ${title('Welcome back, Karim')}
          <p>Use your fingerprint to unlock AFC.</p>
          ${cta(4, 'Unlock')}${link(2,'Use an email code')}
          ${link(1,'Cancel')}</div>`;
      case 33:
        return `${prism ? lead('New or eligible used cars from 2017','car') :
          `<div class="flow-road"><img src="assets/about/coupe.png" alt="Car Financing">
          ${cinema ? '<span>New or eligible used cars from 2017</span>' : ''}</div>`}
          ${style === 'classic' ? '<p>Finance a new car or an eligible used car from 2017 onwards.</p>' : ''}
          ${style === 'classic' ? panel(`${total('Minimum down payment','30%')}
            ${total('Maximum term','36 months')}
            ${note('Have your contact details, income and vehicle price ready. You can review the monthly estimate before submitting.')}`) : calculator()}
          ${prism ? total('Minimum down payment','30%') : ''}
          ${cta(34,'Start application')}
          ${note('The AFC team will follow up within two business days.')}
          ${link(32,'Contact AFC','phone')}`;
      case 34:
        return `${step(1)}
          ${prism ? person() : ''}
          <div class="flow-fields">
          <p>Check the details from your profile before you continue.</p>
          ${field('Full name','Karim Haddad','user-round')}
          ${field('Email address','karim@example.com','mail')}
          ${field('Mobile number','+961 70 ••• 426','phone')}
          ${field('Employment','Employed','chevron-down')}</div>
          ${cta(35,'Continue')}`;
      case 35:
        return `${step(2)}
          <div class="flow-fields">${field('Monthly income (USD)','$3,200','wallet')}
          ${field('Vehicle','2023 Toyota Corolla','car')}</div>
          ${panel(range('price','Vehicle price (USD)',12000,48000,1000) + range('down','Down payment (USD)',30,70,5) +
            total('Amount to finance',output('principal')))}
          ${note('A minimum down payment of 30% applies.')}
          ${cta(36,'Continue')}`;
      case 36:
        return `${step(3)}<p>Choose how long you’d like to repay the loan.</p>
          ${calculator()}${cta(37,'Review application')}`;
      case 37:
        return `${step(4)}
          ${reviewGroup(34,'Contact', '<p>Karim Haddad<br>karim@example.com<br>+961 70 ••• 426</p>')}
          ${reviewGroup(35,'2023 Toyota Corolla',total('Vehicle price', values.price) + total('Down payment',values.deposit))}
          ${reviewGroup(36,'Financing',total('Amount',values.principal) + total('Loan term',values.months))}
          <label class="flow-consent"><input type="checkbox" data-flow-consent ${flowLoan.consent ? 'checked' : ''}>
          <span>I confirm these details are correct and agree that AFC may contact me about this application.</span></label>
          <button class="flow-link" data-demo="AFC’s privacy notice would open here.">Privacy notice</button>
          <button class="flow-submit" data-go="38" ${flowLoan.consent ? '' : 'disabled'}>Submit application</button>`;
      case 38:
        return `${cinema ? '<div class="flow-success-art"></div>' : ''}
          <div class="flow-complete">${prism ? lead('Application received','circle-check') : mark('check', 38)}
          ${title('Thank you, Karim')}
          <p>AFC will review your application and contact you within two business days.</p>
          <button class="flow-reference" data-flow-copy>${label('Application reference')}
          <span>AFC-CF-12486 ${icon('copy', 18)}</span></button>
          ${prism ? panel(total('Vehicle','2023 Toyota Corolla') + total('Financing',values.principal)
            + total('Loan term',values.months)) : ''}
          ${note('Give this reference when you contact the team about your application.')}
          ${cta(4, 'Back to Home')}${link(32,'Contact AFC','phone')}</div>`;
      case 39:
        if (prism) return `<div class="flow-chat">
          ${lead('AFC assistant','messages-square')}
          ${title('What would you<br>like to know?')}
          <p>Ask about services or your portfolio statement.</p>
          ${tiles([[40,query,'file-text'],[52,'Request a portfolio review','calendar-days'],
            [31,'Find my email code','mail'],[32,'Talk to AFC','phone']])}
          ${composer()}</div>`;
        return `<div class="flow-chat"><div class="flow-ask">
          ${mark('messages-square', 31)}${title('How can I help?')}
          <p>Ask about AFC services or your portfolio statement.</p></div>
          ${row(40,query,'','file-text')}
          ${row(52,'How can I request a portfolio review?','','calendar-days')}
          ${row(31,'Where can I find my email code?','','mail')}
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
          ${notification(49,'file-text','Statement ready','Your latest valuation is available.','11 Dec')}
          ${notification(51,'newspaper','AFC Insights','Inflation and your purchasing power','12 Nov')}
          ${notification(33,'car','Car Financing','Options for new and used cars.','4 Nov')}</div>`;
        return `${section('Needs attention')}
          ${panel(notification(44,'triangle-alert','Margin call','Trading account •• 7916','11 Dec',true)
            + notification(47,'shield-check','New sign-in','Android device in Beirut','11 Dec'))}
          ${section('Earlier')}
          ${panel(notification(49,'file-text','Statement ready','Your latest valuation is available.','11 Dec')
            + notification(51,'newspaper','AFC Insights','Inflation and your purchasing power','12 Nov')
            + notification(33,'car','Car Financing','Explore options for new and used cars.','4 Nov'))}`;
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
          ${panel(toggle('statements','New statements') + toggle('markets','Market updates') + toggle('offers','Offers and announcements'))}
          ${section('Delivery')}
          ${panel(toggle('quiet','Quiet hours','10 pm to 7 am for optional alerts'))}
          ${note('Balances and account details stay hidden on the lock screen.')}`;
      case 46:
        if (cinema || prism) return `${person()}
          ${cinema ? `<div class="flow-float">${tiles([[47,'Settings','settings'],[43,'Alerts','bell'],[49,'Statements','file-text']])}</div>
          ${row(52,'Your advisor','Request a portfolio review','headphones')}
          ${row(39,'Ask AFC','','messages-square')}${row(30,'Support','','circle-help')}${row(23,'About AFC','','landmark')}`
          : `${tiles([[47,'Account settings','settings'],[43,'Notifications','bell'],[49,'Statements','file-text'],[52,'Your advisor','headphones']])}
          ${section('Help and information')}${row(39,'Ask AFC','','messages-square')}
          ${row(30,'Support','','circle-help')}${row(23,'About AFC','','landmark')}`}
          ${link(55,'Sign out','log-out')}`;
        return `${person()}
          ${row(47, 'Account settings', 'Security and appearance', 'settings')}
          ${row(43, 'Notifications', '','bell')}
          ${row(49, 'Statements', '','file-text')}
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
          ${note('Refreshing checks for new statements. Prices reflect the latest valuation date.')}
          ${link(55,'Sign out','log-out')}`;
      case 55:
        return `${cinema ? '<div class="flow-exit-art"></div>' : ''}
          <div class="flow-signout">${prism ? person() : mark('log-out')}
          ${title('Sign out of AFC?')}
          <p>You’ll need an email code to sign in again. Statements saved to this device will stay in Downloads.</p>
          ${prism ? `<div class="flow-entry-actions">${cta(1,'Sign out')}${link(46,'Cancel')}</div>`
            : cta(1,'Sign out') + link(46,'Cancel')}</div>`;
      case 57:
        if (cinema || prism) return `${person(true)}${cta(2,'Client sign-in')}
          ${section('Explore')}
          ${tiles([[15,'Explore AFC','compass'],[19,'Market insights','newspaper'],[33,'Car Financing','car'],[23,'About AFC','landmark']])}
          ${section('Support')}${row(31,'Frequently asked questions','','circle-help')}${row(32,'Contact AFC','','phone')}`;
        return `${person(true)}${cta(2,'Client sign-in')}
          ${section('Explore')}
          ${row(15,'Explore AFC','','compass')}
          ${row(19,'Market insights','','newspaper')}
          ${row(33,'Car Financing','','car')}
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
  const values = financingValues(flowLoan);
  for (const field of document.querySelectorAll('[data-flow-value]')) {
    field.textContent = values[field.dataset.flowValue];
  }
  for (const term of document.querySelectorAll('[data-flow-term]')) {
    term.setAttribute('aria-pressed', Number(term.dataset.flowTerm) === flowLoan.months);
  }
  for (const range of document.querySelectorAll('[data-flow-range]')) {
    range.value = flowLoan[range.dataset.flowRange];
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
  if (!button) return;
  const page = button.closest('.flow-page');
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
