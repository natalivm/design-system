# Home artwork

Exported from the Figma file `xx3Wl01iiG5MWSoqtC0vz8` ("test"), page "home". Frame `31486:4897` is the Home as it fits one screen;
`31486:6342` is a copy of its scroll content that is not clipped, so what is below the fold can be exported from it. The pictures are
re-encoded here (WebP for the big ones, about 1.5x the size they are shown at), and anything that has to sit on art is cut out to
transparent: Figma exports a node on an opaque light background, so the background is keyed back out and the soft edge is un-mixed from it.

| File | Figma node |
|---|---|
| `banner-bg.webp` | `31775:11053` in `Home/Event banner` (`31504:1058`), and `32093:7699` in `Trove/Header`: the emerald forest, the whole picture at 1200 x 614, placed with Figma's numbers (the banner, the Events August card and the Trove header crop it differently) |
| `banner-box.webp` | `31775:11090`, the mystery box, at twice its size (it hops) |
| `top-coin.png` | `31486:6001`, the coin of the top strip (the Cash out button is drawn in CSS: the green gradient of `Home/Top strip`) |
| `streak-fire.webp` | `31991:8684` in `Home/Streak` (`31991:8683`), the fire (cut out) |
| `dc-coins.webp`, `dyc-2x.png` | `31991:8690` in `Home/Double coins` (`31991:8689`), the coin pile (cut out); the gold 2x, `31486:6399`, as before |
| `we-gift.webp` | `31992:8732` in `Home/Watch & Earn` (`31992:8706`), the giftbox (cut out; it wiggles in the app) |
| `coin.webp`, `cash.webp` | the coin and the cash picture used all over the Home |
| `m-tasks.webp`, `m-safe.webp`, `m-wheel.webp` | the pictures in the three tiles (`31486:5097`) |
| `ad-bg.webp`, `ad-50000.webp` | `31486:6758`, `31486:6759` (cut out); the "50,000" now from Home/Ad banner's `31503:1048` (Baloo, `Display/100`), at twice its size |
| `tab-*.svg` | the four tab icons, drawn as masks in the tab's colour: home and profile from `31486:5869`, the trophy (`tab-events.svg`) and the star (`tab-leaders.svg`) from the tab bar of the Events frame (`31658:115485`), which gave Events the trophy and the Leaderboard the star |
| `recent-1..4.webp`, `title-icon.png` | the Keep Playing tiles (`31486:6779` ...) and the controller icon (`31486:6918`) |
| `game-1..7.webp`, `logo-bsp.webp` | the seven game cards in `31486:6916` (art only) and the Ball Sort logo |
| `label-*.svg` | the Speed label component (Hyper, Fast, Slow): ribbons, shadows and dollar signs |
| `offer-*.webp`, `offer-deco.svg` | the art of the offer wall (`31486:5540`) |

The game labels are drawn live (`home-cards.js`), so what has been paid can change; the words Hyper / Fast / Slow use Baloo 2.
