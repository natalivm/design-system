/* What the Home itself keeps (the Figma frames "Home screen" and "Home screen - Convert sooner"), the screen draws it
   (screens/home.js, home-cards.js) and the debug dashboard jumps to its states (homeFeature in screens/home.js).

     home.state.boosts     Convert sooner: boosts left, 2 to 0. Each one plays a rewarded video and takes an hour off "Converts to cash
                           in" (shift in core/clock.js); with none left the strip goes (the frame "Home screen")
     home.state.watched    Watch & Earn: videos watched, 0 to 10 (the design's 6). Go! plays one; at 10 the giftbox opens
     home.state.ad         "boost" or "watch" while that rewarded video plays (Rewarded video over the dim, as in the onboarding)
     home.state.boosted    boosts that have landed: each new one plays the hour coming off on the Home ("-1h" rises to the time, which
                           flashes and runs the hour down: ConvertTime in screens/home-cards.js)
     home.boost()          Convert sooner's -1h
     home.watch()          Watch & Earn's Go!: a video, or with ten watched the giftbox

   The boosts and the videos are kept while the app is open. */
import { createStore } from "./store.js";
import { shift } from "./clock.js";

export const BOOSTS = 2, VIDEOS = 10, HOUR = 3600;
const VIDEO_MS = 1900;   // a rewarded video stands in for the ad: as long as the onboarding's (T.video in core/onboarding.js)

const store = createStore(), emit = store.emit;
const state = { boosts: BOOSTS, watched: 6, ad: null, boosted: 0 };

function video(kind, then) {
  if (state.ad) return false;
  state.ad = kind; emit();
  setTimeout(() => { state.ad = null; then(); emit(); }, VIDEO_MS);
  return true;
}

export const home = {
  get state() { return state; },
  boost() { return state.boosts > 0 && video("boost", () => { state.boosts--; state.boosted++; shift("convert", HOUR); }); },
  /** Go!: a video and one more in the bar; with all ten watched it opens the giftbox (opened() says what that does) and starts again */
  watch(opened) {
    if (state.watched >= VIDEOS) { if (state.ad) return false; state.watched = 0; emit(); opened(); return true; }
    return video("watch", () => { state.watched++; });
  },
  // the debug dashboard
  setBoosts(n) { state.boosts = n; emit(); },
  setWatched(n) { state.watched = n; emit(); },
  subscribe: store.subscribe,
  get version() { return store.version; },
};
