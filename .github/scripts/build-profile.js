// Builds the retro-game profile: assets/header.svg, assets/player.svg, assets/world.svg
// and the "Adventure log" section of README.md, from live GitHub data.
// Usage: GITHUB_TOKEN=... node .github/scripts/build-profile.js

const fs = require('fs');
const path = require('path');

const LOGIN = process.env.PROFILE_LOGIN || 'igaaoo';
const CLASS_NAME = 'FULL STACK MAGE';
const TOKEN = process.env.GITHUB_TOKEN;
const ROOT = path.resolve(__dirname, '..', '..');
const ASSETS = path.join(ROOT, 'assets');
const README = path.join(ROOT, 'README.md');

// ---------------------------------------------------------------- palette
const C = {
  ink: '#0b0820', panel: '#16103a', panel2: '#1f1650', line: '#3b2f7a',
  text: '#f4f1ff', dim: '#a59cd8', accent: '#8f7bff', gold: '#ffd166',
  pink: '#ef476f', teal: '#3ee0c0', skin: '#ffd8a8',
};

// ---------------------------------------------------------------- pixel font (5x7)
const FONT = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  '/': ['.....', '....#', '...#.', '..#..', '.#...', '#....', '.....'],
  '>': ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'],
  '#': ['.#.#.', '#####', '.#.#.', '.#.#.', '#####', '.#.#.', '.....'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
};

const textWidth = (str, s) => (str.length * 6 - 1) * s;

// Renders text as one crisp <path>. anchor: start | middle | end
function px(str, x, y, s, fill, { anchor = 'start', extra = '' } = {}) {
  str = String(str).toUpperCase();
  const w = textWidth(str, s);
  if (anchor === 'middle') x -= w / 2;
  if (anchor === 'end') x -= w;
  let d = '';
  [...str].forEach((ch, i) => {
    const g = FONT[ch] || FONT[' '];
    const ox = x + i * 6 * s;
    g.forEach((row, r) => {
      let c = 0;
      while (c < 5) {
        if (row[c] !== '#') { c++; continue; }
        let e = c;
        while (e < 5 && row[e] === '#') e++;
        d += `M${+(ox + c * s).toFixed(2)} ${+(y + r * s).toFixed(2)}h${(e - c) * s}v${s}h${-(e - c) * s}z`;
        c = e;
      }
    });
  });
  return `<path d="${d}" fill="${fill}" ${extra}/>`;
}

// Draws a bitmap sprite. rows: strings, map: char -> color ('.' = transparent)
function sprite(rows, map, x, y, s) {
  let out = '';
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (map[ch]) out += `<rect x="${x + c * s}" y="${y + r * s}" width="${s}" height="${s}" fill="${map[ch]}"/>`;
  }));
  return out;
}

