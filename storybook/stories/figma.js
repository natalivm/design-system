/* What Figma says about a component, for its page here: a link to it, its properties, and where it lives in the app. It is read from
   design-system/figma-home/snapshot.json (the last extract of the Figma file's Home page, with a "code" line per component) and, for the
   cash-out's components on the page "Home - Cash out", cashout-components.json beside it, so the Storybook never says something they do
   not. figma("Onboarding/Button") finds the component, or the variants of a set ("... / Tone=Go, ..."). */
import snap from "../../design-system/figma-home/snapshot.json";
import cashout from "../../design-system/figma-home/cashout-components.json";

export const FILE = "xx3Wl01iiG5MWSoqtC0vz8";
export const link = (id) => `https://www.figma.com/design/${FILE}/?node-id=${id.replace(":", "-")}`;
const esc = (s) => String(s).replace(/([*_<>])/g, "\\$1");

export function figma(name) {
  const C = { ...snap.components, ...cashout.components };
  const parts = C[name] ? [[name, C[name]]] : Object.keys(C).filter((k) => k.startsWith(name + " / ")).map((k) => [k, C[k]]);
  if (!parts.length) return `**Figma:** not in the snapshot yet (${esc(name)}). Add the component in Figma, then to snapshot.json (or cashout-components.json).`;
  const [, first] = parts[0];
  const out = [];
  if (parts.length === 1) out.push(`**Figma:** [${esc(name)}](${link(first.id)}), ${first.size[0]} × ${first.size[1]}`);
  else {
    // a set: its variant properties, from the variants' names ("Tone=Go, Size=Card")
    const axes = {};
    for (const [k] of parts) for (const kv of k.slice(name.length + 3).split(", ")) { const [a, v] = kv.split("="); (axes[a] = axes[a] || []).includes(v) || axes[a].push(v); }
    out.push(`**Figma:** ${esc(name)}, a set of ${parts.length}: ` + parts.map(([k, c]) => `[${esc(k.slice(name.length + 3))}](${link(c.id)})`).join(" · "));
    out.push("**Variants:** " + Object.entries(axes).map(([a, vs]) => `${esc(a)} = ${vs.map(esc).join(", ")}`).join("; "));
  }
  const props = Object.entries(first.props || {});
  if (props.length) out.push("**Properties:** " + props.map(([k, v]) => typeof v === "boolean" ? `${esc(k)} (on or off, ${v ? "on" : "off"})` : /^\d+:\d+$/.test(v) ? `${esc(k)} (a swap)` : `${esc(k)} (text, “${esc(v.replace(/\n/g, " / "))}”)`).join(", "));
  if (first.code) out.push(`**In the app:** ${esc(first.code)}`);
  return out.join("\n\n");
}

/** a page's description: what the component is, then what Figma says about it (one component, or several that one app part draws) */
export const about = (text, name) => [text, ...[].concat(name).map(figma)].join("\n\n");

/** the docs parameters for a component: <Meta> description from about() */
export const docs = (text, name) => ({ docs: { description: { component: about(text, name) } } });

export default snap;
