// Makes the pages from the texts, needs nothing installed.
// node build.mjs          the public pages in docs/
// node build.mjs --draft  pages for reading in draft/, what is not filled in is yellow
// details.json: date (2027-02-01) and address. Without a date the texts say "the day of the release",
// without an address the line with it is left out. Both must be filled in on the day of the release.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const DRAFT = process.argv.includes('--draft');
const OUT = DRAFT ? 'draft' : 'docs';
const LANGUAGES = {
  pl: {
    name: 'Polski',
    privacy: 'Prywatność',
    terms: 'Regulamin',
    release: 'dnia wydania aplikacji w Google Play',
  },
  en: {
    name: 'English',
    privacy: 'Privacy',
    terms: 'Terms',
    release: 'the day the app is released on Google Play',
  },
  de: {
    name: 'Deutsch',
    privacy: 'Datenschutz',
    terms: 'Bedingungen',
    release: 'dem Tag, an dem die App bei Google Play erscheint',
  },
  uk: {
    name: 'Українська',
    privacy: 'Конфіденційність',
    terms: 'Умови',
    release: 'дня виходу застосунку в Google Play',
  },
  be: {
    name: 'Беларуская',
    privacy: 'Прыватнасць',
    terms: 'Умовы',
    release: 'дня выхаду праграмы ў Google Play',
  },
  cs: {
    name: 'Čeština',
    privacy: 'Ochrana údajů',
    terms: 'Podmínky',
    release: 'dne vydání aplikace na Google Play',
  },
  sk: {
    name: 'Slovenčina',
    privacy: 'Ochrana údajov',
    terms: 'Podmienky',
    release: 'dňa vydania aplikácie na Google Play',
  },
  lt: {
    name: 'Lietuvių',
    privacy: 'Privatumas',
    terms: 'Sąlygos',
    release: 'programėlės pasirodymo „Google Play“ dienos',
  },
  ru: {
    name: 'Русский',
    privacy: 'Конфиденциальность',
    terms: 'Условия',
    release: 'день выхода приложения в Google Play',
  },
};
const FILES = { privacy: 'index.html', terms: 'terms.html' };
const DRAFT_NOTE =
  '<p class="draft">Черновик для проверки, ещё нигде не опубликован. Жёлтым отмечено то, что впишем в конце.</p>\n';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const details = JSON.parse(await read('details.json'));
if (!details.address)
  console.log('The address in details.json is empty: fill it in on the day of the release');

// Some languages end a date with a full stop, the sentence has its own.
const dateIn = (language) =>
  details.date
    ? new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, { dateStyle: 'long' })
        .format(new Date(`${details.date}T12:00`))
        .replace(/( [гр])?\.$/, '')
    : DRAFT
      ? '[дата выхода приложения]'
      : LANGUAGES[language].release;

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const inline = (text) =>
  escape(text)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\[([^\]]+)\]/g, '<mark>$1</mark>')
    .replace(/[\w.]+@[\w.]+\.\w+/g, '<a href="mailto:$&">$&</a>');

