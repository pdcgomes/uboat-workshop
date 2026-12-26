// Draws the labels of docs/glossary/index.html into copies of its pictures, for the glossary on GitHub. Needs Playwright.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const dir = path.join(__dirname, '../docs/glossary');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 452, height: 900 }, deviceScaleFactor: 2.2 });
  await p.goto('file://' + dir + '/index.html');
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: '.find{position:static!important}' });
  for (const s of await p.$$('.shot')) {
    await s.scrollIntoViewIfNeeded();
    const n = await s.$eval('img', async i => { i.loading = 'eager'; await i.decode(); return i.getAttribute('src').split('/').pop(); });
    await s.screenshot({ path: dir + '/img/labelled/' + n, type: 'jpeg', quality: 88 });
    console.log(n);
  }
  await b.close();
})();