// Deterministic pseudo-random, so the SVGs only change when the data changes.
function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const svgOpen = (w, h, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" ${extra}>`;

const frame = (w, h) =>
  `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="10" fill="none" stroke="${C.line}" stroke-width="3"/>` +
  `<rect x="6.5" y="6.5" width="${w - 13}" height="${h - 13}" rx="6" fill="none" stroke="${C.accent}" stroke-opacity=".35"/>`;

const scanlines = (w, h) =>
  `<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".16"/></pattern>` +
  `<rect width="${w}" height="${h}" fill="url(#scan)" pointer-events="none"/>`;

// ---------------------------------------------------------------- data
async function gql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-builder' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

async function rest(url) {
  const res = await fetch(`https://api.github.com${url}`, {
    headers: { Authorization: `bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'profile-builder' },
  });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

async function loadData() {
  const base = await gql(`query($login:String!){ user(login:$login){
    name company location createdAt avatarUrl(size:32)
    followers{totalCount}
    repositories(ownerAffiliations:OWNER, privacy:PUBLIC, first:100){ totalCount nodes{ stargazerCount } }
    recent: repositories(ownerAffiliations:OWNER, privacy:PUBLIC, isFork:false, first:7, orderBy:{field:PUSHED_AT, direction:DESC}){ nodes{ nameWithOwner description pushedAt } }
    contributionsCollection{ contributionCalendar{ totalContributions
      weeks{ contributionDays{ date contributionCount contributionLevel } } } }
  }}`, { login: LOGIN });
  const u = base.user;

  const firstYear = new Date(u.createdAt).getUTCFullYear();
  const thisYear = new Date().getUTCFullYear();
  const totals = { contributions: 0, commits: 0, prs: 0, reviews: 0, issues: 0 };
  for (let y = firstYear; y <= thisYear; y++) {
    const d = await gql(`query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
      contributionsCollection(from:$from,to:$to){ totalCommitContributions totalPullRequestContributions
        totalPullRequestReviewContributions totalIssueContributions restrictedContributionsCount
        contributionCalendar{ totalContributions } } } }`,
      { login: LOGIN, from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` });
    const c = d.user.contributionsCollection;
    totals.contributions += c.contributionCalendar.totalContributions;
    totals.commits += c.totalCommitContributions + c.restrictedContributionsCount;
    totals.prs += c.totalPullRequestContributions;
    totals.reviews += c.totalPullRequestReviewContributions;
    totals.issues += c.totalIssueContributions;
  }

  let avatar = '';
  try {
    const res = await fetch(u.avatarUrl);
    avatar = `data:${res.headers.get('content-type') || 'image/png'};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
  } catch { /* the frame still renders without it */ }

  const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  let events = [];
  try { events = await rest(`/users/${LOGIN}/events/public?per_page=100`); } catch (e) { console.warn(e.message); }

  return {
    name: u.name || LOGIN,
    company: (u.company || 'FREELANCER').replace(/^@/, ''),
    location: u.location || 'EARTH',
    since: firstYear,
    avatar,
    followers: u.followers.totalCount,
    repos: u.repositories.totalCount,
    stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    totals,
    weeks: u.contributionsCollection.contributionCalendar.weeks,
    yearTotal: u.contributionsCollection.contributionCalendar.totalContributions,
    days,
    events,
    recent: u.recent.nodes,
  };
}

function streaks(days) {
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].contributionCount === 0) i--; // today may still be empty
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
  let best = 0, run = 0;
  for (const d of days) { run = d.contributionCount > 0 ? run + 1 : 0; best = Math.max(best, run); }
  return { current, best, bestDay: Math.max(0, ...days.map((d) => d.contributionCount)) };
}

const levelFor = (xp) => {
  const lv = Math.max(1, Math.floor(Math.sqrt(xp / 5)));
  return { lv, from: 5 * lv * lv, to: 5 * (lv + 1) * (lv + 1) };
};

// ---------------------------------------------------------------- header.svg
function header(d) {
  const W = 850, H = 240, rand = rng(42);
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(rand() * W), y = Math.floor(rand() * 170), s = rand() > 0.85 ? 3 : 2;
    stars += `<rect class="tw" x="${x}" y="${y}" width="${s}" height="${s}" fill="${rand() > 0.7 ? C.gold : '#fff'}" style="animation-delay:${(rand() * 3).toFixed(2)}s"/>`;
  }
  const hills = (base, step, color, seed) => {
    const r = rng(seed); let x = 0, y = base, pts = `0,${H} `;
    while (x <= W) { pts += `${x},${y} `; x += step; pts += `${x},${y} `; y = Math.max(base - 40, Math.min(base + 10, y + (Math.floor(r() * 3) - 1) * 8)); }
    return `<polygon points="${pts}${W},${H}" fill="${color}"/>`;
  };
  const moon = sprite(['..###..', '.####..', '####...', '####...', '####...', '.####..', '..###..'],
    { '#': '#fff3c4' }, 700, 52, 5);
  const score = String(d.totals.contributions).padStart(6, '0');
  const title = d.name.toUpperCase();

  return `${svgOpen(W, H)}
<style>
  .tw{animation:tw 2.4s steps(2) infinite}
  @keyframes tw{0%,100%{opacity:1}50%{opacity:.15}}
  .fl{animation:fl 1.6s steps(2) infinite}
  @keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
  .bl{animation:bl 1.1s steps(1) infinite}
  @keyframes bl{0%,60%{opacity:1}61%,100%{opacity:0}}
  .sh{animation:sh 7s linear infinite}
  @keyframes sh{0%{transform:translate(0,0);opacity:0}2%{opacity:1}12%{transform:translate(-260px,130px);opacity:0}100%{opacity:0}}
</style>
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}"/><stop offset=".6" stop-color="#1b1240"/><stop offset="1" stop-color="#3a1f6b"/></linearGradient>
  <linearGradient id="ttl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.pink}"/></linearGradient>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="10"/></clipPath>
