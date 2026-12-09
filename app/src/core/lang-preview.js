/* The debug menu's Chinese and Japanese preview (its buttons are in core/debug.js). The app's fonts have no Chinese or Japanese letters:
   Plus Jakarta Sans and Baloo 2 stop at Latin, Vietnamese, Cyrillic and Devanagari. This shows what a translated app would look like.

   Every word on the screen becomes sample Chinese (simplified) or Japanese, of about the width a translation has: Chinese about 0.4 of
   a character per English letter, Japanese about 0.6, with their own commas and stops. Numbers, prices, codes and emoji stay, and so do the words inside pictures. It is
   not a translation: the samples are real words, taken in turn from a pool, the same English giving the same sample each time.

   Where the letters come from:
     the phone's own font   what happens today: the letters our fonts lack come from the phone (PingFang or Hiragino on an iPhone, Noto
                            Sans CJK on Android)
     paired fonts           the fonts a translation would add, for those letters only: Noto Sans SC or JP beside Plus Jakarta Sans,
                            Noto Sans SC Black or M PLUS Rounded 1c beside Baloo. Their Chinese and Japanese slices are taken from Google
                            Fonts and given the names of our fonts, so a text in Plus Jakarta Sans or Baloo 2 finds them; every other
                            letter stays our fonts'.

   It follows the app as it draws: a text the app changes, or adds, is turned too. Off, every text goes back. The choice holds for the tab
   (sessionStorage), not in the website's frames. */
import { createStore } from "./store.js";

const POOL = {
  zh: "获取帮助金币提现现金奖励立即聊天每日任务完成后领取开始游戏继续玩邀请好友一起赚钱宝箱活动排行榜个人资料应用设置选择语言给我们评分常见问题" +
    "联系客服使用条款隐私政策总收入今天已完成下一步恭喜你已解锁首次提现开启通知账户审核中新游戏即将上线越活跃收益越多分享给朋友再玩一局领取奖励" +
    "查看全部问题我的金币去哪了每四小时到账没有最低限额",
  ja: "コインを集めて現金に交換しようヘルプを受ける今すぐチャットデイリータスクを完了して報酬を受け取るゲームを始めるプレイを続ける友達を招待して" +
    "もっと稼ごう宝箱イベントランキングプロフィールアプリ設定言語を選ぶアプリを評価するよくある質問サポートに連絡利用規約プライバシーポリシー" +
    "合計収益今日完了次へおめでとうございます初めての出金通知をオンにするアカウント審査中新しいゲームがもうすぐ登場遊ぶほど稼げる",
};
const RATIO = { zh: 0.4, ja: 0.6 };
const NO_START = "ーッャュョァィゥェォっゃゅょぁぃぅぇぉをんン";   // a sample does not start on a mark that only follows another letter
const FULL = { ",": "，", ".": "。", "!": "！", "?": "？", ":": "：", ";": "；" }, COMMA = { zh: "，", ja: "、" };
// the fonts beside ours, by language: Google Fonts' family and weight -> the name and weight of ours they stand in for
const PAIRS = {
  zh: { query: "family=Noto+Sans+SC:wght@500;700;900", to: { "Noto Sans SC": { 500: ["Plus Jakarta Sans", 500], 700: ["Plus Jakarta Sans", 700], 900: ["Baloo 2", 800] } } },
  ja: { query: "family=Noto+Sans+JP:wght@500;700&family=M+PLUS+Rounded+1c:wght@800", to: { "Noto Sans JP": { 500: ["Plus Jakarta Sans", 500], 700: ["Plus Jakarta Sans", 700] }, "M PLUS Rounded 1c": { 800: ["Baloo 2", 800] } } },
};
export const PAIR_NAMES = { zh: "Noto Sans SC beside Jakarta, Noto Sans SC Black beside Baloo", ja: "Noto Sans JP beside Jakarta, M PLUS Rounded 1c beside Baloo" };
const SKIP = ".dbg-menu, .dbg-btn, .dbg-scrim, #splash, #rotate, script, style, textarea";
const KEY = "bp-lang-preview";

const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h; };
function sample(word, n, l) {
  const pool = POOL[l];
  let at = hash(word) % pool.length;
  while (NO_START.includes(pool[at])) at = (at + 1) % pool.length;
  let out = "";
  for (let i = 0; i < n; i++) out += pool[(at + i) % pool.length];
  return out;
}
// a run of words (letters only: a token with a digit in it, a code or a version, stays) and the stop after it
const WORDS = /(?<![\w$])([A-Za-z][A-Za-z'’-]*(?:[  ]+[A-Za-z][A-Za-z'’-]*)*)(?!\w)([,.!?:;]?)/g;
const CJK = "\\u3000-\\u9fff\\uff01-\\uff5e";
const GAP = new RegExp(`([${CJK}])[ \\u00a0]+(?=[${CJK}])`, "g");
export function convert(text, l) {
  return text.replace(WORDS, (_, run, stop) => {
    const letters = run.replace(/[^A-Za-z]/g, "").length;
    return sample(run, Math.max(1, Math.round(letters * RATIO[l])), l) + (stop === "," ? COMMA[l] : stop ? FULL[stop] : "");
  }).replace(GAP, "$1");   // no spaces between Chinese or Japanese words
}

