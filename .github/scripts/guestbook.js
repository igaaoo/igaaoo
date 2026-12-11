// Guestbook: turns a "guestbook|<code>" issue into a preset message in the README.
// Only codes listed in MESSAGES are accepted, so visitors can never publish free text.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const DATA_FILE = path.join(ROOT, 'guestbook.json');
const README_FILE = path.join(ROOT, 'README.md');
const START = '<!-- GUESTBOOK:START -->';
const END = '<!-- GUESTBOOK:END -->';
const MAX_SHOWN = 10;

const MESSAGES = {
  wave: 'stopped by to say hi 👋',
  star: 'loved this profile ⭐',
  coffee: 'wants to grab a coffee ☕',
  work: 'would love to work together 🤝',
  code: 'is impressed by the code 🚀',
  fire: 'thinks this profile is 🔥',
};

function setOutput(key, value) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
  console.log(`${key}=${value}`);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Sao_Paulo',
  });
}

function render(entries) {
  const total = entries.length;
  if (total === 0) return '<p align="center"><i>No signatures yet. Be the first!</i></p>';

  const lines = entries.slice(0, MAX_SHOWN).map((e) =>
    `<img src="https://github.com/${e.user}.png?size=40" width="20" height="20" align="center"> ` +
    `<b><a href="https://github.com/${e.user}">@${e.user}</a></b> ${MESSAGES[e.code]} ` +
    `<sub>· ${formatDate(e.date)}</sub><br/>`
  );
  const people = new Set(entries.map((e) => e.user)).size;
  return [
    ...lines,
    '',
    `<sub>📖 ${total} signature${total === 1 ? '' : 's'} from ${people} visitor${people === 1 ? '' : 's'} so far</sub>`,
  ].join('\n');
}

function updateReadme(entries) {
  const readme = fs.readFileSync(README_FILE, 'utf8');
  const start = readme.indexOf(START);
  const end = readme.indexOf(END);
  if (start === -1 || end === -1 || end < start) throw new Error('Guestbook markers not found in README.md');
  const updated = readme.slice(0, start + START.length) + '\n' + render(entries) + '\n' + readme.slice(end);
  fs.writeFileSync(README_FILE, updated);
}

function main() {
  const title = (process.env.ISSUE_TITLE || '').trim().toLowerCase();
  const user = process.env.ISSUE_USER || '';
  const code = title.startsWith('guestbook|') ? title.slice('guestbook|'.length).trim() : '';

  if (!/^[a-z0-9-]+(\[bot\])?$/i.test(user) || user.endsWith('[bot]')) {
    setOutput('result', 'invalid');
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(MESSAGES, code)) {
    setOutput('result', 'invalid');
    return;
  }

  const entries = fs.existsSync(DATA_FILE) ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) : [];

  // One signature per visitor per day, to keep spam out.
  const today = new Date().toISOString().slice(0, 10);
  if (entries.some((e) => e.user.toLowerCase() === user.toLowerCase() && e.date.slice(0, 10) === today)) {
    setOutput('result', 'duplicate');
    return;
  }

  entries.unshift({ user, code, date: new Date().toISOString() });
  fs.writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2) + '\n');
  updateReadme(entries);
  setOutput('result', 'signed');
}

if (process.argv[2] === '--render') {
  const entries = fs.existsSync(DATA_FILE) ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) : [];
  updateReadme(entries);
} else {
  main();
}