</defs>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${stars}
  <g class="sh"><rect x="620" y="20" width="14" height="2" fill="#fff"/><rect x="634" y="18" width="4" height="4" fill="#fff"/></g>
  ${moon}
  ${hills(196, 24, '#2a1a5c', 7)}
  ${hills(214, 16, '#1a1040', 3)}
  ${px('1UP', 24, 22, 2, C.pink)}
  ${px(String(new Date().getUTCFullYear()), 24, 42, 2, '#fff')}
  ${px('HI-SCORE', W - 24, 22, 2, C.pink, { anchor: 'end' })}
  ${px(score, W - 24, 42, 2, '#fff', { anchor: 'end' })}
  <g class="fl">
    ${px(title, W / 2 + 5, 74, 8, '#3a1c71', { anchor: 'middle' })}
    ${px(title, W / 2, 69, 8, 'url(#ttl)', { anchor: 'middle' })}
  </g>
  ${px('SOFTWARE ENGINEER - FULL STACK', W / 2, 146, 3, C.teal, { anchor: 'middle' })}
  <g class="bl">${px('PRESS START', W / 2, 202, 2, '#fff', { anchor: 'middle' })}</g>
  ${scanlines(W, H)}
</g>
${frame(W, H)}
</svg>
`;
}

// ---------------------------------------------------------------- player.svg
function player(d) {
  const W = 850, H = 344;
  const { lv, from, to } = levelFor(d.totals.contributions);
  const pct = Math.min(1, (d.totals.contributions - from) / (to - from));
  const st = streaks(d.days);
  const info = [
    ['CLASS', CLASS_NAME], ['GUILD', d.company], ['HOME', d.location], ['SINCE', String(d.since)],
  ];
  const stats = [
    ['STR', d.totals.commits, 'COMMITS', 2000, C.pink],
    ['INT', d.repos, 'REPOS', 100, C.teal],
    ['DEX', d.totals.prs, 'PULL REQS', 200, C.gold],
    ['CHA', d.followers, 'FOLLOWERS', 500, C.accent],
    ['WIS', d.totals.reviews, 'REVIEWS', 200, '#7ee0ff'],
    ['LUK', d.stars, 'STARS', 200, '#ff9f68'],
  ];

  let statSvg = '';
  stats.forEach(([abbr, val, word, cap, color], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 34 + col * 400, y = 250 + row * 30;
    const filled = Math.max(val > 0 ? 1 : 0, Math.round((Math.log(1 + val) / Math.log(1 + cap)) * 12));
    let bar = '';
    for (let s = 0; s < 12; s++) {
      bar += `<rect x="${x + 46 + s * 12}" y="${y}" width="10" height="14" fill="${s < filled ? color : C.line}" ${s < filled ? `class="seg" style="animation-delay:${(0.4 + s * 0.06).toFixed(2)}s"` : ''}/>`;
    }
    statSvg += px(abbr, x, y, 2, color) + bar + px(String(val), x + 202, y, 2, '#fff') +
      px(val === 1 ? word.replace(/S$/, '') : word, x + 202 + textWidth(String(val), 2) + 12, y, 2, C.dim);
  });

  const infoSvg = info.map(([k, v], i) =>
    px(k, 214, 72 + i * 24, 2, C.dim) + px(v, 214 + 84, 72 + i * 24, 2, '#fff')).join('');

  const barX = 214, barY = 176, barW = 420;
  const avatar = d.avatar
    ? `<image x="34" y="30" width="150" height="150" href="${d.avatar}" xlink:href="${d.avatar}" style="image-rendering:pixelated" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="34" y="30" width="150" height="150" fill="${C.panel2}"/>`;

  return `${svgOpen(W, H)}
