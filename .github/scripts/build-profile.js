// Builds assets/profile.svg: a single retro game screen (title scene, player status,
// contribution stage and tech hotbar) from live GitHub data.
// Usage: GITHUB_TOKEN=... node .github/scripts/build-profile.js

const fs = require('fs');
const path = require('path');

const LOGIN = process.env.PROFILE_LOGIN || 'igaaoo';
const CLASS_NAME = 'FULL STACK MAGE';
const SUBTITLE = 'SOFTWARE ENGINEER - FULL STACK';
const TOKEN = process.env.GITHUB_TOKEN;
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'assets', 'profile.svg');
const ICON_CACHE = path.join(__dirname, 'icons.json');

// ---------------------------------------------------------------- palette
const C = {
  ink: '#0b0820', panel2: '#1f1650', ground: '#130d30', line: '#3b2f7a',
  dim: '#a59cd8', accent: '#8f7bff', gold: '#ffd166', pink: '#ef476f', teal: '#3ee0c0', skin: '#ffd8a8',
};

// ---------------------------------------------------------------- tech hotbar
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
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  '/': ['.....', '....#', '...#.', '..#..', '.#...', '#....', '.....'],
  '>': ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'],
  '#': ['.#.#.', '#####', '.#.#.', '.#.#.', '#####', '.#.#.', '.....'],
};

const textWidth = (str, s) => (String(str).length * 6 - 1) * s;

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
      for (let c = 0; c < 5;) {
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

// Draws a bitmap sprite. rows: strings, map: char -> color
function sprite(rows, map, x, y, s) {
  let out = '';
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (map[ch]) out += `<rect x="${x + c * s}" y="${y + r * s}" width="${s}" height="${s}" fill="${map[ch]}"/>`;
  }));
  return out;
}

// Deterministic pseudo-random, so the image only changes when the data changes.
function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const MAGE = [
  ['....hh....', '...hhhh..y', '..hhhhhh.s', '.hhhhhhhhs', '...ffff..s', '...fefe..s',
    '..rrrrrr.s', '..rrrrrrrs', '...rrrr..s', '...b..b...'],
  ['....hh....', '...hhhh..y', '..hhhhhh.s', '.hhhhhhhhs', '...ffff..s', '...fefe..s',
    '..rrrrrr.s', '..rrrrrrrs', '...rrrr..s', '..b....b..'],
];
const MAGE_COLORS = { h: C.accent, y: C.gold, s: '#c8a27a', f: C.skin, e: C.ink, r: '#6c5ce7', b: '#2d2459' };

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

