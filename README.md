# BestPlay design system and prototypes

Design system and clickable prototype for the cash-out flow, rebuilt from the Figma page "Cashout Button Rework" with iOS fixes.

| Folder | What's in it |
|---|---|
| `prototype/cashout-prototype.html` | Clickable iPhone prototype of the flow. Open it in a browser; all art is embedded. |
| `prototype/onboarding-prototype.html` | Clickable prototype of the onboarding missions: coach marks, the welcome reward, coins flying to the balance, and the missions-complete card. Press Play to watch it run by itself; press Pause to tap through it yourself. |
| `prototype/boost-prototype.html` | Clickable prototype of the 2x coins boost: the offer pop-up, the home banner with a live timer, progress and the time-over summary. |
| `prototype/survey-prototype.html` | Clickable prototype of the Quick Survey, built from the Figma page "Survey System": the card on Home, two questions, the check-all-that-apply variation and collecting the 1,500 coins. |
| `prototype/referral-prototype.html` | Clickable prototype of the referral program, built from the Figma page "Referral Program v2": the $20 invite banner on Home, the invite hub with a code to copy and share, redeeming a friend's code (with every error state), the welcome bonus, My referrals, the Friend Pass with claiming and the cash landing in the balance. The buttons beside the phone move time forward and add friends. |
| `design-system/` | Tokens (`tokens.json`, `tokens.css`), the rules (`README.md`), component previews and guidelines (`components/`), and `DesignTokens.swift` for the app. |
| `figma/variables-ledger.json` | IDs of the Cashout variable collections, modes and variables created in the Figma file. |
| `tools/` | Sources (`tools/src/`), art (`tools/assets/`) and the build (`tools/build.py`) that generates the files above. |
| `website/index.html` | The website's home page: the green BestPlay Design System page, with Overview, Flows, Prototypes, Motion and Writing pages. Flows draws one row per flow from `website/flows/flows.json`, with each screen's image next to it. The Components and Foundations pages are still in the file, parked: they are not in the `TAB` list in the page's script, so they have no tab and never show. Add them back to `TAB` to bring them back. The prototypes run inside their Prototypes page. On a phone this page is replaced by a much simpler one: see [On a phone](#on-a-phone). |
| `website/flows/` | The Flows page's screens: one folder per flow of `<NN>-<name>.webp` images (393 × 852 pt at 2x, transparent corners) and `flows.json`. Written by `tools/capture_flows.js`. |
| `tools/capture_flows.js` | Drives the five prototypes to each screen and saves it to `website/flows/`. The list of flows is at the top of the file. |

## Website (GitHub Pages)

Live at **https://natalivm.github.io/design-system/** once Pages is turned on.

1. In the repo on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Merge into `main`. The workflow in `.github/workflows/pages.yml` first checks that the committed generated files match their sources (`python3 tools/build.py --check`), then writes the site to `dist/` and deploys it. You can also run it by hand from the **Actions** tab.

Run it locally:

```bash
python3 tools/build.py --site
```

```bash
python3 -m http.server 4177 --directory dist
```

Then open http://localhost:4177/.

## On a phone

On a phone (a touch device up to 640 px wide) the site is one list of the prototypes. Each has **Auto**, which plays it by itself, and **Manual**, which you tap through. It opens full screen with a **Back** bar (Escape works too). The pages, navigation, theme switch and Figma link are hidden. Tablets and desktops get the full site, and so does any mouse-driven window however narrow or zoomed in, so zooming loses nothing. To try the phone version on a desktop, turn on touch emulation in the browser's device toolbar.

It is portrait only. The prototypes are portrait iPhone screens, so there is no landscape layout: held sideways, a touch phone shows a "Turn your phone upright" screen instead of the list or the prototype.