<style>
  .xp{animation:xp 1.6s steps(24) .3s both}
  @keyframes xp{from{width:0}}
  .seg{animation:seg .2s steps(1) both}
  @keyframes seg{from{opacity:0}}
  .bl{animation:bl 1s steps(1) infinite}
  @keyframes bl{0%,60%{opacity:1}61%,100%{opacity:0}}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.panel2}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>
  <linearGradient id="xpg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.teal}"/><stop offset="1" stop-color="${C.gold}"/></linearGradient>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="10"/></clipPath>
</defs>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="28" y="24" width="162" height="162" fill="${C.ink}" stroke="${C.gold}" stroke-width="3"/>
  ${avatar}
  <rect x="34" y="194" width="150" height="26" fill="${C.pink}"/>
  ${px(`LV ${lv}`, 109, 200, 2, '#fff', { anchor: 'middle' })}
  ${px(d.name, 214, 30, 3, C.gold)}
  <g class="bl">${px('P1', W - 34, 30, 2, C.pink, { anchor: 'end' })}</g>
  ${infoSvg}
  ${px('XP', barX, barY + 4, 2, C.teal)}
  <rect x="${barX + 34}" y="${barY}" width="${barW}" height="22" fill="${C.ink}" stroke="${C.line}" stroke-width="2"/>
  <rect class="xp" x="${barX + 37}" y="${barY + 3}" width="${Math.round((barW - 6) * pct)}" height="16" fill="url(#xpg)"/>
  ${px(`${d.totals.contributions}/${to}`, barX + 34 + barW + 14, barY + 4, 2, '#fff')}
  ${px(`STREAK ${st.current} DAYS`, 214, 210, 2, C.gold)}
  ${px(`BEST ${st.best}`, 214 + textWidth(`STREAK ${st.current} DAYS`, 2) + 24, 210, 2, C.dim)}
  <rect x="34" y="234" width="${W - 68}" height="2" fill="${C.line}"/>
  ${statSvg}
  ${scanlines(W, H)}
</g>
${frame(W, H)}
</svg>
`;
}

// ---------------------------------------------------------------- world.svg
const MAGE = [
  ['....hh....', '...hhhh..y', '..hhhhhh.s', '.hhhhhhhhs', '...ffff..s', '...fefe..s',
    '..rrrrrr.s', '..rrrrrrrs', '...rrrr..s', '...b..b...'],
  ['....hh....', '...hhhh..y', '..hhhhhh.s', '.hhhhhhhhs', '...ffff..s', '...fefe..s',
    '..rrrrrr.s', '..rrrrrrrs', '...rrrr..s', '..b....b..'],
];
const MAGE_COLORS = { h: C.accent, y: C.gold, s: '#c8a27a', f: C.skin, e: C.ink, r: '#6c5ce7', b: '#2d2459' };

function world(d) {
  const W = 850, pitch = 15, cell = 12, weeks = d.weeks.slice(-53);
  const gx = Math.round((W - weeks.length * pitch + 3) / 2), gy = 92, H = gy + 7 * pitch + 44;
  const colors = { NONE: C.panel2, FIRST_QUARTILE: '#2b6f77', SECOND_QUARTILE: '#3aa6a0', THIRD_QUARTILE: C.teal, FOURTH_QUARTILE: C.gold };
  const D = 14; // seconds for one full lap
  const x0 = gx - 40, x1 = gx + weeks.length * pitch + 10;
  const st = streaks(d.days);

  let cells = '', rules = '', months = '', lastMonth = -1;
  weeks.forEach((w, i) => {
    const cx = gx + i * pitch;
    const t = (((cx + cell / 2 - 15) - x0) / (x1 - x0)) * D;
    rules += `.w${i}{animation-delay:${t.toFixed(2)}s}`;
    w.contributionDays.forEach((day) => {
      const row = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      const on = day.contributionCount > 0;
      cells += `<rect x="${cx}" y="${gy + row * pitch}" width="${cell}" height="${cell}" rx="2" fill="${colors[day.contributionLevel] || C.panel2}"${on ? ` class="on w${i}"` : ''}><title>${day.date}: ${day.contributionCount}</title></rect>`;
    });
    const m = new Date(`${w.contributionDays[0].date}T00:00:00Z`).getUTCMonth();
    if (m !== lastMonth) {
      if (i > 1 && i < weeks.length - 2) {
        months += px(['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][m], cx, gy + 7 * pitch + 10, 2, C.dim);
      }
      lastMonth = m;
    }
  });

  const hud = `${px('STAGE', 24, 20, 2, C.pink)}${px(String(new Date().getUTCFullYear()), 24 + 72, 20, 2, '#fff')}` +
    px(`COINS ${d.yearTotal}   BEST DAY ${st.bestDay}   STREAK ${st.current}`, W - 24, 20, 2, '#fff', { anchor: 'end' });

  return `${svgOpen(W, H)}
