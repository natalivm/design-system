# Cashout — iOS

The design system as a real app, starting with one screen that exercises most of it.
Standalone for now, built so each screen can move into the game later without a rewrite.

## What is here

```
ios/Cashout/
  Assets.xcassets/          generated: a colorset per colour token, an imageset per distinct art file
  Info.plist                font registration, portrait only
  Sources/
    DesignTokens.swift      generated from design-system/tokens.json
    OnboardingFlow.swift    generated from design-system/onboarding-flow.json (the onboarding's copy, amounts and missions)
    CashoutFlow.swift       generated from design-system/cashout-flow.json (the cash-out sheet's words, History, the players)
    Components/             AdTag, TimePill, FlipTimer, Bokeh, PopupScaffold,
                            EventBanner, MissionRow, MissionCard, CoachMark, ScreenTitle
    Screens/                BoostPopup, RewardCard, OnboardingStep,
                            CashoutSheet (with CashoutHistory)
    CashoutApp.swift        a gallery of all twenty-two screens, with a running clock
```

`Assets.xcassets`, `DesignTokens.swift`, `OnboardingFlow.swift` and `CashoutFlow.swift` are **generated** by `python3 tools/build.py`.
Edit `design-system/tokens.json` or the art in `tools/assets`, run the build, and they follow.
`tools/build.py --check` fails if someone changes a token without rebuilding.
The hand-written part of the Swift file lives in `tools/src/DesignTokens.swift`.
`OnboardingFlow.swift` holds the onboarding's words and numbers (`OnboardingFlow.missions`, `.Terms`, `.Trust`, `.Popups`, `.Hints`, ...), the same ones the web app reads from `design-system/onboarding-flow.json`; OnboardingStep, MissionCard, CoachMark and RewardCard draw from it, so change a word in the flow file and run the build, not the view.
`CashoutFlow.swift` does the same for the cash-out (`CashoutFlow.Sheets`, `.History`, `.Scenarios`, `money(_:)`, `clock(_:)`), from `design-system/cashout-flow.json`; CashoutSheet and CashoutHistory draw from it.
The build also stops if a Swift file names an image the catalog does not have, because `Image("x")`
draws nothing, with no error, when there is no such imageset. An image's name is its file name; where two
different files in `tools/assets` have the same name, each gets its own in `IOS_NAMES` in `tools/build.py`
(`tabbar` is `onboarding-tabbar` and `prototype-tabbar`), so adding or removing art never renames an image.

## Before it builds

**Fonts.** The repo has no font binaries — the prototypes pull Plus Jakarta Sans, Nunito and Baloo 2
from Google at runtime, which an app cannot do. All three are SIL OFL, so download them, drop the
`.ttf` files next to `Info.plist`, and keep the licence file alongside. The names in
`UIAppFonts` must match the files, and `DSTextStyle.family` must match the fonts' PostScript
names — that enum is the one place to fix it if they differ. Baloo 2 is only the big titles of Events
and the Leaderboard (`ScreenTitle`): take the static `Baloo2-ExtraBold.ttf` from the font's `static`
folder, whose PostScript name is `Baloo2-ExtraBold`; without it the title falls back to the system font.

**Art.** Nothing we have reaches 3x; see `tools/audit-assets.md`. Everything is declared at 2x,
which is the closest honest declaration, so it will look slightly soft on a current iPhone until
the coin pile, the 2x logo and the coins row are re-exported from source.

## Opening it

There is no `.xcodeproj` in the repo on purpose — a generated one I cannot compile here is worse
than thirty seconds of setup.

1. Xcode → File → New → Project → iOS → App. Name it `Cashout`, interface SwiftUI, language Swift.
2. Set the minimum deployment to **iOS 17** (the flip clock's digit roll and the blinking colons
   both use iOS 17 APIs).
3. Delete the `ContentView.swift` and `Assets.xcassets` Xcode made for you.
4. Drag `ios/Cashout/Sources` and `ios/Cashout/Assets.xcassets` into the project, with
   *Create folder references* off and *Copy items if needed* off, so the build keeps following
   the generated files.
5. Point the target's Info.plist at `ios/Cashout/Info.plist`, or copy the `UIAppFonts` array into
   the one Xcode generated.

Run it. You get a list of every screen; tap one to open it on the backdrop the prototype uses,
tap the screen to come back. On the two Active states the clock counts for real.

## How it is put together

`PopupScaffold` is the frame all four pop-ups share — the scrim that closes on a tap, the 345x544
card on its 26pt corner, the gold coins over the top edge, the dismiss link below. `CashoutSheet`
is one sheet with six states rather than six screens, because that is what it is: the hero says
where you stand (the amount, or the clock while the stars convert), the info row says what happens next, the red
message says you are at the cap, and the actions never move between states. It is drawn as the Figma page
"Home - Cash out" draws it: it hugs what it holds and sits on the bottom (the gallery puts it over the dimmed Home),
the grabber inside it, 24 between its parts; the success sheet is one of its states, not a screen of its own.
`MissionRow` has three states and `RewardCard` three tones, for the same reason.
`ScreenTitle` is the big title of Events and the Leaderboard, as the web app draws it (`app/src/ui/screen-head.js`):
real text in Baloo 2, white, with the gradient outline outside the letters and the hard shadow under them; SwiftUI
has no text outline, so the outline is the letters drawn sixteen times round a small circle with the gradient through them.

Control heights come from the tokens: every primary button is `Size.controlHeight`, so one number
moves them all. Type and spacing only partly do. Most text uses the ramp (`.font(.ds(...))`), but
18 labels set a size by hand with `.font(.system(size:...))`, and nothing uses `Space.*` yet: paddings
and gaps are literal numbers.

## Not done yet

- The rays and motes behind the coin piles — a Metal shader through `.colorEffect`, the one
  effect that is real work rather than a port.
- The coin-fly between the mission row and the balance.
- Sheet drag-to-dismiss, and the transitions between states; everything here is static layout.
- The six backdrops are the host game's screens. They are fine standing behind a pop-up and
  wrong as app UI, which is the line between this being standalone and being integrated.

Nothing in here has been compiled: the container this was written in has no Swift toolchain.
The first Xcode build is the first real check.
