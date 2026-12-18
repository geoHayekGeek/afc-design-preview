// Editorial stories link to the original AFC pages.
const afcStories = [
  {
    title: 'Inflation and your purchasing power',
    topic: 'Economy', date: '12 Nov 2026', photo: 'markets.jpg',
    summary: 'Why a growing balance can still buy less.',
    path: 'inflation-and-your-purchasing-power-how-investors-protect-real-value',
    paragraphs: [
      'A year ago, a basket of groceries cost $100. If prices rise by 3.4%, the same basket costs $103.40. A deposit of $100 earning 3% would have grown to $103.',
      'That 40-cent gap explains the difference between a return on paper and what you can buy with it.',
      'AFC looks at how cash, bonds and shares respond to rising prices, and why the timing of a purchase matters when comparing them.'
    ]
  },
  {
    title: 'Why shares can fall after strong earnings',
    topic: 'Equities', date: '12 Oct 2026', photo: 'earnings.jpg',
    summary: 'What the share price already tells us about expectations.',
    path: 'when-beating-earnings-is-not-enough',
    paragraphs: [
      'A company can earn more than analysts forecast and still see its share price fall. Investors may have paid for even stronger growth in the weeks before the announcement.',
      'How much profit did the company keep from each sale? What does management expect next quarter? AFC explores how these questions can help explain the reaction.'
    ]
  },
  {
    title: 'Who is driving the S&P 500?',
    topic: 'Markets', date: '12 Oct 2026', photo: 'breadth.png',
    summary: 'A handful of large companies can move the whole index.',
    path: 'the-index-is-at-a-record-the-average-stock-is-not',
    paragraphs: [
      'When the S&P 500 closed at a record on 6 October, just 15 of the 504 stocks in the index reached a record that day.',
      'The biggest companies have the most influence on the index. AFC compares it with a version where each stock has roughly the same weight. The difference shows how widely gains are shared across the market.'
    ]
  },
  {
    title: 'How shipping costs reach the farm',
    topic: 'Agriculture', date: '22 Apr 2026',
    summary: 'A closer look at freight, fertiliser and food prices.',
    path: 'beyond-oil-how-the-iran-war-is-repricing-global-food-systems',
    paragraphs: [
      'Shipping disruptions can make fertiliser more expensive well before supplies run short. Insurers and carriers may raise their prices as soon as a route becomes less reliable.',
      'For growers, the timing matters. A delay during planting season can affect yields months later. AFC traces those costs from shipping routes to the harvest.'
    ]
  },
  {
    title: 'Oil prices and energy stocks',
    topic: 'Energy', date: '16 Mar 2026',
    summary: 'How production costs affect an oil producer’s profits.',
    path: 'oil-prices-and-energy-stocks-understanding-the-relationship',
    paragraphs: [
      'Higher oil prices can mean more revenue for producers. But the cost of running a drilling operation can rise too, from equipment rental to wages.',
      'AFC explains why the prospect of higher costs or a weaker economy can influence energy shares even during a rise in the oil price.'
    ]
  }
];

const afcServices = [
  {
    title: 'Financial markets', icon: 'chart-no-axes-combined', path: '/financial-markets-trading/',
    summary: 'Trade online or by phone.',
    intro: 'Access local and international markets through the trading desk or an online platform.',
    sections: [
      ['Investments', 'Shares, bonds, exchange-traded funds and mutual funds.'],
      ['Currencies and commodities', 'Foreign exchange, metals and other commodities.'],
      ['Derivatives', 'Futures, options and contracts for difference. Ask the desk about the risks of leverage.']
    ]
  },
  {
    title: 'Advisory & asset management', icon: 'chart-pie', path: '/advisory-and-asset-management/',
    summary: 'Choose who manages your portfolio.',
    intro: 'Work with an advisor to decide how involved you want to be in your day-to-day investment decisions.',
    sections: [
      ['Advisory', 'Talk through your goals and review your options with an AFC specialist. You make the investment decisions.'],
      ['Portfolio management', 'Agree on investment goals and risk limits with AFC. The team then manages your investments within that agreement.']
    ]
  },
  {
    title: 'Corporate finance', icon: 'building-2', path: '/corporate-finance-advisory/',
    summary: 'Funding and advice for businesses.',
    intro: 'AFC works with companies and financial institutions on funding, acquisitions and restructuring.',
    sections: [
      ['Raising capital', 'Review financing options and plan a securities offering.'],
      ['Business transactions', 'Assess potential investments, mergers, acquisitions and sales.'],
      ['Restructuring', 'Review existing financing and consider changes to the company’s debt.']
    ]
  }
];

