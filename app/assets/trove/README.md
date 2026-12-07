# Treasure Trove artwork

From the Figma file `xx3Wl01iiG5MWSoqtC0vz8` ("test"), page "Home · Components and screen": the components of the event's page
(Trove/Header, Trove/Emerald Box, Trove/See previous rewards and Trove/Game card, section `31712:2405`) and of its flow (Trove/Share block,
Trove/Popup card, Trove/Popup, Trove/Prize, section `32188:10306`). The header's forest is the Home event banner's,
`assets/home/banner-bg.webp`; its title is text (Trove/Title) and its hills and leaves, the popup card's hill and the bell (Trove/Bell)
are drawn in the app with Figma's paths (`app/src/screens/trove.js`, `app/src/screens/trove-popups.js`). The emeralds' sparkle is the
app's (`app/src/ui/sparkle.js`): Figma shows the pictures still.

| File | Figma node |
|---|---|
| `fox-sack.webp` | "Picture" in Trove/Header (`32166:33966`): the fox with his sack of money, 616 x 499 inside the banner, at twice that |
| `box.webp` | the mystery box's source picture with Figma's crop (`31705:120483`, 415 x 336): the Emerald Box and the intro (Trove/Popup, Layout = Intro, "Box" `32190:10404`) |
| `emerald.webp` | the emerald's source picture with Figma's crop (`31705:120526`, 164 x 138), at twice that: Trove/Emerald bar, the strip over the games, Trove/Share block's small one |
| `gem-stack.webp` | "Emeralds" in Trove/Share block (`32202:49340`): the designer's stack of four emeralds, turned 16.4 degrees, cut to what shows (242.5 x 167 at 54.2, 84.2), at twice that |
| `gem-pile.webp` | "Emeralds" in Trove/Popup, Layout = More (`32190:10426`): the pile of emeralds of Get More!, 661 x 372 |
| `video.svg` | `31705:120491`, the video mark on Trove/Box button (Open and -1h) |
| `gem.webp` | "gem_icon_3" of the game cards' emeralds (Figma "Component 6"), 90 x 90, at twice that |
| `rewards.webp` | the chest on "See previous rewards" (`31705:120476`), 112 x 112, at twice that |
| `arrow.svg` | "Arrow 9" (`31705:120478`) on "See previous rewards" |
| `popup-forest.webp` | the forest on Trove/Popup card, Forest on (`32166:33946`), the part over the card: 956 x 871 (the card rounds it in CSS) |
| `fox-sad.webp` | "Fox" in Trove/Popup, Layout = Missed (`32190:10661`): the sad fox of Oh, no!, 420 x 571, at twice that |
| `sack.webp` | "Lucky red cash sack" in Trove/Prize (`32171:37652`): the sack, 371 x 461 before Figma turns it 12.8 degrees in its frame (the app turns it too); also the Events August card's, once qualified |
| `prize-sparks.webp` | "Sparks" in Trove/Prize (`32148:9181`), 645 x 569 |
