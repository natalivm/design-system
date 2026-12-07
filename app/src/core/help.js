/* Help: the answers, and Besty, the chat that answers questions (screens/help-ui.js draws them; the Figma page "Home - Help" draws every
   screen and state). The questions and their answers are here, and only here: the Help home lists the popular ones (popular, its short
   words), All questions every one (q), and an answer page draws a question's title, subtitle and blocks. **words** are bold.

   Besty is scripted: it answers from these questions (a few words of the question are enough: "amazon", "face check", "4 accounts"),
   walks the designed path for coins that did not arrive (which game, have you restarted, then the support team), and hands anything it
   cannot answer to the support team with the player's User ID. There is no server yet: the support team's reply is the next step to build.
   The conversation lasts as long as the app is open, so leaving the chat and coming back finds it as it was.

   What is kept here (a store: screens draw again on a change, core/store.js):
     log       the messages: { from: "besty" | "you", text, link?: a question's id, or "all" for All questions, hand?: handed to support,
               failed?: yours, not sent (offline) }
     typing    Besty is writing (the three dots)
     feedback  { id: "yes" | "no" }, the answer to "Did this fix it?" on each answer page
     draft     what is typed in the box, kept when the chat is left
     query     what is typed in All questions' search (emptied when All questions is left)
     widget    the chat button over the lists: "fixed" (Option 1, bottom right) or "drag" (Option 2, the player moves it, it keeps to a side)
     spot      where Option 2 was left: { side: "left" | "right", y: 0..1 of the room it has }
     offline   forced from the debug menu (the browser's own navigator.onLine counts as well) */
import { createStore } from "./store.js";

export const USER_ID = "277660b5-520e-42f4-a997-e973753175ce";   // the sample player's (the design's), at the bottom of the Profile; Besty hands it to the support team
export const MAX = 500;               // the longest message the box takes

/* the questions: id, icon (assets/help/q-<icon>.webp), popular (the Help home's words, for the six that are there), q (All questions'),
   title and sub (the answer page's header), blocks (steps: numbered; checks: ticked; note: the light card with the orange "i"), words (what
   a message to Besty has to share with it for Besty to answer with it). draft: not in the design; the team should check the words. */