const afcHelp = [
  ['How do I sign in?', 'Enter your username and password on the first screen. Then enter the six-digit code sent to your email.', 1, 'Go to sign-in'],
  ['Where is my valuation PDF?', 'Choose an account in Portfolio and open Latest valuation. You can view or download the latest portfolio valuation validated by AFC.', 49, 'Latest valuation'],
  ['How is my return measured?', 'Your return excludes deposits and withdrawals. If the only change is a $100 deposit, your balance rises by $100 and your return is 0%.', 48, 'View performance'],
  ['Can I estimate my car payment?', 'Enter the car price, down payment and term in the calculator. If you apply, the form keeps those details for you.', 33, 'Estimate my payment'],
  ['How can I hide my balance?', 'Tap the eye beside your balance to hide the amounts. Tap it again to show them.', 7, 'See hidden balances'],
  ['Can I request a portfolio review?', 'Contact the Advisory Desk to arrange a time to discuss your account.', 52, 'Contact the desk']
];

let selectedStory = 0;
let selectedService = 0;

// Keep the article or service in sync when comparing designs.
document.addEventListener('click', event => {
  const link = event.target.closest('.device [data-go]');
  if (link?.dataset.go === '51') selectedStory = Number(link.dataset.edArticle || 0);
  if (link?.dataset.go === '53') selectedService = Number(link.dataset.edService || 0);
  if (link?.matches('.ed-search-launch')) {
    const column = [...document.querySelectorAll('.device')].indexOf(link.closest('.device'));
    requestAnimationFrame(() => document.querySelectorAll('.ed-search input')[column]?.focus({preventScroll:true}));
  }
}, true);

document.addEventListener('input', event => {
  if (!event.target.matches('.device .ed-search input')) return;
  const view = event.target.closest('.ed-view');
  const query = event.target.value.trim().toLowerCase()
    .replace(/^(statements|valuations|pv)$/, 'valuation');
  view.querySelector('.ed-discover').hidden = Boolean(query);
  view.querySelector('.ed-results').hidden = !query;
  let count = 0;
  for (const item of view.querySelectorAll('.ed-result')) {
    item.hidden = !item.textContent.toLowerCase().includes(query);
    if (!item.hidden) count++;
  }
  view.querySelector('.ed-empty').hidden = count > 0;
});

