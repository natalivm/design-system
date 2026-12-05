/* What the Home itself keeps (the Figma frames "Home screen" and "Home screen - Convert sooner"), the screen draws it
   (screens/home.js, home-cards.js) and the debug dashboard jumps to its states (homeFeature in screens/home.js).

     home.state.boosts     Convert sooner: boosts left, 2 to 0. Each one plays a rewarded video and takes an hour off "Converts to cash
                           in" (shift in core/clock.js); with none left the strip goes (the frame "Home screen")
     home.state.watched    Watch & Earn: videos watched, 0 to 10 (the design's 6). Go! plays one; at 10 the giftbox opens
     home.state.ad         "boost" or "watch" while that rewarded video plays (Rewarded video over the dim, as in the onboarding)
     home.tap              the event banner wears the Tap bubble: the Treasure Trove has not been opened for a day (or ever)
     home.boost()          Convert sooner's -1h
     home.watch()          Watch & Earn's Go!: a video, or with ten watched the giftbox
     home.sawTrove()       the banner was opened: the bubble goes for a day

   The boosts and the videos are kept while the app is open; when the Trove was last opened is kept across launches. */
import { createStore } from "./store.js";
import { shift } from "./clock.js";

export const BOOSTS = 2, VIDEOS = 10, HOUR = 3600;
const VIDEO_MS = 1900;   // a rewarded video stands in for the ad: as long as the onboarding's (T.video in core/onboarding.js)
const KEY = "bestplay.trove.seen", DAY = 24 * 3600 * 1000;

const store = createStore(), emit = store.emit;
const state = { boosts: BOOSTS, watched: 6, ad: null };
let seen = 0;
try { seen = Number(localStorage.getItem(KEY)) || 0; } catch (e) {}

function video(kind, then) {
  if (state.ad) return false;
  state.ad = kind; emit();
  setTimeout(() => { state.ad = null; then(); emit(); }, VIDEO_MS);
  return true;
}

export const home = {
  get state() { return state; },
  get tap() { return Date.now() - seen > DAY; },
  boost() { return state.boosts > 0 && video("boost", () => { state.boosts--; shift("convert", HOUR); }); },
  /** Go!: a video and one more in the bar; with all ten watched it opens the giftbox (opened() says what that does) and starts again */
  watch(opened) {
    if (state.watched >= VIDEOS) { if (state.ad) return false; state.watched = 0; emit(); opened(); return true; }
    return video("watch", () => { state.watched++; });
  },
  sawTrove() { seen = Date.now(); try { localStorage.setItem(KEY, String(seen)); } catch (e) {} emit(); },
  // the debug dashboard
  setBoosts(n) { state.boosts = n; emit(); },
  setWatched(n) { state.watched = n; emit(); },
  setTap(on) { seen = on ? 0 : Date.now(); try { localStorage.setItem(KEY, String(seen)); } catch (e) {} emit(); },
  subscribe: store.subscribe,
  get version() { return store.version; },
};