const block = (text) => {
  const heading = text.match(/^(#+) (.+?)(?: \{#(.+)\})?$/);
  if (heading) {
    const [, { length }, title, id] = heading;
    return `<h${length}${id ? ` id="${id}"` : ''}>${inline(title)}</h${length}>`;
  }
  const lines = text.split('\n');
  if (lines.every((line) => line.startsWith('- '))) {
    return `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join('')}</ul>`;
  }
  return `<p>${lines.map(inline).join('<br>')}</p>`;
};

const STYLE = `
:root{color-scheme:light dark;--bg:light-dark(#fff,#161213);--ink:light-dark(#1f1a1b,#eee7e8);--soft:light-dark(#f6f1f2,#221b1d);--main:light-dark(#6b2235,#e0a3b1);--line:light-dark(#e6dcde,#3a2f32);--mark:light-dark(#ffe89a,#5c4a00)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 system-ui,Roboto,sans-serif;overflow-wrap:anywhere}
header{background:#6b2235;color:#fff}
header div,main{max-width:760px;margin:auto;padding-inline:20px}
header div{padding-block:20px;display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center}
header b{margin-right:auto;font-size:19px}
@media(max-width:480px){header b{flex-basis:100%}}
header a{color:#fff;padding-block:8px;text-underline-offset:5px;text-decoration-color:#fff6}
header a[aria-current]{text-decoration-thickness:3px;text-decoration-color:#fff}
main{padding-block:28px 72px}
h1{font-size:clamp(30px,6vw,42px);line-height:1.1;margin:0 0 16px}
h2{font-size:23px;line-height:1.25;margin:44px 0 10px;scroll-margin-top:20px}
p{margin:0 0 14px}ul{margin:0 0 14px;padding-left:22px}li{margin-bottom:8px}li::marker{color:var(--main)}
a{color:var(--main)}mark{background:var(--mark);color:inherit;padding:1px 5px;border-radius:4px}
nav{display:flex;flex-wrap:wrap;gap:4px 20px;margin-top:56px;padding-top:20px;border-top:1px solid var(--line)}
nav a{padding-block:8px}nav a[aria-current]{color:inherit;text-decoration:none}
.choice{list-style:none;padding:0}
.choice li{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 16px;margin:0;padding-block:14px;border-bottom:1px solid var(--line)}
@media(max-width:620px){.choice li{grid-template-columns:3fr 2fr}.choice b{grid-column:1/-1}}
.draft{background:var(--soft);padding:12px 16px;border-radius:12px;margin-bottom:28px;font-size:15px}
`;

const document = (language, title, about, links, content) => `<!DOCTYPE html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="google" content="notranslate">
<title>${title}</title>
<meta name="description" content="${about}">
${DRAFT ? '<meta name="claude:search" content="Privacy policy and terms of use of the Moje Gminy app in nine languages.">' : ''}
<style>${STYLE}</style>
</head>
<body>
<header><div><b>Moje Gminy</b>${links}</div></header>
<main>
${DRAFT ? DRAFT_NOTE : ''}${content}
</main>
</body>
</html>
`;

const link = (href, text, current) =>
  `<a href="${href}"${current ? ' aria-current="page"' : ''}>${text}</a>`;

const write = async (path, page) => writeFile(`${OUT}/${path}`, page);

for (const [language, names] of Object.entries(LANGUAGES)) {
  await mkdir(`${OUT}/${language}`, { recursive: true });
  for (const [kind, file] of Object.entries(FILES)) {
    const text = (await read(`texts/${language}/${kind}.md`))
      .replace('{date}', dateIn(language))
      .replace(/\n.*\{address\}.*/, (line) => {
        const address = details.address || (DRAFT && '[адрес, как в Google Play]');
        return address ? line.replace('{address}', address) : '';
      });
    const title = text.match(/^# (.+)/)[1];
    const links = Object.keys(FILES).map((one) => link(FILES[one], names[one], one === kind));
    const others = Object.entries(LANGUAGES).map(([code, { name }]) =>
      link(`../${code}/${file}`, name, code === language),
    );
    const content = text
      .trim()
      .split(/\n{2,}/)
      .map(block)
      .join('\n');
    await write(
      `${language}/${file}`,
      document(
        language,
        `${title} – Moje Gminy`,
        title,
        links.join(''),
        `${content}\n<nav>${others.join('')}</nav>`,
      ),
    );
  }
}

const choice = Object.entries(LANGUAGES).map(
  ([code, { name, privacy, terms }]) =>
    `<li lang="${code}"><b>${name}</b> ${link(`${code}/${FILES.privacy}`, privacy)} ${link(`${code}/${FILES.terms}`, terms)}</li>`,
);
// Without this file GitHub Pages runs the pages through a program of its own.
await write('.nojekyll', '');
await write(
  'index.html',
  document(
    'en',
    'Moje Gminy',
    'Privacy policy and terms of use',
    '',
    `<ul class="choice">${choice.join('')}</ul>`,
  ),
);
