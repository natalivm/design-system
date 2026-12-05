# Home artwork

Exported from the Figma file `xx3Wl01iiG5MWSoqtC0vz8` ("test"), page "home". Frame `31486:4897` is the Home as it fits one screen;
`31486:6342` is a copy of its scroll content that is not clipped, so what is below the fold can be exported from it. The pictures are
re-encoded here (WebP for the big ones, about 1.5x the size they are shown at), and anything that has to sit on art is cut out to
transparent: Figma exports a node on an opaque light background, so the background is keyed back out and the soft edge is un-mixed from it.

| File | Figma node |
|---|---|
| `banner-bg.webp` | `31775:11053` in `Home/Event banner` (`31504:1058`): the emerald forest, the whole 1033 x 529 picture, placed with Figma's numbers (the banner and the Events August card crop it differently) |
| `banner-title.webp` | `31504:1042`, "Win $4,000 Prize" (Baloo, yellow with a navy outline), at twice its size: the Events August card's title. The Home banner's "Win the $4,000 Prize" is text (`.hm-banner .prize`) |
| `banner-box.webp` | `31775:11090`, the mystery box, at twice its size (it hops) |
| `top-coin.png`, `top-arrow.svg`, `top-cash.svg` | `31486:6001`, `31486:5995`, `31486:6012` |
| `dyc-target.png`, `dyc-2x.png`, `dyc-fire.png` | `31486:6433`, `31486:6399`, `31486:6441` (cut out) |
| `dyc-check.svg` | the check in `31486:4941` (the day circles are drawn in CSS from the Figma variables `home/surface/day-off` and `day-done`, see `.hm-goal .day`; the clock is the shared `ClockIcon` in `app/src/ui/screen-head.js`, in the text's colour). A colour baked into the picture changes only when it is exported again |
| `coin.webp`, `cash.webp` | the coin and the cash picture used all over the Home |
| `m-tasks.webp`, `m-safe.webp`, `m-wheel.webp` | the pictures in the three tiles (`31486:5097`) |
| `ad-bg.webp`, `ad-50000.webp` | `31486:6758`, `31486:6759` (cut out); the "50,000" now from Home/Ad banner's `31503:1048` (Baloo, `Display/100`), at twice its size |
| `tab-*.svg` | the four tab icons, drawn as masks in the tab's colour: home and profile from `31486:5869`, the trophy (`tab-events.svg`) and the star (`tab-leaders.svg`) from the tab bar of the Events frame (`31658:115485`), which gave Events the trophy and the Leaderboard the star |
| `recent-1..4.webp`, `title-icon.png` | the Keep Playing tiles (`31486:6779` ...) and the controller icon (`31486:6918`) |
| `game-1..7.webp`, `logo-bsp.webp` | the seven game cards in `31486:6916` (art only) and the Ball Sort logo |
| `label-*.svg` | the Speed label component (Hyper, Fast, Slow): ribbons, shadows and dollar signs |
| `offer-*.webp`, `offer-deco.svg` | the art of the offer wall (`31486:5540`) |

The game labels are drawn live (`home-cards.js`), so what has been paid can change; the words Hyper / Fast / Slow use Baloo 2.