export const QUESTIONS = [
  {
    id: "review", icon: "review", q: "Why is my account under review?",
    title: "Why is my account under review?", sub: "Our security checks flagged unusual activity",
    blocks: [
      { kind: "note", title: "What this means", text: "Your account has **not** been permanently banned. Our security team is reviewing it to keep Bestplay fair for everyone. We can't share specific security details." },
      { kind: "checks", title: "What to expect", items: ["Reviews may take some time.", "You'll be **notified** once the review is completed.", "Under review for a long time? Chat with us to check the status."] },
    ],
    words: ["review", "reviewed", "suspended", "blocked", "banned", "ban", "flagged", "locked"],
  },
  {
    id: "accounts", icon: "accounts", q: "How many accounts can I create?",
    title: "How many accounts can I create?", sub: "Up to 3 with the same face verification",
    blocks: [
      { kind: "checks", title: "How accounts work", items: ["Only **one account is active** at a time.", "The most recently created account stays active.", "Older accounts are disabled automatically."] },
      { kind: "note", title: "A 4th account = ban", text: "Creating a **4th account** permanently bans all the associated accounts." },
    ],
    words: ["accounts", "how many", "second account", "another account", "new account", "multiple", "disabled"],
  },
  {
    id: "phone", icon: "phone", q: "Can I move my account to a new phone?", draft: true,
    title: "Can I move my account to a new phone?", sub: "Yes. Besty moves it for you",
    blocks: [
      { kind: "steps", title: "Before you switch", items: ["Cash out your balance on your **old phone**.", "Note your **User ID**, at the bottom of your Profile.", "Install Bestplay on the new phone and **chat with Besty**: we'll move your account."] },
      { kind: "note", title: "Don't create a new account", text: "A new account on the new phone counts toward your **3 accounts** and disables the old one. Ask us to move it instead." },
    ],
    words: ["phone", "new phone", "device", "transfer", "move", "switch", "lost my phone"],
  },
  {
    id: "face", icon: "face", q: "Face recognition isn't working",
    title: "Face check not working", sub: "Get a clean picture in one go",
    blocks: [
      { kind: "checks", title: "Before starting", items: ["Clean your camera lens with a dry cloth.", "Find a **well-lit** spot.", "Avoid strong backlight or glare."] },
      { kind: "checks", title: "During verification", items: ["Remove glasses, hats or face coverings.", "Hold the phone steady at **eye level**.", "Keep your face centered in the frame.", "Don't smile or make faces.", "Keep your head still until it's done."] },
      { kind: "note", title: "Still failing?", text: "Restart the app and try again." },
    ],
    words: ["face", "recognition", "selfie", "camera", "verification", "verify", "face check"],
  },
  {
    id: "coins", icon: "coins", popular: "Lots of coins, small payout?", q: "Lots of coins, small payout?",
    title: "Lots of coins, small payout?", sub: "The more active you are, the bigger the earnings",
    blocks: [
      { kind: "steps", title: "How to earn more", items: ["The more games you play, the **bigger the reward**.", "Mix it up: game 1 for **15 min**, then game 2, then game 3, all in the same session.", "Use **power-ups** ⚡ and **double your rewards** whenever you can.", "Win levels: they pay more than just playing! 🏆"] },
      { kind: "note", title: "More coins than last time, but less cash?", text: "Your payout is based on your activity in the games, not only on coins. Sometimes more coins give less money, and fewer coins give more!" },
      { kind: "note", title: "Will Bestplay really pay me?", text: "Yes! We pay out **every 4 hours** with no minimum, to PayPal, Amazon or charities." },
    ],
    words: ["payout", "payouts", "payouts work", "payout work", "small payout", "low payout", "payout small", "less cash", "less money", "earn more", "maximize", "conversion", "convert", "worth", "rate"],
  },
  {
    id: "provider", icon: "provider", popular: "Picked the wrong provider", q: "I picked the wrong provider",
    title: "I picked the wrong provider", sub: "e.g. Charity instead of PayPal",
    blocks: [
      { kind: "note", title: "Already cashed out?", text: "If you selected the wrong payout provider and already cashed out, we're **not able to change or reverse** the transaction." },
      { kind: "checks", title: "To avoid this next time", items: ["**Confirm the provider** before submitting your cash out.", "Make sure it matches where you want your reward sent."] },
    ],
    words: ["provider", "wrong provider", "charity", "paypal instead", "wrong method"],
  },
  {
    id: "games", icon: "games", q: "When are new games coming?",
    title: "When are new games coming?", sub: "We add new games regularly",
    blocks: [
      { kind: "note", title: "Why don't I see a game my friend has?", text: "Game availability varies by **region**, testing phase and partnerships." },
      { kind: "note", title: "How do I get them first?", text: "Keep playing! New games show up on your Home as soon as they're live for you." },
    ],
    words: ["new games", "games coming", "more games", "game my friend", "region"],
  },
  {
    id: "amazon", icon: "amazon", popular: "Redeem my Amazon Reward", q: "How do I redeem my Amazon reward?",
    title: "Redeem my Amazon reward", sub: "Your gift card code is in the app",
    blocks: [
      { kind: "steps", title: "How to redeem your reward", items: ["Go to the **Rewards** section in the app.", "Open your completed cash out.", "Copy the **security code**.", "Visit the redemption link shown in the app.", "Paste the code and follow the on-screen steps."] },
    ],
    words: ["amazon", "gift card", "giftcard", "redeem", "security code", "voucher"],
  },
  {
    id: "legit", icon: "legit", popular: "Will I really get paid?", q: "Is Bestplay legit? Will I get paid?",
    title: "Is Bestplay legit? Will I get paid?", sub: "Yes. Here's how payouts work.",
    blocks: [
      { kind: "checks", title: "How payouts work", items: ["Earnings are based on your **activity** inside the app.", "Payouts go out every **4 hours**, with **no minimum**.", "Redeem via **PayPal, Amazon or Charity**."] },
      { kind: "note", title: "Important", text: "If the payout account you entered doesn't exist, the transfer fails and the money returns to your Bestplay balance. If it exists but the details are wrong, the money may be sent there and **can't be recovered**. Double-check before cashing out!" },
    ],
    words: ["legit", "scam", "real", "really pay", "get paid", "trust", "when paid", "payout time", "every 4 hours"],
  },
  {
    id: "details", icon: "details", popular: "Wrong account name", q: "I used a wrong account name",
    title: "Wrong account name or payout details", sub: "Edit them at your next cash out",
    blocks: [
      { kind: "steps", title: "How to update your details", items: ["Start your next **cash out**.", "Tap your **email**, name or address to edit it.", "Double-check the details, then confirm."] },
      { kind: "note", title: "Already cashed out with the wrong details?", text: "If that account **doesn't exist**, the transfer fails and the money **comes back** to your Bestplay balance. If it exists but isn't yours, the money goes there and we **can't get it back**." },
    ],
    words: ["account name", "wrong name", "wrong email", "typo", "details", "payout details", "address", "wrong account"],
  },
  {
    id: "hotdeals", icon: "hotdeals", q: "Problem with a Hot Deals offer",
    title: "Problem with a Hot Deals offer", sub: "Hot Deals are run by TapJoy",
    blocks: [
      { kind: "steps", title: "How to get help with Hot Deals", items: ["Open the app menu.", "Tap **Hot Deals**.", "Contact **TapJoy** using the support link there."] },
      { kind: "note", title: "Why TapJoy and not Bestplay?", text: "Hot Deals offers are managed by third-party providers: they handle offer-specific issues." },
    ],
    words: ["hot deals", "hot deal", "offer", "tapjoy", "deal"],
  },
  {
    id: "referral", icon: "referral", popular: "Missing referral earnings", q: "Missing my referral's earnings", draft: true,
    title: "Missing my referral's earnings", sub: "Rewards come as your friend plays",
    blocks: [
      { kind: "checks", title: "How referral rewards work", items: ["Your friend joins with **your invite code**.", "You earn when they reach a **milestone**: up to **$20** per friend.", "Only money they earn **after joining** counts.", "Claim each reward in **My referrals**: it goes to your Money Balance."] },
      { kind: "note", title: "Still missing?", text: "Check your friend's milestones in **My referrals**. If one was reached but you can't claim it, chat with Besty." },
    ],
    words: ["referral", "referrals", "refer", "friend", "invite", "invited", "milestone", "code"],
  },
];
export const BY_ID = Object.fromEntries(QUESTIONS.map((x) => [x.id, x]));
// the Help home's six, in the design's order
export const POPULAR = ["coins", "amazon", "referral", "details", "legit", "provider"].map((id) => BY_ID[id]);