async function loadData() {
  const { user: u } = await gql(`query($login:String!){ user(login:$login){
    name company location createdAt avatarUrl(size:32)
    followers{totalCount}
    repositories(ownerAffiliations:OWNER, privacy:PUBLIC, first:100){ totalCount nodes{ stargazerCount } }
    contributionsCollection{ contributionCalendar{ totalContributions
      weeks{ contributionDays{ date contributionCount contributionLevel } } } }
  }}`, { login: LOGIN });

  const firstYear = new Date(u.createdAt).getUTCFullYear();
  let xp = 0, commits = 0;
  for (let y = firstYear; y <= new Date().getUTCFullYear(); y++) {
    const { user } = await gql(`query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
      contributionsCollection(from:$from,to:$to){ totalCommitContributions restrictedContributionsCount
        contributionCalendar{ totalContributions } } } }`,
      { login: LOGIN, from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` });
    const c = user.contributionsCollection;
    xp += c.contributionCalendar.totalContributions;
    commits += c.totalCommitContributions + c.restrictedContributionsCount;
  }

  let visitors = null;
  try {
    const svg = await (await fetch(`https://komarev.com/ghpvc/?username=${LOGIN}`)).text();
    const m = svg.match(/>([\d,]+)<\/text>/);
    if (m) visitors = Number(m[1].replace(/,/g, ''));
  } catch { /* falls back to the year */ }

  let avatar = '';
  try {
    const res = await fetch(u.avatarUrl);
    avatar = `data:${res.headers.get('content-type') || 'image/png'};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
  } catch { /* the frame still renders without it */ }

  const cal = u.contributionsCollection.contributionCalendar;
  return {
    name: u.name || LOGIN,
    company: (u.company || 'FREELANCER').replace(/^@/, ''),
    location: u.location || 'EARTH',
    avatar, xp, commits, visitors,
    followers: u.followers.totalCount,
    repos: u.repositories.totalCount,
    stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    weeks: cal.weeks.slice(-53),
    yearTotal: cal.totalContributions,
  };
}

// Icons are cached in the repo, so the daily build never depends on the icon service.
async function loadIcons() {
  const cache = fs.existsSync(ICON_CACHE) ? JSON.parse(fs.readFileSync(ICON_CACHE, 'utf8')) : {};
  let changed = false;
  for (const [id] of ITEMS) {
    if (cache[id]) continue;
    const res = await fetch(`https://skillicons.dev/icons?i=${id}`);
    if (!res.ok) throw new Error(`icon ${id}: ${res.status}`);
    cache[id] = `data:image/svg+xml;base64,${Buffer.from(await res.text()).toString('base64')}`;
    changed = true;
  }
  if (changed) fs.writeFileSync(ICON_CACHE, JSON.stringify(cache, null, 1) + '\n');
  return cache;
}

const levelFor = (xp) => {
  const lv = Math.max(1, Math.floor(Math.sqrt(xp / 5)));
  return { lv, from: 5 * lv * lv, to: 5 * (lv + 1) * (lv + 1) };
};

// ---------------------------------------------------------------- the game screen
function render(d, icons) {
  const W = 850, H = 598;
  const css = [];
  const out = [];

  // ---- 1. title scene (0..176)
  const SCENE = 176, rand = rng(42);
  out.push(`<rect width="${W}" height="${SCENE}" fill="url(#sky)"/>`);
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(rand() * W), y = Math.floor(rand() * 130), s = rand() > 0.85 ? 3 : 2;
    out.push(`<rect class="tw" x="${x}" y="${y}" width="${s}" height="${s}" fill="${rand() > 0.7 ? C.gold : '#fff'}" style="animation-delay:${(rand() * 3).toFixed(2)}s"/>`);
  }
  out.push(`<g class="sh"><rect x="640" y="16" width="14" height="2" fill="#fff"/><rect x="654" y="14" width="4" height="4" fill="#fff"/></g>`);
  out.push(sprite(['..###..', '.####..', '####...', '####...', '####...', '.####..', '..###..'], { '#': '#fff3c4' }, 730, 56, 4));
  const hills = (base, step, color, seed) => {
    const r = rng(seed); let x = 0, y = base, pts = `0,${SCENE} `;
    while (x <= W) { pts += `${x},${y} `; x += step; pts += `${x},${y} `; y = Math.max(base - 24, Math.min(base + 8, y + (Math.floor(r() * 3) - 1) * 8)); }
    return `<polygon points="${pts}${W},${SCENE}" fill="${color}"/>`;
  };
  out.push(hills(150, 24, '#2a1a5c', 7), hills(162, 16, '#1a1040', 3));
  out.push(d.visitors != null
    ? px('VISITORS', 24, 22, 2, C.pink) + px(String(d.visitors).padStart(6, '0'), 24, 42, 2, '#fff')
    : px('1UP', 24, 22, 2, C.pink) + px(String(new Date().getUTCFullYear()), 24, 42, 2, '#fff'));
  out.push(px('HI-SCORE', W - 24, 22, 2, C.pink, { anchor: 'end' }), px(String(d.xp).padStart(6, '0'), W - 24, 42, 2, '#fff', { anchor: 'end' }));
  const title = d.name.toUpperCase();
  out.push(`<g class="fl">${px(title, W / 2 + 4, 58, 7, '#3a1c71', { anchor: 'middle' })}${px(title, W / 2, 54, 7, 'url(#ttl)', { anchor: 'middle' })}</g>`);
  out.push(px(SUBTITLE, W / 2, 116, 2, C.teal, { anchor: 'middle' }));
  css.push(
    '.tw{animation:tw 2.4s steps(2) infinite}@keyframes tw{0%,100%{opacity:1}50%{opacity:.15}}',
    '.fl{animation:fl 1.6s steps(2) infinite}@keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
    '.sh{animation:sh 7s linear infinite}@keyframes sh{0%{transform:translate(0,0);opacity:0}2%{opacity:1}12%{transform:translate(-240px,110px);opacity:0}100%{opacity:0}}',
  );

  // ---- 2. player status (176..300)
  out.push(`<rect y="${SCENE}" width="${W}" height="${H - SCENE}" fill="url(#gnd)"/>`);
  out.push(`<rect y="${SCENE}" width="${W}" height="3" fill="${C.line}"/>`);
  const ay = SCENE + 18;
  out.push(`<rect x="24" y="${ay}" width="100" height="100" fill="${C.ink}" stroke="${C.gold}" stroke-width="3"/>`);
  out.push(d.avatar
    ? `<image x="28" y="${ay + 4}" width="92" height="92" href="${d.avatar}" xlink:href="${d.avatar}" style="image-rendering:pixelated" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="28" y="${ay + 4}" width="92" height="92" fill="${C.panel2}"/>`);
  const { lv, from, to } = levelFor(d.xp);
  out.push(`<rect x="24" y="${ay + 86}" width="100" height="22" fill="${C.pink}"/>`, px(`LV ${lv}`, 74, ay + 90, 2, '#fff', { anchor: 'middle' }));

  const ix = 146;
  [['CLASS', CLASS_NAME], ['GUILD', d.company], ['HOME', d.location]].forEach(([k, v], i) => {
    out.push(px(k, ix, ay + 2 + i * 24, 2, C.dim), px(v, ix + 76, ay + 2 + i * 24, 2, '#fff'));
  });
  const pct = Math.min(1, (d.xp - from) / (to - from)), bx = ix + 30, by = ay + 76, bw = 200;
  out.push(px('XP', ix, by + 4, 2, C.teal));
  out.push(`<rect x="${bx}" y="${by}" width="${bw}" height="20" fill="${C.ink}" stroke="${C.line}" stroke-width="2"/>`);
  out.push(`<rect class="xp" x="${bx + 3}" y="${by + 3}" width="${Math.round((bw - 6) * pct)}" height="14" fill="url(#xpg)"/>`);
  out.push(px(`${d.xp}/${to}`, bx + bw + 12, by + 4, 2, '#fff'));
  css.push('.xp{animation:xp 1.6s steps(24) .3s both}@keyframes xp{from{width:0}}');

  const stats = [
    ['STR', d.commits, 'COMMITS', 2000, C.pink], ['INT', d.repos, 'REPOS', 100, C.teal],
    ['CHA', d.followers, 'FOLLOWERS', 500, C.accent], ['LUK', d.stars, 'STARS', 200, '#ff9f68'],
  ];
  stats.forEach(([abbr, val, word, cap, color], i) => {
    const x = 524, y = ay + 2 + i * 26;
    const filled = Math.max(val > 0 ? 1 : 0, Math.round((Math.log(1 + val) / Math.log(1 + cap)) * 10));
    out.push(px(abbr, x, y, 2, color));
    for (let s = 0; s < 10; s++) {
      out.push(`<rect x="${x + 44 + s * 10}" y="${y}" width="8" height="14" fill="${s < filled ? color : C.line}"${s < filled ? ` class="seg" style="animation-delay:${(0.4 + s * 0.06).toFixed(2)}s"` : ''}/>`);
    }
    out.push(px(val, x + 152, y, 2, '#fff'), px(val === 1 ? word.replace(/S$/, '') : word, x + 152 + textWidth(val, 2) + 10, y, 2, C.dim));
  });
  css.push('.seg{animation:seg .2s steps(1) both}@keyframes seg{from{opacity:0}}');

  // ---- 3. contribution stage (318..488)
  const STAGE = SCENE + 142;
  out.push(`<rect x="24" y="${STAGE}" width="${W - 48}" height="2" fill="${C.line}"/>`);
  out.push(px('STAGE', 24, STAGE + 14, 2, C.pink), px(String(new Date().getUTCFullYear()), 96, STAGE + 14, 2, '#fff'));
  out.push(px(`COINS ${d.yearTotal}`, W - 24, STAGE + 14, 2, C.gold, { anchor: 'end' }));
  const pitch = 14, cell = 11, weeks = d.weeks;
  const gx = Math.round((W - (weeks.length * pitch - 3)) / 2), gy = STAGE + 74;
  const D = 14, x0 = gx - 36, x1 = gx + weeks.length * pitch + 6;
  const colors = { NONE: C.panel2, FIRST_QUARTILE: '#2b6f77', SECOND_QUARTILE: '#3aa6a0', THIRD_QUARTILE: C.teal, FOURTH_QUARTILE: C.gold };
  out.push(`<rect x="${gx}" y="${gy - 7}" width="${weeks.length * pitch - 3}" height="2" fill="${C.line}"/>`);
  weeks.forEach((w, i) => {
    const cx = gx + i * pitch;
    css.push(`.w${i}{animation-delay:${((((cx + cell / 2 - 15) - x0) / (x1 - x0)) * D).toFixed(2)}s}`);
    w.contributionDays.forEach((day) => {
      const row = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      const on = day.contributionCount > 0;
      out.push(`<rect x="${cx}" y="${gy + row * pitch}" width="${cell}" height="${cell}" rx="2" fill="${colors[day.contributionLevel] || C.panel2}"${on ? ` class="on w${i}"` : ''}/>`);
    });
  });
  out.push(`<g class="hero"><g class="f1">${sprite(MAGE[0], MAGE_COLORS, 0, gy - 37, 3)}</g><g class="f2">${sprite(MAGE[1], MAGE_COLORS, 0, gy - 37, 3)}</g></g>`);
  css.push(
    `.on{transform-box:fill-box;transform-origin:center;animation:pop ${D}s linear infinite}`,
    '@keyframes pop{0%{transform:translateY(0)}1.2%{transform:translateY(-6px);fill:#fff}3%,100%{transform:translateY(0)}}',
    `.hero{animation:walk ${D}s linear infinite}@keyframes walk{from{transform:translateX(${x0}px)}to{transform:translateX(${x1}px)}}`,
    '.f1{animation:f1 .5s steps(1) infinite}.f2{animation:f2 .5s steps(1) infinite}',
    '@keyframes f1{0%{opacity:1}50%{opacity:0}}@keyframes f2{0%{opacity:0}50%{opacity:1}}',
  );

  // ---- 4. hotbar (bottom)
  const HB = gy + 7 * pitch + 16;
  out.push(`<rect x="24" y="${HB}" width="${W - 48}" height="2" fill="${C.line}"/>`);
  const slot = 30, sp = 33, hx = Math.round((W - (ITEMS.length * sp - 3)) / 2), hy = HB + 16, step = 1.1;
  const T = (ITEMS.length * step).toFixed(1);
  let cursorFrames = '';
  ITEMS.forEach(([id, name, cat], i) => {
    const x = hx + i * sp, color = CATEGORY_COLORS[cat];
    out.push(`<rect x="${x}" y="${hy}" width="${slot}" height="${slot}" rx="3" fill="${C.ink}" stroke="${color}" stroke-opacity=".6" stroke-width="2"/>`);
    if (icons[id]) out.push(`<image x="${x + 4}" y="${hy + 4}" width="${slot - 8}" height="${slot - 8}" href="${icons[id]}" xlink:href="${icons[id]}"/>`);
    cursorFrames += `${((i / ITEMS.length) * 100).toFixed(3)}%{transform:translateX(${x - 4}px)}`;
    out.push(`<g class="d" style="animation-delay:${(i * step).toFixed(1)}s${i ? ';opacity:0' : ''}">` +
      px(`> ${name}`, hx, hy + slot + 14, 2, '#fff') + px(cat, W - hx, hy + slot + 14, 2, color, { anchor: 'end' }) + '</g>');
  });
  out.push(`<g class="cur" style="transform:translateX(${hx - 4}px)"><rect x="0" y="${hy - 4}" width="${slot + 8}" height="${slot + 8}" rx="4" fill="none" stroke="#fff" stroke-width="2"/>` +
    [[-2, hy - 6], [slot + 2, hy - 6], [-2, hy + slot + 2], [slot + 2, hy + slot + 2]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="8" fill="${C.gold}"/>`).join('') + '</g>');
  css.push(
    `.cur{animation:cur ${T}s steps(1) infinite}@keyframes cur{${cursorFrames}100%{transform:translateX(${hx - 4}px)}}`,
    `.d{animation:d ${T}s steps(1) infinite}@keyframes d{0%{opacity:1}${((1 / ITEMS.length) * 100).toFixed(3)}%,100%{opacity:0}}`,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">
<style>
${css.join('\n')}
</style>
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}"/><stop offset=".6" stop-color="#1b1240"/><stop offset="1" stop-color="#3a1f6b"/></linearGradient>
  <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ground}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>
  <linearGradient id="ttl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.pink}"/></linearGradient>
  <linearGradient id="xpg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.teal}"/><stop offset="1" stop-color="${C.gold}"/></linearGradient>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".16"/></pattern>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="10"/></clipPath>
</defs>
<g clip-path="url(#clip)">
${out.join('\n')}
<rect width="${W}" height="${H}" fill="url(#scan)"/>
</g>
<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="10" fill="none" stroke="${C.line}" stroke-width="3"/>
<rect x="6.5" y="6.5" width="${W - 13}" height="${H - 13}" rx="6" fill="none" stroke="${C.accent}" stroke-opacity=".35"/>
</svg>
`;
}

// ---------------------------------------------------------------- menu buttons
// Each button is its own image (so each can be a link); they share one cycle so the
// selection cursor seems to hop from one to the next.
const BUTTONS = [
  ['portfolio', 'PORTFOLIO', C.accent, ['#########', '#.......#', '#.......#', '#.......#', '#.......#', '#########', '....#....', '..#####..']],
  ['linkedin', 'LINKEDIN', '#4aa3ff', ['#########', '##.######', '#########', '##.#...##', '##.#.#.##', '##.#.#.##', '##.#.#.##', '#########', '#########']],
  ['email', 'EMAIL', C.pink, ['#########', '##.....##', '#.#...#.#', '#..#.#..#', '#...#...#', '#.......#', '#########']],
];

function button(i) {
  const [, label, color, icon] = BUTTONS[i];
  const W = 270, H = 60, T = 3.6, iconY = Math.round((H - icon.length * 3) / 2);
  const lx = 66, ly = Math.round((H - 21) / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">
<style>
.sel{opacity:0;animation:sel ${T}s steps(1) infinite;animation-delay:${(i * T / BUTTONS.length).toFixed(2)}s}
@keyframes sel{0%{opacity:1}${(100 / BUTTONS.length).toFixed(3)}%,100%{opacity:0}}
.bl{animation:bl .6s steps(1) infinite}@keyframes bl{0%{opacity:1}50%{opacity:0}}
</style>
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.panel2}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient></defs>
<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="8" fill="url(#bg)" stroke="${C.line}" stroke-width="3"/>
<rect x="8" y="6" width="${W - 16}" height="2" fill="#fff" opacity=".12"/>
<rect x="8" y="${H - 8}" width="${W - 16}" height="2" fill="#000" opacity=".35"/>
${sprite(icon, { '#': color }, 22, iconY, 3)}
${px(label, lx, ly, 3, '#fff')}
<g class="sel">
  <rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="8" fill="none" stroke="${C.gold}" stroke-width="3"/>
  ${px(label, lx, ly, 3, C.gold)}
  <g class="bl">${px('>', W - 22, ly, 3, C.gold, { anchor: 'end' })}</g>
</g>
</svg>
`;
}

// ---------------------------------------------------------------- main
(async () => {
  if (!TOKEN) throw new Error('GITHUB_TOKEN is required');
  const [d, icons] = await Promise.all([loadData(), loadIcons().catch((e) => {
    console.warn(`Icons unavailable: ${e.message}`);
    return fs.existsSync(ICON_CACHE) ? JSON.parse(fs.readFileSync(ICON_CACHE, 'utf8')) : {};
  })]);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, render(d, icons));
  BUTTONS.forEach(([id], i) => fs.writeFileSync(path.join(path.dirname(OUT), `btn-${id}.svg`), button(i)));
  console.log(`Built profile.svg: ${d.xp} XP, level ${levelFor(d.xp).lv}`);
})().catch((e) => { console.error(e); process.exit(1); });
