/* Captures every screen of the Flows page from the real prototypes.

     node tools/capture_flows.js            all flows
     node tools/capture_flows.js cashout    only the flow(s) named

   Needs Playwright with Chromium (npm i playwright) and Python with Pillow. For each screen it drives
   the prototype in prototype/*.html to that state, saves website/flows/<flow>/<NN>-<slug>.webp (393 x 852
   pt at 2x, transparent rounded corners), and writes website/flows/flows.json, which tools/build.py
   inlines into website/index.html. The page turns the images into PNGs for Figma in the browser
   (copy, download, or a zip per flow), so only the small WebP is kept in the repo. A flow is replaced only when
   all its screens were captured: if a step fails, the flow keeps its previous images and entry and the script
   exits 1; an unknown flow id lists the known ones and exits 2.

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
const PROTO_PAGE = { 'cashout-prototype.html': 'prototype', 'onboarding-prototype.html': 'onboarding', 'boost-prototype.html': 'boost', 'survey-prototype.html': 'survey', 'referral-prototype.html': 'referral' };


// typing into the redeem box, the way a player does
const TYPE = c => ['js', `(function(){var i=document.querySelector('#code');i.value='${c}';i.dispatchEvent(new Event('input'));})()`];
const SIM = a => ['click', `.sim[data-a="${a}"]`];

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
  },
  {
    id: 'referral', feature: 'Referral', title: 'Referral · invite a friend', prototype: 'referral-prototype.html',
    blurb: 'The $20 banner on Home, the invite hub with your code, the share sheet, and a friend joining.',
    screens: [
      { name: 'Home', note: 'The banner states the reward: $20 per friend, paid in cash as they play.', scenario: 'invite', do: [['wait', 1400]] },
      { name: 'Invite hub', note: 'Your code, tap to copy; friends get up to 2,000,000 coins.', do: [['click', '#bn'], ['wait', 1000]] },
      { name: 'Share sheet', note: 'A ready-made message with a deep link.', do: [['click', '#cta'], ['wait', 900]] },
      { name: 'My referrals, empty', note: 'No friend yet: a nudge to share.', do: [['click', '#shareClose'], ['wait', 500], ['click', '#tabRefs'], ['wait', 800]] },
      { name: 'A friend joins', note: 'Friends are numbered, no usernames. 25K coins arrive at once.', do: [SIM('join'), ['wait', 900]] },
      { name: 'Home, friends playing', note: 'Once friends play, the banner reports what they earned.', do: [['click', '[data-a="back"]'], ['wait', 1000]] }
    ]
  },
  {
    id: 'referral-claim', feature: 'Referral', title: 'Referral · claim a reward', prototype: 'referral-prototype.html',
    blurb: 'A friend reaches a milestone: the banner, the Friend Pass, the recap, and the cash landing in the balance.',
    screens: [
      { name: 'Home, reward ready', note: 'The banner turns green: Claim $0.50, with a red badge.', scenario: 'reward', do: [['wait', 1400]] },
      { name: 'My referrals', note: 'Cash and coins earned; the friend shows a Claim pill and a 7-step bar.', do: [['click', '#bn'], ['wait', 1000]] },
      { name: 'Friend Pass', note: 'What the friend earned since joining, and the 7 rewards.', do: [['click', '#friend1'], ['wait', 1000]] },
      { name: 'Milestone reached', note: 'A recap, with the next reward.', do: [['click', '#claim2'], ['wait', 1300]] },
      { name: 'Cash lands', note: 'Banknotes fly into the cash balance: $99.99 to $100.49.', do: [['click', '#recapGo'], ['wait', 4200]] },
      { name: 'Friend Pass, claimed', note: 'The row is checked; the next target is in view.', do: [['click', '#cf'], ['wait', 900]] },
      { name: 'Push notification', note: 'A later milestone arrives as a push, which opens the Friend Pass.', do: [SIM('week'), ['wait', 1200]] }
    ]
  },
  {
    id: 'referral-friends', feature: 'Referral', title: 'Referral · many friends', prototype: 'referral-prototype.html',
    blurb: 'Five friends in different states, and a Friend Pass for the done and the inactive ones.',
    screens: [
      { name: 'My referrals, many', note: 'Ready to claim first, then in progress, done, and inactive last.', scenario: 'many', do: [['click', '#bn'], ['wait', 1200]] },
      { name: 'Friend Pass, all 7 done', note: 'The pass becomes a summary: $20 earned.', do: [['click', '#friend4'], ['wait', 1000]] },
      { name: 'Friend Pass, inactive', note: 'An inactive friend keeps their progress; nothing to claim.', do: [['click', '[data-a="back"]'], ['wait', 600], ['click', '#friend5'], ['wait', 1000]] },
      { name: 'Friend Pass, in progress', note: 'Nothing to claim yet: the bar shows how far to the next target.', do: [['click', '[data-a="back"]'], ['wait', 600], ['click', '#friend3'], ['wait', 1000]] },
      { name: 'A streak breaks', note: 'The streak targets start again from day 1.', do: [SIM('break'), ['js', "document.querySelector('#passScroll').scrollTop = 330"], ['wait', 900]] },
      { name: 'How it works', note: 'One code per player, only money earned after joining counts, streaks.', do: [['click', '[data-a="info"]'], ['wait', 900]] }
    ]
  },
  {
    id: 'referral-welcome', feature: 'Referral', title: 'Referral · the invited friend', prototype: 'referral-prototype.html',
    blurb: 'A friend shared a code: redeem it, get 200K coins, then open 7 coin gifts as you play.',
    screens: [
      { name: 'Got an invite code?', note: 'The redeem box sits under your own code.', scenario: 'redeem', do: [['wait', 1500]] },
      { name: 'Opened from a link', note: 'From an invite link the code is already filled in; the player still taps Redeem.', scenario: 'link', do: [['wait', 1500]] },
      { name: 'Wrong code', note: 'One inline error per case: unknown, your own, too old, no connection.', scenario: 'redeem', do: [['wait', 800], TYPE('ZZZZ-0000'), ['click', '#redeemBtn'], ['wait', 1600]] },
      { name: 'Your own code', note: 'It is not allowed to use your own code.', do: [TYPE('7K2Q-X9PM'), ['click', '#redeemBtn'], ['wait', 1600]] },
      { name: 'Account too old', note: 'Not eligible: the rule is still to be set, so "too old" stands in.', do: [TYPE('OLD1-0000'), ['click', '#redeemBtn'], ['wait', 1600]] },
      { name: 'No connection', note: 'The code stays in the box so it can be tried again.', do: [TYPE('NET0-0000'), ['click', '#redeemBtn'], ['wait', 1600]] },
      { name: 'Code accepted', note: '200K coins land on a clean screen and fly to the balance.', do: [TYPE('R4XB-82TN'), ['click', '#redeemBtn'], ['until', "!document.querySelector('#wonGo').disabled"], ['wait', 600]] },
      { name: 'Your rewards', note: 'The redeem box is replaced by a 2/7 card.', do: [['click', '#wonGo'], ['wait', 1000]] },
      { name: 'Another invite link', note: 'Only one code per player, so a second link says why it cannot be used.', do: [['click', '.sim[data-a="link2"]'], ['wait', 1000]] },
      { name: 'Welcome bonus', note: 'Seven coin gifts, 2,000,000 in all, and what you earned since joining.', do: [['click', '#myRewards'], ['wait', 1000]] },
      { name: 'A gift is ready', note: 'Reaching a target lights the row with a Claim button.', do: [SIM('week'), ['wait', 900]] },
      { name: 'Gift claimed', note: 'Coins fly to the balance, up in the header.', do: [['click', '#claim2'], ['wait', 3200]] },
      { name: 'Home, welcome bonus', note: 'The banner shows how many gifts are claimed.', do: [['click', '#playNow'], ['wait', 1400]] }
    ]
  },
  {
    id: 'referral-welcome-done', feature: 'Referral', title: 'Referral · all 7 gifts claimed', prototype: 'referral-prototype.html',
    blurb: 'The end of the welcome bonus: every gift claimed, and Home goes back to the invite banner.',
    screens: [
      { name: 'Gifts ready', note: 'Five weeks in, every dollar target and streak is reached.', scenario: 'welcome', do: [['click', '#bn'], ['wait', 800], ['click', '#myRewards'], ['wait', 900], SIM('week'), SIM('week'), SIM('week'), SIM('week'), SIM('week'), ['js', "document.querySelector('#welScroll').scrollTop = 120"], ['wait', 1000]] },
      { name: 'All 7 claimed', note: 'The card says so; 2,000,000 coins are in the balance.', do: [['click', '#claim2'], ['wait', 3300], ['click', '#claim3'], ['wait', 3300], ['click', '#claim4'], ['wait', 3300], ['click', '#claim5'], ['wait', 3300], ['click', '#claim6'], ['wait', 3300], ['js', "document.querySelector('#welScroll').scrollTop = 0"], ['wait', 900]] },
      { name: 'Home, invite banner again', note: 'With nothing left to claim, the banner invites friends again.', do: [['click', '#playNow'], ['wait', 1400]] }
    ]
  }
];

// Chromium gives a PNG; keep it as WebP (about a tenth of the size, alpha intact). Prints "width height".
const TO_WEBP = 'import sys,io;from PIL import Image;im=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA");' +
  'im.save(sys.argv[1],"WEBP",quality=92,method=6);print(im.width,im.height)';

async function run(only) {
  const unknown = only.filter(id => !FLOWS.some(f => f.id === id));
  if (unknown.length) {   // a typo must not look like a run that worked and captured nothing
    console.error('Unknown flow: ' + unknown.join(', ') + '\nKnown flows: ' + FLOWS.map(f => f.id).join(', '));
    process.exit(2);
  }
  const browser = await chromium.launch();
  const out = fs.existsSync(path.join(OUT, 'flows.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'flows.json'), 'utf8')) : { flows: [] };
  const failed = [];
  for (const flow of FLOWS) {
    if (only.length && !only.includes(flow.id)) continue;
    // Capture into a scratch folder and put it in place only when every screen of the flow has worked: a step that times
    // out must not leave this flow's images deleted while flows.json still lists them. A flow that fails keeps its old ones.
    const dir = path.join(OUT, flow.id), tmp = path.join(OUT, '.' + flow.id + '.new');
    fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
    let page, step = 'loading the prototype';
    try {
      page = await browser.newPage({ viewport: { width: 1300, height: 960 }, deviceScaleFactor: 2 });
      // prototype/*.html are complete pages (tools/build.py wraps them), so they load as they are.
      await page.setContent(fs.readFileSync(path.join(ROOT, 'prototype', flow.prototype), 'utf8'), { waitUntil: 'load' });
      // The phone's bezel and its shadows sit behind the screen's rounded corners: left on, they fill the corners with a dark ring.
      await page.addStyleTag({ content: 'html,body,.page{background:transparent!important} .tap,.ring,.toast{display:none!important} .device-wrap{position:fixed!important;left:0!important;top:0!important;margin:0!important} .device{background:transparent!important;box-shadow:none!important}' });
      await page.waitForTimeout(800);
      const screens = [];
      let n = 0;
      for (const s of flow.screens) {
        step = `"${s.name}"`;
        if (s.scenario) { await page.click(`#scenarios .chip[data-s="${s.scenario}"]`); await page.waitForTimeout(600); }
        for (const [op, a] of s.do || []) {
          step = `"${s.name}", ${op} ${String(a).slice(0, 70)}`;
          if (op === 'click') await page.evaluate(sel => document.querySelector(sel).click(), a);
          else if (op === 'wait') await page.waitForTimeout(a);
          else if (op === 'js') await page.evaluate(a);
          else if (op === 'until') await page.waitForFunction(a, null, { timeout: 15000 });   // a JS expression that turns true
        }
        n++;
        const slug = s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const file = `${String(n).padStart(2, '0')}-${slug}.webp`;
        step = `"${s.name}", screenshot`;
        const png = await (await page.$('#screen')).screenshot({ omitBackground: true });
        const [w, h] = execFileSync('python3', ['-I', '-c', TO_WEBP, path.join(tmp, file)], { input: png }).toString().trim().split(' ').map(Number);
        screens.push({ name: s.name, note: s.note || '', img: `flows/${flow.id}/${file}`, w, h });
      }
      fs.rmSync(dir, { recursive: true, force: true }); fs.renameSync(tmp, dir);
      const entry = { id: flow.id, feature: flow.feature, title: flow.title, blurb: flow.blurb, prototype: PROTO_PAGE[flow.prototype], screens };
      const at = out.flows.findIndex(f => f.id === flow.id);
      if (at < 0) out.flows.push(entry); else out.flows[at] = entry;
      console.log(flow.id + ': ' + screens.length + ' screens');
    } catch (e) {
      failed.push(flow.id);
      console.error(flow.id + ': FAILED at ' + step + ': ' + String(e.message).split('\n')[0] + '\n  kept its previous images and flows.json entry');
    } finally {
      if (page) await page.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  // keep the order of FLOWS, and drop flows that were removed from it
  out.flows = FLOWS.map(f => out.flows.find(o => o.id === f.id)).filter(Boolean);
  fs.writeFileSync(path.join(OUT, 'flows.json'), JSON.stringify(out, null, 1) + '\n');
  await browser.close();
  if (failed.length) { console.error('Failed: ' + failed.join(', ')); process.exitCode = 1; }
}
run(process.argv.slice(2)).catch(e => { console.error(e); process.exit(1); });