/** "Isn't it" -> "isnt it": lower case, no accents, no punctuation, one space between words (search and Besty both read this way) */
export const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’`]/g, "")
  .replace(/[^a-z0-9$]+/g, " ").trim();

/** All questions filtered by what is in the search box: every word typed is in the question (or its title or subtitle) */
export function search(text) {
  const words = norm(text).split(" ").filter(Boolean);
  if (!words.length) return QUESTIONS;
  return QUESTIONS.filter((x) => { const hay = norm([x.q, x.title, x.sub, x.words.join(" ")].join(" ")); return words.every((w) => hay.includes(w)); });
}

/** the question a message is about, or null: the one whose words (and the words of its question) it shares most */
export function match(text) {
  const t = " " + norm(text) + " ";
  let best = null, top = 0;
  for (const x of QUESTIONS) {
    let n = 0;
    for (const w of x.words) if (t.includes(" " + norm(w) + " ") || (norm(w).includes(" ") && t.includes(norm(w)))) n += norm(w).includes(" ") ? 2 : 1;
    if (n > top) { top = n; best = x; }
  }
  return best;
}

/* ---------- Besty's words ---------- */
export const BESTY = {
  hello: ["Hey! I'm Besty 🦊", "How can I help? Type your question below 👇"],
  // the chat opened from an answer page (its NO, or the chat button there): Besty knows which answer the player was reading
  after: (x) => `Still stuck with “${x.title}”? Tell me what happened and I'll help you out.`,
  hi: "Hi there! 👋 What can I help you with?",
  found: "Here's what I found:",
  more: "Did that help? If not, tell me a bit more.",
  coins: "Oh no! Let's look into that. Could you tell me which game you were playing?",
  restart: "Thanks! Have you tried restarting the app?",
  tryRestart: "Give it a try: close the app fully and open it again. Coins can take a few minutes to show up.",
  hand: "I'm sorry about that! I've passed this to our support team with your User ID. They'll reply right here in this chat.",
  human: `Sure! I've passed this chat to our support team with your User ID. They'll reply right here.`,
  thanks: "You're welcome! Anything else I can help with?",
  unsure: "Hmm, I'm not sure I got that. Could you say it another way? You can also look through all the questions.",
  offline: "You're offline. Tap a message to send it again when you're back.",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const YES = /\b(yes|yeah|yep|yup|did|done|tried|already|still)\b/, NO = /\b(no|nope|not yet|havent|didnt)\b/;