<style>
  .on{transform-box:fill-box;transform-origin:center;animation:pop ${D}s linear infinite}
  @keyframes pop{0%{transform:translateY(0)}1.2%{transform:translateY(-6px);fill:#fff}3%{transform:translateY(0)}100%{transform:translateY(0)}}
  ${rules}
  .hero{animation:walk ${D}s linear infinite}
  @keyframes walk{from{transform:translateX(${x0}px)}to{transform:translateX(${x1}px)}}
  .f1{animation:f1 .5s steps(1) infinite}.f2{animation:f2 .5s steps(1) infinite}
  @keyframes f1{0%{opacity:1}50%{opacity:0}}@keyframes f2{0%{opacity:0}50%{opacity:1}}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.panel2}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="10"/></clipPath>
</defs>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${hud}
  <rect x="${gx}" y="${gy - 8}" width="${weeks.length * pitch - 3}" height="3" fill="${C.line}"/>
  ${cells}
  ${months}
  <g class="hero">
    <g class="f1">${sprite(MAGE[0], MAGE_COLORS, 0, gy - 38, 3)}</g>
    <g class="f2">${sprite(MAGE[1], MAGE_COLORS, 0, gy - 38, 3)}</g>
  </g>
  ${scanlines(W, H)}
</g>
${frame(W, H)}
</svg>
`;
}

// ---------------------------------------------------------------- adventure log (README)
// Merges recently pushed repos with notable public events, newest first.
function adventureLog(repos, events) {
  const self = `${LOGIN}/${LOGIN}`.toLowerCase();
  const link = (full) => `[${full.split('/')[1]}](https://github.com/${full})`;
  const items = [];
  for (const r of repos) {
    if (r.nameWithOwner.toLowerCase() === self) continue;
    const desc = r.description ? ` <sub>${r.description.replace(/[<>|]/g, '')}</sub>` : '';
    items.push({ key: `push:${r.nameWithOwner}`, date: r.pushedAt, text: `⚔️ Leveled up ${link(r.nameWithOwner)}${desc}` });
  }
  for (const e of events) {
    if (e.repo.name.toLowerCase() === self) continue;
    const p = e.payload || {};
    let text = null;
    if (e.type === 'ReleaseEvent' && p.action === 'published') text = `🏆 Released \`${p.release.tag_name}\` of ${link(e.repo.name)}`;
    if (e.type === 'CreateEvent' && p.ref_type === 'repository') text = `🌱 Founded a new realm: ${link(e.repo.name)}`;
    if (e.type === 'PublicEvent') text = `🔓 Unlocked ${link(e.repo.name)} to the world`;
    if (e.type === 'PullRequestEvent' && p.action === 'closed' && p.pull_request && p.pull_request.merged) text = `🔀 Merged a pull request in ${link(e.repo.name)}`;
    if (text) items.push({ key: `${e.type}:${e.repo.name}:${text}`, date: e.created_at, text });
  }
  const seen = new Set();
  const lines = items
    .sort((x, y) => new Date(y.date) - new Date(x.date))
    .filter((i) => !seen.has(i.key) && seen.add(i.key))
    .slice(0, 6)
    .map((i) => `${i.text} <sub>· ${new Date(i.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Sao_Paulo' })}</sub><br/>`);
  return lines.length ? lines.join('\n') : '<sub><i>The hero is resting at the inn. New adventures soon.</i></sub>';
}

function replaceSection(md, name, content) {
  const start = `<!-- ${name}:START -->`, end = `<!-- ${name}:END -->`;
  const a = md.indexOf(start), b = md.indexOf(end);
  if (a === -1 || b === -1) return md;
  return md.slice(0, a + start.length) + '\n' + content + '\n' + md.slice(b);
}

// ---------------------------------------------------------------- inventory.svg
// [skillicons id, display name, category]
const ITEMS = [
  ['ts', 'TYPESCRIPT', 'LANGUAGE'], ['js', 'JAVASCRIPT', 'LANGUAGE'], ['cs', 'C#', 'LANGUAGE'], ['py', 'PYTHON', 'LANGUAGE'],
  ['react', 'REACT', 'FRONTEND'], ['nextjs', 'NEXT.JS', 'FRONTEND'], ['tailwind', 'TAILWIND CSS', 'FRONTEND'], ['figma', 'FIGMA', 'FRONTEND'],
  ['nodejs', 'NODE.JS', 'BACKEND'], ['nestjs', 'NESTJS', 'BACKEND'], ['prisma', 'PRISMA', 'BACKEND'], ['kafka', 'APACHE KAFKA', 'BACKEND'],
  ['rabbitmq', 'RABBITMQ', 'BACKEND'], ['postgres', 'POSTGRESQL', 'DATABASE'], ['mysql', 'MYSQL', 'DATABASE'], ['docker', 'DOCKER', 'DEVOPS'],
  ['linux', 'LINUX', 'DEVOPS'], ['nginx', 'NGINX', 'DEVOPS'], ['grafana', 'GRAFANA', 'DEVOPS'], ['vercel', 'VERCEL', 'DEVOPS'],
  ['git', 'GIT', 'TOOLS'], ['gitlab', 'GITLAB', 'TOOLS'], ['vscode', 'VS CODE', 'TOOLS'], ['unity', 'UNITY', 'GAME DEV'],
];
const CATEGORY_COLORS = {
  LANGUAGE: C.pink, FRONTEND: C.teal, BACKEND: C.accent, DATABASE: C.gold, DEVOPS: '#ff9f68', TOOLS: '#7ee0ff', 'GAME DEV': '#b8f27c',
};

async function loadIcons() {
  return Promise.all(ITEMS.map(async ([id]) => {
    const res = await fetch(`https://skillicons.dev/icons?i=${id}`);
    if (!res.ok) throw new Error(`icon ${id}: ${res.status}`);
    return `data:image/svg+xml;base64,${Buffer.from(await res.text()).toString('base64')}`;
  }));
}

function inventory(icons) {
  const W = 850, cols = 12, slot = 56, pitch = 64, step = 1.1;
  const gx = Math.round((W - (cols * pitch - (pitch - slot))) / 2), gy = 58;
  const rows = Math.ceil(ITEMS.length / cols);
  const boxY = gy + rows * pitch + 8, H = boxY + 62;
  const T = (ITEMS.length * step).toFixed(1);
  const slotPos = (i) => [gx + (i % cols) * pitch, gy + Math.floor(i / cols) * pitch];

  let slots = '', descs = '', cursorFrames = '', descRules = '';
  ITEMS.forEach(([, name, cat], i) => {
    const [x, y] = slotPos(i), color = CATEGORY_COLORS[cat];
    slots += `<rect x="${x}" y="${y}" width="${slot}" height="${slot}" rx="4" fill="${C.ink}" stroke="${color}" stroke-opacity=".55" stroke-width="2"/>` +
      `<rect x="${x + slot - 8}" y="${y + 4}" width="4" height="4" fill="${color}"/>` +
      `<image x="${x + 8}" y="${y + 8}" width="${slot - 16}" height="${slot - 16}" href="${icons[i]}" xlink:href="${icons[i]}"/>`;
    const a = ((i / ITEMS.length) * 100).toFixed(3);
    cursorFrames += `${a}%{transform:translate(${x - 5}px,${y - 5}px)}`;
    descs += `<g class="d" style="animation-delay:${(i * step).toFixed(1)}s${i === 0 ? '' : ';opacity:0'}">` +
      px('>', gx + 16, boxY + 20, 2, C.gold, { extra: 'class="bl"' }) + px(name, gx + 40, boxY + 20, 2, '#fff') +
      px(cat, W - gx - 16, boxY + 20, 2, color, { anchor: 'end' }) + '</g>';
  });
  descRules = `@keyframes d{0%{opacity:1}${((1 / ITEMS.length) * 100).toFixed(3)}%,100%{opacity:0}}`;

  return `${svgOpen(W, H)}
<style>
  .cur{animation:cur ${T}s steps(1) infinite}
  @keyframes cur{${cursorFrames}100%{transform:translate(${slotPos(0)[0] - 5}px,${slotPos(0)[1] - 5}px)}}
  .d{animation:d ${T}s steps(1) infinite}
  ${descRules}
  .bl{animation:bl 1s steps(1) infinite}
  @keyframes bl{0%,60%{opacity:1}61%,100%{opacity:0}}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.panel2}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="10"/></clipPath>
</defs>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${px('INVENTORY', gx, 22, 2, C.pink)}
  ${px(`${ITEMS.length}/${ITEMS.length}`, gx + textWidth('INVENTORY', 2) + 14, 22, 2, '#fff')}
  ${slots}
  <g class="cur" style="transform:translate(${slotPos(0)[0] - 5}px,${slotPos(0)[1] - 5}px)">
    <rect x="0" y="0" width="${slot + 10}" height="${slot + 10}" rx="6" fill="none" stroke="#fff" stroke-width="3"/>
    <rect x="-3" y="-3" width="10" height="10" fill="${C.gold}"/><rect x="${slot + 3}" y="-3" width="10" height="10" fill="${C.gold}"/>
    <rect x="-3" y="${slot + 3}" width="10" height="10" fill="${C.gold}"/><rect x="${slot + 3}" y="${slot + 3}" width="10" height="10" fill="${C.gold}"/>
  </g>
  <rect x="${gx}" y="${boxY}" width="${W - gx * 2}" height="46" rx="4" fill="${C.ink}" stroke="${C.line}" stroke-width="2"/>
  ${descs}
  ${scanlines(W, H)}
</g>
${frame(W, H)}
</svg>
`;
}

// ---------------------------------------------------------------- main
(async () => {
  if (!TOKEN) throw new Error('GITHUB_TOKEN is required');
  const d = await loadData();
  fs.mkdirSync(ASSETS, { recursive: true });
  fs.writeFileSync(path.join(ASSETS, 'header.svg'), header(d));
  fs.writeFileSync(path.join(ASSETS, 'player.svg'), player(d));
  fs.writeFileSync(path.join(ASSETS, 'world.svg'), world(d));
  try {
    fs.writeFileSync(path.join(ASSETS, 'inventory.svg'), inventory(await loadIcons()));
  } catch (e) {
    console.warn(`Inventory kept as is: ${e.message}`); // icon service down: keep yesterday's image
  }
  const md = fs.readFileSync(README, 'utf8');
  fs.writeFileSync(README, replaceSection(md, 'ADVENTURE', adventureLog(d.recent, d.events)));
  console.log(`Built profile: ${d.totals.contributions} XP, level ${levelFor(d.totals.contributions).lv}`);
})().catch((e) => { console.error(e); process.exit(1); });
