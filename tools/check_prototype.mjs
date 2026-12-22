// Node 22+ (built-in WebSocket), installed Chromium browser; no npm packages.
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const browser = process.argv[2];
if (!browser) throw new Error('Usage: node tools/check_prototype.mjs <browser-executable> [artifact-directory]');
const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(process.argv[3] || join(root, 'artifacts/brand-refresh'));
await mkdir(out, { recursive: true });
const profile = await mkdtemp(join(out, 'browser-profile-'));
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-background-networking', '--disable-extensions', '--allow-file-access-from-files',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let ws, id = 0;
const pending = new Map(), results = [], errors = [];
const delay = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 8000) {
  const end = Date.now() + ms;
  do { const v = await fn(); if (v) return v; await delay(80); } while (Date.now() < end);
  throw new Error('Timed out waiting for expected browser state');
}
function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const n = ++id;
    const timeout = setTimeout(() => { pending.delete(n); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
    pending.set(n, { resolve: x => { clearTimeout(timeout); resolve(x); }, reject: e => { clearTimeout(timeout); reject(e); } });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
}
async function js(expression) {
  const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + r.exceptionDetails.exception?.description);
  return r.result.value;
}
async function check(name, expression) {
  const ok = await js(expression);
  results.push({ name, pass: !!ok });
  if (!ok) throw new Error('Check failed: ' + name);
}
const click = selector => js(`(() => { const el=document.querySelector(${JSON.stringify(selector)}); if(!el) throw Error('Missing '+${JSON.stringify(selector)}); el.click(); })()`);
const set = (selector, value, event = 'change') => js(`(() => { const el=document.querySelector(${JSON.stringify(selector)}); if(!el) throw Error('Missing field'); el.value=${JSON.stringify(value)}; el.dispatchEvent(new Event(${JSON.stringify(event)},{bubbles:true})); })()`);
const textHas = text => `document.querySelector('#app').textContent.includes(${JSON.stringify(text)})`;
// Choose a file in a file input, as a person would from the device's file chooser.
async function chooseFile(selector, path) {
  const r = await cdp('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(selector)})` });
  if (!r.result || !r.result.objectId) throw Error('Missing ' + selector);
  await cdp('DOM.setFileInputFiles', { files: [path], objectId: r.result.objectId });
  await delay(400);
}
// A synthetic 2 x 2 PNG for the profile picture checks; written to the artifact directory.
const samplePicture = join(out, 'sample-picture.png');
await writeFile(samplePicture, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNkWPqfgYGBiQEMGBkY/gMACR0CA1rvOfsAAAAASUVORK5CYII=', 'base64'));
async function route(hash) { await js(`location.hash=${JSON.stringify(hash)}`); await delay(100); }
async function open(query = '', hash = '#/directory', width = 1440, height = 1100) {
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: pathToFileURL(join(root, 'prototypes/index.html')).href + '?' + query + hash });
  await until(() => js(`!!document.querySelector('#app .hero, #app #screen-title')`));
  await delay(850);
}
async function screenshot(name) {
  const r = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(join(out, name + '.png'), Buffer.from(r.data, 'base64'));
}
async function layout(name) {
  await check(name + ': no horizontal overflow', `(() => {
    const selectors=['html','#device','.content','.page','.main','.single','.pane-detail'];
    return selectors.every(s=>Array.from(document.querySelectorAll(s)).every(e=>e.clientWidth===0 || e.scrollWidth<=e.clientWidth+2));
  })()`);
  await check(name + ': local image assets', `Array.from(document.querySelectorAll('#app img')).every(i=>i.complete && i.naturalWidth>0)`);
}

