// Interactive smoke test + screenshots using puppeteer-core against local Chrome
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = 'http://localhost:8765/';
const OUT = '/tmp/shots';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=430,932'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  const shot = async (name) => { await new Promise(r => setTimeout(r, 250)); await page.screenshot({ path: `${OUT}/${name}.png` }); };
  const results = [];
  const check = (label, cond) => { results.push((cond ? 'PASS ' : 'FAIL ') + label); };

  // 1. home
  await page.goto(BASE + '#/', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.topic');
  const topicCount = await page.$$eval('.topic', els => els.length);
  check('home lists 21 topics (' + topicCount + ')', topicCount === 21);
  const heroText = await page.$eval('.continue', el => el.innerText).catch(() => '');
  check('hero card present', /learning/i.test(heroText));
  await shot('01-home');

  // 2. learn tab
  await page.goto(BASE + '#/t/permissions/learn', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.breakdown');
  const rows = await page.$$eval('.brow', els => els.map(e => e.innerText.replace(/\s+/g, ' ')));
  check('learn breakdown has 3 rows', rows.length >= 3);
  check('breakdown row 1 is 6 Owner', /^6 Owner/.test(rows[0]));
  await shot('02-learn');

  // 3. Q&A
  await page.goto(BASE + '#/t/permissions/qa/0', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.qtext');
  const qText = await page.$eval('.qtext', e => e.innerText);
  check('QA shows chmod 640 question', /chmod 640/.test(qText));
  await page.click('[data-bm^="qa:"]');
  const savedFlag = await page.evaluate(() => JSON.parse(localStorage.getItem('linuxprep.v1')).bookmarks.length);
  check('bookmark saved to localStorage', savedFlag === 1);
  await shot('03-qa');

  // 4. MCQ: answer correctly
  await page.goto(BASE + '#/t/permissions/mcq/0', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.opt');
  const opts = await page.$$eval('.opt', els => els.map(e => e.innerText.replace(/\s+/g, ' ')));
  check('mcq has 4 options', opts.length === 4);
  // option B (index 1) is the correct answer for the first permissions MCQ
  await page.click('.opt:nth-child(2)');
  await page.waitForSelector('.opt.correct');
  const correctCls = await page.$eval('.opt.correct', e => e.innerText.replace(/\s+/g, ' '));
  check('correct option marked after answering', /640/.test(correctCls));
  const explain = await page.$eval('.explain', e => e.innerText);
  check('explanation shown', explain.length > 20);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('linuxprep.v1')).answered);
  check('answer persisted', stored.permissions && stored.permissions['0'] === 1);
  await shot('04-mcq-answered');

  // 5. reload keeps progress
  await page.reload({ waitUntil: 'networkidle2' });
  await page.waitForSelector('.opt.correct');
  check('progress survives reload', true);

  // 6. practice flow
  await page.goto(BASE + '#/practice', { waitUntil: 'networkidle2' });
  await page.waitForSelector('[data-start]');
  await page.click('[data-start]');
  await page.waitForSelector('.opt');
  const p1 = await page.$eval('.mtop', e => e.innerText.replace(/\s+/g, ' '));
  check('practice starts at question 1', /1 \//.test(p1));
  await page.click('.opt:nth-child(1)');
  await page.waitForSelector('.explain');
  await page.click('[data-next]');
  const p2 = await page.$eval('.mtop', e => e.innerText.replace(/\s+/g, ' '));
  check('practice advances to question 2', /^2 \//.test(p2));
  await shot('05-practice');

  // 7. progress page
  await page.goto(BASE + '#/progress', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.statgrid');
  const stats = await page.$eval('.statgrid', e => e.innerText.replace(/\s+/g, ' '));
  check('progress shows answered count', /MCQs answered/.test(stats));
  await shot('06-progress');

  // 8. saved page
  await page.goto(BASE + '#/saved', { waitUntil: 'networkidle2' });
  const savedTxt = await page.$eval('#app', e => e.innerText);
  check('saved list shows bookmarked Q&A', /chmod 640/.test(savedTxt));
  await shot('07-saved');

  // 9. search
  await page.goto(BASE + '#/', { waitUntil: 'networkidle2' });
  await page.click('#searchBtn');
  await page.waitForSelector('#sq');
  await page.type('#sq', 'lvm');
  await page.waitForSelector('.res-item');
  const hits = await page.$$eval('.res-item', els => els.length);
  check('search returns results for lvm (' + hits + ')', hits > 3);
  await shot('08-search');
  await page.click('#closeSearch');

  // 10. dark mode
  await page.click('#themeBtn');
  await page.waitForSelector('.continue');
  const themeAttr = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  check('dark mode toggles', themeAttr === 'dark');
  await shot('09-home-dark');
  await page.goto(BASE + '#/t/networking/learn', { waitUntil: 'networkidle2' });
  await shot('10-learn-dark');

  // 11. every topic renders in all three tabs
  const ids = await page.evaluate(() => window.CONTENT.topics.map(t => t.id));
  let bad = [];
  for (const id of ids) {
    for (const tab of ['learn', 'qa', 'mcq']) {
      await page.goto(BASE + '#/t/' + id + '/' + tab, { waitUntil: 'domcontentloaded' });
      await new Promise(r => setTimeout(r, 60));
      const n = await page.$eval('#app', e => e.innerText.length);
      if (n < 120) bad.push(id + '/' + tab);
    }
  }
  check('all 21 topics x 3 tabs render (' + ids.length + ' topics)', bad.length === 0);
  if (bad.length) results.push('  empty views: ' + bad.join(', '));

  console.log(results.join('\n'));
  console.log('\nJS errors: ' + (errors.length ? '\n' + errors.join('\n') : 'none'));
  fs.writeFileSync('/tmp/shots/results.txt', results.join('\n') + '\nJS errors: ' + (errors.length ? errors.join('; ') : 'none') + '\n');
  await browser.close();
})().catch(e => { console.error('TEST CRASH:', e.message); process.exit(1); });
