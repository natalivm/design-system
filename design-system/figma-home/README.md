# The Home, Events and Leaderboard in Figma, and how they are kept in step with the app

The Home, Events and the Leaderboard exist in Figma as **components**, and the screens are built from them, so a change to their text or colours can be picked up without comparing whole frames. The components are cut the way the app's code is: one Figma component per piece of code that draws it (the table below), and a piece the app shares is one component in Figma too.

- **Components:** file "test" (`xx3Wl01iiG5MWSoqtC0vz8`), page **home** (`31477:3594`): section **Home components** (node `31505:1610`) and section **Events and Leaderboard components** (node `31669:2533`). The designer works there.
- **The screens:** section **Home screen** (node `31518:1860`) has two frames made only of instances of those components, at the positions of the original design: **Home screen** (`31518:1861`, the first screen with the phone chrome) and **Home screen - full length** (`31681:2098`, the whole scroll). Section **Events and Leaderboard screens** (node `31671:2611`) has **Events screen** (`31671:2612`) and **Leaderboard screen** (`31671:2842`): the designer's frames (`31658:115411`, `31658:115671`, left where they were) with every piece replaced by an instance (the header pictures stay pictures). On the Leaderboard, the frame **List** (`31671:2845`) is the scroll area, as in the app: from under the header (y 643) to the tab bar (2165), clipped, scrolling vertically in a prototype. Its **playerlist** holds the top 25, your row among them at 20 (**Leaderboard/Row 20 you**, the `You` kind); the card pinned over the tabs (**Leaderboard/Row you**) is the one the app shows while that row is out of sight. A static frame always shows the card, and the list is clipped to the phone, so beside it **Leaderboard screen - full length** (`31689:2505`) shows the whole list: a copy of `playerlist`, the same instances, as the Home has its full-length frame. The designer's loose "20" and rank badge between rows 5 and 6 are hidden, not deleted. They all follow the components by themselves.
- **Shared, as in the app:** the **Tab bar** is one component set for the three screens (`Current` = Home, Events or Leaderboard, like `on` in `TabBar`), and the August card on Events is an instance of **Home/Event banner** with **Chip and i** off (the app's `Banner` with `plain`): change the banner and both screens change.
- **Colours:** the variable collections **Home/Color** (21 variables) and **Events and Leaderboard/Color** (20). Each variable's name matches a CSS custom property, which is its *code syntax*: `home/surface/chip` is `--h-chip-bg`, `screen/band` is `--s-band`, `leaderboard/gold` is `--ld-gold`. The Home's are set in `app/home.css`, `screen/*` and `events/*` in `app/events.css`, `leaderboard/*` in `app/leaders.css`.
- **Words:** each component has TEXT properties (the instance panel) for what changes: `Balance`, `Chip time`, `Card title`, `Title`, `Count`, `Month`, `When`, `Rank`, `Name`, `Score`, and so on.

## The components

| Component | In the app |
|---|---|
| `Home/Top strip` | `TopStrip()`, `app/src/screens/home-cards.js` (the Home's header, and the still copy the referral's "cash lands" popup shows); `.hm-head`, `.hm-strip`, `.hm-cash` |
| `Home/Event banner` | `Banner()`, `app/src/screens/home-cards.js`; `.hm-banner` |
| `Home/Goal card` | `Goal()`; `.hm-goal`, `.ttl` |
| `Home/Tile - Tasks`, `- Money Safe`, `- Roulette` | `Missions()`; `.hm-tile` |
| `Home/Ad banner` | `Ad()`; `.hm-ad` (art only) |
| `Home/Keep Playing` | `Recent()`; `.hm-rec` |
| `Home/Section title` | the title row above the games in `Games()`; `.hm-title` |
| `Home/Game card - <game>` (seven: Domino Legends, Yatzy, Water Sort Puzzle, Spades Stars, Domino Legends 2, Ball Sort Puzzle, Yatzy 2) | `Games()` and `GAMES`; `.game`, `.lb` (the speed label is a library instance: Hyper, Fast or Slow; the amount is its text) |
| `Home/Offer wall` | `Offer()`; `.hm-offer` (a local copy of the library `offerwall`) |
| `Tab bar` (set: `Current` = Home, Events, Leaderboard) | `TabBar` in `app/src/ui/tab-bar.js` (`on`); `.hm-tabs`, `.tab` in `app/home.css` |
| `Screen title` | `HeadTitle` in `app/src/ui/screen-head.js` (one line of `Title` per item of `lines`); `.head-title` in `app/events.css`. In SwiftUI: `ScreenTitle` in `ios/Cashout/Sources/Components/ScreenTitle.swift` |
| `Band` (`Text`, `Show text`) | `Band` in `app/src/ui/screen-head.js`; `.band` |
| `Events/Month row` (`Month`, `When`, `Clock`) | `Row()` in `app/src/screens/events.js`; `.ev-row` |
| `Events/Card` (set: `Month` = August, July, June) | `August()`, `July()`, `June()` in `app/src/screens/events.js`; `.ev-card`, `.ev-art`. August holds the Home/Event banner instance |
| `Leaderboard/Timer` (`Time`) | the `.ld-timer` in `Leaders()`, `app/src/screens/leaders.js`; `app/leaders.css` |
| `Leaderboard/Medals` (`Medals`) | the `.ld-medals` in `Leaders()` |
| `Leaderboard/Row` (set: `Kind` = Gold, Silver, Bronze, Plain, You; `Rank`, `Name`, `Score`) | `Row()` in `app/src/screens/leaders.js`; `.ld-row.gold` … `.ld-row.you` |

`snapshot.json` holds the node ids and, per component (per variant for a set: `Leaderboard/Row / Kind=Gold`), the layers that matter (text, shapes with a colour, vectors that wear a variable, geometry) and a `code` line saying where each lives in the app.

## Picking up a change

1. **Read Figma.** Run `extract.js` through `use_figma` (it is read-only) and save the JSON it returns.
2. **See what changed.** `python3 tools/figma_home_sync.py diff <saved result>` compares it with `snapshot.json` and prints each change with its place in the app: a variable that changed value (and the CSS name to set, and in which stylesheet), a text, a colour, a size or position (Figma pixels; the app uses them as they are), a new or removed layer.
3. **Update the app.** A colour is one value: `.screen.home` in `app/home.css`, `.screen.fig` or `.screen.ev` in `app/events.css`, `.screen.ld` in `app/leaders.css`; a text is the string in the markup; a position is the `--x --y` numbers or the CSS.
4. **Check the colours.** `python3 tools/figma_home_sync.py check` compares the colours in the three stylesheets with the variables in the snapshot.
5. **Save the new baseline.** Replace `snapshot.json` with the fresh extract (keep each component's `code` line).

## Things to know

- **Timers.** The sample times in the components (`Convert time`, `Chip time`, `Goal timer`, the July `When`, `Time` on the Leaderboard) are where the app's countdowns *start*: it shows them live as `HH:MM:SS` and counts down (`START` in `app/src/core/clock.js`). If the designer changes a sample time, change `START`; a timer written in days ("3d 8h") stays text in the app.
- **Art is not tracked.** The pictures (banner, tiles, game cards, icons, the headers, the July card, crowns and medals) are exported images in `app/assets/home/`, `app/assets/events/` and `app/assets/leaders/`. A changed picture, or a colour baked into one (the clock is `#053183` inside `goal-timer.svg`), reaches the app only when that picture is exported again.
- **New component or layer.** The diff lists it; add it to the app, then to the snapshot.
- **Variables.** Add a variable in Figma with its CSS name as WEB code syntax, add the custom property to `app/home.css`, and `check` will keep the two honest.
- **A new section on the screen.** Add it as a component, then place an instance in the screen frames (and add it to `snapshot.json`).
- **The title.** `Screen title` is the text itself, with the line break where the app breaks it (`Exclusive` / `Events`). Figma's Baloo is drawn in the app with Baloo 2 ExtraBold and the stroke and shadow in CSS (`app/src/ui/screen-head.js` says how).
- **What the app does not take from the components.** The entrance motion (the band, the rows rising, the medals and the timer coming in, your row popping) is from the designer's prototype on the original frames; the timings are in `app/events.css` and `app/src/screens/leaders.js`.
