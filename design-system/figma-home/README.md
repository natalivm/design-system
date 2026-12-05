# The Home, Events, the Leaderboard, the Treasure Trove, Tasks and the Money Safe in Figma, and how they are kept in step with the app

The Home, Events and the Leaderboard exist in Figma as **components**, and the screens are built from them, so a change to their text or colours can be picked up without comparing whole frames. The components are cut the way the app's code is: one Figma component per piece of code that draws it (the table below), and a piece the app shares is one component in Figma too.

- **Components:** file "test" (`xx3Wl01iiG5MWSoqtC0vz8`), page **home** (`31477:3594`): section **Home components** (node `31505:1610`) section **Events and Leaderboard components** (node `31669:2533`) section **Events, Treasure Trove, Tasks and Money Safe components** (node `31712:2405`) section **Onboarding components** (node `31830:5441`) and section **Roulette components** (node `31950:617`). The designer works there.
- **The screens:** section **Home screen** (node `31518:1860`) has two frames made only of instances of those components, at the positions of the original design: **Home screen** (`31518:1861`, the first screen with the phone chrome) and **Home screen - full length** (`31681:2098`, the whole scroll). Section **Events and Leaderboard screens** (node `31671:2611`) has **Events screen** (`31671:2612`) and **Leaderboard screen** (`31671:2842`): the designer's frames (`31658:115411`, `31658:115671`, left where they were) with every piece replaced by an instance (the header pictures stay pictures). The Leaderboard frame draws the design's sample (rows 1 to 16, your card pinned over the tabs); the scrolling list of the top 25 with your row in it, and the card going while your row is in sight, are the app's only (`app/src/screens/leaders.js`). The designer's loose "20" and rank badge between rows 5 and 6 are hidden, not deleted. They all follow the components by themselves.
- **Shared, as in the app:** the **Tab bar** is one component set for the three screens (`Current` = Home, Events or Leaderboard, like `on` in `TabBar`). **Events/Card** is drawn from the designer's frame "new events": August is the Treasure Trove card, July the Lucky Draw. **Trove/Game card** uses the Home's game pictures (the app's `GAMES`), as the app does.
- **The newer screens:** section **Events, Treasure Trove, Tasks and Money Safe screens** (node `31712:2566`): **Events screen** (`31714:4484`, which replaces the earlier `31671:2612`), **Treasure Trove screen** (`31712:2758`) and **Treasure Trove - full length** (`31712:2567`), **Tasks - 1 of 5 done (the design)** to **Tasks - all done** and **Money Safe - 5 of 10 (the design)** to **Money Safe - 10 of 10, ready**: every state PLAY leads to in the app. They are made only of instances; the designer's frames they came from ("new events", "treasure trove", "tasks", "money safe" and the three loose game cards) are deleted.
- **The onboarding:** the flow's 25 states are frames in a row on the page under the section **Onboarding components** (y 13661, from `I1 · 1, 2, 3 (one)` 31803:12823 to `A3 · 2x offer with no video ready, scrolled` 31920:111952), each named by its state as in `design-system/onboarding-flow.json`: `I1` to `T9` (the third task's Claimed! is not a frame: it is Task 2's again), `D1 · Mission complete` to `D8 · 2x coins on, scrolled`, then `A1` to `A3` for no video ready. The double offers are frames of their own: `T6 · Double coins offer` (after Task 2's video), `D3 · Double coins offer, bonus` (after Mission complete's) and `D6 · Double time offer` (after the 2x offer's), each the frame before it with an `Onboarding/Double offer` instance over it. They are the designer's frames rebuilt from instances of the Onboarding components on a Home screen instance (the 1, 2, 3 keeps its three frames, one per dot); the coach line, the intro and the 1, 2, 3 card sit where the app puts them, around the card. In the coach frames (the three `I1`, `I2 · First task` and `T2 · Task 2`) the Home is scrolled 149 px, as the app scrolls it, so the tasks card is in the middle of the frame: these steps need not be where the card rests. The Home's scrolling parts are in a clipping frame, **Home scroll**, from y 377 (where the app's scroll area starts, under the top strip) to the bottom; the top strip, the tab bar, the dim and the coach parts stay over it.
- **The Cash Roulette:** page **Home - Roulette** (`31920:115768`), section **Roulette screens** (node `31955:867`): **Roulette · Spin by video · 3/10**, **Free spin · 4/10**, **Spinning**, **None done · 0/10** and **All done · 10/10** (the progress of the Super Spin: none, a few, all done), each over the Home (its components, as on the Home screen) and Roulette/Dim. They are the designer's "Chash Roulette main v1" (the new design) with the states of R1 · Spin by video, R2 · Free spin and R3 · Spinning brought into it, made only of instances; the designer's frames are left where they were. The wheel is no longer one picture: **Roulette/Wheel** is ten **Roulette/Section** instances (each a **Roulette/Wedge** and its prize) turned 36 degrees apart around **Roulette/Hub**, under **Roulette/Rim** (the gold ring, its glow and 14 **Roulette/Light**) and **Roulette/Pin**, so the app can turn the disc alone. The tagline under the wheel is gone; the Super Spin bar and SPINS AVAILABLE are there instead.
- **Colours:** one shared collection, **Palette** (84 colours: white, black, families `grey`, `navy`, `blue`, `cyan`, `teal`, `green`, `yellow`, `amber`, `orange`, `red`, `pink`, `purple` in steps from light 50 to dark 900, and `alpha/<colour> N%` for the see-through ones). Near-duplicates were merged into one, so choose from these; a colour is added only when a new feature's new state needs one the palette does not have. Every layer wears a palette colour directly: there are no screen colour sets any more (the semantic collections **Home/Color**, **Events and Leaderboard/Color** and **Trove, Tasks and Money Safe/Color** were removed on purpose). Each variable's *code syntax* is its CSS custom property, `blue/550` is `--p-blue-550` (all of them in `app/palette.css`), and the app's stylesheets write it the same way: a layer filled with `blue/550` is `var(--p-blue-550)` (`app/home.css`, `app/events.css`, `app/leaders.css`, `app/trove.css`, `app/tasks.css`, `app/onboarding.css`, `app/roulette.css`). A custom property for a colour is only a setting that changes: `--s-band`, the band's colour, which each screen with a band sets, or a leaderboard row's `--bg` and `--edge` by kind.
- **Type:** every text layer has a text style of the library. The styles are named font / weight / size (Figma pixels, the screens are 1080 wide), not by feature, and there are fifteen: **`Jakarta/Medium/28, 36, 42, 48`** for running text; **`Jakarta/Bold/36, 48, 52, 60, 72, 100`** for titles and emphasis; **`Baloo/Regular/52, 60, 72, 100`** (titles, the coin's "c", the reward numbers); **`Pixelify/Bold/28`**. Plus Jakarta Sans has two weights only, Medium and Bold: no Regular, SemiBold, ExtraBold or italic, and no Medium above 48 or Bold below 36. A bold run inside a running sentence takes a Bold size too (in a Medium 42 line it is Bold 36). Line height auto, no letter spacing. The app writes the same numbers (`--fs` in the markup, `font-size` in the CSS). A new text takes the nearest size of its weight, never a size in between. The event titles ("Win $4,000 Prize" on the Home event banner and the August card, "Lucky Draw") are on the Baloo styles, drawn as pictures in the app. The QUARTZO font is gone: Baloo replaced it everywhere in the file ("50,000" on the ad and "The $4,000 Treasure Trove" on the Trove header are on `Baloo/Regular/100`, `/72` and `/52`, pictures in the app); `check` fails on a text in QUARTZO.
- **Words:** each component has TEXT properties (the instance panel) for what changes: `Balance`, `Chip time`, `Card title`, `Title`, `Count`, `Month`, `When`, `Rank`, `Name`, `Score`, and so on.

## The components

| Component | In the app |
|---|---|
| `Home/Top strip` (`Zero`: the grey Cash out button at $0.00, nothing to cash out) | `TopStrip()` (`zero`), `app/src/screens/home-cards.js` (the Home's header, and the still copy the referral's "cash lands" popup shows); `.hm-head`, `.hm-strip`, `.hm-cash`, `.hm-cash.zero` (in `app/cashout.css`) |
| `Home/Event banner` | `Banner()`, `app/src/screens/home-cards.js`; `.hm-banner` (the title is text, `.prize`; the clock is `ClockIcon`), the box hops (`.box-hop` in `app/trove.css`) |
| `Trove/Emerald bar` (`Count`) | `EmeraldBar()` in `app/src/ui/emerald-bar.js`, on the Home event banner and the Events August card; `.emb` in `app/trove.css` |
| `Home/Goal card` | `Goal()`; `.hm-goal`, `.ttl` (the clock is `ClockIcon`) |
| `Home/Tile - Tasks`, `- Money Safe`, `- Roulette` | `Missions()` (`tasks`, `gems`: how far Tasks and the Money Safe are, `core/progress.js`); `.hm-tile`. The Roulette's wheel lights up, the app's own (in Figma the tile is the picture): its sections one after another and the bulbs on its rim in turns (`WheelLights`, `.hm-lights`) |
| `Home/Ad banner` | `Ad()`; `.hm-ad` (art only) |
| `Home/Keep Playing` | `Recent()`; `.hm-rec` |
| `Home/Section title` | the title row above the games in `Games()`; `.hm-title` |
| `Home/Game card - <game>` (seven: Domino Legends, Yatzy, Water Sort Puzzle, Spades Stars, Domino Legends 2, Ball Sort Puzzle, Yatzy 2) | `Games()` and `GAMES`; `.game`, `.lb` (the speed label is a library instance: Hyper, Fast or Slow; the amount is its text) |
| `Home/Offer wall` | `Offer()`; `.hm-offer` (a local copy of the library `offerwall`) |
| `Tab bar` (set: `Current` = Home, Events, Leaderboard) | `TabBar` in `app/src/ui/tab-bar.js` (`on`); `.hm-tabs`, `.tab` in `app/home.css` |
| `Screen title` | `HeadTitle` in `app/src/ui/screen-head.js` (`lines` = `Line 1` and, with `Two lines`, `Line 2`); `.head-title` in `app/events.css`. In SwiftUI: `ScreenTitle` in `ios/Cashout/Sources/Components/ScreenTitle.swift` |
| `Band` (`Text`, `Show text`) | `Band` in `app/src/ui/screen-head.js`; `.band` |
| `Events/Month row` (`Month`, `When`, `Clock`) | `Row()` in `app/src/screens/events.js`; `.ev-row` |
| `Events/Card` (set: `Month` = August, July, June) | `August()`, `July()`, `June()` in `app/src/screens/events.js`; `.ev-card`, `.ev-art` (`.aug`, `.jul`). August shows the Home event banner's pictures and its `Trove/Emerald bar` |
| `Trove/Header` | the `.tt-head` in `Trove()`, `app/src/screens/trove.js`; `app/trove.css` |
| `Trove/Emerald Box` | `Trove()`: `.tt-box`, `.tt-n`, `.tt-h`, `.tt-p`, `.tt-open` (the video mark `app/assets/trove/video.svg`) |
| `Trove/Boost` | `Trove()`: `.tt-more`, `.tt-boost` |
| `Trove/Game card` (set: `Speed` = Hyper, Fast, Slow; `Logo`) | `GameCard()` in `trove.js` (`SPEED`); `.tt-game`, `.tt-bar` |
| `Trove/See previous rewards` | `Trove()`: `.tt-prev` |
| `Tasks/Task card` (set: `Reward` × `Bar` × `State`; `Task`, `Where`, `Coins`, `Gems`) | `Card()` in `app/src/screens/tasks.js` (`State` Done = `progress.done`); `.tk-card`, `.tk-play.done` in `app/tasks.css` |
| `Tasks/Header` (one component: booleans `Task 1` to `Task 5` turn each check mark on, `Label` the band text) | `Tasks()` (`progress.dots()`); `.tk-dot`, `.tk-tick` |
| `Money Safe/Header` (one component: `Label`, and the nested `Gem bar` instance) | `Safe()`; the safe is cut out of the picture so it lands and wiggles (`.tk-safe-pic`) |
| `Money Safe/Gem bar` (set: `Gems` = 5 to 10, only the count and the bar) | `Safe()` (`progress.gems()`); `.tk-safe-fill` |
| `Leaderboard/Timer` (`Time`) | the `.ld-timer` in `Leaders()`, `app/src/screens/leaders.js`; `app/leaders.css` |
| `Leaderboard/Medals` (`Medals`) | the `.ld-medals` in `Leaders()` |
| `Leaderboard/Row` (set: `Kind` = Gold, Silver, Bronze, Plain, You; `Rank`, `Name`, `Score`) | `Row()` in `app/src/screens/leaders.js`; `.ld-row.gold` … `.ld-row.you` |
| `Onboarding/Card` | `Card()` in `app/src/ui/onboarding-parts.js` (with the other parts down to `Onboarding/2X coins`; the rows below it are in `app/src/screens/onboarding-ui.js`); `.ob-card` in `app/onboarding.css` (the purple card under every state of the tasks card) |
| `Onboarding/Dots` (`Task 1` to `Task 3`) | `Dots()`; `.ob-dots` (the 1, 2, 3's: `.ob-dots.big`), a done dot with its check |
| `Onboarding/Button` (set: `Tone` = Go, Claim × `Size` = Card, Big, Popup; `Label`, `Video`) | `Button()` (the popups' size: `.pop-btn` in `Reward()` and `DoubleOffer()`); `.ob-btn.go`, `.ob-btn.claim`. `Video` is the nested `Onboarding/Video icon` (`VideoIcon()`, `.ob-vid`), off when no video is ready. Every claim button in the flow lights up until it is pressed (`.ob-btn.hint`, the app's, not a property) |
| `Onboarding/Coins` (`Amount`; one format: the number, then the coin) | `Coins()`; `.ob-coins`, `.ob-num`. `Onboarding/Coin` is the Home strip's coin |
| `Onboarding/Pill` (`Show time`, `Time`; one layout: the clock, then the time) | `Pill()` (`time`); `.ob-pill`, `.ob-pill.timed`, `.ob-clock`, `.ob-time`. Plain (Show time off) under the coins of Mission complete and the no-video line; 15 min on the offer, the boost's live clock once it is on |
| `Onboarding/Starburst` (set: `Kind` = Word, 2x coins; `Word`) | `Starburst()` (`kind`); `.ob-star` (Boost!, It’s ON), `.ob-star.badge`: the 2x coins badge on the Tasks and Roulette tiles and the ad while the boost is on (`Missions()` and `Ad()` in `app/src/screens/home-cards.js`, frames `D7`, `D8`) |
| `Onboarding/2X coins` | `TwoX()` (`fs`: 72, or 100 on Double Time, where Figma scales the instance); `.ob-2x` |
| `Onboarding/No wifi`, `Onboarding/Countdown` (`Seconds`), `icon_close` | `NoWifi()` (`.ob-wifi`), `Countdown()` (`.ob-count`), `CloseIcon()` |
| `Onboarding/Task row` (`Title`, `Game`, `Game line`, `Icon`, `Claimed`; `Coins` and `Button` exposed) | `TaskRow()`; `.ob-row`, `.ob-panel`, `.ob-claimed`. `Icon` swaps `Onboarding/Task icon/Welcome`, `/Domino`, `/WaterSort` (`ICON`) |
| `Onboarding/Tasks card` (`Dots` and `Task row` exposed) | `TasksCard()` |
| `Onboarding/Mission complete` (`Coins` and `Button` exposed) | `CompleteCard()`; `.ob-card.done` |
| `Onboarding/Intro card` (`Dots` exposed) | `IntroCard()`; `.ob-intro`, `.ob-intro-bg` |
| `Onboarding/Boost card` (set: `Size` = Full, Compact; `Length`, `Claim`, `Clock`, `No video`, `Art`, `Message`, `Short message`; the length and the clock are `Onboarding/Pill`) | `BoostCard()`; `.ob-card.boost`, `.ob-card.small` (folded: It’s ON, or the offer with no video), `.ob-card.novideo` (Art off: `Onboarding/No wifi` where the fox and the starburst were), `.ob-novideo` (Message, or folded Short message: Connecting…) |
| `Onboarding/Coach line` (`Accent`, `Accent text`, `Line`), `Onboarding/Intro line`, `Onboarding/Wait line` (`Line`) | the line in `Coach()` (`.ob-line`, `.ob-line.intro`); the Wait line is `WaitLine()` (`line`) in `app/src/ui/onboarding-parts.js`, `.ob-wait`, which the onboarding's `Wait()` and the Cash Roulette's spin by video show (Rewarded video, while its video plays) |
| `Onboarding/Welcome reward` (`Amount`; `Button` exposed) | `Reward()`; `.ob-pop` (the coin pile and the sparks are pictures) |
| `Onboarding/Double offer` (set: `Offer` = Coins, Time; `Amount`, `Doubled`, `Was`, `Now`) | `DoubleOffer()` (`kind` "double" or "time"); `.ob-pop.offer`, `.ob-offer-card`, `.ob-doubled`, `.ob-for`, `.ob-x`, `.ob-keep`. Shown after a claim's video only when another video is ready; Doubled is twice Amount, Was and Now the boost's length and twice it (`FLOW.double`) |
| `Onboarding/Coin pile` | a picture, `app/assets/onboarding/coin-pile.webp` (the coins and their shadow, transparent): the welcome reward's and the double offers' |
| `Onboarding/Hand`, `Onboarding/Dim`, `Onboarding/Flying coins` | the hand in `Coach()` (`.ob-hand`); the dim `.ob-hole`, `.ob-block`; the flying coins are the app's own, `fly()` in `app/src/ui/fly.js` |
| `Roulette/Wheel` (ten `Roulette/Section` and the `Roulette/Hub`) | `Wheel()` in `app/src/screens/roulette-parts.js` (with the other Roulette parts; the layer is `RouletteLayer()` in `app/src/screens/roulette-ui.js`, the logic `app/src/core/roulette.js`); `.rl-disc` in `app/roulette.css`, which the spin turns. The ten prizes, clockwise from the pin, are `SECTIONS` in `core/roulette.js` |
| `Roulette/Section` (set: `Prize` = Coins, Cash, Spins; `Amount`; `Wedge` exposed) | `Section()` (`prize`, `amount`, `colour`, `win`: the one that won lights up); `.rl-sec`, `.rl-num`. Its box is the slice, the centre at the middle of its bottom edge; the words read outward |
| `Roulette/Wedge` (set: `Colour` = Orange, Red, Blue, Purple, Green) | `Wedge()`; `.rl-wedge.<colour> .fill`, `.rl-wedge .edge` (the gold edge, 5 px inside each side) |
| `Roulette/Hub` | `Hub()`; `.rl-hub`, the picture `app/assets/roulette/hub.webp` |
| `Roulette/Rim` (Glow, Shade, Gold and 14 `Roulette/Light`) | `Rim()` (`lights`: "chase" while it turns, "win" when it stops); `.rl-rim`. `Roulette/Light` is `Light()`, `.rl-light` |
| `Roulette/Pin` | `Pin()`; `.rl-pin`, `.rl-pinbox` (it gives as each section's edge goes by: `.tick0`, `.tick1`) |
| `Roulette/Super Spin` (`Count`; the bar is `Roulette/Progress bar`, Track and Fill) | `SuperSpin()` (`count`); `.rl-super`, `.rl-line`, `.rl-track`, `.rl-fill`, `.rl-count`; the flame is `app/assets/roulette/super-spin.webp` |
| `Roulette/Button` (`Label`, `Video`, `Free`, `Spinning`; one component, no variants) | `Button()` (`label`, `video`, `free`, `spinning`); `.rl-btn`, `.rl-btn.spinning`, `.rl-free`, `.rl-lbl`. `Video` is `Onboarding/Video icon` (`VideoIcon()`) |
| `Roulette/Footer` (`Spins`; `Button` exposed) | `Footer()` (`spins`, `button`, `onClose`); `.rl-spins` (it pops when free spins land), `.rl-close` |
| `Roulette/Dim` | `.rl-dim` (`alpha/black 75%`, under the Cash Roulette; the onboarding's `Onboarding/Dim` is 90%) |

`snapshot.json` holds the node ids and, per component (per variant for a set: `Leaderboard/Row / Kind=Gold`), the layers that matter (text, shapes with a colour, vectors that wear a variable, geometry) and a `code` line saying where each lives in the app.

`cashout-components.json` is the same record for the cash-out's components, on the page "Home - Cash out" (section "5 · Components"): per component or variant its id, size and properties, and its `code` line. It has no layers: the cash-out is drawn with the 393-pt tokens (`design-system/tokens.json`), not the palette. The Storybook reads both (its **Cash out** pages).

## Figma rules

Kept for every change made here (also in `CLAUDE.md` at the root of the repo, and in `design-system/rules.md`, which adds the app's
rules and the steps for a new component, and is the Storybook's Rules page):

- **Components:** one component per thing, with properties for what changes: booleans for what turns on or off, text properties for
  words and numbers. A variant only where the layout changes. A small part that varies is a small nested component, exposed on the
  instance (`Money Safe/Gem bar` in `Money Safe/Header`), so the big one is not copied per state.
- **Progress bars:** one per feature (`Tasks/Progress bar`, `Money Safe/Progress bar`, `Home/Progress bar` for the Home tiles,
  `Trove/Progress bar` for the Trove header and the Events August card, `Roulette/Progress bar` for the Super Spin), each a set of two parts, `Part=Track` and `Part=Fill`. Each
  colour lives once, on its part: change it there and every bar of that feature follows. A bar is placed as a Track at full length
  and a Fill on top, resized to the progress. Never recolour an instance: an override stops it following.
  The event's emerald bar (emerald, Trove bar, count) is one component, `Trove/Emerald bar`, for the Home event banner and the Events
  August card.
- **States:** screens with progress (Tasks, the Money Safe, the Cash Roulette's Super Spin) keep three: none done, a few done, all done. The app draws the steps between.
- **Colours:** every colour is a variable of the library (fills, strokes, text, gradient stops, shadows), and it is a colour of the shared
  palette, used directly (no screen colour sets). Choose from the palette; a colour is added to it only when a new feature's new state
  needs one it does not have. Colours that look alike are merged. One colour, one name: each colour is in it once, used wherever it
  appears, never under a second name; a colour nothing uses goes.
- **Text colours:** dark text is one navy (palette `navy/350`, #053183). Besides it, text is
  white, the grey of the inactive tabs, the task cards' blue, or an accent (the green timer, the active tab's blue, the Emerald Box
  green). Pages are `grey/50` (#f5f4f4), not pure white.
- **Type:** every text layer has a text style, named font / weight / size: `Jakarta/Medium/28, 36, 42, 48` for running text,
  `Jakarta/Bold/36, 48, 52, 60, 72, 100` for titles, `Baloo/Regular/52, 60, 72, 100` for the big Baloo titles and numbers, and
  `Pixelify/Bold/28`. QUARTZO is gone from the file (`check` fails on it).
- **No new font sizes:** a text takes the nearest size of its weight (a bold text under 32 becomes Medium 28; a tie goes to the
  smaller size). Every time a feature is added or changed, its type is unified, in Figma and in the app (`--fs`,
  `font-size: calc(N * var(--u))`, and on the 393-point screens the type tokens); `check` fails on a size off its weight's scale.
- **Art:** shaded illustrations are pictures, not vectors full of gradients.
- **Corners:** none baked into screens or pictures; the web shows what the phone shows.

## Picking up a change

1. **Read Figma.** Run `extract.js` through `use_figma` (it is read-only) and save the JSON it returns.
2. **See what changed.** `python3 tools/figma_home_sync.py diff <saved result>` compares it with `snapshot.json` and prints each change with its place in the app: a palette colour that changed value (and the line of `app/palette.css` to set), a layer that wears another palette colour (`var(--p-…)` in the component's stylesheet), a text, a colour, a size or position (Figma pixels; the app uses them as they are), a new or removed layer.
3. **Update the app.** A palette colour is one line of `app/palette.css`; a layer that wears another palette colour is the `var(--p-…)` in the rule that draws it (the component's `code` line says where); a text is the string in the markup; a size is the `--fs` number (one of the scale); a position is the `--x --y` numbers or the CSS.
4. **Check the colours and the type.** `python3 tools/figma_home_sync.py check` compares `app/palette.css` with the palette, and fails on a component layer whose colour is not a palette colour, and on a colour name of a screen's own in the app's stylesheets (a custom property set to a palette colour in one place only); and it fails on any text size off the scale, in the components or in the app.
5. **Save the new baseline.** Replace `snapshot.json` with the fresh extract (keep each component's `code` line).

## Things to know

- **Timers.** The sample times in the components (`Convert time`, `Chip time`, `Goal timer`, the July `When`, `Time` on the Leaderboard) are where the app's countdowns *start*: it shows them live as `HH:MM:SS` and counts down (`START` in `app/src/core/clock.js`). If the designer changes a sample time, change `START`; a timer written in days ("3d 8h") stays text in the app.
- **Art is not tracked.** The pictures (banner, tiles, game cards, icons, the headers, the July card, crowns and medals) are exported images in `app/assets/home/`, `app/assets/events/` and `app/assets/leaders/`. A changed picture, or a colour baked into one, reaches the app only when that picture is exported again (the clocks are not pictures: they are `ClockIcon` in `app/src/ui/screen-head.js`, in the colour of the text beside them).
- **New component or layer.** The diff lists it; add it to the app, then to the snapshot.
- **Variables.** Add a variable in Figma with its CSS name as WEB code syntax, add the custom property to `app/home.css`, and `check` will keep the two honest.
- **A new section on the screen.** Add it as a component, then place an instance in the screen frames (and add it to `snapshot.json`).
- **The title.** `Screen title` is two texts on `Baloo/Regular/72`, `Line 1` and `Line 2`, 82 apart (an auto layout with negative spacing: a line height of its own would take the text off its style), with `Two lines` off for a one-line title. Figma's Baloo is drawn in the app with Baloo 2 ExtraBold, its lines 82 apart, placed at the title's x and y in Figma, and the black stroke and navy shadow in CSS (`app/src/ui/screen-head.js` says how).
- **What the app does not take from the components.** The entrance motion is the app's own, calmer than the designer's prototype on the original frames (which slid the band in and bounced the rows): the cards come up a little and fade in, one after another, and the header and the band stay still (`.enter` in `app/events.css`).