let version;
try {
  child.on('error', e => errors.push(e.message));
  const port = await until(async () => {
    try { return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; } catch { return null; }
  }, 15000);
  version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, reject) => { ws.onopen = r; ws.onerror = reject; });
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    if (process.env.PROTOTYPE_CDP_DEBUG) console.log(JSON.stringify(msg).slice(0, 700));
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message)); else p.resolve(msg.result);
    }
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  };
  ws.onclose = () => { for (const p of pending.values()) p.reject(new Error('Browser connection closed')); pending.clear(); };
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await open('theme=light&notes=0');
  await check('Desktop default and Tax Buddy name', `document.querySelector('#device').classList.contains('desktop') && document.title.includes('Tax Buddy') && document.querySelector('#device').dataset.look==='taxbuddy'`);
  await layout('Desktop directory'); await screenshot('directory-desktop-light');
  await js(`document.querySelector('.page').scrollTop=500`);
  await screenshot('directory-cards-desktop-light');
  await js(`document.querySelector('.page').scrollTop=0`);
  await check('Six initial cards', `document.querySelectorAll('.results .card').length===6`);
  // C03 (resolved 2026-11-12): the directory behaves like the planned static page with a plain GET form.
  const address = `document.querySelector('[data-address]').textContent`;
  await check('C03 directory is a submitted search form', `!!document.querySelector('form[data-dir-form][role="search"] button[type="submit"][data-action="dir-submit"]') && !document.querySelector('[data-action="more"], .sortctl select')`);
  const firstPage = await js(`[...document.querySelectorAll('.results .card')].map(c=>c.dataset.fkey)`);
  await click('[data-action="page"][data-val="2"]');
  await check('Page link shows the remaining cards', `document.querySelectorAll('.results .card').length===2 && ${address}.endsWith('/?page=2')`);
  await check('Pages never repeat or skip an accountant', `(() => { const all=${JSON.stringify(firstPage)}.concat([...document.querySelectorAll('.results .card')].map(c=>c.dataset.fkey)); return all.length===8 && new Set(all).size===8; })()`);
  await js(`document.querySelector('.page').scrollTop=1e5`); await screenshot('directory-page2-desktop-light'); await js(`document.querySelector('.page').scrollTop=0`);
  await click('[data-action="page"][data-val="1"]');
  await set('#q', 'zzzz-no-match', 'input');
  await check('C03 typing alone does not filter', `document.querySelectorAll('.results .card').length===6 && !${textHas('No matches')}`);
  await click('[data-action="dir-submit"]');
  await until(() => js(textHas('No matches')));
  await check('Submitted search is in the address', `${address}.includes('?q=zzzz-no-match')`);
  await check('No match has recovery', `!!document.querySelector('[data-fkey="clear-all"]')`);
  await click('[data-fkey="clear-all"]');
  await click('[data-action="service"][data-val="Payroll"]');
  await check('Service filter is selected', `document.querySelector('[data-val="Payroll"]').getAttribute('aria-pressed')==='true' && [...document.querySelectorAll('.results .card')].every(c=>c.innerText.includes('Payroll'))`);
  await click('[data-action="sort"][data-val="rating"]');
  await check('Sort link keeps the filter and is in the address', `document.querySelector('[data-action="sort"][data-val="rating"]').getAttribute('aria-current')==='true' && ${address}.endsWith('/?service=Payroll&sort=rating')`);
  await click('[data-action="sort"][data-val="name"]');
  await set('#sel-dir', 'empty'); await delay(800);
  await check('Empty directory distinct from no-match', textHas('No accountants listed yet'));
  await set('#sel-dir', 'error'); await delay(800);
  await check('Load failure distinct from empty', `!!document.querySelector('[data-action="retry-dir"]')`);
  await click('[data-action="retry-dir"]'); await delay(800);
  await check('Directory retry recovers', `document.querySelectorAll('.results .card').length>0`);
  await route('#/profile/a1'); await layout('Desktop profile'); await screenshot('profile-desktop-light');
  await check('Profile contains portfolio, reviews and contact action', `${textHas('Portfolio highlights')} && ${textHas('Reviews')} && !!document.querySelector('[data-fkey="msg-btn"]')`);
  await route('#/profile/a9'); await check('Removed profile state', textHas('no longer available'));

  await open('device=phone&theme=light&notes=0', '#/compose/a3', 390, 1100);
  await set('#composer', 'Synthetic browser check: bookkeeping enquiry.', 'input');
  await click('[data-action="send"]'); await delay(100);
  await check('Visitor draft shown at sign-in', textHas('Synthetic browser check: bookkeeping enquiry.'));
  await click('[data-provider="Google"]'); await delay(1500);
  await check('Agreement required before role choice', `document.querySelector('[data-role="client"]').disabled`);
  await click('#agree'); await click('[data-role="client"]'); await delay(150);
  await check('Draft retained after sign-in', `document.querySelector('#composer').value==='Synthetic browser check: bookkeeping enquiry.'`);
  await set('#sel-send', 'fail'); await click('[data-action="send"]'); await delay(1300);
  await check('Failed send offers retry', `!!document.querySelector('[data-action="retry-msg"]')`);
  await click('[data-action="retry-msg"]'); await delay(800);
  await check('Retry avoids duplicate message', `Array.from(document.querySelectorAll('.bubble')).filter(e=>e.textContent==='Synthetic browser check: bookkeeping enquiry.').length===1 && !document.querySelector('[data-action="retry-msg"]')`);
  await set('#composer', 'Draft during lost connection', 'input'); await click('#net-off');
  await check('Offline notice and draft', `${textHas('Connection lost.')} && document.querySelector('#composer').value==='Draft during lost connection'`);
  await click('#net-on');
  await route('#/me'); await click('[data-action="toggle-email"]');
  await check('Email preference toggles', textHas('Email notifications: Off'));
  // Profile picture (R24; F06 PP10): E is the current design. PP09's panel (A) is what the site shows without script.
  await check('Picture design control starts on the current design', `document.querySelector('#sel-picture').value==='e' && document.querySelectorAll('#sel-picture option').length===5`);
  await set('#sel-picture', 'a');
  await check('Account avatar has a pencil and the picture panel starts closed', `!!document.querySelector('.me-card .avatar-edit .pencil') && document.querySelector('.me-card .avatar-edit').getAttribute('aria-label')==='Change profile picture' && !document.querySelector('#picture')`);
  await click('[data-action="pic-open"]');
  await check('Pencil opens the picture panel', `!!document.querySelector('#picture #picture-file') && ${textHas('Upload picture')} && !document.querySelector('[data-action="pic-remove"]')`);
  await click('[data-action="pic-upload"]');
  await check('Upload without a file asks for a photo', `${textHas('Choose a photo first.')} && document.querySelector('#picture .banner').getAttribute('role')==='alert'`);
  await screenshot('account-picture-panel');
  await click('[data-action="pic-close"]');
  await check('Close hides the picture panel', `!document.querySelector('#picture') && !!document.querySelector('.me-card .avatar-edit')`);
  // The designs not chosen (B, C, D), kept for comparison, and the current design E with a real file.
  await set('#sel-picture', 'c'); await click('[data-action="pic-open"]');
  await check('Option C: the pencil opens a small menu', `!!document.querySelector('.me-card .pic-menu [data-action="pic-pick"]') && document.querySelector('.avatar-edit').getAttribute('aria-expanded')==='true' && !document.querySelector('#picture')`);
  await screenshot('account-picture-option-c');
  await set('#sel-picture', 'd'); await click('[data-action="pic-open"]'); await delay(150);
  await check('Option D: the pencil opens a separate picture page', `location.hash==='#/me/picture' && !!document.querySelector('.picture-page .avatar.xl') && ${textHas('Save picture')}`);
  await screenshot('account-picture-option-d');
  await set('#sel-picture', 'e');
  await check('Option E: back on Account, with the hidden picker and no panel', `location.hash==='#/me' && !!document.querySelector('#pic-direct') && !document.querySelector('#picture') && !document.querySelector('.pic-menu')`);
  await chooseFile('#pic-direct', samplePicture);
  await check('Option E: a chosen photo is previewed and waits for Save', `!!document.querySelector('.me-card .avatar.has-picture img') && ${textHas('Preview. Not saved yet.')} && !!document.querySelector('[data-action="pic-save"]') && !document.querySelector('.sitebar .avatar.has-picture, .userlink .avatar.has-picture')`);
  await screenshot('account-picture-option-e');
  await click('[data-action="pic-save"]');
  await check('Option E: Save keeps the picture and offers Remove', `${textHas('Picture updated.')} && !!document.querySelector('.me-card [data-action="pic-remove"]') && !document.querySelector('[data-action="pic-save"]')`);
  await click('[data-action="pic-remove"]');
  await check('Option E: Remove brings back the initials', `${textHas('Picture removed. Your initials are shown instead.')} && !document.querySelector('.me-card .avatar.has-picture')`);
  await set('#sel-picture', 'b');
  await check('Option B: the pencil with the hidden picker', `!!document.querySelector('#pic-direct') && !!document.querySelector('.me-card .avatar-edit')`);
  await chooseFile('#pic-direct', samplePicture);
  await check('Option B: a chosen photo is saved at once', `${textHas('Picture updated.')} && !!document.querySelector('.me-card .avatar.has-picture img') && !!document.querySelector('.me-card [data-action="pic-remove"]')`);
  await screenshot('account-picture-option-b');
  await click('[data-action="pic-remove"]');
  await set('#sel-picture', 'a');
  await check('Design A, the panel used without script, is still selectable', `document.querySelector('#sel-picture').value==='a' && !document.querySelector('#pic-direct') && !document.querySelector('#picture')`);
  await click('[data-action="pic-open"]'); await chooseFile('#picture-file', samplePicture); await click('[data-action="pic-upload"]'); await delay(400);
  await check('Current design A: upload shows the picture, the result and Remove', `${textHas('Picture updated.')} && !!document.querySelector('.me-card .avatar.has-picture img') && !!document.querySelector('#picture [data-action="pic-remove"]')`);
  await screenshot('account-picture-option-a');
  await click('[data-action="pic-remove"]'); await click('[data-action="pic-close"]');
  await set('#sel-picture', 'e');
  await check('Picture design returns to the current design E', `document.querySelector('#sel-picture').value==='e' && !!document.querySelector('#pic-direct') && !document.querySelector('#picture')`);

  await open('device=desktop&role=client&theme=light&notes=0');
  await check('C03 directory cards carry no per-user tag', `document.querySelectorAll('.results .card').length===6 && !document.querySelector('.results .tag.strong') && !document.querySelector('.results').textContent.includes('Chatting')`);
  await open('device=desktop&role=client&theme=light&notes=0', '#/review/a1');
  await click('[data-action="save-review"]');
  await check('Review requires stars', textHas('Choose a rating'));
  await click('[data-n="5"]'); await set('#rv-text', 'Synthetic review for prototype verification.', 'input');
  await click('[data-action="save-review"]'); await delay(100);
  await check('Review shown under abbreviated name', `${textHas('Synthetic review for prototype verification.')} && ${textHas('Maria S.')}`);
  await set('#sel-role', 'accountant');
  await click('[data-action="reply-review"]'); await set('#reply-text', 'Thank you for your feedback.', 'input'); await click('[data-action="save-reply"]');
  await check('Accountant reply is displayed', textHas('Thank you for your feedback.'));
  await route('#/thread/c1'); await click('[data-action="block"]');
  await check('Block requires confirmation', `!!document.querySelector('[data-action="block-confirm"]') && !!document.querySelector('[data-action="dlg-keep"]')`);
  await click('[data-action="block-confirm"]');
  await check('Blocked chat hides composer', `!document.querySelector('#composer') && !!document.querySelector('[data-action="unblock"]')`);
  await click('[data-action="unblock"]');
  await check('Unblock restores composer', `!!document.querySelector('#composer')`);

  await route('#/me/profile'); await set('#f-summary', 'Synthetic unsaved profile edit.', 'input'); await route('#/directory');
  await check('Unsaved profile guard', `!!document.querySelector('[data-action="dlg-keep"]')`);
  await click('[data-action="dlg-discard"]');

  // Chat header, 2026-12-03 (F02 BD17): one More icon at the right of the conversation's header, with a menu that names
  // each action (chosen that day, the default); the name links to the other person's page, which the menu also names.
  // opt=chathead-current is the two icons shown before it. The query is in another order so the page reloads as the
  // client: the same query with another hash only changes the hash.
  await open('role=client&device=desktop&theme=light&notes=0', '#/thread/c1');
  await check('Chat header: the name links to the profile; one More icon whose menu names View profile, Report and Block; none above the messages', `(() => { const h = document.querySelector('.pane-detail .pane-head'), m = h && h.querySelector('details.thread-menu'), s = m && m.querySelector('summary.icon-btn[aria-label="More actions for this chat"]');
    const t = m ? [...m.querySelectorAll('.opt-more-menu > *')].map(e => e.textContent) : [];
    return !!(s && s.querySelector('svg')) && h.lastElementChild === m && t[0] === 'View profile' && t[1] === 'Report conversation' && /^Block \\S/.test(t[2]) && !!m.querySelector('[data-action="block"].danger') && !!h.querySelector('h2 > a.title-link[href^="#/profile/"] > svg') && !h.querySelector('a.btn') && !document.querySelector('.thread-safety') && !document.querySelector('.pane-scroll [data-action="report"], .pane-scroll [data-action="block"]'); })()`);
  await js(`document.querySelector('.thread-menu').open = true`); await click('.thread-menu [data-action="block"]');
  await check('Chat header: Block from the menu asks first', `!!document.querySelector('[data-action="block-confirm"]')`);
  await click('[data-action="block-confirm"]');
  await check('Chat header: the menu offers Unblock while blocked; Unblock stays by the composer', `/Unblock \\S/.test(document.querySelector('.thread-menu .opt-more-menu').textContent) && !document.querySelector('.thread-menu [data-action="block"]') && !!document.querySelector('.footer [data-action="unblock"]')`);
  await click('.footer [data-action="unblock"]');
  await open('device=phone&role=client&theme=light&notes=0', '#/thread/c1', 320, 900);
  await check('Chat header on a 320 px phone: Back, the name as a link, More, theme; View profile in the menu', `(() => { const bar = document.querySelector('.appbar'), h1 = bar.querySelector('h1');
    return !bar.querySelector(':scope > a[aria-label="View profile"]') && !!h1.querySelector('a.title-link[href^="#/profile/"]') && !!bar.querySelector('.thread-menu .opt-more-menu a[href^="#/profile/"]') && bar.querySelectorAll(':scope > .icon-btn, :scope > details').length === 3 && bar.scrollWidth <= bar.clientWidth && h1.clientWidth >= 100; })()`);
  await open('device=desktop&role=client&theme=light&notes=0', '#/compose/a2');
  await check('Compose: the name links to the profile, with no View profile button', `!!document.querySelector('.pane-head h2 > a.title-link[href="#/profile/a2"]') && !document.querySelector('.pane-head a.btn')`);
  // A client who has only chatted (2026-12-03, F17 CD09): the accountant opens their page from the chat.
  await open('role=accountant&device=desktop&notes=0&theme=light', '#/thread/c5');
  await check('Chat header, accountant: the name and "View client details" open their page for the client', `(() => { const h = document.querySelector('.pane-detail .pane-head'); const t = [...h.querySelectorAll('.thread-menu .opt-more-menu > *')].map(e => e.textContent);
    return !!h.querySelector('h2 > a.title-link[href="#/clients/u-paolo"]') && t[0] === 'View client details' && !!h.querySelector('.thread-menu a[href="#/clients/u-paolo"]'); })()`);
  await click('.pane-head a.title-link');
  await check('Client page for a client who has only chatted: their details, the chat, no services yet, nothing to add', `(() => { const a = document.querySelector('.opt-about-client'); const t = document.querySelector('#app').textContent;
    return !!a && a.textContent.includes('+63 900 000 0204') && a.textContent.includes('Tan Online Store') && t.includes('No services with Paolo yet.') && !!document.querySelector('a[href="#/thread/c5"]') && !document.querySelector('[data-action="ws-add-service"]'); })()`);
  await route('#/thread/c5'); await js(`document.querySelector('.thread-menu').open = true`); await click('.thread-menu [data-action="block"]'); await click('[data-action="block-confirm"]');
  await check('While blocked, the chat-only client\'s name is plain text and the menu has no page to open', `!document.querySelector('.pane-head a.title-link') && !document.querySelector('.thread-menu a[href^="#/clients/"]') && document.querySelector('.pane-head h2').textContent === 'Paolo Tan'`);
  await route('#/clients/u-paolo');
  await check('While blocked, the chat-only client\'s page is not available', `!document.querySelector('.opt-about-client') && document.querySelector('#app').textContent.includes('This workspace is not available')`);
  await route('#/thread/c5'); await click('.footer [data-action="unblock"]');
  await check('After Unblock, the name links to the client\'s page again', `!!document.querySelector('.pane-head a.title-link[href="#/clients/u-paolo"]')`);
  await open('device=desktop&role=client&theme=light&notes=0&opt=chathead-current', '#/thread/c1');
  await check('Chat header before: Report and Block icons after the name', `(() => { const h = document.querySelector('.pane-detail .pane-head'), s = h && h.querySelector('.thread-safety');
    const r = s && s.querySelector('button.icon-btn[data-action="report"][aria-label="Report this conversation"][title]'), b = s && s.querySelector('button.icon-btn[data-action="block"][aria-label^="Block "][title]');
    return !!(r && b && r.querySelector('svg') && b.querySelector('svg')) && h.lastElementChild === s && !document.querySelector('.thread-menu'); })()`);
  await click('.pane-head [data-action="block"]'); await click('[data-action="block-confirm"]');
  await check('Chat header before: Block leaves the header while blocked', `!document.querySelector('.pane-head [data-action="block"]') && !!document.querySelector('.pane-head [data-action="report"]') && !!document.querySelector('.footer [data-action="unblock"]')`);
  await click('[data-action="unblock"]');
  await open('device=phone&role=client&theme=light&notes=0&opt=chathead-current', '#/thread/c1', 320, 900);
  await check('Chat header before, 320 px phone: Back, name, View profile, Report, Block, theme, no overflow', `(() => { const bar = document.querySelector('.appbar'), h1 = bar.querySelector('h1');
    const order = [...bar.children].map(e => e.matches('h1') ? 'name' : e.getAttribute('aria-label') || (e.classList.contains('thread-safety') ? 'safety' : '')).join('|');
    return /^Back\\|name\\|View profile\\|safety\\|Switch to/.test(order) && bar.querySelectorAll('.thread-safety .icon-btn').length === 2 && bar.scrollWidth <= bar.clientWidth && h1.clientWidth >= 40; })()`);

  // Directory pages, 2026-12-04 (F02 BD18): numbered pages, the default. Previous and Next keep their places; at the ends
  // they're dimmed and not links. pagesize=1 makes the 8 accountants 8 pages. opt=pager-current is the design before it.
  const pagerShown = `[...document.querySelectorAll('nav.pager .pager-list > li')].filter(e => e.getClientRects().length).map(e => e.textContent).join(' ')`;
  const stepLefts = `[...document.querySelectorAll('nav.pager .pager-step')].map(e => Math.round(e.getBoundingClientRect().left))`;
  await open('role=client&device=desktop&theme=light&notes=0', '#/directory');
  await check('Pager, page 1: numbers 1 and 2, 1 current, Previous dimmed and not a link, the range', `(() => { const n = document.querySelector('nav.pager.numbered'), s = n.querySelectorAll('.pager-step');
    return ${pagerShown} === '1 2' && n.querySelector('[aria-current="page"]').getAttribute('aria-label') === 'Page 1' && !s[0].hasAttribute('href') && s[0].getAttribute('aria-disabled') === 'true' && s[1].getAttribute('rel') === 'next' && n.querySelector('.pager-range').textContent === 'Accountants 1–6 of 8'; })()`);
  const lefts = await js(stepLefts);
  await click('.pager-num[data-val="2"]');
  await check('Pager, page 2: Previous and Next in the same places, Next dimmed, the range', `(() => { const s = document.querySelectorAll('nav.pager .pager-step');
    return JSON.stringify(${stepLefts}) === ${JSON.stringify(JSON.stringify(lefts))} && s[0].getAttribute('rel') === 'prev' && !s[1].hasAttribute('href') && document.querySelector('nav.pager [aria-current="page"]').textContent === '2' && document.querySelector('.pager-range').textContent === 'Accountants 7–8 of 8' && document.querySelector('[data-address]').textContent.endsWith('/?page=2'); })()`);
  await open('role=client&device=desktop&theme=light&notes=0&pagesize=1&dirpage=4', '#/directory');
  await check('Pager, 8 pages on page 4, desktop: 1 2 3 4 5 … 8', `${pagerShown} === '1 2 3 4 5 … 8' && document.querySelector('.pager-range').textContent === 'Accountant 4 of 8'`);
  const lefts8 = await js(stepLefts);
  await click('.pager-num[data-val="5"]');
  await check('Pager, desktop: pressing 5 opens page 5, with 1 … 4 5 6 7 8 (one hidden page shows as its number)', `${pagerShown} === '1 … 4 5 6 7 8' && document.querySelector('nav.pager [aria-current="page"]').textContent === '5'`);
  await click('.pager-num[data-val="1"]');
  await check('Pager, desktop, page 1 of 8: 1 2 … 8, with Previous and Next where they were on page 4 though fewer numbers show', `${pagerShown} === '1 2 … 8' && JSON.stringify(${stepLefts}) === ${JSON.stringify(JSON.stringify(lefts8))}`);
  await js(`document.querySelector('nav.pager').scrollIntoView({ block: 'center' })`); await screenshot('pager-desktop-light');
  await open('role=client&device=phone&theme=dark&notes=0&pagesize=1&dirpage=4', '#/directory', 320, 900);
  await check('Pager, 320 px phone: arrows, 1 … 4 … 8, 44 px targets, named arrows, no overflow', `(() => { const n = document.querySelector('nav.pager.numbered'), row = n.querySelector('.pager-row');
    return ${pagerShown} === '1 … 4 … 8' && [...n.querySelectorAll('.pager-step, .pager-num')].filter(e => e.getClientRects().length).every(e => e.getBoundingClientRect().height >= 44 && e.getBoundingClientRect().width >= 44)
      && [...n.querySelectorAll('.pager-step')].map(e => e.textContent).join() === 'Previous,Next' && row.scrollWidth <= row.clientWidth && row.getBoundingClientRect().right <= n.getBoundingClientRect().right + 1; })()`);
  await layout('Pager on a 320 px phone');
  await js(`document.querySelector('nav.pager').scrollIntoView({ block: 'center' })`); await screenshot('pager-phone-320-dark');
  const leftsPhone = await js(stepLefts);
  await click('.pager-num[data-val="1"]');
  await check('Pager, 320 px phone, page 1 of 8: 1 … 8, with the arrows where they were on page 4', `${pagerShown} === '1 … 8' && JSON.stringify(${stepLefts}) === ${JSON.stringify(JSON.stringify(leftsPhone))}`);
  await open('role=client&device=desktop&theme=light&notes=0&opt=pager-current', '#/directory');
  await check('Pager before (opt=pager-current): Page 1 of 2 and Next, no numbers', `!document.querySelector('.pager-num') && document.querySelector('nav.pager').textContent === 'Page 1 of 2Next'`);

  for (const [device, width, theme] of [['desktop',1440,'dark'],['phone',390,'light'],['phone',390,'dark'],['phone',320,'light'],['desktop',700,'light']]) {
    const name = `${device}-${width}-${theme}`;
    await open(`device=${device}&theme=${theme}&notes=0`, '#/directory', width, 1100);
    await layout(name + ' directory'); await screenshot('directory-' + name);
    await route('#/profile/a1'); await layout(name + ' profile');
    if (device === 'phone' && width === 390) await screenshot('profile-' + name);
    await open(`device=${device}&theme=${theme}&notes=0&role=client`, '#/thread/c1', width, 1100);
    await layout(name + ' chat');
    if (width === 390 || width === 1440) await screenshot('chat-' + name);
  }
  for (const look of ['taxbuddy','modern','ledger','neighbourly','clear']) {
    await open(`device=desktop&theme=light&look=${look}&notes=0`);
    await until(() => js(`document.querySelectorAll('.results .card').length===6`), 5000).catch(() => {}); // the directory loads on a timer
    await check(`${look} comparison direction`, `document.querySelectorAll('.results .card').length===6`);
  }
  await open('device=desktop&theme=light&notes=0');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name:'prefers-reduced-motion', value:'reduce' }] });
  await check('Reduced motion removes transitions', `getComputedStyle(document.querySelector('.card')).transitionDuration==='0s'`);
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  for (const hash of ['#/about','#/help','#/for-accountants','#/privacy','#/terms','#/no-such-page','#/error']) {
    await route(hash); await check(`${hash} renders`, `!!document.querySelector('#screen-title') && document.querySelector('#app').innerText.length>100`);
  }
  await check('No stale earlier names in visible page', `!/AccApp|Kuwenta/i.test(document.body.innerText)`);
  const contrastJS = `(() => {
      const style=getComputedStyle(document.querySelector('#device'));
      const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;};
      const pairs=[['text','surface',4.5],['text','app-bg',4.5],['muted','surface',4.5],['muted','app-bg',4.5],['muted','hero',4.5],['muted','hero-art',4.5],['link','surface',4.5],['on-primary','primary',4.5],['on-primary','primary-strong',4.5],['on-soft','primary-soft',4.5],['danger','danger-soft',4.5],['warn','warn-soft',4.5],['ctl','surface',3],['ctl','app-bg',3],['ctl','hero',3],['focus','surface',3],['focus','hero',3]];
      return pairs.map(([fg,bg,minimum])=>{const a=lum(style.getPropertyValue('--'+fg).trim()),b=lum(style.getPropertyValue('--'+bg).trim());const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);return {fg,bg,ratio,minimum,pass:ratio>=minimum};});
    })()`;
  for (const theme of ['light','dark']) {
    await open(`device=desktop&theme=${theme}&notes=0`);
    const contrast = await js(contrastJS);
    await writeFile(join(out, `contrast-${theme}.json`), JSON.stringify(contrast,null,2));
    results.push({name:`${theme}: 17 semantic contrast pairs`,pass:contrast.every(r=>r.pass)});
    if (contrast.some(r=>!r.pass)) throw new Error('Contrast failure: '+theme);
  }

  // BD08: palette options for the Tax Buddy look. Since 2026-12-16 (BD21) they belong to Paper & Forest, the design before
  // Resibo (identity=forest), whose logo is the inline copy in its tokens, because the logo files are another identity's
  // colours (Resibo's, then Signal's since BD24). Since BD24 the desktop logo is the symbol at the top of the rail.
  const token = name => `getComputedStyle(document.querySelector('#device')).getPropertyValue('--${name}').trim()`;
  await open('device=desktop&theme=light&notes=0&identity=forest&palette=not-a-palette');
  await check('Paper & Forest has the forest palette and the token-coloured logo', `document.querySelector('#device').dataset.palette==='forest' && document.querySelector('#sel-palette').value==='forest' && !document.querySelector('#sel-palette').disabled && !!document.querySelector('.topbar svg.brand-logo.brand-inline') && !document.querySelector('.topbar img.brand-logo')`);
  const forestPrimary = await js(token('primary'));
  const paletteContrast = {};
  for (const palette of ['ink','lagoon','plum','marigold']) {
    for (const theme of ['light','dark']) {
      await open(`device=desktop&theme=${theme}&notes=0&identity=forest&palette=${palette}`);
      await check(`${palette} ${theme}: palette applied with token-coloured logo`, `document.querySelector('#device').dataset.palette==='${palette}' && document.querySelector('#sel-palette').value==='${palette}' && !!document.querySelector('.topbar svg.brand-logo.brand-inline') && !document.querySelector('.topbar img.brand-logo') && getComputedStyle(document.querySelector('.topbar .lg-bg')).fill!=='none' && document.querySelectorAll('.results .card').length===6`);
      const contrast = await js(contrastJS);
      paletteContrast[`${palette}-${theme}`] = contrast;
      results.push({name:`${palette} ${theme}: 17 semantic contrast pairs`,pass:contrast.every(r=>r.pass)});
      if (contrast.some(r=>!r.pass)) throw new Error(`Contrast failure: ${palette} ${theme}`);
      await screenshot(`palette-${palette}-${theme}`);
    }
    await check(`${palette}: primary differs from Paper & Forest`, `${token('primary')}!==${JSON.stringify(forestPrimary)}`);
    await open(`device=phone&theme=light&notes=0&identity=forest&palette=${palette}`, '#/directory', 390, 1100);
    await layout(`${palette} phone directory`);
    await check(`${palette}: phone header uses the token-coloured icon`, `!!document.querySelector('.appbar .brand svg.brand-inline')`);
    await screenshot(`palette-${palette}-phone-390-light`);
  }
  await writeFile(join(out, 'contrast-palettes.json'), JSON.stringify(paletteContrast,null,2));
  await open('device=desktop&theme=light&notes=0&identity=forest&palette=ink');
  await set('#sel-palette', 'plum');
  await check('Palette control switches the palette in place', `document.querySelector('#device').dataset.palette==='plum' && !!document.querySelector('.topbar svg.brand-inline')`);
  await set('#sel-palette', 'forest');
  await check('Palette control returns to Paper & Forest', `${token('primary')}===${JSON.stringify(forestPrimary)} && !!document.querySelector('.topbar svg.brand-inline')`);
  await open('device=desktop&theme=light&notes=0&look=modern&palette=ink');
  await check('Palette options do not affect earlier looks', `document.querySelector('#sel-palette').disabled && !document.querySelector('#app .brand-inline') && document.querySelectorAll('.results .card').length===6`);
  await open('device=phone&theme=light&notes=0', '#/directory', 390, 1100);
  await check('Phone simulation controls start collapsed', `!document.querySelector('#prototype-controls').open`);
  await cdp('Input.dispatchKeyEvent', {type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await cdp('Input.dispatchKeyEvent', {type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await check('Keyboard reaches visible skip link', `document.activeElement.classList.contains('skip-link') && getComputedStyle(document.activeElement).top==='8px'`);
  await click('.skip-link');
  await check('Skip link preserves route and focuses prototype', `document.activeElement.id==='device' && location.hash==='#/directory'`);
  await check('Phone controls meet 44px target', `[...document.querySelectorAll('#app .btn,#app .chip,#app .tabbar a,#app .tabbar button,#app .sortlink,#app .pager a,#app .infolinks a')].every(e=>e.getBoundingClientRect().height>=44)`);
  await set('#svc', 'Payroll');
  await check('C03 phone service menu waits for Search', `document.querySelectorAll('.results .card').length===6 && !document.querySelector('[data-address]').textContent.includes('service=')`);
  await click('.hero-search>[data-action="dir-submit"]');
  await check('Phone Search applies the service menu', `document.querySelector('[data-address]').textContent.endsWith('/?service=Payroll') && [...document.querySelectorAll('.results .card')].every(c=>c.innerText.includes('Payroll'))`);

  // F02 BD20: identity directions (proposals, 2026-12-16). BD21: the owner chose A · Resibo the same day, so it is the
  // default and uses the logo files (recoloured to its indigo); Paper & Forest (forest), B and C use the inline copy. Each direction is
  // checked for its tokens, the hero's own pairs, layout, and where its decorative mascot may and may not appear.
  const identityContrastJS = id => `(() => {
      const rgb=c=>{c=c.trim(); if(c[0]==='#') return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)); return c.match(/[\\d.]+/g).slice(0,3).map(Number);};
      const lum=c=>{const v=rgb(c).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;};
      const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
      const tok=(el,n)=>getComputedStyle(el).getPropertyValue('--'+n).trim();
      const dev=document.querySelector('#device'), hero=document.querySelector('#app .hero'), panel=document.querySelector('#app .hero .hero-search'), mark=document.querySelector('#app .hero span.hl');
      const rows=[], add=(where,el,fg,bg,minimum)=>{const r=ratio(tok(el,fg),tok(el,bg));rows.push({where,fg,bg,ratio:+r.toFixed(2),minimum,pass:r>=minimum});};
      [['on-accent','accent',4.5],['ok','ok-soft',4.5],['on-danger','danger',4.5],['text','t1',4.5],['text','t2',4.5],['text','t3',4.5],['text','surface-2',4.5],['muted','surface-2',4.5]].forEach(p=>add('page',dev,...p));
      [['text','hero',4.5],['muted','hero',4.5],['link','hero',4.5],['ctl','hero',3],['focus','hero',3]].forEach(p=>add('hero',hero,...p));
      [['text','surface',4.5],['muted','surface',4.5],['link','surface',4.5],['ctl','surface',3],['focus','surface',3]].forEach(p=>add('search panel',panel,...p));
      const hlBg={resibo:tok(dev,'hl'),kaya:tok(dev,'surface'),kalasag:tok(hero,'hero'),quiet:''}[${JSON.stringify(id)}];
      if (mark) { const r=ratio(getComputedStyle(mark).color,hlBg); rows.push({where:'hero',fg:'highlighted words',bg:'highlight',ratio:+r.toFixed(2),minimum:4.5,pass:r>=4.5}); }
      return rows;
    })()`;
  const mascotOK = `[...document.querySelectorAll('#app .mascot')].every(m=>m.tagName==='IMG' && m.getAttribute('alt')==='' && m.getAttribute('aria-hidden')==='true' && m.complete && m.naturalWidth>0)`;
  const noMascot = `!document.querySelector('#app .mascot')`;
  await open('device=desktop&theme=light&notes=0&identity=not-an-identity');
  // F02 BD22 (2026-12-17): the owner asked for a quiet Resibo, now the default: Resibo's tokens and logo files on plain
  // panels with one border and no shadow; no mascot, highlighter, torn edge, stamp or carbon shadows. The same day the owner
  // dropped the eyebrow and chose the title "Find an independent accountant.", with no balanced wrapping. BD21's Resibo stays
  // below as identity=resibo, for comparison with B and C.
  // F02 BD24 (2026-12-17): Signal is the default and uses the logo files; Quiet (below) now draws the inline logo.
  await check('Default identity is Signal, with the logo files and no mascot', `document.querySelector('#device').dataset.identity==='signal' && document.querySelector('#sel-identity').value==='signal' && document.querySelector('#sel-palette').disabled && !!document.querySelector('.topbar img.brand-logo') && !document.querySelector('#app .brand-inline') && !document.querySelector('.hero-art') && ${noMascot}`);
  const quietPlainJS = `(() => { const el=s=>document.querySelector(s), cs=s=>getComputedStyle(el(s)), hero=cs('#app .hero'), after=getComputedStyle(el('#app .hero'),'::after'), h1=el('#app .hero h1'), h1s=getComputedStyle(h1), panel=cs('#app .hero .hero-search');
      const flat=s=>[...document.querySelectorAll(s)].every(e=>getComputedStyle(e).boxShadow==='none');
      return !document.querySelector('#app .hl') && hero.boxShadow==='none' && hero.filter==='none' && (after.content==='none'||after.content==='normal') && hero.borderTopWidth==='1px' && hero.borderTopStyle==='solid'
        && !el('#app .hero .eyebrow') && flat('#app .results .card') && flat('#app .btn.primary') && panel.borderTopStyle==='none' && panel.backgroundColor==='rgba(0, 0, 0, 0)'
        && h1.textContent==='Find an independent accountant.' && h1s.maxWidth==='none' && !h1.querySelector('span') && !/balance/.test(h1s.textWrap + ' ' + h1s.textWrapStyle); })()`;
  const quietContrast = {};
  for (const theme of ['light','dark']) {
    await open(`device=desktop&theme=${theme}&notes=0&identity=quiet`);
    await check(`quiet ${theme}: plain panels with one border, no shadow, highlighter, torn edge, eyebrow or mascot; a plain title without balanced wrapping`, quietPlainJS);
    const contrast = await js(contrastJS), extra = await js(identityContrastJS('quiet'));
    quietContrast[theme] = { semantic: contrast, identity: extra };
    results.push({name:`quiet ${theme}: 17 semantic and ${extra.length} identity contrast pairs`,pass:contrast.every(r=>r.pass) && extra.every(r=>r.pass)});
    if (contrast.some(r=>!r.pass) || extra.some(r=>!r.pass)) throw new Error(`Contrast failure: quiet ${theme} ` + JSON.stringify(contrast.concat(extra).filter(r=>!r.pass)));
    await layout(`quiet ${theme} desktop directory`); await screenshot(`quiet-directory-desktop-${theme}`);
    await open(`device=desktop&theme=${theme}&notes=0&identity=quiet`, '#/signin');
    await check(`quiet ${theme}: sign-in shows the app symbol, no mascot, and keeps its heading`, `!!document.querySelector('.signin-col .appdot') && ${noMascot} && ${textHas('Welcome to Tax Buddy')}`);
    await layout(`quiet ${theme} sign-in`); await screenshot(`quiet-signin-desktop-${theme}`);
    for (const w of [390, 320]) {
      await open(`device=phone&theme=${theme}&notes=0&identity=quiet`, '#/directory', w, 1100);
      await check(`quiet ${theme} ${w} px: phone directory has no mascot, highlighter or eyebrow, and the plain title`, `${noMascot} && !document.querySelector('#app .hl') && !document.querySelector('#app .hero .eyebrow') && document.querySelector('#hero-t')?.textContent==='Find an independent accountant.' && !!document.querySelector('.appbar .brand svg.brand-inline')`);
      await layout(`quiet ${theme} ${w} px phone directory`); await screenshot(`quiet-directory-phone-${w}-${theme}`);
    }
  }
  await writeFile(join(out, 'contrast-quiet.json'), JSON.stringify(quietContrast,null,2));
  // F02 BD24 (2026-12-17): Signal. The page on a framed panel with 32 px corners, 24 px cards, ink pill buttons; the rail
  // (an icon with its label per item, the ink disc on the current one) and the top bar on desktop; the floating tab bar
  // with a sliding ink pill on phones; content rises in after a move, and nothing moves with reduced motion.
  const signalJS = `(() => { const el=s=>document.querySelector(s), cs=s=>getComputedStyle(el(s)), tok=n=>getComputedStyle(el('#device')).getPropertyValue('--'+n).trim();
      const rgb=h=>'rgb('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(', ')+')', card=cs('#app .results .card'), btn=cs('#app .btn.primary');
      return cs('#app .shell.has-rail').backgroundColor===rgb(tok('frame')) && cs('#app .shell-panel').borderTopLeftRadius==='32px' && cs('#app .shell-panel').backgroundColor===rgb(tok('app-bg'))
        && card.borderTopLeftRadius==='24px' && btn.backgroundColor===rgb(tok('pill')) && btn.color===rgb(tok('on-pill')) && parseFloat(btn.borderTopLeftRadius)>=999
        && !!el('.topbar .theme-toggle') && !!el('.topbar .btn.primary') && !document.querySelector('#app .sitebar'); })()`;
  const signalContrast = {};
  for (const theme of ['light','dark']) {
    await open(`device=desktop&theme=${theme}&notes=0`);
    await check(`Signal ${theme}: framed panel, 24 px cards, ink pill buttons, the rail and the top bar`, signalJS);
    const contrast = await js(contrastJS), extra = await js(identityContrastJS('signal'));
    signalContrast[theme] = { semantic: contrast, identity: extra };
    results.push({name:`Signal ${theme}: 17 semantic and ${extra.length} identity contrast pairs`,pass:contrast.every(r=>r.pass) && extra.every(r=>r.pass)});
    if (contrast.some(r=>!r.pass) || extra.some(r=>!r.pass)) throw new Error(`Contrast failure: Signal ${theme} ` + JSON.stringify(contrast.concat(extra).filter(r=>!r.pass)));
    await layout(`Signal ${theme} desktop directory`); await screenshot(`signal-directory-desktop-${theme}`);
    for (const w of [390, 320]) {
      await open(`device=phone&theme=${theme}&notes=0`, '#/directory', w, 1100);
      await check(`Signal ${theme} ${w} px: the logo file in the app bar, the plain title, no mascot`, `${noMascot} && document.querySelector('#hero-t')?.textContent==='Find an independent accountant.' && !!document.querySelector('.appbar .brand img')`);
      await layout(`Signal ${theme} ${w} px phone directory`); await screenshot(`signal-directory-phone-${w}-${theme}`);
    }
  }
  await writeFile(join(out, 'contrast-signal.json'), JSON.stringify(signalContrast,null,2));
  const railJS = (labels, href) => `(() => { const a=[...document.querySelectorAll('.railnav a')], cur=a.filter(x=>x.getAttribute('aria-current')==='page'), disc=document.querySelector('.rail-disc');
      const ok=a.map(x=>x.querySelector('.rail-label').textContent).join(',')===${JSON.stringify(labels)} && a.every(x=>x.textContent.includes(x.querySelector('.rail-label').textContent));
      if (${JSON.stringify(href)}==='') return ok && cur.length===0 && getComputedStyle(disc).opacity==='0';
      const d=disc.getBoundingClientRect(), i=cur[0].querySelector('.rail-ico').getBoundingClientRect();
      return ok && cur.length===1 && cur[0].getAttribute('href')===${JSON.stringify(href)} && getComputedStyle(disc).opacity==='1' && Math.abs(d.top-i.top)<1.5 && Math.abs(d.left-i.left)<1.5; })()`;
  await open('device=desktop&theme=light&notes=0', '#/directory');
  await check('Signal rail, visitor: Accountants and Chats by name; Accountants current under the disc', railJS('Accountants,Chats', '#/directory'));
  await route('#/privacy');
  await check('Signal rail: no current item and no disc on an information page', railJS('Accountants,Chats', ''));
  await open('device=desktop&role=client&theme=light&notes=0', '#/workspace');
  await check('Signal rail, client: Accountants, Chats, My accountants; My accountants current', railJS('Accountants,Chats,My accountants', '#/workspace'));
  // F02 BD28: icons only. The label stays in each link as its name for screen readers, hidden on screen.
  await check('BD28 rail: icons only, each label hidden on screen but kept as the link\'s name; 60 px items', `[...document.querySelectorAll('.railnav a')].every(a=>{ const l=a.querySelector('.rail-label'), lr=l.getBoundingClientRect(), r=a.getBoundingClientRect();
      return lr.width<=1 && lr.height<=1 && l.textContent.trim().length>0 && Math.round(r.width)===60 && Math.round(r.height)===60; })`);
  // F02 BD36 (2026-12-22): the logo and name at the top bar's left; the top bar spans the panel above the rail, which has no logo.
  const bd36 = `(() => { const t=document.querySelector('.topbar'), b=t.firstElementChild, tr=t.getBoundingClientRect(), p=document.querySelector('.shell-panel').getBoundingClientRect();
      const img=[...b.querySelectorAll('.brand-logo')].find(i=>i.getClientRects().length), ir=img.getBoundingClientRect(), rn=document.querySelector('.railnav').getBoundingClientRect();
      const s=document.querySelector('.topsearch'), sr=s && s.getClientRects().length ? s.getBoundingClientRect() : null, u=document.querySelector('.topbar .siteuser').getBoundingClientRect();
      return { link: b.matches('a.topbrand[href="#/directory"][aria-label="Tax Buddy home"]'), src: img.getAttribute('src'), w: Math.round(ir.width), h: Math.round(ir.height),
        spans: Math.abs(tr.left-p.left)<1 && Math.abs(tr.right-p.right)<1, left: ir.left-p.left<40 && ir.top-p.top<40, railLinks: document.querySelectorAll('.rail a').length===document.querySelectorAll('.railnav a').length,
        centre: Math.abs(ir.left+ir.width*35.45/266-(rn.left+rn.width/2)), below: rn.top>=tr.bottom,
        clear: sr ? sr.left>=ir.right+20 && sr.right<=u.left : ir.right+20<=u.left, search: !!sr, fits: t.scrollWidth<=t.clientWidth }; })()`;
  await check('BD36: the top bar spans the panel and starts with the logo and name, 161 × 36, linking to the directory; the rail has no logo', `(r=>r.link && r.src==='assets/taxbuddy-logo-light.svg' && r.w===161 && r.h===36 && r.left && r.spans && r.railLinks)(${bd36})`);
  await check('BD36: the symbol sits over the rail\'s items, centred within 3 px, and the items start below the top bar', `(r=>r.centre<=3 && r.below)(${bd36})`);
  for (const [w, search] of [[1440, true], [1024, true], [760, false]]) {
    await open('device=desktop&role=client&theme=' + (w === 1024 ? 'dark' : 'light') + '&notes=0', '#/workspace', w);
    await check(`BD36 at ${w} px${w === 1024 ? ', dark' : ''}: the logo${search ? ', the search' : ''} and the account don't overlap, and the top bar fits`, `(r=>r.left && r.clear && r.fits && r.search===${search} && r.src==='assets/taxbuddy-logo-${w === 1024 ? 'dark' : 'light'}.svg')(${bd36})`);
  }
  await open('device=desktop&theme=light&notes=0', '#/directory');
  await check('BD36 directory, visitor: the logo at the left and Sign in at the right, with no search between', `(r=>r.left && r.clear && r.fits && !r.search && r.w===161)(${bd36})`);
  await check('BD36: when the page scrolls, the logo and name stay in the upper left corner', `(() => { const pg=document.querySelector('#app .page'), t0=document.querySelector('.topbrand').getBoundingClientRect().top; pg.scrollTop=600; const t1=document.querySelector('.topbrand').getBoundingClientRect().top; const ok=pg.scrollTop>0 && Math.abs(t1-t0)<1 && t1-document.querySelector('.shell-panel').getBoundingClientRect().top<40; pg.scrollTop=0; return ok; })()`);
  await open('device=desktop&role=client&theme=light&notes=0', '#/workspace');
  // F02 BD29: the list has no breadcrumb, which only repeated its title; a service keeps "My accountants / Service progress".
  await check('BD29: My accountants has its title alone, 28 px under the top bar, with no breadcrumb', `!document.querySelector('#app .crumbs') && document.querySelector('.workspace > .work-page-title:first-child')?.textContent==='My accountants' && getComputedStyle(document.querySelector('.work-page-title')).marginTop==='28px'`);
  await route('#/work/e1');
  await check('BD29: a service keeps the breadcrumb back to My accountants', `[...document.querySelectorAll('#app .crumbs a')].map(a=>a.textContent).join()==='My accountants' && document.querySelector('#app .crumbs').textContent.includes('Service progress')`);
  await route('#/workspace');
  await open('device=desktop&role=accountant&theme=dark&notes=0', '#/directory');
  await route('#/chats'); await delay(100);
  await check('Signal rail, accountant: after a move the disc slides and the content rises in', `document.querySelector('.main').classList.contains('enter') && document.querySelector('.rail-disc').getAnimations().length===1 && getComputedStyle(document.querySelector('.main.enter .panes > *')).animationName==='tb-rise'`);
  await delay(700);
  await check('Signal rail, accountant: Dashboard first, then Accountants, Chats, Clients; the disc rests on Chats', railJS('Dashboard,Accountants,Chats,Clients', '#/chats'));
  await layout('Signal rail, accountant, dark');
  await open('device=phone&role=accountant&theme=light&notes=0', '#/dashboard', 390, 900);
  await route('#/chats'); await delay(100);
  await check('Signal phone: one floating pill; the ink pill slides to the current tab', `(() => { const bar=document.querySelector('.tabbar'), s=getComputedStyle(bar), pill=document.querySelector('.tab-pill').getBoundingClientRect(), cur=document.querySelector('.tabbar a[aria-current="page"]').getBoundingClientRect();
      return parseFloat(s.borderTopLeftRadius)>=999 && s.marginLeft==='10px' && cur.width>0 && document.querySelector('.tab-pill').getAnimations().length===1; })()`);
  await delay(600);
  await check('Signal phone: the pill sits on the current tab after the slide', `(() => { const pill=document.querySelector('.tab-pill').getBoundingClientRect(), cur=document.querySelector('.tabbar a[aria-current="page"]').getBoundingClientRect(); return Math.abs(pill.left-cur.left)<1.5 && Math.abs(pill.width-cur.width)<1.5; })()`);
  await check('Signal phone: 44 px tabs', `[...document.querySelectorAll('.tabbar a, .tabbar button')].every(e=>e.getBoundingClientRect().height>=44)`);
  await cdp('Emulation.setEmulatedMedia', { features: [{ name:'prefers-reduced-motion', value:'reduce' }] });
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/directory');
  await route('#/chats'); await delay(100);
  await check('Signal with reduced motion: nothing slides or rises', `document.querySelector('.rail-disc').getAnimations().length===0 && getComputedStyle(document.querySelector('.main.enter .panes > *')).animationName==='none'`);
  await check('BD30 with reduced motion: the disc is already a 48 px circle on the new item', `(() => { const r=document.querySelector('.rail-disc').getBoundingClientRect(), i=document.querySelector('.railnav a[aria-current="page"] .rail-ico').getBoundingClientRect(); return Math.round(r.height)===48 && Math.abs(r.top-i.top)<1.5; })()`);
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  // F02 BD30: the worm. The move is paused at 110 ms (the leading edge most of the way), 220 ms (the leading edge there,
  // the trailing one not yet moved) and at its end. Icons: 0 Dashboard, 1 Accountants, 2 Chats, 3 Clients.
  const wormAt = (t, test) => `(() => { const d=document.querySelector('.rail-disc'), a=d.getAnimations(); if (a.length!==1) return false; a[0].pause(); a[0].currentTime=${t};
      const r=d.getBoundingClientRect(), ic=[...document.querySelectorAll('.railnav .rail-ico')].map(i=>i.getBoundingClientRect()); return ${test}; })()`;
  const wormEnd = `(() => { const d=document.querySelector('.rail-disc'); d.getAnimations().forEach(a=>a.finish()); const r=d.getBoundingClientRect(), i=document.querySelector('.railnav a[aria-current="page"] .rail-ico').getBoundingClientRect();
      return Math.round(r.width)===48 && Math.round(r.height)===48 && Math.abs(r.top-i.top)<1.5 && Math.abs(r.left-i.left)<1.5; })()`;
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/dashboard');
  await route('#/workspace');
  await check('BD30 rail, Dashboard to Clients: the leading edge goes first; the trailing edge stays on Dashboard', wormAt(110, 'Math.abs(r.top-ic[0].top)<1.5 && r.bottom>ic[2].bottom && r.height>48'));
  await check('BD30 rail: then the disc spans Dashboard to Clients, covering Accountants and Chats, 48 px wide with round ends', wormAt(220, 'Math.round(r.width)===48 && r.top<=ic[1].top && r.bottom>=ic[2].bottom && Math.abs(r.bottom-ic[3].bottom)<1.5 && getComputedStyle(d).borderTopLeftRadius===\'24px\''));
  await check('BD30 rail: at the end it is a 48 px circle on Clients', wormEnd);
  await route('#/dashboard');
  await check('BD30 rail, Clients to Dashboard mirrors it: the top edge leads; the bottom stays on Clients', wormAt(110, 'Math.abs(r.bottom-ic[3].bottom)<1.5 && r.top<ic[1].top && r.height>48'));
  await check('BD30 rail: at the end of the move up it is a 48 px circle on Dashboard', wormEnd);
  await route('#/workspace');
  await js(`(() => { const d=document.querySelector('.rail-disc'), a=d.getAnimations()[0]; a.pause(); a.currentTime=150; const s=getComputedStyle(d); window.__bd30={top:parseFloat(s.top),height:parseFloat(s.height)}; })()`);
  await route('#/chats');
  await check('BD30 rail: a second move mid-move starts from where the disc is, not from an item (KR-13)', `(() => { const k=document.querySelector('.rail-disc').getAnimations()[0]?.effect.getKeyframes()[0]; return !!k && __bd30.height>48 && Math.abs(parseFloat(k.top)-__bd30.top)<1 && Math.abs(parseFloat(k.height)-__bd30.height)<1; })()`);
  await open('device=phone&role=accountant&theme=light&notes=0', '#/dashboard', 390, 900);
  await route('#/workspace');
  await check('BD30 phone, Dashboard to Clients: the pill spans Dashboard to Clients partway, covering Chats', `(() => { const p=document.querySelector('.tab-pill'), a=p.getAnimations(); if (a.length!==1) return false; a[0].pause(); a[0].currentTime=220;
      const r=p.getBoundingClientRect(), t=[...document.querySelectorAll('.tabbar a, .tabbar button')].map(e=>e.getBoundingClientRect()); return Math.abs(r.left-t[0].left)<1.5 && Math.abs(r.right-t[2].right)<1.5 && r.left<=t[1].left && r.right>=t[1].right; })()`);
  await check('BD30 phone: at the end the pill is the Clients tab', `(() => { const p=document.querySelector('.tab-pill'); p.getAnimations().forEach(a=>a.finish()); const r=p.getBoundingClientRect(), t=document.querySelector('.tabbar a[aria-current="page"]').getBoundingClientRect(); return Math.abs(r.left-t.left)<1.5 && Math.abs(r.width-t.width)<1.5; })()`);
  // F02 BD25: the reference's text sizes in Quicksand, and its icon look (1.7 px lines, sizes by place).
  const fsPx = sel => `parseFloat(getComputedStyle(document.querySelector(${JSON.stringify(sel)})).fontSize)`;
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/directory', 1440, 1100);
  await check('BD25 desktop: body 14 px, buttons 13.5 px, the page title 26 to 32 px since BD34, in Quicksand (rail labels hidden since BD28)', `${fsPx('#device')}===14 && ${fsPx('#app .btn')}===13.5 && ${fsPx('#app h1')}>=26 && ${fsPx('#app h1')}<=32 && getComputedStyle(document.querySelector('#app h1')).fontFamily.includes('Quicksand')`);
  await check('BD25 desktop: icons draw 1.7 px lines, 21 px in the rail and 18 px on the theme switch', `[...document.querySelectorAll('#device svg.ic')].every(i=>getComputedStyle(i).strokeWidth==='1.7px') && [...document.querySelectorAll('.rail-ico svg')].every(i=>i.getAttribute('width')==='21') && document.querySelector('.topbar .theme-toggle svg').getAttribute('width')==='18'`);
  // F02 BD34 (2026-12-22): controls are 36 px in the desktop frame and 44 px on phones and below 760 px; small buttons 4 px less.
    const bd34 = `(() => { const v=e=>e.getClientRects().length, h=s=>[...document.querySelectorAll(s)].filter(v).map(e=>Math.round(e.getBoundingClientRect().height));
      return { btn:h('#app .btn:not(.sm)'), sm:h('#app .btn.sm'), field:h('#app .field input, #app .field select') }; })()`;
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/me/profile', 1440, 1100);
  await check('BD34 desktop, profile editor: buttons and fields are 36 px tall, small buttons 32 px', `(() => { const r=${bd34}; return r.btn.length>0 && r.sm.length>0 && r.field.length>10 && r.btn.every(x=>x===36) && r.sm.every(x=>x===32) && r.field.every(x=>x===36); })()`);
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/me/profile', 700, 1100);
  await check('BD34 desktop frame under 760 px: buttons and fields stay 44 px', `(() => { const r=${bd34}; return r.btn.length>0 && r.field.length>10 && r.btn.every(x=>x===44) && r.field.every(x=>x===44); })()`);
  await open('device=phone&role=client&theme=light&notes=0', '#/directory', 390, 900);
  await check('BD34 phone: buttons and small buttons stay at least 44 px', `(() => { const b=[...document.querySelectorAll('#app .btn')].filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().height)); return b.length>0 && b.every(x=>x>=44); })()`);
  await check('BD25 phone: 14 px body, 11 px tab labels with 20 px icons, a 22 px directory heading, 16 px search input', `${fsPx('#device')}===14 && [...document.querySelectorAll('.tabbar a, .tabbar button')].every(a=>parseFloat(getComputedStyle(a).fontSize)===11 && a.querySelector('svg').getAttribute('width')==='20') && ${fsPx('.directory-heading h2')}===22 && ${fsPx('#app input[type=search], #app .search input')}===16`);
  // F21 (PRD R27, D39; 2026-12-18): what changed in a client's services since they last opened each one.
  const key = async (k, code, vk) => { for (const type of ['rawKeyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk }); };
  await open('device=desktop&role=client&theme=light&notes=0', '#/workspace', 1440, 1100);
  await check('F21 desktop: "New since your last visit" lists the one service with a newer change by the accountant, first on My accountants', `document.querySelector('.work-new h2').textContent==='New since your last visit' && document.querySelectorAll('.work-new .dash-row').length===1 && document.querySelector('.work-new .dash-row').textContent.includes('Bookkeeping') && document.querySelector('.work-new').compareDocumentPosition(document.querySelector('.work-stats'))===Node.DOCUMENT_POSITION_FOLLOWING`);
  await check('F21 desktop: the rail counts it beside My accountants, as a number with "new" for screen readers', `document.querySelector('.railnav a[href="#/workspace"] .badge').textContent==='1 new'`);
  await click('.work-new .dash-row'); await delay(300);
  await route('#/workspace'); await delay(300);
  await check('F21: opening the service clears it from the list and the count', `!document.querySelector('.work-new') && !document.querySelector('.railnav a[href="#/workspace"] .badge')`);
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/workspace', 1440, 1100);
  await check('F21: accountants get no section and no count on Clients', `!document.querySelector('.work-new') && !document.querySelector('.railnav a[href="#/workspace"] .badge')`);
  for (const w of [390, 320]) {
    await open('device=phone&role=client&theme=light&notes=0', '#/workspace', w, 900);
    await check(`F21 phone ${w} px: the section's row fits, at least 44 px tall, and the tab counts it`, `(() => { const r=document.querySelector('.work-new .dash-row').getBoundingClientRect(), c=document.querySelector('.content'); return r.height>=44 && c.scrollWidth<=c.clientWidth && document.querySelector('.tabbar a[href="#/workspace"] .badge').textContent==='1 new'; })()`);
  }
  // F02 BD26 (2026-12-18): the account menu, the browser's popover.
  await open('device=desktop&role=client&theme=light&notes=0', '#/workspace', 1440, 1100);
  await check('BD26: the pill is a button for the popover; the link to Account is hidden where popover works', `getComputedStyle(document.querySelector('.userbtn')).display==='flex' && getComputedStyle(document.querySelector('.siteuser > a.userlink')).display==='none' && document.querySelector('.userbtn').getAttribute('popovertarget')==='account-menu'`);
  await check('BD28 top bar: the button shows the avatar and chevron, not the name, which still names it', `(() => { const b=document.querySelector('.userbtn'), r=b.getBoundingClientRect(), names=[...b.querySelectorAll('.sr-only')].map(s=>s.textContent).join('');
      return r.width<=80 && r.height>=44 && names.startsWith(document.querySelector('.acct-who strong').textContent) && [...b.querySelectorAll('.sr-only')].every(s=>s.getBoundingClientRect().width<=1); })()`);
  // F02 BD32 (2026-12-18): the avatar itself is the button, with the chevron on a small disc over its lower right edge.
  await check('BD32 top bar: the button is a 48 px round avatar with no pill; the chevron sits on a 20 px disc over its lower right edge', `(() => { const b=document.querySelector('.userbtn'), bs=getComputedStyle(b), a=b.querySelector('.avatar'), ar=a.getBoundingClientRect(), d=b.querySelector('.userchev'), dr=d.getBoundingClientRect(), r=b.getBoundingClientRect();
      return Math.round(r.width)===48 && Math.round(r.height)===48 && bs.backgroundColor==='rgba(0, 0, 0, 0)' && bs.boxShadow==='none' && Math.round(ar.width)===48 && getComputedStyle(a).borderRadius==='50%'
        && Math.round(dr.width)===20 && getComputedStyle(d).borderRadius==='50%' && dr.left<ar.right && dr.right>ar.right && dr.top<ar.bottom && dr.bottom>ar.bottom && !!d.querySelector('.ic'); })()`);
  await js(`document.querySelector('.userbtn').focus(); document.querySelector('.userbtn').click()`); await delay(250);
  await check('BD32: the open menu turns the chevron up', `getComputedStyle(document.querySelector('.userchev > .ic')).transform==='matrix(0, -1, 1, 0, 0, 0)'`);
  await check('BD26: it opens under the pill with the name, role, Account, Help and Sign out, in 36 px rows since BD34', `(() => { const m=document.getElementById('account-menu'), b=document.querySelector('.userbtn').getBoundingClientRect(), r=m.getBoundingClientRect(); const items=[...m.querySelectorAll('a,button')]; return m.matches(':popover-open') && Math.abs(r.right-b.right)<1 && r.top>=b.bottom && m.querySelector('.acct-who').textContent==='Maria SantosClient' && items.map(i=>i.textContent).join('|')==='Account|Help|Sign out' && items.every(i=>Math.round(i.getBoundingClientRect().height)===36); })()`);
  await key('Tab', 'Tab', 9);
  await check('BD26: Tab moves into the menu', `document.activeElement.closest('#account-menu')!==null`);
  await key('Escape', 'Escape', 27); await delay(250);
  await check('BD26: Escape closes it and focus is back on the button', `!document.getElementById('account-menu').matches(':popover-open') && document.activeElement===document.querySelector('.userbtn')`);
  await open('device=desktop&role=accountant&theme=dark&notes=0', '#/dashboard', 1440, 1100);
  await js(`document.querySelector('.userbtn').click()`); await delay(250);
  await check('BD26: an accountant also gets My profile and portfolio', `[...document.querySelectorAll('#account-menu a,#account-menu button')].map(i=>i.textContent).join('|')==='Account|My profile and portfolio|Help|Sign out'`);
  await click('#account-menu [data-action="sign-out"]'); await delay(300);
  await check('BD26: Sign out from the menu signs out', `location.hash==='#/directory' && !document.querySelector('.userbtn') && ${textHas('Sign in')}`);
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await open('device=desktop&role=client&theme=light&notes=0', '#/workspace', 1440, 1100);
  await js(`document.querySelector('.userbtn').click()`); await delay(40);
  await check('BD26 with reduced motion: the menu appears without moving', `getComputedStyle(document.getElementById('account-menu')).transitionDuration.split(',').every(d=>parseFloat(d)===0)`);
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  await open('device=phone&role=client&theme=light&notes=0', '#/workspace', 390, 900);
  await check('BD26 phone: no account menu; the Account tab stays', `!document.querySelector('.userbtn') && !!document.querySelector('.tabbar a[href="#/me"]')`);
  // F02 BD27 (2026-12-18): a plain search form to the directory in the desktop top bar.
  await open('device=desktop&role=client&theme=light&notes=0', '#/workspace', 1440, 1100);
  await check('BD27: the top bar has a labelled search form to the directory, 48 px tall with 16 px text', `(() => { const f=document.querySelector('.topbar form.topsearch[role="search"]'), i=f && f.querySelector('input[type="search"][name="q"]'); return !!i && f.getAttribute('method')==='get' && document.querySelector('label[for="top-q"]').textContent==='Search accountants' && i.getBoundingClientRect().height>=44 && parseFloat(getComputedStyle(i).fontSize)===16; })()`);
  await js(`(() => { const i=document.getElementById('top-q'); i.value='cebu'; i.form.requestSubmit(); })()`); await delay(400);
  await check('BD27: searching shows the directory with the words in its own field, and no top-bar field there', `location.hash==='#/directory' && document.getElementById('q').value==='cebu' && !document.querySelector('.topsearch')`);
  await open('device=desktop&role=client&theme=light&notes=0', '#/workspace', 880, 1100);
  await check('BD27: hidden where the top bar would crowd (under 900 px)', `getComputedStyle(document.querySelector('.topsearch')).display==='none'`);
  await open('device=phone&role=client&theme=light&notes=0', '#/workspace', 390, 900);
  await check('BD27 phone: no top-bar search', `!document.querySelector('.topsearch')`);
  // F02 BD33 (2026-12-18): every desktop page has the dashboard's title on the page itself, outside any panel, with no
  // heading band; About, For accountants and Help put each section in a card; the parts rise one after another.
  const bd33Title = text => `(() => { const h=document.querySelector('#screen-title'), s=getComputedStyle(h), z=parseFloat(s.fontSize), r=h.getBoundingClientRect();
      return h.tagName==='H1' && h.textContent===${JSON.stringify(text)} && h.matches('.work-page-title') && z>=26 && z<=32 && r.width>1 && !h.closest('.panel') && ![...document.querySelectorAll('.main .pane-head')].some(e=>e.getBoundingClientRect().width>1); })()`;
  const bd33Delays = sel => `[...document.querySelectorAll(${JSON.stringify(sel + ' > *')})].map(e=>getComputedStyle(e)).every((s,i)=>s.animationName==='tb-rise' && Math.abs(parseFloat(s.animationDelay)-Math.min(i,5)*.06)<.001)`;
  for (const [query, hash, text, column] of [['', '#/about', 'About Tax Buddy', '.narrow'], ['', '#/for-accountants', 'For accountants', '.narrow'], ['', '#/help', 'Help and contact', '.narrow'],
    ['', '#/privacy', 'Privacy', '.narrow'], ['', '#/terms', 'Terms of use', '.narrow'], ['', '#/error', 'Something went wrong', '.narrow'], ['', '#/no-such-page', 'Page not found', '.narrow'],
    ['role=client', '#/review/a1', 'Write a review', '.narrow'], ['role=client', '#/me', 'Account', '.single-inner'], ['role=client', '#/me/delete', 'Delete account', '.single-inner'],
    ['role=accountant', '#/me/profile', 'My profile', '.single-inner']]) {
    await open(`device=desktop&${query}&theme=light&notes=0`, '#/directory', 1440, 1100);
    await route(hash);
    await check(`BD33 desktop ${hash}: the title is on the page, 26 to 32 px since BD34, with no heading band`, bd33Title(text));
    await check(`BD33 desktop ${hash}: at least 8 px between the title and what follows it`, `(() => { const h=document.querySelector('#screen-title'), n=[...h.parentElement.children].find(e=>e!==h && e.offsetHeight && e.offsetTop>h.offsetTop); return n.offsetTop-(h.offsetTop+h.offsetHeight)>=8; })()`);
    await check(`BD33 desktop ${hash}: after a move its parts rise one after another, 60 ms apart`, `document.querySelectorAll('${column} > *').length>1 && ${bd33Delays(column)}`);
  }
  for (const [theme, width] of [['light', 1440], ['dark', 800]]) for (const [hash, cards] of [['#/about', 4], ['#/for-accountants', 3], ['#/help', 2]]) {
    await open(`device=desktop&theme=${theme}&notes=0`, hash, width, 1100);
    await check(`BD33 desktop ${theme} ${width} px ${hash}: ${cards} section cards with 24 px corners, in one column under the title`, `(() => { const c=[...document.querySelectorAll('.info > :is(.section, .benefits, .faq)')], x=document.querySelector('#screen-title').getBoundingClientRect().left, m=document.querySelector('.main');
      return c.length===${cards} && !document.querySelector('.info .panel, .panel .info') && c.every((e,i)=>{ const s=getComputedStyle(e), r=e.getBoundingClientRect(); return s.borderTopLeftRadius==='24px' && s.backgroundColor!=='rgba(0, 0, 0, 0)' && Math.abs(r.left-x)<1 && (!i || r.top-c[i-1].getBoundingClientRect().bottom>=15); }) && m.scrollWidth<=m.clientWidth; })()`);
  }
  for (const hash of ['#/privacy', '#/terms']) {
    await open('device=desktop&theme=light&notes=0', hash, 1440, 1100);
    await check(`BD33 desktop ${hash}: one panel with the whole text under the title`, `document.querySelectorAll('.narrow > .panel.prose').length===1 && document.querySelector('.narrow').children.length===2`);
  }
  await open('device=phone&theme=light&notes=0', '#/about', 390, 900);
  await check('BD33 phone: About keeps its plain text, with no cards and the title in the app bar', `!!document.querySelector('.appbar #screen-title') && !document.querySelector('.info, .work-page-title')`);
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await open('device=desktop&theme=light&notes=0', '#/directory', 1440, 1100);
  await route('#/about');
  await check('BD33 with reduced motion: nothing on About rises', `[...document.querySelectorAll('.main, .main *')].every(e=>getComputedStyle(e).animationName!=='tb-rise')`);
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  await open('device=desktop&theme=light&notes=0&dir=empty');
  await until(() => js(`!!document.querySelector('#app .state')`), 5000);
  await check('Signal (default): the empty directory keeps its icon and words, with no mascot', `!!document.querySelector('.state:not(.has-mascot) svg') && ${noMascot} && ${textHas('No accountants listed yet')}`);
  await open('device=desktop&theme=dark&notes=0&dir=error');
  await until(() => js(`!!document.querySelector('#app .state')`), 5000);
  await check('Signal (default): the failed directory keeps its icon, words and retry, with no mascot', `!!document.querySelector('.state:not(.has-mascot) svg') && ${noMascot} && ${textHas('couldn\'t load the accountants')} && !!document.querySelector('[data-action="retry-dir"]')`);
  await open('device=phone&theme=light&notes=0', '#/error', 390, 1100);
  await check('Signal (default): the error page keeps its icon, words and support code, with no mascot', `${noMascot} && ${textHas('7F3K-21')}`);
  // unslop audit fixes (2026-12-17, plans/001-008; the owner chose the chevron and no inner frames): layers keep a shadow,
  // phone targets are 44 px, buttons scale to 0.96 when pressed, paragraphs wrap pretty, icons replace typed glyphs.
  const big = sel => `(() => { const els=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(e=>e.getClientRects().length); return els.length>0 && els.every(e=>{ const r=e.getBoundingClientRect(); return r.width>=44 && r.height>=44; }); })()`;
  const noGlyphs = `!/[✓○★]/.test(document.querySelector('#app').innerText)`;
  for (const theme of ['light','dark']) {
    await open(`device=desktop&role=client&theme=${theme}&notes=0`, '#/thread/c1');
    await js(`document.querySelector('.thread-menu').open = true`);
    await check(`unslop ${theme}: the chat's More menu is a layer with a shadow`, `getComputedStyle(document.querySelector('.thread-menu .opt-more-menu')).boxShadow!=='none'`);
  }
  await open('device=phone&theme=light&notes=0', '#/directory', 390, 1100);
  await check('unslop: the phone logo link is at least 44 x 44 px', big('.appbar .brand'));
  await check('unslop: the phone How it works toggle shows a closed chevron', `getComputedStyle(document.querySelector('[data-action="toggle-how"] .ic')).transform==='none'`);
  await click('[data-action="toggle-how"]'); await delay(300);
  await check('unslop: the chevron turns down when How it works is open', `document.querySelector('[data-action="toggle-how"]').getAttribute('aria-expanded')==='true' && getComputedStyle(document.querySelector('[data-action="toggle-how"] .ic')).transform==='matrix(0, 1, -1, 0, 0, 0)'`);
  await check('unslop: paragraphs wrap pretty, headings do not balance', `(s=>(s.textWrap||s.textWrapStyle||'').includes('pretty'))(getComputedStyle(document.querySelector('#app p'))) && !/balance/.test(getComputedStyle(document.querySelector('#app h1')).textWrap||'')`);
  { const r = await js(`(() => { const b=document.querySelector('#app .btn'); b.scrollIntoView({block:'center'}); const q=b.getBoundingClientRect(); return {x:q.x+q.width/2, y:q.y+q.height/2}; })()`);
    // Polls up to 1 s for the exact end value: a busy machine can start the 140 ms transition late.
    const press = async (want) => { await cdp('Input.dispatchMouseEvent', { type:'mousePressed', x:r.x, y:r.y, button:'left', clickCount:1 }); let t;
      for (let i = 0; i < 10; i++) { await delay(100); t = await js(`getComputedStyle(document.querySelector('#app .btn')).transform`); if (want && t === want) break; }
      await cdp('Input.dispatchMouseEvent', { type:'mouseReleased', x:r.x, y:r.y, button:'left', clickCount:1 }); await delay(200); return t; };
    const pressed = await press('matrix(0.96, 0, 0, 0.96, 0, 0)');
    await cdp('Emulation.setEmulatedMedia', { features: [{ name:'prefers-reduced-motion', value:'reduce' }] });
    const still = await press();
    await cdp('Emulation.setEmulatedMedia', { features: [] });
    const ok = pressed === 'matrix(0.96, 0, 0, 0.96, 0, 0)' && still === 'none';
    results.push({ name: 'unslop: a pressed button scales to 0.96, and not with reduced motion', pass: ok }); if (!ok) throw new Error(`Check failed: press feedback ${pressed} / ${still}`); }
  await open('device=phone&role=client&theme=light&notes=0', '#/thread/c1', 390, 1100);
  await click('[data-action="report"]'); await delay(300);
  await check('unslop: the phone report reasons (chips) are at least 44 x 44 px', big('.reasons .chip'));
  await open('device=phone&theme=light&notes=0', '#/privacy', 390, 1100);
  await check('unslop: phone legal contents and footer links are at least 44 x 44 px', big('#app .legal-toc a') + ' && ' + big('#app .infolinks a'));
  await open('device=desktop&theme=light&notes=0', '#/for-accountants');
  await check('unslop: the benefits have no box inside the panel, and their titles line up', `(() => { const li=[...document.querySelectorAll('.benefits li')], s=getComputedStyle(li[0]), tops=[...document.querySelectorAll('.benefits strong')].map(e=>Math.round(e.getBoundingClientRect().top)); return li.length===3 && s.borderTopWidth==='0px' && s.backgroundColor==='rgba(0, 0, 0, 0)' && new Set(tops).size===1; })()`);
  await open('device=desktop&role=client&theme=light&notes=0', '#/profile/a1');
  await check('unslop: profile stars are icons, not typed characters', `document.querySelectorAll('.stars svg').length>=5 && ${noGlyphs}`);
  await route('#/review/a1');
  await check('unslop: the star picker uses icons', `document.querySelectorAll('.starbtn svg').length===5 && ${noGlyphs}`);
  await route('#/work/e1');
  await check('unslop: task status uses the check and circle icons', `document.querySelectorAll('.work-task-name svg').length>0 && ${noGlyphs}`);
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/work/e2');
  await check('unslop: the request\'s About-client has one rule above it, not a second box', `(s=>s.borderLeftWidth==='0px' && s.borderTopWidth==='1px' && s.backgroundColor==='rgba(0, 0, 0, 0)')(getComputedStyle(document.querySelector('.work-request .opt-about-client.compact')))`);
  { const files = await Promise.all(['taxbuddy-logo-light.svg','taxbuddy-logo-dark.svg','taxbuddy-icon.svg','taxbuddy-icon-dark.svg','favicon.svg'].map(f => readFile(join(root, 'prototypes/assets', f), 'utf8')));
    // BD35: the colours of the owner's pack (green #245C46; #35A879 on dark), none of BD31's sheet, Resibo indigo or Signal green.
    const ok = files.every(t => /#245C46|#35A879/.test(t) && !/#166D52|#A1F4D0|#3A4F60|#B7D8A4|#3B3486|#BDB5FF|#157A3B|#2BC864/.test(t));
    results.push({ name: 'The logo files are in the colours of the owner\'s pack (BD35), with no BD31 sheet colour, sage, Resibo indigo or Signal green left', pass: ok }); if (!ok) throw new Error('Check failed: logo colours');
    // BD31 and BD35: the two-bubble symbol, each icon's drawing inside its lockup, the pack's 266 x 60 lockup with no live text, and a favicon that follows the colour scheme.
    const paths = t => [...t.matchAll(/ d="([^"]+)"/g)].map(m => m[1]);
    const d = files[2].includes('overlapping chat bubbles') && files[3].includes('overlapping chat bubbles')
      && paths(files[2]).every(p => files[0].includes(p)) && paths(files[3]).every(p => files[1].includes(p))
      && files[0].includes('viewBox="5 9 266 60"') && files.every(t => !t.includes('<text')) && /prefers-color-scheme: dark/.test(files[4]);
    results.push({ name: 'BD31/BD35: the logo files carry the two-bubble symbol and no live text, and the favicon has a dark-scheme rule', pass: d }); if (!d) throw new Error('Check failed: BD31 logo files'); }
  await check('BD31: the apple-touch icon is linked and loads at 180 px', `new Promise(r=>{const l=document.querySelector('link[rel="apple-touch-icon"]'); if(!l) return r(false); const i=new Image(); i.onload=()=>r(i.naturalWidth===180&&i.naturalHeight===180); i.onerror=()=>r(false); i.src=l.href;})`);
  const identityContrast = {};
  for (const id of ['resibo','kaya','kalasag']) {
    for (const theme of ['light','dark']) {
      await open(`device=desktop&theme=${theme}&notes=0&identity=${id}`);
      const logoOK = `!!document.querySelector('.topbar svg.brand-logo.brand-inline') && getComputedStyle(document.querySelector('.topbar .lg-bg')).fill!=='none'`;
      await check(`${id} ${theme}: identity applied with its token-coloured logo, Palette off`, `document.querySelector('#device').dataset.identity==='${id}' && document.querySelector('#sel-identity').value==='${id}' && document.querySelector('#sel-palette').disabled && ${logoOK} && document.querySelectorAll('.results .card').length===6`);
      await check(`${id} ${theme}: hero mascot is decorative and the hero keeps its words`, `!!document.querySelector('.hero-mascot img.mascot') && ${mascotOK} && !document.querySelector('.hero-art') && !!document.querySelector('.hero h1 span.hl') && document.querySelector('.hero h1').innerText.trim().length>10`);
      const contrast = await js(contrastJS), extra = await js(identityContrastJS(id));
      identityContrast[`${id}-${theme}`] = { semantic: contrast, identity: extra };
      results.push({name:`${id} ${theme}: 17 semantic contrast pairs`,pass:contrast.every(r=>r.pass)});
      results.push({name:`${id} ${theme}: ${extra.length} identity contrast pairs (accent, tints, hero, search panel, highlight)`,pass:extra.every(r=>r.pass)});
      if (contrast.some(r=>!r.pass) || extra.some(r=>!r.pass)) throw new Error(`Contrast failure: ${id} ${theme} ` + JSON.stringify(contrast.concat(extra).filter(r=>!r.pass)));
      await layout(`${id} ${theme} desktop directory`); await screenshot(`identity-${id}-directory-desktop-${theme}`);
      await open(`device=desktop&theme=${theme}&notes=0&identity=${id}`, '#/signin');
      await check(`${id} ${theme}: sign-in shows the greeting mascot and keeps its heading`, `!!document.querySelector('.signin-col img.signin-mascot') && ${mascotOK} && !document.querySelector('.signin-col .appdot') && ${textHas('Welcome to Tax Buddy')}`);
      await layout(`${id} ${theme} sign-in`); await screenshot(`identity-${id}-signin-desktop-${theme}`);
      await open(`device=phone&theme=${theme}&notes=0&identity=${id}`, '#/directory', 390, 1100);
      await check(`${id} ${theme}: phone header uses its icon and the hero mascot`, `!!document.querySelector('.appbar .brand svg.brand-inline') && !!document.querySelector('.hero-mascot img.mascot') && ${mascotOK}`);
      await layout(`${id} ${theme} phone directory`); await screenshot(`identity-${id}-directory-phone-390-${theme}`);
    }
    await open(`device=phone&theme=light&notes=0&identity=${id}`, '#/directory', 320, 900);
    await layout(`${id} 320 px phone directory`); await screenshot(`identity-${id}-directory-phone-320-light`);
    await open(`device=desktop&theme=light&notes=0&identity=${id}`, '#/directory', 700, 900);
    await layout(`${id} 700 px desktop directory`);
    await open(`device=desktop&theme=light&notes=0&identity=${id}&dir=empty`);
    await until(() => js(`!!document.querySelector('.state.has-mascot img.state-mascot') && document.querySelector('.state-mascot').complete`), 5000);
    await check(`${id}: empty directory shows the empty pose with its words`, `!!document.querySelector('.state.has-mascot img.state-mascot[src$="/empty.svg"]') && ${mascotOK} && ${textHas('No accountants listed yet')}`);
    await js(`document.querySelector('.state.has-mascot').scrollIntoView({block:'center'})`); await delay(100);
    await screenshot(`identity-${id}-empty-desktop-light`);
    await open(`device=desktop&theme=dark&notes=0&identity=${id}&dir=error`);
    await until(() => js(`!!document.querySelector('.state.has-mascot img.state-mascot') && document.querySelector('.state-mascot').complete`), 5000);
    await check(`${id}: failed directory shows the apology pose with its words and retry`, `!!document.querySelector('.state.has-mascot img.state-mascot[src$="/sorry.svg"]') && ${mascotOK} && ${textHas('couldn\'t load the accountants')} && !!document.querySelector('[data-action="retry-dir"]')`);
    await open(`device=phone&theme=light&notes=0&identity=${id}`, '#/error', 390, 1100);
    await check(`${id}: error page shows the apology pose with its words and support code`, `!!document.querySelector('.state.has-mascot img.state-mascot[src$="/sorry.svg"]') && ${mascotOK} && ${textHas('7F3K-21')}`);
    await layout(`${id} phone error page`); await screenshot(`identity-${id}-error-phone-390-light`);
    // The mascot stays out of people's own content: chats, service workspaces, the editor, legal pages and profiles.
    for (const [q, hash, label] of [['role=client','#/thread/c1','chat thread'],['role=client','#/workspace','client workspace'],['role=accountant','#/workspace','accountant workspace'],
      ['role=accountant','#/me/profile','profile editor'],['','#/privacy','privacy page'],['','#/terms','terms page'],['','#/profile/a1','accountant profile']]) {
      await open(`device=desktop&theme=light&notes=0&identity=${id}&${q}`, hash);
      await check(`${id}: no mascot on the ${label}`, noMascot);
      if (label === 'chat thread' || label === 'client workspace') { await layout(`${id} ${label}`); await screenshot(`identity-${id}-${label.replace(' ','-')}-desktop-light`); }
    }
  }
  await writeFile(join(out, 'contrast-identities.json'), JSON.stringify(identityContrast,null,2));
  await open('device=desktop&theme=light&notes=0&identity=kaya');
  await set('#sel-identity', 'kalasag');
  await check('Identity control switches the direction in place', `document.querySelector('#device').dataset.identity==='kalasag' && !!document.querySelector('.hero-mascot img[src*="kalasag/"]')`);
  await set('#sel-identity', 'forest');
  await check('Identity control returns to Paper & Forest, the design before', `document.querySelector('#device').dataset.identity==='forest' && ${noMascot} && !!document.querySelector('.topbar svg.brand-inline') && !!document.querySelector('.hero-art') && !document.querySelector('#sel-palette').disabled`);
  await open('device=desktop&theme=light&notes=0&look=modern&identity=resibo');
  await check('Identity directions do not affect earlier looks', `document.querySelector('#sel-identity').disabled && document.querySelector('#device').dataset.identity==='forest' && ${noMascot}`);

  // F03: private lists, request lifecycle, progress and generated service files.
  await open('device=desktop&notes=0&theme=light', '#/workspace');
  await check('CS05 visitor workspace is private', `${textHas('Sign in to see your workspace')} && !document.querySelector('.work-person')`);
  await open('device=desktop&notes=0&theme=light&role=accountant', '#/workspace');
  await check('CS01 accountant groups three scoped clients', `document.querySelectorAll('.work-person').length===3 && !!document.querySelector('a[href="#/clients/u-maria"]')`);
  await layout('Accountant client list'); await screenshot('clients-desktop-light');
  await set('#sel-work-data','loading'); await check('Workspace loading state', `!!document.querySelector('[aria-busy="true"]')`);
  await set('#sel-work-data','empty'); await check('Workspace empty state', textHas('No clients yet'));
  await set('#sel-work-data','error'); await click('[data-action="ws-retry-load"]');
  await check('Workspace load error retries', `document.querySelectorAll('.work-person').length===3`);
  await route('#/clients/u-maria');
  await check('Client detail shows only scoped services', `${textHas('Bookkeeping')} && !${textHas('Tax advisory')} && !!document.querySelector('[data-action="ws-add-service"]')`);
  await set('[data-scope="client:u-maria"][data-field="service"]','Financial statements'); await click('[data-action="ws-add-service"]'); await delay(100);
  const assignedHash = await js('location.hash');
  await check('Accountant assigns service to an accepted client', `${textHas('Financial statements')} && document.querySelectorAll('.work-tasks li').length===3`);
  await route('#/clients/u-maria'); await click('[data-action="ws-add-service"]'); await delay(100);
  await check('Repeated accountant service assignment reuses workspace', `location.hash===${JSON.stringify(assignedHash)}`);
  await route('#/clients/u-unknown'); await check('Unknown client unavailable', textHas('This workspace is not available'));

  await open('device=desktop&notes=0&theme=light&role=client', '#/workspace');
  await check('CS02 client has two added accountants', `document.querySelectorAll('.work-accountants>section').length===2 && ${textHas('Andrea Villanueva')} && ${textHas('Elaine Navarro')} && !${textHas('Jose Reyes')}`);
  await route('#/profile/a2'); await click('[data-action="ws-save"]'); await route('#/workspace');
  await check('Adding accountant populates private list', `document.querySelectorAll('.work-accountants>section').length===3 && ${textHas('Benjie Ramos')}`);
  await route('#/profile/a2'); await check('Added accountant has no duplicate add control', `!document.querySelector('[data-action="ws-save"]')`);
  await route('#/workspace'); await click('[data-action="ws-unsave"][data-id="a2"]');
  await check('Removing saved entry keeps service work', `document.querySelectorAll('.work-accountants>section').length===2 && !!document.querySelector('a[href="#/work/e1"]')`);
  await route('#/clients/u-maria'); await check('Client cannot open accountant client list', textHas('This workspace is not available'));
  await route('#/request/a1'); await click('[data-action="ws-request"]');
  await check('Request validates selected offered service', textHas('Choose a service offered'));
  await set('[data-scope="request:a1"][data-field="service"]','Tax filing');
  await click('[data-action="ws-request"]'); await delay(150);
  const requestedHash = await js('location.hash');
  await check('CS03 request awaits acceptance without edit controls', `${textHas('Awaiting acceptance')} && !document.querySelector('[data-action="ws-save-tasks"]') && !document.querySelector('[data-action="ws-upload"]')`);
  await route('#/request/a1'); await set('[data-scope="request:a1"][data-field="service"]','Tax filing'); await click('[data-action="ws-request"]'); await delay(100);
  await check('Repeated service request reuses workspace', `location.hash===${JSON.stringify(requestedHash)}`);
  await set('#sel-role','accountant'); await click('[data-action="ws-accept"]');
  await check('Acceptance creates starting checklist', `document.querySelectorAll('.work-tasks li').length===3 && !document.querySelector('[data-action="ws-accept"]')`);
  await set('#sel-role','client'); await check('Client sees accepted read-only checklist', `document.querySelectorAll('.work-tasks li').length===3 && !document.querySelector('[data-bind="work-task"]')`);
  await set('#sel-role','accountant'); await route('#/work/e2'); await click('[data-action="ws-decline"]');
  await check('Decline distinct from active work', `${textHas('Declined')} && !document.querySelector('[data-action="ws-upload"]')`);

  await route('#/work/e1');
  await set('.work-tasks li:nth-child(2) select','Completed'); await set('#sel-work-save','fail'); await click('[data-action="ws-save-tasks"]');
  await check('CS04 failed progress save preserves draft and saved total', `document.querySelector('.work-tasks li:nth-child(2) select').value==='Completed' && ${textHas('1 of 4 tasks complete')} && ${textHas('could not be saved')}`);
  await set('#sel-work-save','ok'); await click('#net-off'); await click('[data-action="ws-save-tasks"]');
  await check('Offline progress never queues', textHas('1 of 4 tasks complete'));
  await click('#net-on'); await click('[data-action="ws-save-tasks"]');
  await check('Saved progress recomputes completed ratio', textHas('2 of 4 tasks complete'));
  await set('[data-scope="e1"][data-field="newTask"]','Confirm final totals','input'); await click('[data-action="ws-add-task"]');
  await check('Adding a task updates denominator', textHas('2 of 5 tasks complete'));
  await set('[data-scope="e1"][data-field="note"]','Synthetic shared progress update.','input');
  await set('#sel-work-save','fail'); await click('[data-action="ws-post-note"]');
  await check('Failed shared note retains text', `document.querySelector('[data-field="note"]').value==='Synthetic shared progress update.'`);
  await set('#sel-work-save','ok'); await click('[data-action="ws-post-note"]');
  await check('Shared note has author and timestamp', `document.querySelector('.work-timeline').textContent.includes('Synthetic shared progress update.') && !!document.querySelector('.work-timeline time[datetime]')`);
  await click('.work-tasks li:first-child input'); await click('[data-action="ws-save-tasks"]');
  await check('Checklist checkbox can reopen a completed task', textHas('1 of 5 tasks complete'));
  await click('.work-tasks li:first-child input'); await click('[data-action="ws-save-tasks"]');
  await check('Checklist checkbox saves completion', textHas('2 of 5 tasks complete'));
  await screenshot('service-accountant-desktop-light');
  await set('#sel-role','client');
  await check('Client sees saved progress and note without write controls', `${textHas('2 of 5 tasks complete')} && ${textHas('Synthetic shared progress update.')} && !document.querySelector('[data-field="note"]') && !document.querySelector('[data-bind="work-task"]')`);
  await set('#sel-role','accountant');

  const fileCount = () => js(`document.querySelectorAll('.work-files>li').length`);
  const initialFiles = await fileCount();
  await set('[data-field="sample"]','oversized'); await click('[data-action="ws-upload"]');
  await check('CS07 oversize rejected', `${textHas('exceeds the proposed 5 MiB limit')} && document.querySelectorAll('.work-files>li').length===${initialFiles}`);
  await set('[data-field="sample"]','unsupported'); await click('[data-action="ws-upload"]');
  await check('Unsupported file type rejected', textHas('sample type is not allowed'));
  await set('[data-field="sample"]','receipts'); await set('[data-field="fileTask"]','2'); await set('#sel-work-upload','fail');
  await click('[data-action="ws-upload"]');
  await check('Upload exposes busy progress and disables repetition', `document.querySelector('[data-action="ws-upload"]').disabled && !!document.querySelector('progress[aria-label="Sample upload progress"]')`);
  await delay(950);
  await check('Upload failure keeps sample/task selection', `${textHas('Sample upload failed')} && document.querySelector('[data-field="sample"]').value==='receipts' && document.querySelector('[data-field="fileTask"]').value==='2' && document.querySelectorAll('.work-files>li').length===${initialFiles}`);
  await js(`document.querySelector('.work-upload').scrollIntoView({block:'center'})`); await screenshot('service-upload-failure');
  await set('#sel-work-upload','ok'); await click('[data-action="ws-upload"]'); await delay(950);
  await check('CS06 retry adds one task-associated file', `document.querySelectorAll('.work-files>li').length===${initialFiles+1} && document.querySelector('.work-files>li:last-child').textContent.includes('Prepare monthly statements')`);
  const addedFile = await js(`document.querySelector('.work-files>li:last-child [data-action="ws-download"]').dataset.file`);
  await set('#sel-role','client');
  await check('Counterpart downloads but cannot remove uploaded file', `!!document.querySelector('[data-action="ws-download"][data-file="${addedFile}"]') && !document.querySelector('[data-action="ws-remove-file"][data-file="${addedFile}"]')`);
  // Intercept only the browser download handoff; inspect generated Blob bytes, no real files.
  await js(`window.__originalObjectURL=URL.createObjectURL;window.__originalAnchorClick=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>{window.__fixtureBlob=b;return window.__originalObjectURL(b)};HTMLAnchorElement.prototype.click=function(){window.__fixtureFilename=this.download;};`);
  await click(`[data-action="ws-download"][data-file="${addedFile}"]`);
  await check('Generated PDF download is a synthetic fixture', `(async()=>window.__fixtureFilename==='receipts-sample.pdf' && window.__fixtureBlob.type==='application/pdf' && (await window.__fixtureBlob.text()).startsWith('%PDF-1.4') && (await window.__fixtureBlob.text()).includes('Demo only'))()`);
  await js(`URL.createObjectURL=window.__originalObjectURL;HTMLAnchorElement.prototype.click=window.__originalAnchorClick;`);
  await set('#sel-role','accountant');
  await click('[data-action="ws-upload"]'); await click('#net-off'); await delay(950);
  await check('Loss of connection during upload preserves file count', `${textHas('Connection lost during upload')} && document.querySelectorAll('.work-files>li').length===${initialFiles+1}`);
  await click('#net-on'); await click('[data-action="ws-upload"]'); await set('#sel-role','client'); await delay(950);
  await check('Account switch prevents late upload insertion', `document.querySelectorAll('.work-files>li').length===${initialFiles+1}`);
  await set('#sel-role','accountant');
  await check('Interrupted uploader gets explicit retry state', textHas('Upload interrupted by an account change'));
  await click(`[data-action="ws-remove-file"][data-file="${addedFile}"]`);
  await check('CS08 document removal requires confirmation', `!!document.querySelector('[data-action="ws-confirm-remove"]')`);
  await click('[data-action="dlg-keep"]'); await check('Cancel removal preserves file', `document.querySelectorAll('.work-files>li').length===${initialFiles+1}`);
  await click(`[data-action="ws-remove-file"][data-file="${addedFile}"]`); await click('[data-action="ws-confirm-remove"]');
  await check('Confirmed own-file removal updates workspace', `document.querySelectorAll('.work-files>li').length===${initialFiles}`);
  await set('#sel-role','newAccountant');
  await check('CS05 unrelated accountant cannot inspect service or files', `${textHas('This workspace is not available')} && !${textHas('monthly-sales.csv')} && !${textHas('Maria Santos')}`);
  await route('#/workspace'); await check('Unrelated accountant has empty scoped list', textHas('No clients yet'));

  for (const [device,width,theme,role] of [['desktop',1440,'light','accountant'],['phone',390,'dark','client'],['phone',320,'light','accountant'],['desktop',700,'dark','client']]) {
    const name=`work-${device}-${width}-${theme}-${role}`;
    await open(`device=${device}&theme=${theme}&role=${role}&notes=0`,'#/workspace',width,1100);
    await layout(name+' list'); await screenshot(name+'-list');
    await route('#/work/e1'); await layout(name+' service'); await screenshot(name+'-service');
    // Sizes are measured once the entrance (BD24) has played: mid-rise a 44 px button reads 43.9999.
    await until(() => js(`!document.getAnimations().some(a => a.animationName === 'tb-rise' && a.playState === 'running')`), 3000);
    if(device==='phone') await check(name+' service touch targets', `[...document.querySelectorAll('.work-panel .btn,.work-field input,.work-field select,.work-field textarea,.work-task-status select,.work-task-name input')].every(e=>e.getBoundingClientRect().height>=44)`);
  }
  // Client details on Account (the user's choice B of 2026-11-25; C05, not in the PRD): view, edit in place, a refused
  // phone, save; the form on a phone; the accountant's page for the client shows them.
  await open('device=desktop&role=client&theme=light&notes=0', '#/me');
  await check('Client details: Account shows Your details with Edit details', `!!document.querySelector('.opt-cd-card [data-action="cd-edit"]')`);
  await click('[data-action="cd-edit"]'); await delay(300);
  await check('Client details: Edit details opens the form in place and moves focus to it', `!!document.querySelector('.opt-cd-card.editing #cd-name') && document.activeElement.id==='cd-h'`);
  await set('#cd-phone', 'call me', 'input'); await click('[data-action="cd-save"]'); await delay(200);
  await check('Client details: a phone with letters is refused', textHas('Enter a phone number using digits, spaces, + or -.'));
  await set('#cd-phone', '+63 900 000 0299', 'input'); await click('[data-action="cd-save"]'); await delay(300);
  await check('Client details: Save shows the new phone on the card', `!document.querySelector('.opt-cd-card.editing') && document.querySelector('.opt-cd-card').textContent.includes('+63 900 000 0299')`);
  await layout('Client details on Account');
  await open('device=phone&role=client&theme=dark&notes=0', '#/me/edit', 390, 900);
  await layout('Client details form on a phone');
  await check('Client details: form touch targets on a phone', `[...document.querySelectorAll('.opt-cd-card input,.opt-cd-card select,.opt-cd-card .btn')].every(e=>e.getBoundingClientRect().height>=44)`);
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/clients/u-maria');
  await check('Client details: the accountant\'s page for Maria shows About Maria', `!!document.querySelector('.opt-about-client')`);
  // My profile: the preview beside the form (the user's choice B of 2026-11-25). The directory card as last saved sits
  // beside the form on wide desktop pages, and in a closed disclosure above the form on phones and narrow desktop pages.
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/me/profile');
  await check('My profile: the directory card sits beside the form', `(() => { const a=document.querySelector('.editor-grid>aside.editor-preview'), f=document.querySelector('.editor-grid>.form');
    return !!a && !!a.querySelector('.card') && getComputedStyle(a).display!=='none' && a.getBoundingClientRect().left>=f.getBoundingClientRect().right && getComputedStyle(document.querySelector('.editor-preview-mini')).display==='none'; })()`);
  await set('#f-city', 'Synthetic Preview City', 'input');
  await check('My profile: the card keeps what was last saved while typing', `!document.querySelector('.editor-preview .card').textContent.includes('Synthetic Preview City')`);
  await click('[data-action="save-profile"]');
  await until(() => js(`!!document.querySelector('.editor-preview .card') && document.querySelector('.editor-preview .card').textContent.includes('Synthetic Preview City')`));
  await check('My profile: Save shows the new city on the card', `document.querySelector('.editor-preview .card').textContent.includes('Synthetic Preview City') && ${textHas('Saved. Your profile is listed in the directory.')}`);
  await layout('My profile with the preview');
  await open('device=desktop&role=accountant&theme=dark&notes=0', '#/me/profile', 700, 1000);
  await check('My profile: on a narrow desktop page the card is a closed disclosure above the form', `(() => { const m=document.querySelector('.editor-preview-mini');
    return getComputedStyle(m).display!=='none' && !m.open && getComputedStyle(document.querySelector('.editor-preview')).display==='none' && m.getBoundingClientRect().bottom<=document.querySelector('.editor-grid').getBoundingClientRect().top; })()`);
  await layout('My profile on a 700 px desktop page');
  await open('device=phone&role=newAccountant&theme=light&notes=0', '#/me/profile', 390, 900);
  await click('.editor-preview-mini summary'); await delay(100);
  await check('My profile: before listing, the phone preview says where the card will appear', `(() => { const m=document.querySelector('.editor-preview-mini');
    return m.open && m.textContent.includes('Not listed yet') && !m.querySelector('.card') && !document.querySelector('.editor-preview') && m.querySelector('summary').getBoundingClientRect().height>=44; })()`);
  await layout('My profile on a phone, not listed');
  await open('device=desktop&role=accountant&theme=light&notes=0&opt=editor-current', '#/me/profile');
  await check('My profile: opt=editor-current shows the one long form without a preview', `!document.querySelector('.editor-preview, .editor-preview-mini') && !!document.querySelector('.single-inner>.form')`);
  // Accountant dashboard options (2026-11-26; archived the same day, kept working): A "Needs you" and B tiles at /dashboard, C an
  // overview on Clients. Since 2026-12-17 (PRD D38, F20) option B is the default; opt=dash-current shows the site before. States: Andrea, busy (Elaine), new (Sam), listed with no clients
  // (Francis) and a failed load; phones at 320 px with 44 px targets.
  const dashTargets = sel => `[...document.querySelectorAll(${JSON.stringify(sel)})].every(e=>e.getBoundingClientRect().height>=44)`;
  const navFirst = `document.querySelector('.railnav a')`;
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/workspace');
  await check('Dashboard: by default (B) Dashboard is first in the rail, and Clients is current on Clients', `${navFirst}.getAttribute('href')==='#/dashboard' && document.querySelector('.railnav a[aria-current="page"]').getAttribute('href')==='#/workspace' && !document.querySelector('.dash-split')`);
  await route('#/dashboard');
  await check('Dashboard: by default /dashboard shows the tiles', `document.querySelectorAll('.dash-tile').length===4`);
  await open('device=desktop&role=accountant&theme=light&notes=0&opt=dash-current', '#/dashboard');
  await check('Dashboard: with opt=dash-current, /dashboard is not a page', textHas('We couldn\'t find that page'));
  await open('device=desktop&role=accountant&theme=light&notes=0&opt=dash-a', '#/dashboard');
  await check('Dashboard A: Dashboard is first in the rail and current', `${navFirst}.getAttribute('href')==='#/dashboard' && ${navFirst}.getAttribute('aria-current')==='page'`);
  await check('Dashboard A: Andrea\'s listing line and four things that need her', `${textHas('Listed in the directory')} && document.querySelectorAll('.dash-needs li').length===4 && !!document.querySelector('.dash-needs [data-action="ws-accept"][data-id="e2"]') && ${textHas('Jose Reyes is waiting for your reply')} && ${textHas('Maria Santos is waiting for your reply')} && ${textHas('Noel B. left 4 stars. No reply yet')}`);
  await click('.dash-needs [data-action="ws-accept"][data-id="e2"]'); await delay(300);
  await check('Dashboard A: an accepted request leaves the list and becomes work in progress', `document.querySelectorAll('.dash-needs li').length===3 && !document.querySelector('[data-action="ws-accept"][data-id="e2"]') && ${textHas('1 service in progress')}`);
  await layout('Dashboard A, desktop');
  await open('device=desktop&role=listedAccountant&theme=dark&notes=0&opt=dash-a', '#/dashboard');
  await check('Dashboard A: listed with no clients is all caught up', `${textHas('You\'re all caught up. Nothing needs you right now. Clients find you in the directory')} && ${textHas('No services yet.')} && !document.querySelector('.dash-needs li')`);
  await layout('Dashboard A, listed with no clients, dark');
  await open('device=phone&role=newAccountant&theme=dark&notes=0&opt=dash-a', '#/dashboard', 320, 900);
  await check('Dashboard A, phone: Dashboard takes the Accountants tab\'s place and is current', `(() => { const t=[...document.querySelectorAll('.tabbar a')]; return t.length===4 && t[0].getAttribute('href')==='#/dashboard' && t[0].getAttribute('aria-current')==='page' && !t.some(a=>a.getAttribute('href')==='#/directory'); })()`);
  await check('Dashboard A, new accountant: creating the profile comes first', `(() => { const li=document.querySelector('.dash-needs li'); return li.textContent.includes('Your listing') && li.textContent.includes('Create your profile') && document.querySelectorAll('.dash-needs li').length===1 && ${textHas('1 of 6 details')}; })()`);
  await check('Dashboard A, phone: 44 px touch targets', dashTargets('.dash .btn, .dash-links a, .tabbar a'));
  await layout('Dashboard A, new accountant, 320 px');
  await open('device=phone&role=busyAccountant&theme=light&notes=0&opt=dash-b', '#/dashboard', 320, 900);
  await check('Dashboard B, busy: the tiles count 3 requests, 3 unread, 2 active services and a 4.0 rating', `(() => { const t=[...document.querySelectorAll('.dash-tile strong')].map(s=>s.textContent); return t.join(',')==='3,3,2,4.0'; })()`);
  await check('Dashboard B, busy: five sections, three requests to answer and two reviews without a reply', `document.querySelectorAll('.dash-section').length===5 && document.querySelectorAll('.dash-requests [data-action="ws-accept"]').length===3 && ${textHas('Carl U., 5 stars')} && ${textHas('Bea R., 3 stars')}`);
  await click('.dash-tile[data-target="dash-rev"]'); await delay(200);
  await check('Dashboard B: a tile moves focus to its section', `document.activeElement && document.activeElement.id==='dash-rev'`);
  await check('Dashboard B, phone: 44 px touch targets', dashTargets('.dash .btn, .dash-links a, .tabbar a, .dash-tile, a.dash-row'));
  await layout('Dashboard B, busy, 320 px');
  await open('device=desktop&role=busyAccountant&theme=dark&notes=0&opt=dash-b', '#/dashboard');
  await check('Dashboard B, desktop: four tiles in one row', `(() => { const t=[...document.querySelectorAll('.dash-tile')].map(e=>Math.round(e.getBoundingClientRect().top)); return t.length===4 && new Set(t).size===1; })()`);
  await layout('Dashboard B, busy, desktop dark');
  await open('device=desktop&role=busyAccountant&theme=light&notes=0&opt=dash-c', '#/workspace');
  await check('Dashboard C: Clients stays current, with no Dashboard item', `!document.querySelector('.railnav a[href="#/dashboard"]') && document.querySelector('.railnav a[aria-current="page"]').getAttribute('href')==='#/workspace'`);
  await check('Dashboard C, busy: eight things need Elaine, beside her listing, services and reviews, then her clients', `document.querySelectorAll('.dash-split .dash-needs li').length===8 && document.querySelectorAll('.dash-side .dash-card').length===3 && !!document.querySelector('#dash-clients + .work-people') && !document.querySelector('.work-stats')`);
  await layout('Dashboard C, busy, desktop');
  await open('device=phone&role=busyAccountant&theme=dark&notes=0&opt=dash-c', '#/workspace', 320, 900);
  await check('Dashboard C, phone: "Needs you" comes first and the tabs are unchanged', `document.querySelector('.dash-needs').getBoundingClientRect().top < document.querySelector('.dash-side').getBoundingClientRect().top && [...document.querySelectorAll('.tabbar a')].some(a=>a.getAttribute('href')==='#/directory') && document.querySelector('.tabbar a[aria-current="page"]').getAttribute('href')==='#/workspace'`);
  await check('Dashboard C, phone: 44 px touch targets', dashTargets('.dash-split .btn, .tabbar a'));
  await layout('Dashboard C, busy, 320 px');
  await open('device=desktop&role=accountant&theme=light&notes=0&opt=dash-a&wsdata=error', '#/dashboard');
  await check('Dashboard: a failed load says so, with Try again', `${textHas('We couldn\'t load your dashboard')} && !!document.querySelector('[data-action="ws-retry-load"]') && !document.querySelector('.dash-needs')`);
  await click('[data-action="ws-retry-load"]'); await delay(200);
  await check('Dashboard: Try again loads the dashboard', `!!document.querySelector('.dash-needs')`);
  await open('device=phone&role=accountant&theme=light&notes=0&opt=dash-c&wsdata=error', '#/workspace', 320, 900);
  await check('Dashboard C: a failed load keeps the Clients page\'s message', textHas('Could not load your workspace'));
  // Page titles on the workspace pages (2026-11-26; proposals, not adopted): one title per page instead of a breadcrumb,
  // a page-type heading, an eyebrow and a second title. The default keeps today's header.
  const h1s = `[...document.querySelectorAll('#app h1')].map(h=>h.textContent.trim())`;
  const crumbs = `[...document.querySelectorAll('#app .crumbs a, #app .heads-trail nav a')].map(a=>a.textContent.trim())`;
  await open('device=desktop&role=accountant&theme=light&notes=0', '#/clients/u-maria');
  await check('Page titles: the default keeps the breadcrumb, "Client services" and the eyebrow', `${h1s}.join()==='Client services' && !!document.querySelector('.work-intro .eyebrow') && ${textHas('Client services')}`);
  await open('device=desktop&role=accountant&theme=light&notes=0&opt=heads-a', '#/workspace');
  await check('Page titles A: Clients has one title, no breadcrumb, eyebrow or slogan', `${h1s}.join()==='Clients' && !document.querySelector('.crumbs, .eyebrow, .work-intro') && !${textHas('A clear view of your client work.')} && !!document.querySelector('.heads-sub')`);
  await route('#/clients/u-maria');
  await check('Page titles A: a client\'s page is titled with the name, under "Clients"', `${h1s}.join()==='Maria Santos' && ${crumbs}.join('/')==='Clients' && document.querySelector('.heads-sub').textContent.includes('Only this client and you')`);
  await route('#/work/e1');
  await check('Page titles A: a service sits under "Clients / Maria Santos", and its sentence says who can see it', `${h1s}.join()==='Bookkeeping' && ${crumbs}.join('/')==='Clients/Maria Santos' && !document.querySelector('.work-intro') && document.querySelector('.heads-sub').textContent==='Only Maria and you can see this work.'`);
  await layout('Page titles A, service, desktop');
  await open('device=desktop&role=client&theme=dark&notes=0&opt=heads-a', '#/request/a1');
  await check('Page titles A: Request a service says its name once', `${h1s}.join()==='Request a service' && [...document.querySelectorAll('#app h1, #app h2')].filter(h=>h.textContent.includes('Request a service')).length===1`);
  await open('device=phone&role=accountant&theme=light&notes=0&opt=heads-a', '#/work/e1', 320, 900);
  await check('Page titles A, phone: the app bar names the service and Back goes to the client', `document.querySelector('#screen-title').textContent==='Bookkeeping' && document.querySelector('.appbar a[aria-label="Back"]').getAttribute('href')==='#/clients/u-maria' && !document.querySelector('.work-intro, .eyebrow')`);
  await layout('Page titles A, service, 320 px');
  await open('device=desktop&role=accountant&theme=dark&notes=0&opt=heads-b', '#/work/e1');
  await check('Page titles B: Back to Maria Santos, the name and a privacy pill in one bar', `(() => { const b=document.querySelector('.heads-bar'); return !!b && b.querySelector('.heads-back').textContent.trim()==='Maria Santos' && b.querySelector('h1').textContent==='Bookkeeping' && b.querySelector('.heads-private').textContent.includes('Private to you and Maria') && !document.querySelector('.heads-sub, .work-intro, .crumbs'); })()`);
  await layout('Page titles B, service, desktop dark');
  await open('device=phone&role=client&theme=dark&notes=0&opt=heads-b', '#/work/e1', 320, 900);
  await check('Page titles B, phone: the pill names the accountant', `document.querySelector('#screen-title').textContent==='Bookkeeping' && document.querySelector('.heads-row .heads-private').textContent.includes('Private to you and Andrea')`);
  await layout('Page titles B, client service, 320 px');
  await open('device=desktop&role=accountant&theme=light&notes=0&opt=heads-c', '#/work/e1');
  await check('Page titles C: "Clients / Maria Santos / Bookkeeping" on one line, the name the h1', `(() => { const t=document.querySelector('.heads-trail'); const tops=[...t.querySelectorAll('nav a, h1')].map(e=>Math.round(e.getBoundingClientRect().bottom)); return ${crumbs}.join('/')==='Clients/Maria Santos' && t.querySelector('h1').textContent==='Bookkeeping' && Math.max(...tops)-Math.min(...tops)<=6; })()`);
  await open('device=phone&role=accountant&theme=light&notes=0&opt=heads-c', '#/work/e1', 320, 900);
  await check('Page titles C, phone: the pages above are 44 px links at the top', `[...document.querySelectorAll('.heads-phone-trail a')].map(a=>a.textContent).join('/')==='Clients/Maria Santos' && [...document.querySelectorAll('.heads-phone-trail a')].every(a=>a.getBoundingClientRect().height>=44)`);
  await layout('Page titles C, service, 320 px');
  // Loading and busy feedback (DESIGN; PRD D29, D33, D34; drawn 2026-12-04): the Response time control at Slow (2 s)
  // and Quick (0.2 s). An indicator waits 300 ms and then stays at least 400 ms; a busy button shows at once.
  const shownBar = `!!document.querySelector('.pagebar[role="status"]')`;
  await open('speed=slow&theme=light&notes=0');
  await check('Slow: the directory skeleton shows once its 300 ms are up', `!!document.querySelector('.skel[aria-busy="true"]:not([data-hidden])')`);
  await until(() => js(`document.querySelectorAll('.results .card').length===6`), 6000);
  await click('[data-action="sort"][data-val="rating"]');
  await check('Slow: a sort shows nothing in its first 300 ms', `!document.querySelector('.pagebar') && !document.querySelector('.results.refreshing')`);
  await delay(450);
  await check('Slow: then the page-move bar runs and the old results dim, the address unchanged', `${shownBar} && !!document.querySelector('.results.refreshing[aria-busy="true"]') && !${address}.includes('sort=')`);
  await screenshot('loading-slow-sort-desktop-light');
  await until(() => js(`!document.querySelector('.pagebar') && ${address}.includes('sort=rating')`), 5000);
  await check('Slow: the sorted results arrive in place, no longer dimmed', `!document.querySelector('.results.refreshing') && document.querySelectorAll('.results .card').length===6`);
  await click('a[href="#/about"]'); await delay(450);
  await check('Slow: a link keeps the old page and its address under the page-move bar', `${shownBar} && !!document.querySelector('.results') && !${address}.includes('about')`);
  await until(() => js(`!document.querySelector('.pagebar') && ${address}.includes('about')`), 5000);
  await layout('Slow: the page after a page move');

  await open('speed=quick&theme=light&notes=0');
  await until(() => js(`document.querySelectorAll('.results .card').length===6`));
  await js(`window.__sawWait=false; new MutationObserver(()=>{ if(document.querySelector('.pagebar, .refreshing, .skel:not([data-hidden])')) window.__sawWait=true; }).observe(document.querySelector('#app'),{childList:true,subtree:true,attributes:true})`);
  await click('[data-action="sort"][data-val="rating"]');
  await until(() => js(`${address}.includes('sort=rating')`), 3000);
  await click('a[href="#/about"]');
  await until(() => js(`${address}.includes('about')`), 3000); await delay(200);
  await check('Quick: answers under 300 ms show no bar, dimming or skeleton', `window.__sawWait===false`);

  await open('speed=slow&role=accountant&theme=light&notes=0', '#/thread/c1');
  await check('Slow: while the chat panel connects, Send and Block are disabled', `!!document.querySelector('[data-action="send"][disabled]') && [...document.querySelectorAll('[data-action="block"]')].every(b=>b.disabled)`);
  await until(() => js(`[...document.querySelectorAll('[data-action="block"]')].every(b=>!b.disabled)`), 5000);
  await click('[data-action="block"]');
  const idleWidth = await js(`document.querySelector('[data-action="block-confirm"]').getBoundingClientRect().width`);
  await click('[data-action="block-confirm"]');
  await screenshot('loading-slow-blocking-desktop-light');
  await check('Slow: Block shows "Blocking…" at once, keeps its width, and both buttons are disabled', `(() => { const b=document.querySelector('[data-action="block-confirm"]'); const k=document.querySelector('[data-action="dlg-keep"]'); return !!b && b.disabled && k.disabled && b.getAttribute('aria-busy')==='true' && b.innerText.trim()==='Blocking…' && Math.abs(b.getBoundingClientRect().width-${idleWidth})<1; })()`);
  await until(() => js(`!!document.querySelector('.footer [data-action="unblock"]')`), 5000);
  await click('.footer [data-action="unblock"]');
  await check('Slow: Unblock shows "Unblocking…" at once and is disabled', `(() => { const b=document.querySelector('.footer [data-action="unblock"]'); return !!b && b.disabled && b.innerText.trim()==='Unblocking…'; })()`);
  await until(() => js(`!!document.querySelector('#composer')`), 5000);
  await route('#/chats'); await until(() => js(`[...document.querySelectorAll('[data-action="block"]')].every(b=>!b.disabled)`), 5000);
  await click('#btn-push'); await delay(450);
  await screenshot('loading-slow-chat-refresh-desktop-light');
  await check('Slow: an incoming message dims the chat list under a refresh bar while it reloads', `!!document.querySelector('.refreshing-wrap[aria-busy="true"] .refreshbar[role="status"]') && !!document.querySelector('.refreshing .convs')`);
  await until(() => js(`!document.querySelector('.refreshing')`), 5000);

  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`PASS: ${results.length} prototype checks; ${version.Browser}`);
} catch (e) {
  errors.push(e.stack || e.message); console.error(e.message); process.exitCode = 1;
  if (ws?.readyState === WebSocket.OPEN) await screenshot('failure').catch(() => {});
} finally {
  const sourceHashes = {};
  for (const file of ['prototypes/index.html','prototypes/taxbuddy.css','prototypes/identity-directions/identity.css','prototypes/service-workspace.js','tools/check_prototype.mjs',
    ...['taxbuddy-logo-light.svg','taxbuddy-logo-dark.svg','taxbuddy-icon.svg','taxbuddy-icon-dark.svg','favicon.svg','apple-touch-icon.png'].map(f=>'prototypes/assets/'+f)]) {
    sourceHashes[file] = createHash('sha256').update(await readFile(join(root,file))).digest('hex');
  }
  await writeFile(join(out, 'results.json'), JSON.stringify({ browser: version?.Browser, node: process.version, observedAt: new Date().toISOString(), sourceHashes, results, errors }, null, 2));
  // Close only the browser started above; the isolated profile never touches real browser data.
  if (ws?.readyState === WebSocket.OPEN) { await cdp('Browser.close').catch(() => {}); ws.close(); }
  if (child.exitCode === null) { await Promise.race([new Promise(r => child.once('exit', r)), delay(3000)]); if (child.exitCode === null) child.kill(); }
  if (!resolve(profile).startsWith(out + sep)) throw new Error('Refusing profile cleanup outside the selected artifact directory');
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(e => console.error('Profile cleanup pending:', e.message));
}