- The list is drawn from the five `.proto-sec` sections of the Prototypes page (heading, description, frame `src`), so a new prototype added there shows up on the phone too. Nothing to add by hand. A section can give the phone a shorter sentence in `data-phone-desc` where the phone reaches less than the page does: Referral does, because only its invite flow is reachable without the desktop side panel.
- Auto and Manual are links to `#<page>/auto` and `#<page>/manual` (for example `/#boost/auto`), so the browser's Back works and a link opens straight onto one. On a bigger screen the same link goes to that prototype's own page (`/#boost`). The prototype loads only when picked, in any browser that lazy-loads frames (all current ones; iOS before 16.4 still fetches the five hidden desktop frames). The phone script handles these hashes itself and stops the page's own router from also reacting to them: that router scrolls to the top on every hash change, which would drag the list up behind the player.
- The prototype is opened as `prototype/<file>?play=auto` or `?play=manual`. `tools/src/kit.js` reads it and shows only the phone screen, without the scenario panel, Play/Pause/Reset or the bezel. Auto starts itself after the page loads; touching the screen or pressing a key stops it (even in the first moments, before it has started), so you can take over.
- Auto plays each prototype's first scenario (what Play does from a fresh load on desktop). The other scenarios, "Make it happen" and "Try a code" controls are desktop-only.
- The screen has square corners and fills the window edge to edge. Rounded, Chrome painted black into the corners: its rounded clip fails inside some raster tiles, at the window's bottom edge and, even with a margin, at 3x pixel density (most phones).
- The condition (a touch screen up to 640 px wide, or one held sideways) is written twice, as a media query in the styles and as `PHONE` in the script after the page; change both together. A touch phone held sideways matches it too, so it never gets the desktop site; the turn-upright screen is CSS only.

## Flows

The Flows page shows every screen of the prototypes, one row per flow, in order, like the flow pages in Figma. Each screen has a **Copy** button (a PNG on the clipboard: paste it into Figma), a **PNG** button, and each flow has **Download PNGs**, a zip named `01 Home.png`, `02 Cash-out sheet.png`, … so the layers arrive named and in order. The PNGs are made in the browser from the small WebP files, so the repo does not carry them.

To add a feature's flow, or change a screen, edit the `FLOWS` list at the top of `tools/capture_flows.js`: each flow is a prototype, a title, and its screens, where each screen is the actions that get the prototype there. Then:

```bash
npm i playwright   # once, in any folder; also needs Python with Pillow
```

```bash
node tools/capture_flows.js
```

```bash
python3 tools/build.py
```

Pass flow ids to capture only those (`node tools/capture_flows.js boost`). The page itself needs no change: it draws whatever is in `flows.json`.

## Live pages

- Design system: https://claude.ai/artifact/EhRwk5AimHab4UGYPqVcXM
- Prototype: https://claude.ai/artifact/VvYMocJkwSThXjzx56k6Un

Both pages are private until shared from their Share menu.

## Figma

- Source page: https://www.figma.com/design/xx3Wl01iiG5MWSoqtC0vz8/test?node-id=16671-42948
- The page "BestPlay Design System" in the same file holds the variables, text styles and components.

## Syncing from Figma

Figma is the source of truth for colours, spacing, radii, sizes and text styles (the `Cashout/*` variables and text styles on the "BestPlay Design System" page). After changing them in Figma, ask Claude to "sync from Figma". It will:

1. Run `tools/figma_snapshot.js` in the Figma file and save the result as `figma/snapshot.json`.
2. Run `python3 tools/figma_sync.py figma/snapshot.json` to list what differs, then the same with `--apply` to write it.

`--apply` updates `tokens.json`, `tokens.css`, `DesignTokens.swift` and the website, replaces old colour values in the prototype and component sources, and rebuilds everything. It reports what it cannot place on its own: a colour value still shared by another token, and sizes or font sizes the prototypes hard-code. Changes to how a component is laid out in Figma are applied by hand.

Add `--site` to also write the published site to `dist/`.

## Rebuilding

Edit the sources, never the generated files, then run:

```bash
python3 tools/build.py
```

| Source | Generated |
|---|---|
| `design-system/tokens.json` | `design-system/tokens.css` |
| `tools/src/bundle.src.js` and `tools/assets/icons/` | `design-system/components/bundle.js` |
| `tools/src/onboarding-components.src.js` and `tools/src/components.css` | `design-system/components/onboarding.js` and `.css` |
| `tools/src/proto.html`, `onboarding.html`, `boost.html`, `survey.html`, `referral.html` and `tools/assets/` | `prototype/*.html` |
| `tools/src/popup.css` | copied into the onboarding, 2x coins and referral prototypes and into `onboarding.css` |
| `tools/src/kit.js` | copied into all five prototypes: autoplay, the tap marker, coin flights, overlays, fitting the phone to the window, and the phone mode (`?play=auto` or `?play=manual`) |
| `design-system/DesignTokens.swift` | the SwiftTokens and Typography previews |
| all of the above | the blocks between `/* @gen … */` and `/* @end … */` in `website/index.html` |

`python3 tools/build.py --check` rebuilds and fails if a committed file changed; CI runs it on every push.