const COINS = /\bcoins?\b/, MISSING = /\b(missing|lost|gone|didnt|havent|not|never|no|where)\b/;

const store = createStore(), emit = store.emit;
const fresh = () => ({ log: BESTY.hello.map((text) => ({ from: "besty", text })), typing: false, feedback: {}, draft: "", query: "", widget: "fixed", spot: { side: "right", y: 1 }, offline: false, step: null, seen: null });
let S = fresh();
let run = 0;   // a new conversation (the debug menu's) makes an old one's pending replies stop
let queue = Promise.resolve(), waiting = 0;   // the replies still to come in this conversation

const say = (text, more) => { S.log = [...S.log, { from: "besty", text, ...more }]; };
const online = () => !S.offline && (typeof navigator === "undefined" || navigator.onLine !== false);

/** what Besty answers to one message, as a list of [text, extra] lines, and the step of the script it leaves the chat on */
export function answer(text, step) {
  const t = norm(text);
  if (step === "game") return { lines: [[BESTY.restart]], step: "restart" };
  if (step === "restart") {
    if (NO.test(t) && !/still/.test(t)) return { lines: [[BESTY.tryRestart]], step: "retry" };
    if (YES.test(t)) return { lines: [[BESTY.hand, { hand: true }]], step: null };
  }
  if (step === "retry" && (YES.test(t) || /still/.test(t))) return { lines: [[BESTY.hand, { hand: true }]], step: null };
  if (COINS.test(t) && MISSING.test(t) && !/payout|cash/.test(t)) return { lines: [[BESTY.coins]], step: "game" };
  if (/\b(human|agent|person|support|someone|real person)\b/.test(t)) return { lines: [[BESTY.human, { hand: true }]], step: null };
  if (/^(thanks|thank you|thx|ty|great|ok thanks|cool)\b/.test(t)) return { lines: [[BESTY.thanks]], step: null };
  const x = match(text);
  if (x) return { lines: [[BESTY.found, { link: x.id }], [BESTY.more]], step: null };
  if (/^(hi|hello|hey|hiya|yo|good (morning|afternoon|evening))\b/.test(t) && t.split(" ").length <= 3) return { lines: [[BESTY.hi]], step: null };
  return { lines: [[BESTY.unsure, { link: "all" }]], step: step };
}

