# Working rules for this repo

The app (`app/`) is built from the Figma file `xx3Wl01iiG5MWSoqtC0vz8`, page "Home · Components and screen" (the onboarding and the
Cash Roulette on their own pages, "Home - Onboarding" and "Home - Roulette", the Profile and the Help on "Home - Help", the first cash out on "Home - First cash out"). When building screens from it, or writing them back to Figma, follow these rules. They are also in `design-system/figma-home/README.md` ("Figma rules"), and in
`design-system/rules.md` with the app's rules and the steps for a new component (the Storybook's Rules page, `storybook/`): keep them in
step. A new or changed component gets its story in `storybook/stories/` (title = the Figma name, controls = its Figma properties),
rendered by the exported function the screen itself draws it with, never a copy of its markup.

## Figma: components

- One component per thing, with **properties** for what changes: a boolean for something that turns on or off (a check mark, a bar), a
  text property for words and numbers. A **variant** only where the layout itself changes (text moves, a different arrangement). Never
  a variant per state when only a layer shows or hides (example: `Tasks/Header` has `Task 1` to `Task 5` booleans, not five variants).
- What varies in a small part of a big component goes in a small nested component, exposed on the instance (example:
  `Money Safe/Gem bar` inside `Money Safe/Header`), so the big component is not copied once per state.
- A progress bar is one component per feature (`Tasks/Progress bar`, `Money Safe/Progress bar`, `Home/Progress bar`, `Trove/Progress bar`,
  `Roulette/Progress bar`, `Double coins/Progress bar`, `Watch & Earn/Progress bar`, `Referral/Progress bar`) with two parts, `Part=Track` and `Part=Fill`. Each colour lives once, on its part, so changing it there
  changes every bar of that feature. Place a Track at full length and a Fill resized to the progress; never recolour an instance (an
  override stops it following).
- The event's emerald bar (the emerald, the Trove bar and the count) is one component, `Trove/Emerald bar`, shared by the Home event
  banner, the Events August card, the Trove header and the event's popups (`EmeraldBar` in `app/src/ui/emerald-bar.js`).
- A part on more than one screen is one component, an instance everywhere, edited once: the event's title and timer are `Trove/Title`
  on the banner, the card and the header (`TroveTitle` in `app/src/ui/trove-title.js`); the share block is `Trove/Share block` on the
  Trove page, Keep Going! and You won! (`ShareBlock` in `app/src/screens/trove.js`), moved to fit each, never redrawn. A property of
  the shared part stays on it (the banner's `Time` is on its `Trove/Title`), not copied onto the big component.

## Figma: screens and states

- Screens are built only from instances of the components.
- **Don't put auto layout on everything**, only where it is needed. The Home screen needs it: it is a vertical auto layout, each
  section in a full-width row frame (its gap above as top padding, its left offset as left padding), the tab bar absolute at the
  bottom, so hiding a section moves everything under it, as the app's scroll does (hiding Convert sooner pulls the rest up). Popups
  don't use it, nor does anything whose parts stay where they are: place them where the design has them. Never add auto layout by
  default, or wrap a layer in a frame just to give it one.
- A full-length frame reuses its screen: the page is one component and both frames are instances of it ("Home screen - full length"
  is the `Home/Page` that the Home screens show, hugging its height), so a position is edited once and both follow; every frame that
  shows a page is an instance of it (the Treasure Trove flow's page frames are `Trove/Page`, its `Share` row on once qualified). Where
  a top strip and tabs stay put over the scroll, the page is what scrolls and a screen component holds it under them (`Home/Page` in
  `Home/Screen`, `HomePage()` in `Home()`); every frame that shows that screen (the Home screens, the Home
  under the Cash Roulette) is an instance of it, never a copy of its parts. The Referral's Home frames show the Home as the app looks
  today: `Current UI/Home screen` (in "Referral components"), with `Referral/Home banner` nested and exposed for its `Kind`.
- For a screen with progress (Tasks, the Money Safe and the like), keep **three states**: none done, a few done, all done. Not one
  screen per step. The app can draw every step between; the debug menu jumps to them.

## Figma: colours and type

- Every colour comes from the library (the file's variables): fills, strokes, text, gradient stops and shadows. No standalone hex.
  Every layer uses the shared palette (`Palette`) directly: there are no screen colour sets (no `Home/Color` and the like). Choose from
  the palette; add a colour to it only when a new feature's new state needs one it does not have, never a loose one.
- **One colour, one name:** each colour is in the palette once and is used wherever it appears, on any screen or feature (the same
  colour on the Home and in the onboarding is one palette colour), never a second name for it. A colour nothing uses any more goes.
- Keep the palette small: merge colours that look alike into one, rather than adding a near-duplicate.
- Dark text is one navy (palette `navy/350`, #053183). Other text is white, the grey of the
  inactive tabs, the task cards' blue, or an accent. Pages are `grey/50` (#f5f4f4), not pure white, except the Help's
  (the Profile, the Help home, the questions and answers, the chat with Besty): white, with its cards, notes and Besty's bubbles
  in the light blue `blue/50`. It is a service of its own, apart from the other popups, and the surveys will use its look too.
- Every text layer uses a text style from the library. The styles are named font / weight / size, not by feature, and there are
  only these: `Jakarta/Medium/28`, `36`, `42`, `48` for running text; `Jakarta/Bold/36`, `42`, `48`, `52`, `60`, `72`, `100` for titles
  and emphasis; `Baloo/Regular/48`, `52`, `60`, `72`, `100` for the big Baloo titles and numbers; `Pixelify/Bold/28`. Plus Jakarta Sans
  comes in Medium (500) and Bold (700) only; no Regular, SemiBold, ExtraBold or italic, and no Nunito. QUARTZO is gone from the file.
- **No new font sizes.** A text takes the nearest size of its weight, never one in between or a new one (a bold text under 32 becomes
  Medium 28; a tie goes to the smaller size; a bold run inside a Medium 42 sentence is Bold 42). Every time a feature is added or
  changed, unify its type, in Figma and in the app: every text on one of these styles, and the app's sizes on them too: `--fs` and
  `font-size: calc(N * var(--u))` on the 1080-wide screens; on the 393-point screens (the cash out) the type tokens of
  `design-system/tokens.json`, each of which names its style (`"figma": "Jakarta/Bold/100"`, points = Figma size x 393/1080).
  `python3 tools/figma_home_sync.py check` fails on a size off its weight's scale.
- Illustrations (shaded art: coins, money, chests) are pictures, not vectors full of gradients; they do not carry tokens.
- The app follows the same values: a colour or a size changed in Figma is changed in the app's CSS and screens too
  (`python3 tools/figma_home_sync.py check`). The app writes a palette colour as Figma names it: `navy/350` is `var(--p-navy-350)`.

## Figma and the app

- No rounded corners baked into screens or pictures: the web shows exactly what the phone shows.
- Don't add elements that are not in the design.
- Once an issue is fixed, what showed it goes: the designer's sketch or copy of a component (a loose frame beside the
  components, such as the Event Ended banner drawn for `Home/Event banner`'s `Ended`), and any old layer, frame or file the fix
  replaced. Nothing is kept for later.
