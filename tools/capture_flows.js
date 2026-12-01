/* Captures every screen of the Flows page from the real prototypes.

     node tools/capture_flows.js            all flows
     node tools/capture_flows.js cashout    only the flow(s) named

   Needs Playwright with Chromium (npm i playwright) and Python with Pillow. For each screen it drives
   the prototype in prototype/*.html to that state, saves website/flows/<flow>/<NN>-<slug>.webp (393 x 852
   pt at 2x, transparent rounded corners), and writes website/flows/flows.json, which tools/build.py
   inlines into website/index.html. The page turns the images into PNGs for Figma in the browser
   (copy, download, or a zip per flow), so only the small WebP is kept in the repo.

   ADD A FEATURE: add one object to FLOWS (a flow is one row on the page), run this script, then
   `python3 tools/build.py`. Nothing in website/index.html needs editing.

   A flow's screens run in order and share one prototype session, so each step builds on the last.
   `scenario` starts a fresh session (one of the prototype's "Start from" chips).
   `do` is a list of actions run before the screenshot:
     ["click", "#id"]   press a control    ["wait", ms]   let it settle    ["js", "code"]   run in the page
     ["until", "expr"]  wait until a JS expression is true (for things that run on their own timer) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'website', 'flows');

// where each prototype lives on the published site (tools/build.py site())
const PROTO_PAGE = { 'cashout-prototype.html': 'prototype', 'onboarding-prototype.html': 'onboarding', 'boost-prototype.html': 'boost', 'survey-prototype.html': 'survey' };

const FLOWS = [
  {
    id: 'cashout', feature: 'Cash out', title: 'Cash out', prototype: 'cashout-prototype.html',
    blurb: 'From the green Cash out button on Home to the money on its way, then the wait for the next round of stars.',
    screens: [
      { name: 'Home', note: 'The Cash out button in the strip shows what is ready to take.', scenario: 'earned', do: [['wait', 1200]] },
      { name: 'Cash-out sheet', note: 'The amount, the fee line and the two ways out.', do: [['click', '#stripCash'], ['wait', 1200]] },
      { name: 'History', note: 'Every payout so far, one tap from the sheet.', do: [['click', '#openHistory'], ['wait', 900]] },
      { name: 'Success', note: 'Money is on the way. Done returns to Home.', do: [['click', '#histBack'], ['wait', 900], ['click', '#cashOut'], ['wait', 4200]] },
      { name: 'Home, paid out', note: 'The strip reads $0.00 until more stars are earned.', do: [['click', '#successDone'], ['wait', 1600]] },
      { name: 'Wait timer', note: 'Reopening the sheet shows when the next stars convert.', do: [['click', '#stripCash'], ['wait', 1200]] }
    ]
  },
  {
    id: 'cashout-states', feature: 'Cash out', title: 'Cash out · other states', prototype: 'cashout-prototype.html',
    blurb: 'What the sheet says when there is nothing to take yet.',
    screens: [
      { name: 'Nothing earned', note: 'Oh no! A way back to the games.', scenario: 'empty', do: [['wait', 1000], ['click', '#stripCash'], ['wait', 1200]] },
      { name: 'Waiting for stars', note: 'Stars are not money yet; a timer says when they convert.', scenario: 'waiting', do: [['wait', 1000], ['click', '#stripCash'], ['wait', 1200]] },
      { name: 'Balance limit', note: 'Cash out is paused until the balance drops under the limit.', scenario: 'limit', do: [['wait', 1000], ['click', '#stripCash'], ['wait', 1200]] }
    ]
  },
  {
    id: 'onboarding', feature: 'Onboarding', title: 'Onboarding · first session', prototype: 'onboarding-prototype.html',
    blurb: "A new player's first minutes: terms, three coach marks, the first task and its welcome reward.",
    screens: [
      { name: 'Terms and conditions', note: 'Shown once, before anything else.', scenario: 'first', do: [['wait', 1800]] },
      { name: 'Trusted by 10M+ users', note: 'Reviews and payout methods, with a way to skip.', do: [['click', '#termsOk'], ['wait', 1300]] },
      { name: 'Coach mark 1', note: 'Collect game coins.', do: [['click', '#trustOk'], ['wait', 1600]] },
      { name: 'Coach mark 2', note: 'Coins turn into money.', do: [['click', '#dim'], ['wait', 1400]] },
      { name: 'Coach mark 3', note: 'Complete tasks to earn big.', do: [['click', '#dim'], ['wait', 1400]] },
      { name: 'First task', note: 'The hand points at the reward to claim.', do: [['click', '#dim'], ['wait', 1400]] },
      { name: 'Welcome reward', note: '+1,000 coins for the first claim.', do: [['click', '#btn0'], ['wait', 1800]] }
    ]
  },
  {
    id: 'onboarding-missions', feature: 'Onboarding', title: 'Onboarding · missions and rewards', prototype: 'onboarding-prototype.html',
    blurb: 'Playing the next tasks, claiming each reward, the missions-complete card and the 2x coins offer.',
    screens: [
      { name: 'Second task', note: 'The next task is lit; the hand points at Go.', scenario: 'progress', do: [['wait', 2200]] },
      { name: 'Task in progress', note: 'The bar fills while the player plays.', do: [['click', '#btn1'], ['wait', 1200]] },
      { name: 'Ready to claim', note: 'The row turns green when the level is won.', do: [['until', "/Claim/.test(document.querySelector('#btn1').textContent)"], ['wait', 600]] },
      { name: 'Third task', note: 'The first level is claimed; Kitchen Ninja is next.', do: [['click', '#btn1'], ['wait', 3200]] },
      { name: 'Last claim', note: 'Kitchen Ninja is done; one tap to claim.', do: [['click', '#btn2'], ['until', "/Claim/.test(document.querySelector('#btn2').textContent)"], ['wait', 600]] },
      { name: 'Missions complete', note: 'Congrats, with a watch-an-ad way to double it.', do: [['click', '#btn2'], ['until', "document.querySelector('#congrats').classList.contains('on')"], ['wait', 1600]] },
      { name: '2x coins offer', note: 'Offered once the bonus has landed.', do: [['click', '#congratsOk'], ['until', "document.querySelector('#boost').classList.contains('on')"], ['wait', 1600]] },
      { name: 'Boost active', note: 'The missions card shows 2x and a 15-minute clock.', do: [['click', '#boostOk'], ['wait', 2600]] }
    ]
  },
  {
    id: 'onboarding-push', feature: 'Onboarding', title: 'Onboarding · returning by notification', prototype: 'onboarding-prototype.html',
    blurb: 'A player who left mid-way comes back from a push notification.',
    screens: [
      { name: 'Push notification', note: 'Progress, in the notification itself.', scenario: 'push', do: [['wait', 2200]] },
      { name: 'Back in the app', note: 'The tap lands on the next task.', do: [['click', '#push'], ['wait', 2600]] }
    ]
  },
  {
    id: 'boost', feature: '2x coins', title: '2x coins', prototype: 'boost-prototype.html',
    blurb: 'Double coins for 24 hours: the offer, an ad to start, the live timer on Home and the progress so far.',
    screens: [
      { name: 'Offer', note: 'A pop-up on open; Start now plays an ad.', scenario: 'first', do: [['wait', 1500]] },
      { name: 'Watching the ad', note: 'A rewarded video starts the boost.', do: [['click', '#popStart'], ['wait', 700]] },
      { name: 'Boost is active', note: 'The pop-up now counts down the 24 hours.', do: [['until', "!document.querySelector('#ad').classList.contains('on')"], ['wait', 1500]] },
      { name: 'Home with the timer', note: 'The banner becomes a live flip timer.', do: [['click', '#popLink'], ['wait', 1400]] },
      { name: 'Progress', note: 'Tapping the banner shows what 2x has earned so far.', do: [['click', '#game'], ['wait', 5200], ['click', '#ev'], ['wait', 1600]] }
    ]
  },
  {
    id: 'boost-states', feature: '2x coins', title: '2x coins · other states', prototype: 'boost-prototype.html',
    blurb: 'Starting with two ads, a boost already running, and the time running out.',
    screens: [
      { name: 'Two ads to start', note: 'The button counts the ads: Start (1/2).', scenario: 'two', do: [['wait', 1500]] },
      { name: 'Boost running', note: 'Home while the 2x clock ticks.', scenario: 'active', do: [['wait', 1400]] },
      { name: 'Time is over', note: 'A summary of what the boost earned.', scenario: 'over', do: [['until', "document.querySelector('#modal').classList.contains('on')"], ['wait', 1800]] }
    ]
  },
  {
    id: 'survey', feature: 'Quick Survey', title: 'Quick Survey', prototype: 'survey-prototype.html',
    blurb: 'The survey card on Home, two questions, and collecting the 1,500 coins.',
    screens: [
      { name: 'Home card', note: 'Answer a few questions, earn 1,500 coins.', scenario: 'home', do: [['wait', 1200]] },
      { name: 'Question 1', note: 'One question at a time, with progress.', do: [['click', '#surveyCard'], ['wait', 1400]] },
      { name: 'Question 2', note: 'Picking an answer moves on by itself; Back is available from here.', do: [['click', '#answers button'], ['wait', 1300]] },
      { name: 'Answer picked', note: 'The last answer turns the button into Collect 1,500.', do: [['click', '#answers button'], ['wait', 800]] },
      { name: 'Coins collected', note: 'The coins fly to the balance and the card closes.', do: [['click', '#go'], ['wait', 3800]] }
    ]
  },
  {
    id: 'survey-states', feature: 'Quick Survey', title: 'Quick Survey · other states', prototype: 'survey-prototype.html',
    blurb: 'A question that takes several answers, and the card once the coins are taken.',
    screens: [
      { name: 'Check all that apply', note: 'Several answers allowed; they show a check.', scenario: 'multi', do: [['wait', 1400], ['click', '#answers button:nth-child(1)'], ['wait', 300], ['click', '#answers button:nth-child(3)'], ['wait', 700]] },
      { name: 'Already collected', note: 'The card is done for today.', scenario: 'done', do: [['wait', 1400]] }
    ]
  }
];

// Chromium gives a PNG; keep it as WebP (about a tenth of the size, alpha intact). Prints "width height".
const TO_WEBP = 'import sys,io;from PIL import Image;im=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA");' +
  'im.save(sys.argv[1],"WEBP",quality=92,method=6);print(im.width,im.height)';

async function run(only) {
  const browser = await chromium.launch();
  const out = fs.existsSync(path.join(OUT, 'flows.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'flows.json'), 'utf8')) : { flows: [] };
  for (const flow of FLOWS) {
    if (only.length && !only.includes(flow.id)) continue;
    const dir = path.join(OUT, flow.id);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const page = await browser.newPage({ viewport: { width: 1300, height: 960 }, deviceScaleFactor: 2 });
    // The prototypes ship as fragments; wrap them the way tools/build.py does for the published site.
    const body = fs.readFileSync(path.join(ROOT, 'prototype', flow.prototype), 'utf8');
    await page.setContent('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>html,body{margin:0}</style></head><body>' + body + '</body></html>', { waitUntil: 'load' });
    await page.addStyleTag({ content: 'html,body,.page{background:transparent!important} .tap,.ring,.toast{display:none!important} .device-wrap{position:fixed!important;left:0!important;top:0!important;margin:0!important}' });
    await page.waitForTimeout(800);
    const screens = [];
    let n = 0;
    for (const s of flow.screens) {
      if (s.scenario) { await page.click(`#scenarios .chip[data-s="${s.scenario}"]`); await page.waitForTimeout(600); }
      for (const [op, a] of s.do || []) {
        if (op === 'click') await page.evaluate(sel => document.querySelector(sel).click(), a);
        else if (op === 'wait') await page.waitForTimeout(a);
        else if (op === 'js') await page.evaluate(a);
        else if (op === 'until') await page.waitForFunction(a, null, { timeout: 15000 });   // a JS expression that turns true
      }
      n++;
      const slug = s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const file = `${String(n).padStart(2, '0')}-${slug}.webp`;
      const png = await (await page.$('#screen')).screenshot({ omitBackground: true });
      const [w, h] = execFileSync('python3', ['-I', '-c', TO_WEBP, path.join(dir, file)], { input: png }).toString().trim().split(' ').map(Number);
      screens.push({ name: s.name, note: s.note || '', img: `flows/${flow.id}/${file}`, w, h });
    }
    await page.close();
    const entry = { id: flow.id, feature: flow.feature, title: flow.title, blurb: flow.blurb, prototype: PROTO_PAGE[flow.prototype], screens };
    const at = out.flows.findIndex(f => f.id === flow.id);
    if (at < 0) out.flows.push(entry); else out.flows[at] = entry;
    console.log(flow.id + ': ' + screens.length + ' screens');
  }
  // keep the order of FLOWS, and drop flows that were removed from it
  out.flows = FLOWS.map(f => out.flows.find(o => o.id === f.id)).filter(Boolean);
  fs.writeFileSync(path.join(OUT, 'flows.json'), JSON.stringify(out, null, 1) + '\n');
  await browser.close();
}
run(process.argv.slice(2)).catch(e => { console.error(e); process.exit(1); });