// Besty's answer to one message: the dots for a moment as long as the first line, then each line
async function reply(body, me) {
  if (me !== run) return;
  const { lines, step } = answer(body, S.step);
  S.step = step;
  for (let i = 0; i < lines.length; i++) {
    await sleep(i ? 600 : 900 + Math.min(900, lines[i][0].length * 12));
    if (me !== run) break;
    say(lines[i][0], lines[i][1]);
    emit();
  }
  if (me !== run) return;
  waiting--;
  S.typing = waiting > 0; emit();
}

function ask(body) {
  const me = run;
  waiting++; S.typing = true; emit();
  queue = queue.then(() => reply(body, me));
}

export const help = {
  subscribe: store.subscribe,
  get version() { return store.version; },
  get state() { return S; },
  online,

  /** open the chat: from an answer that did not help (about: its id), Besty says it knows which; with words from a search, they are in the box */
  open({ about, draft } = {}) {
    if (about && BY_ID[about] && S.seen !== about) { S.seen = about; say(BESTY.after(BY_ID[about])); }
    if (draft && !S.draft) S.draft = String(draft).slice(0, MAX);
    emit();
  },
  type(text) { S.draft = String(text).slice(0, MAX); emit(); },
  /** what is typed in All questions' search box */
  find(text) { const q = String(text).slice(0, 80); if (q !== S.query) { S.query = q; emit(); } },

  /** send what is in the box; an empty box (spaces only) sends nothing. Besty answers after a moment of typing, one message after
      another (a message sent while it is still typing gets its answer after the one before). Offline, the message stays in the chat
      marked "Not sent", to send again with a tap (retry) */
  send(text = S.draft) {
    const body = String(text).trim().slice(0, MAX);
    if (!body) return false;
    S.draft = "";
    if (!online()) { S.log = [...S.log, { from: "you", text: body, failed: true }]; emit(); return true; }
    S.log = [...S.log, { from: "you", text: body }];
    ask(body);
    return true;
  },
  /** send a message that was not sent again (the i-th of the log); still offline, nothing changes */
  retry(i) {
    const m = S.log[i];
    if (!m || !m.failed || !online()) return false;
    S.log = S.log.map((x, k) => (k === i ? { from: "you", text: x.text } : x));
    ask(m.text);
    return true;
  },

  /** "Did this fix it?" on an answer page: "yes", "no", or null to ask again */
  feedback(id, v) { S.feedback = { ...S.feedback, [id]: v }; if (v === null) delete S.feedback[id]; emit(); },

  setWidget(mode) { S.widget = mode; emit(); },
  place(spot) { S.spot = spot; emit(); },
  setOffline(v) { S.offline = v; emit(); },

  /** the debug menu: a conversation as the design draws it (the coins that did not arrive, up to "still missing"), or a fresh one */
  sample() {
    run++; waiting = 0;
    S.log = [...BESTY.hello.map((text) => ({ from: "besty", text })),
      { from: "you", text: "Hello!" }, { from: "you", text: "Hi! I haven't received my coins after playing a game." },
      { from: "besty", text: BESTY.coins }, { from: "you", text: "Solitaire" }, { from: "besty", text: BESTY.restart }];
    S.step = "restart"; S.typing = false; S.draft = "Yes, but my coins are still missing"; emit();
  },
  /** a new conversation, keeping the chat button's option and the Offline switch; all: everything as it starts (the website's Help flow) */
  reset(all = false) { run++; waiting = 0; const keep = all ? {} : { widget: S.widget, spot: S.spot, offline: S.offline }; S = { ...fresh(), ...keep }; emit(); },
  /** a conversation as one of Figma's chat frames draws it (the website's Help flow): log (by default the hello), and typing, draft, step,
      seen; no reply is on its way */
  pose(more = {}) { run++; waiting = 0; S = { ...S, log: BESTY.hello.map((text) => ({ from: "besty", text })), typing: false, draft: "", step: null, seen: null, ...more }; emit(); },
  /** Besty writing, for a screenshot of the dots: stays until the next message */
  showTyping() { S.typing = true; emit(); },
};
