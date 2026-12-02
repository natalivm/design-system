# The Home in Figma, and how it is kept in step with the app

The Home screen exists in Figma as **components**, so a change to its text or colours can be picked up without comparing whole frames.

- **Where:** file "test" (`xx3Wl01iiG5MWSoqtC0vz8`), page **home**, section **Home components** (node `31505:1610`), to the right of the two Home frames. The frames are the older flat copy; the designer works in the components.
- **Colours:** the variable collection **Home/Color** (21 variables). Each variable's name matches a CSS custom property, which is its *code syntax*: `home/surface/chip` is `--h-chip-bg`.
- **Words:** each component has TEXT properties (the instance panel) for what changes: `Balance`, `Chip time`, `Card title`, `Title`, `Count`, and so on.

## The components

| Component | In the app |
|---|---|
| `Home/Top strip` | the header in `Home()`, `app/src/screens/home.js`; `.hm-head`, `.hm-strip`, `.hm-cash` |
| `Home/Event banner` | `Banner()`, `app/src/screens/home-cards.js`; `.hm-banner` |
| `Home/Goal card` | `Goal()`; `.hm-goal`, `.ttl` |
| `Home/Tile - Tasks`, `- Money Safe`, `- Roulette` | `Missions()`; `.hm-tile` |
| `Home/Ad banner` | `Ad()`; `.hm-ad` (art only) |
| `Home/Keep Playing` | `Recent()`; `.hm-rec` |
| `Home/Game card` | `Games()` and `GAMES`; `.game`, `.lb` (the speed label is a library instance: Hyper, Fast or Slow) |
| `Home/Offer wall` | `Offer()`; `.hm-offer` (a local copy of the library `offerwall`) |
| `Home/Tab bar` | the `<nav>` in `Home()`; `.hm-tabs`, `.tab` |

`snapshot.json` holds the node ids and, per component, the layers that matter (text, shapes with a colour, geometry) and a `code` line saying where each lives in the app.

## Picking up a change

1. **Read Figma.** Run `extract.js` through `use_figma` (it is read-only) and save the JSON it returns.
2. **See what changed.** `python3 tools/figma_home_sync.py diff <saved result>` compares it with `snapshot.json` and prints each change with its place in the app: a variable that changed value (and the CSS name to set in `app/home.css`), a text, a colour, a size or position (Figma pixels; the app uses them as they are, see `app/home.css`), a new or removed layer.
3. **Update the app.** A colour is one value in `.screen.home` in `app/home.css`; a text is the string in the markup; a position is the `--x --y` numbers or the CSS.
4. **Check the colours.** `python3 tools/figma_home_sync.py check` compares the Home colours in `app/home.css` with the variables in the snapshot.
5. **Save the new baseline.** Replace `snapshot.json` with the fresh extract (keep each component's `code` line).

## Things to know

- **Timers.** The sample times in the components (`Convert time`, `Chip time`, `Goal timer`) are where the app's countdowns *start*: it shows them live as `HH:MM:SS` and counts down (`START` in `app/src/core/clock.js`). If the designer changes a sample time, change `START`; a timer written in days ("3d 8h") stays text in the app.
- **Art is not tracked.** The pictures (banner, tiles, game cards, icons) are exported images in `app/assets/home/`. A changed picture, or a colour baked into one (the clock is `#053183` inside `goal-timer.svg`), reaches the app only when that picture is exported again.
- **New component or layer.** The diff lists it; add it to the app, then to the snapshot.
- **Variables.** Add a variable in Figma with its CSS name as WEB code syntax, add the custom property to `app/home.css`, and `check` will keep the two honest.
- **The Home frames** (`31486:4897`, `31492:4381`) are untouched by this. If they should follow the components, replace their sections with instances.