const store = createStore();
const shown = new Map();   // a text node turned -> { from: the app's words, to: what is shown }
const held = new Map();    // an element whose placeholder was turned -> the same
let lang = null, paired = false, failed = false, observer = null, fontsCss = null;

function turnText(node) {
  const rec = shown.get(node);
  if (rec && node.data === rec.to) return;   // what this wrote
  const from = node.data;
  if (!/[A-Za-z]/.test(from) || !node.parentElement || node.parentElement.closest(SKIP)) { shown.delete(node); return; }
  const to = convert(from, lang);
  shown.set(node, { from, to });
  if (to !== from) node.data = to;
}
function turnPlaceholder(el) {
  const rec = held.get(el), now = el.getAttribute("placeholder");
  if (now == null || (rec && now === rec.to) || el.closest(SKIP)) return;
  const to = convert(now, lang);
  held.set(el, { from: now, to });
  if (to !== now) el.setAttribute("placeholder", to);
}
function walk(root) {
  if (root.nodeType === 3) return turnText(root);
  if (root.nodeType !== 1 || root.closest(SKIP)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) turnText(n);
  if (root.hasAttribute("placeholder")) turnPlaceholder(root);
  root.querySelectorAll("[placeholder]").forEach(turnPlaceholder);
}

function start() {
  const app = document.getElementById("app");
  walk(app);
  observer = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") turnText(m.target);
      else if (m.type === "attributes") turnPlaceholder(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  observer.observe(app, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder"] });
}
function stop() {
  if (observer) observer.disconnect();
  observer = null;
  for (const [node, rec] of shown) if (node.data === rec.to) node.data = rec.from;
  for (const [el, rec] of held) if (el.getAttribute("placeholder") === rec.to) el.setAttribute("placeholder", rec.from);
  shown.clear(); held.clear();
}

// the paired fonts: Google Fonts' Chinese or Japanese slices, under our fonts' names; every slice of another script, and every range below
// the CJK blocks (arrows, symbols, punctuation), is left out, so those stay our fonts'
async function loadPairs(l) {
  failed = false;
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?" + PAIRS[l].query + "&display=swap")).text();
    const faces = [];
    for (const m of css.matchAll(/(\/\*[^*]*\*\/\s*)?@font-face\s*\{([^}]*)\}/g)) {
      if (m[1]) continue;   // a slice named for its script (latin, cyrillic, greek...)
      const body = m[2], fam = (/font-family:\s*'([^']+)'/.exec(body) || [])[1], w = (/font-weight:\s*(\d+)/.exec(body) || [])[1];
      const to = PAIRS[l].to[fam] && PAIRS[l].to[fam][w], range = /unicode-range:\s*([^;]+)/.exec(body);
      if (!to || !range) continue;
      const cjk = range[1].split(",").map((r) => r.trim()).filter((r) => parseInt(r.slice(2), 16) >= 0x2e80);
      if (!cjk.length) continue;
      faces.push("@font-face {" + body.replace(/font-family:[^;]+;/, `font-family: '${to[0]}';`).replace(/font-weight:[^;]+;/, `font-weight: ${to[1]};`)
        .replace(/unicode-range:[^;]+;/, `unicode-range: ${cjk.join(", ")};`) + "}");
    }
    if (!faces.length) throw new Error("no faces");
    if (lang !== l || !paired) return;   // changed while loading
    fontsCss = fontsCss || document.head.appendChild(Object.assign(document.createElement("style"), { id: "lang-preview-fonts" }));
    fontsCss.textContent = faces.join("\n");
  } catch (e) {
    failed = true;
  }
  store.emit();
}
function setFonts() {
  if (fontsCss) fontsCss.textContent = "";
  if (lang && paired) loadPairs(lang);
}
function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ lang, paired })); } catch (e) {} }

export const langPreview = {
  get lang() { return lang; },
  get paired() { return paired; },
  /** the paired fonts could not be loaded (no connection): the phone's own font shows */
  get failed() { return failed && paired; },
  /** "zh", "ja", or null for the app's own words */
  set(l) {
    if (l === lang) return;
    stop(); lang = POOL[l] ? l : null;
    if (lang) start();
    setFonts(); save(); store.emit();
  },
  pair(on) { if (paired === !!on) return; paired = !!on; setFonts(); save(); store.emit(); },
  subscribe: store.subscribe,
  get version() { return store.version; },
};

// the tab's choice, after a reload (not in the website's frames)
if (window.parent === window) try {
  const was = JSON.parse(sessionStorage.getItem(KEY) || "null");
  if (was && POOL[was.lang]) { paired = !!was.paired; langPreview.set(was.lang); }
} catch (e) {}