function exploreScreen(id, style, ui) {
  const { icon, section, cta } = ui;
  const shot = (file, alt = '') => `<img src="assets/about/${file}" alt="${alt}" draggable="false">`;
  const arrow = icon('arrow-up-right', 17);
  const openLink = (path, label) => {
    const url = path.startsWith('/') ? 'https://www.afc.com.lb' + path : path;
    return `<a class="ed-external" href="${url}" target="_blank" rel="noopener noreferrer">${label} ${arrow}</a>`;
  };
  const feature = (photo, meta, title, route, index = 0) => {
    const element = route ? 'button' : 'div';
    return `<${element} class="ed-feature" ${route ? `data-go="${route}" data-ed-article="${index}"` : ''}>
      ${shot(photo)}
      <span class="ed-caption"><span class="ed-meta">${meta}</span><strong>${title}</strong></span>
      ${route ? `<span class="ed-next">${icon('arrow-right', 19)}</span>` : ''}
    </${element}>`;
  };
  const action = (route, label, detail, symbol, tag = '') => `
    <button class="ed-row" data-go="${route}" ${tag}>
      <span class="ed-mark">${icon(symbol, 21)}</span>
      <span><strong>${label}</strong>${detail ? `<small>${detail}</small>` : ''}</span>
      ${icon('chevron-right', 17)}
    </button>`;
  const group = (...items) => `<div class="ed-list">${items.join('')}</div>`;
  const facts = items => `<div class="ed-facts">${items.map(([name, detail]) =>
    `<div><strong>${name}</strong><p>${detail}</p></div>`
  ).join('')}</div>`;
  const pair = items => `<div class="ed-pair">${items.map(([route, title, symbol]) =>
    `<button data-go="${route}">${icon(symbol, 23)}<strong>${title}</strong>${icon('arrow-right', 15)}</button>`
  ).join('')}</div>`;
  const lead = text => `<p class="ed-lead">${text}</p>`;
  const story = index => {
    const item = afcStories[index];
    return `<button class="ed-story" data-go="51" data-ed-article="${index}">
      <span><span class="ed-meta">${item.topic} · ${item.date}</span>
      <strong>${item.title}</strong><small>${item.summary}</small></span>
      ${item.photo && !(prism && id === 21) ? shot(item.photo) : icon('chevron-right', 18)}
    </button>`;
  };
  const featuredStory = () => feature(afcStories[0].photo, 'Economy · ' + afcStories[0].date, afcStories[0].title, 51);
  const serviceList = () => group(
    ...afcServices.map((item, index) =>
      action(53, item.title, item.summary, item.icon, `data-ed-service="${index}"`)),
    action(18, 'Online trading', 'AFC Trader and BeirutTrader', 'monitor'),
    action(33, 'Car financing', 'Estimate your monthly payment.', 'car')
  );
  const storyLink = action(20, 'Advisory Desk', 'Commentary from AFC specialists', 'newspaper');
  const advisorLink = action(52, 'Talk to an advisor', 'Contact the Advisory Desk', 'headphones');
  const ask = action(39, 'Ask AFC', 'Ask a question by text or voice', 'message-circle');
  const support = action(30, 'Support', 'Sign-in help, valuations and FAQs', 'circle-help');
  const contact = action(32, 'Contact AFC', 'Call, email or find the office', 'phone');
  const classic = style === 'classic';
  const horizon = style === 'horizon';
  const prism = style === 'prism';
  const photograph = file => `<div class="ed-strip">${shot(file)}</div>`;
  const links = entries => `<div class="ed-links">${entries.map(([route, name, symbol, attributes = '']) =>
    `<button data-go="${route}" ${attributes}>${icon(symbol, 23)}<strong>${name}</strong></button>`
  ).join('')}</div>`;
  const tiles = entries => `<div class="ed-tiles">${entries.map(([route, name, file, attributes = '']) =>
    `<button data-go="${route}" ${attributes}>${shot(file)}<span><strong>${name}</strong>${arrow}</span></button>`
  ).join('')}</div>`;
  const stats = entries => `<div class="ed-stats">${entries.map(([value, label]) =>
    `<span><b>${value}</b>${label}</span>`
  ).join('')}</div>`;
  const storyCards = indices => `<div class="ed-covers">${indices.map(index => {
    const item = afcStories[index];
    return `<button data-go="51" data-ed-article="${index}">${shot(item.photo)}
      <span class="ed-meta">${item.date}</span><strong>${item.title}</strong></button>`;
  }).join('')}</div>`;
  const advisorPhoto = 'advisor.jpg';
  const officePhoto = 'towers.jpg';
  const cityPhoto = 'harbor.jpg';
  const trading = action(18, 'Online trading', 'Compare AFC trading platforms', 'monitor');
  const services = action(17, 'Our services', 'Trading, advisory and financing', 'briefcase-business');
  const calculator = action(33, 'Car financing', 'Estimate your monthly payment.', 'calculator');
  const searchBody = () => {
    if (prism) return `
      ${links([[19, 'Insights', 'newspaper'], [30, 'Support', 'headphones'], [39, 'Ask AFC', 'message-circle']])}
      ${tiles([[16, 'Services', officePhoto], [33, 'Car financing', 'coupe.png']])}
      ${section('From the Advisory Desk')}${story(0)}
      ${group(contact)}`;
    if (horizon) return `
      ${feature('horizon.png', 'AFC research', 'Market insights', 19)}
      ${pair([[30, 'Support', 'headphones'], [39, 'Ask AFC', 'message-circle']])}
      ${group(services, calculator, contact)}`;
    return `${pair([[19, 'Insights', 'newspaper'], [30, 'Support', 'headphones']])}
      ${section('From the Advisory Desk')}${featuredStory()}
      ${group(services, calculator, ask)}`;
  };
  const directory = () => {
    const links = [
      [19, 'Insights', 'Research and articles', 'newspaper'],
      [21, 'Economic sectors', 'Equities, energy and agriculture', 'chart-pie'],
      [49, 'Latest valuation', 'View or download your statement PDF', 'file-text'],
      [48, 'Performance', 'Portfolio returns by year or since inception', 'chart-line'],
      [17, 'Our services', 'Investing and financing', 'briefcase-business'],
      ...afcServices.map((service, index) => [53, service.title, service.summary, service.icon, `data-ed-service="${index}"`]),
      [18, 'Online trading', 'AFC Trader and BeirutTrader', 'monitor'],
      [33, 'Car financing', 'Loan calculator and application', 'calculator'],
      [20, 'Advisory Desk', 'Commentary from AFC specialists', 'newspaper'],
      [52, 'Your advisor', 'Discuss your portfolio', 'headphones'],
      [23, 'About AFC', 'Who we are and why AFC', 'landmark'],
      [25, 'Our history', 'AFC in Beirut since 1974', 'history'],
      [27, 'Senior management', 'Meet the leadership team', 'users'],
      [28, 'Corporate governance', 'Oversight and policies', 'shield-check'],
      [29, 'Careers', 'Jobs and applications', 'briefcase-business'],
      [2, 'Sign-in help', 'Username, password and email code', 'key-round'],
      [31, 'FAQs', 'Common questions about AFC services', 'circle-help'],
      [32, 'Contact AFC', 'Office, phone and email', 'phone'],
      [39, 'Ask AFC', 'Text and voice questions', 'message-circle'],
      ...afcStories.map((article, index) => [51, article.title, article.topic, 'newspaper', `data-ed-article="${index}"`])
    ];
    return `<label class="ed-search">${icon('search', 19)}<input type="search" aria-label="Search AFC"
      placeholder="Search services, insights and help"></label>
      <div class="ed-results" hidden>${links.map(item => `<div class="ed-result">${action(...item)}</div>`).join('')}
        <p class="ed-empty" role="status" hidden>No matches. Try “trading” or “valuation”.</p>
      </div>
      <div class="ed-discover">${searchBody()}</div>`;
  };
  const company = group(
    action(25, 'Our history', 'From Beirut to global markets', 'history'),
    action(27, 'Senior management', 'Meet the leadership team', 'users'),
    action(28, 'Corporate governance', 'Board, oversight and policies', 'shield-check')
  );
  const desk = (name, number, email) => `<div class="ed-desk">
    <strong>${name}</strong>
    <button data-demo="${number}">${icon('phone', 17)}${number}</button>
    <button data-demo="${email}">${icon('mail', 17)}${email}</button>
  </div>`;
  const platform = (name, body, path, label, symbol) => `<div class="ed-platform">
    <span class="ed-mark">${icon(symbol, 25)}</span><strong>${name}</strong>
    <p>${body}</p>${openLink(path, label)}
  </div>`;
  const article = afcStories[selectedStory];
  const service = afcServices[selectedService];
  const companyTiles = () => tiles([
    [25, 'Our history', 'beirut-history.jpg'], [27, 'Leadership', advisorPhoto]
  ]);
  const governance = action(28, 'Corporate governance', 'Board, oversight and policies', 'shield-check');
  const career = action(29, 'Careers', '', 'briefcase-business');
  const why = action(26, 'Why AFC', 'Markets, technology and advice', 'compass');
  const themeLinks = () => links([[20, 'Advisory Desk', 'newspaper'], [21, 'Sectors', 'chart-pie'], [22, 'Articles', 'book-open']]);
  const serviceTiles = () => tiles([
    [53, 'Markets', 'breadth.png', 'data-ed-service="0"'],
    [53, 'Advisory', advisorPhoto, 'data-ed-service="1"'],
    [53, 'Corporate', officePhoto, 'data-ed-service="2"'],
    [18, 'Trading', 'earnings.jpg']
  ]);
  const research = group(storyLink, action(21, 'Economic sectors', 'Research by industry', 'chart-pie'),
    action(22, 'Articles', 'Investment ideas and explainers', 'book-open'));
  const team = `<div class="ed-people">${[
    ['MW', 'Michel Wazir', 'Chairman and General Manager', 'Michel has worked in private banking and wealth management in Lebanon and Switzerland.'],
    ['EM', 'Emile Mehanna', 'Chief Executive Officer', 'Emile helped launch AFC’s research, portfolio management and online trading services.']
  ].map(([initials, name, role, bio]) => `<article><header><span aria-hidden="true">${initials}</span>
    <div><strong>${name}</strong><small>${role}</small></div></header><p>${bio}</p></article>`).join('')}</div>`;
  const office = `${classic ? '' : section('Beirut office')}
    <p>New Starco Building, 4th floor<br>Mena El Hosn, Beirut, Lebanon</p>
    ${openLink('https://www.google.com/maps/search/?api=1&query=Arab+Finance+Corporation+New+Starco+Beirut', 'Open in Google Maps')}`;
  const callBack = openLink('/contact/', 'Request a callback on AFC’s website');
  const deskPhone = '+961 1 379 159';
  const desks = desk('Trading Desk', deskPhone, 'info@afc.com.lb') +
    desk('Online trading', '+961 1 995 992', 'info@afc.trade');
  const articlesLink = openLink('/resources/category/blog/', 'All articles on the AFC website');
  const help = guest ? afcHelp : [afcHelp[2], afcHelp[1], ...afcHelp.slice(3)];
  const questions = `<div class="ed-questions">${help.map(([title, body, route, label], index) =>
    `<details name="questions-${style}-${ui.dark ? 'dark' : 'light'}" ${index === 0 ? 'open' : ''}><summary>${title} ${icon('chevron-down', 18)}</summary>
      <p>${body}</p><button data-go="${route}">${label} ${icon('arrow-right', 16)}</button></details>`
  ).join('')}</div>`;
  const render = () => {
    switch (id) {
      case 15:
        return directory();
      case 16: {
        const search = `<button class="ed-search ed-search-launch" data-go="15">${icon('search', 19)}Search services, insights and help</button>`;
        const car = feature('coupe.png', 'Car financing', 'Estimate your monthly payment', 33);
        if (horizon) return `${car}${search}
          ${pair([[18, 'Trading', 'chart-candlestick'], [52, 'Advisor', 'phone']])}
          ${group(services, support)}`;
        if (prism) return `${search}${tiles([[17, 'Our services', officePhoto], [18, 'Trading', 'breadth.png']])}
          ${car}${group(advisorLink, support)}`;
        return `${search}${group(services, trading, advisorLink)}${car}${group(support)}`;
      }
      case 17:
        if (prism) return `${serviceTiles()}${group(calculator, contact)}`;
        if (horizon) return `${feature('earnings.jpg', 'Arab Finance Corporation', 'Investing with AFC')}
          ${serviceList()}${group(contact)}`;
        return `${feature('why-afc.jpg', 'Arab Finance Corporation', 'Investing with AFC')}${serviceList()}${group(contact)}`;
      case 18: {
        const international = platform('AFC Trader', 'Trade contracts for difference on currencies, stocks, indices, metals, energy and ETFs with MetaTrader 5.', 'https://www.afc-live.com/', 'Open AFC Trader', 'chart-candlestick');
        const beirut = platform('AFC BeirutTrader', 'Access the Beirut Stock Exchange through AFC’s web platform.', '/online-trading-services/', 'BeirutTrader access details', 'landmark');
        const risk = `<p class="ed-note">Leverage can magnify losses. Ask the trading desk about the risks.</p>`;
        if (prism) return `${lead('Choose a trading platform.')}
          <div class="ed-platforms">${photograph('breadth.png')}${international}${photograph(cityPhoto)}${beirut}</div>
          ${risk}${group(contact)}`;
        const intro = horizon ? feature(cityPhoto, 'Beirut and global markets', 'Where would you like to trade?') :
          photograph('earnings.jpg') + lead('Choose a platform to trade outside the AFC app.');
        return `${intro}${international}${beirut}${risk}${group(contact)}`;
      }
      case 19:
        if (prism) return `${themeLinks()}${section('Latest research')}${featuredStory()}${storyCards([1, 2])}${group(ask)}`;
        if (horizon) return `${featuredStory()}${themeLinks()}${section('More from AFC')}${story(1)}${group(ask)}`;
        return `${featuredStory()}${section('Explore research')}${research}${section('More from AFC')}${story(1)}`;
      case 20:
        if (prism) return `${feature(advisorPhoto, 'Investment team', 'Talk to an advisor', 52)}
          ${section('Market commentary')}${story(0)}${story(1)}${story(2)}`;
        if (horizon) return `${feature(advisorPhoto, 'AFC investment team', 'Market commentary')}
          ${story(0)}${story(1)}${story(2)}${group(advisorLink)}`;
        return `${lead('Market commentary from AFC’s investment team.')}
          ${featuredStory()}${story(1)}${story(2)}${group(advisorLink)}`;
      case 21:
        if (prism) return `${feature('breadth.png', 'Market analysis', 'Industry research')}
          <div class="ed-sectorlist">${story(1)}${story(3)}${story(4)}</div>${group(storyLink)}`;
        if (horizon) return `${feature('earnings.jpg', 'Equities · 12 Oct 2026', afcStories[1].title, 51, 1)}
          ${story(3)}${story(4)}${group(storyLink)}`;
        return `${photograph(officePhoto)}${lead('What shapes an industry?')}
          ${story(1)}${story(3)}${story(4)}${group(storyLink)}`;
      case 22:
        if (prism) return `${storyCards([0, 1])}${[2, 3, 4].map(story).join('')}${articlesLink}`;
        if (horizon) return `${featuredStory()}${storyCards([1, 2])}${story(3)}${story(4)}${articlesLink}`;
        return `${featuredStory()}${[1, 2, 3, 4].map(story).join('')}${articlesLink}`;
      case 23:
        if (prism) return `${feature(cityPhoto, 'Beirut · Since 1974', 'Who we are', 24)}
          ${companyTiles()}${group(why, governance, career)}`;
        if (horizon) return `${feature('horizon.png', 'Beirut · Since 1974', 'Who we are', 24)}
          ${pair([[25, 'History', 'history'], [26, 'Why AFC', 'compass']])}
          ${group(action(27, 'Senior management', 'Meet the leadership team', 'users'), governance, career)}`;
        return `${feature('beirut-waterfront.jpg', 'Beirut · Since 1974', 'Who we are', 24)}
          ${group(why)}${company}${group(career)}`;
      case 24: {
        const history = 'Arab Finance Corporation was founded in Beirut in 1974.';
        const text = '<p>We help individuals and institutions access global markets, manage portfolios and raise capital.</p>';
        const site = openLink('/who-we-are/', 'About AFC on the website');
        if (prism) return `${stats([['1974', 'Founded'], ['Beirut', 'Head office']])}
          ${photograph(officePhoto)}${lead('Arab Finance Corporation')}${text}${company}${site}`;
        if (horizon) return `${feature(cityPhoto, 'Beirut · Since 1974', 'Arab Finance Corporation')}
          ${text}${company}${site}`;
        return `${lead(history)}${text}${shot('beirut-waterfront.jpg', 'Illustration of the Beirut waterfront')}${company}${site}`;
      }
      case 25: {
        const moments = [
          ['1974', 'AFC opens in Beirut', 'AFC becomes Lebanon’s first registered financial institution.', 'beirut-history.jpg'],
          ['2008', 'BeirutTrader launches', 'Clients gain online access to the Beirut Stock Exchange.', 'beirut-waterfront.jpg'],
          ['Today', 'Local and global markets', 'AFC offers trading, portfolio management and corporate finance advice.', officePhoto]
        ];
        const photo = `<figure>${shot('beirut-history.jpg')}<figcaption>Beirut in the 1970s · Illustration</figcaption></figure>`;
        return `${prism ? '' : photo}
          <div class="ed-timeline">${moments.map(([year, title, detail, image]) =>
            `<div>${prism ? shot(image) : ''}<b>${year}</b><strong>${title}</strong><p>${detail}</p></div>`
          ).join('')}</div>
          ${prism ? '<p class="ed-note">Historical scene shown as an illustration.</p>' : ''}
          ${group(services)}`;
      }
      case 26: {
        const title = 'Local expertise, global markets';
        const benefits = facts([
          ['Advisory access', 'Discuss your portfolio with an advisor or speak directly to the trading desk.'],
          ['Global reach', 'Trade shares in Beirut or explore global bonds, currencies and commodities.'],
          ['Local oversight', 'Banque du Liban regulates AFC. The Banking Control Commission and the Capital Markets Authority supervise its activities.']
        ]);
        const help = pair([[52, 'Advisor', 'headphones'], [18, 'Trading', 'monitor']]);
        const site = openLink('/why-afc/', 'Why AFC on the website');
        if (prism) return `${tiles([[52, 'Advisor', advisorPhoto], [18, 'Trading', 'earnings.jpg']])}${benefits}${site}`;
        if (horizon) return `${feature('beirut-waterfront.jpg', 'Our approach', title)}${benefits}${help}${site}`;
        return `${lead(title)}${photograph(advisorPhoto)}${benefits}${group(advisorLink, trading)}${site}`;
      }
      case 27: {
        const profiles = openLink('/who-we-are/', 'Full management profiles');
        if (prism) return `${team}${photograph(officePhoto)}${profiles}`;
        if (horizon) return `${feature('why-afc.jpg', 'Arab Finance Corporation', 'Our leadership')}${team}${profiles}`;
        return `${photograph('why-afc.jpg')}${team}${profiles}`;
      }
      case 28: {
        const oversight = 'The board sets AFC’s direction and protects shareholder rights.';
        const duties = facts([
          ['Board of Directors', 'Shareholders elect four directors for three-year terms.'],
          ['Management oversight', 'Directors review management decisions, internal controls and risk limits.'],
          ['Committees', 'Each committee follows a charter and records its decisions for board review.']
        ]);
        const policies = openLink('/integrity-compliance/', 'Integrity and compliance policy') +
          openLink('/who-we-are/', 'Governance framework');
        if (prism) return `${feature(officePhoto, 'Board oversight', 'How AFC is governed')}
          ${stats([['4', 'Directors'], ['3 years', 'Term of office']])}
          ${duties}${policies}`;
        if (horizon) return `${feature('why-afc.jpg', 'Governance', 'Board oversight')}
          ${lead(oversight)}${duties}${policies}`;
        return `${lead(oversight)}${photograph(officePhoto)}${duties}${policies}`;
      }
      case 29: {
        const title = 'Join our team';
        const invitation = 'AFC welcomes recent graduates and experienced professionals.';
        const instructions = facts([['What to send', 'Prepare your CV and a one-page cover letter.']]);
        const site = openLink('/careers/', 'Visit AFC careers');
        if (prism) return `${lead(invitation)}${photograph('careers.jpg')}
          ${section('Your application')}${stats([['CV', 'Experience'], ['1 page', 'Cover letter']])}${site}`;
        return `${feature('careers.jpg', 'Careers at AFC', title)}${lead(invitation)}${instructions}${site}`;
      }
      case 30: {
        const accounts = action(2, 'Sign-in help', 'Username, password and email code', 'key-round');
        const statement = action(49, 'Latest valuation', 'View or download your PDF', 'file-text');
        const faq = action(31, 'Frequently asked questions', '', 'circle-help');
        if (prism) return `${links([[32, 'Contact', 'phone'], [2, 'Sign-in help', 'key-round'], [49, 'Valuation', 'file-text']])}
          ${feature(advisorPhoto, 'Advisory Desk', 'Talk to an advisor', 52)}
          ${group(faq, ask)}`;
        if (horizon) return `${feature(advisorPhoto, 'Contact AFC', 'How can we help?', 32)}
          ${pair([[2, 'Sign-in help', 'key-round'], [49, 'Valuation', 'file-text']])}
          ${group(advisorLink, faq, ask)}`;
        return `${group(contact, accounts, statement)}
          ${feature(advisorPhoto, 'Advisory Desk', 'Talk to an advisor', 52)}${group(faq, ask)}`;
      }
      case 31:
        if (horizon) return `${feature('why-afc.jpg', 'Text or voice', 'Ask AFC', 39)}${questions}`;
        if (prism) return `${questions}${group(ask, contact)}`;
        return `${questions}${cta(39, 'Ask AFC')}${group(contact)}`;
      case 32:
        if (prism) return `${feature(cityPhoto, 'Head office', 'Beirut, Lebanon')}${desks}${group(advisorLink)}${office}${callBack}`;
        if (horizon) return `${feature(cityPhoto, 'Beirut · Mena El Hosn', 'New Starco Building')}
          ${desks}${group(advisorLink)}${office}${callBack}`;
        return `${group(advisorLink)}${desks}${section('Visit AFC')}${photograph(cityPhoto)}${office}${callBack}`;
      case 51: {
        const meta = article.topic + ' · ' + article.date;
        const image = article.photo || (selectedStory === 3 ? cityPhoto : officePhoto);
        const header = classic ? `<span class="ed-meta">${meta}</span><h2>${article.title}</h2>${shot(image)}` :
          feature(image, meta, article.title);
        const source = openLink('/resources/' + article.path + '/', 'Read the original AFC article');
        return `<article class="ed-reader">${header}
          ${article.paragraphs.map(text => `<p>${text}</p>`).join('')}
          ${source}</article>${section('Related reading')}${story(selectedStory === 0 ? 2 : 0)}`;
      }
      case 52: {
        const intro = 'Arrange a portfolio review or ask about an investment.';
        const phone = `<button class="ui-action ed-phone" data-demo="${deskPhone}">${icon('phone', 19)}Call ${deskPhone}</button>`;
        const email = `<button class="ed-email" data-demo="advisory@afc.com.lb">${icon('mail', 19)}advisory@afc.com.lb</button>`;
        const contactOptions = `<div class="ed-contact-options">${phone}${email}${callBack}</div>`;
        const photo = feature(advisorPhoto, 'Advisory Desk', 'Talk to an advisor');
        if (classic) return `${photo}${lead(intro)}${contactOptions}${group(contact)}`;
        return `${photo}${contactOptions}<p>${intro}</p>${group(contact)}`;
      }
      case 53: {
        const banner = feature(['breadth.png', advisorPhoto, officePhoto][selectedService], 'AFC services', service.title);
        const intro = lead(service.intro);
        const contactTeam = cta(selectedService === 1 ? 52 : 32, selectedService === 1 ? 'Talk to an advisor' : 'Contact AFC');
        const site = openLink(service.path, 'Service details on the AFC website');
        if (prism) return `${banner}${contactTeam}${facts(service.sections)}${intro}${site}`;
        if (horizon) return `${banner}<p>${service.intro}</p>${facts(service.sections)}${contactTeam}${site}`;
        return `${banner}${intro}${facts(service.sections)}${contactTeam}${site}`;
      }
      default:
        return '';
    }
  };
  return `<div class="ed-view ed-view-${id}">${render()}</div>`;
}
