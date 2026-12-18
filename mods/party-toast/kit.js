// Party HQ kit: shared look for the party-* mods (copied into each mod folder).
import { div, image } from "gpui-kit";
import { h_flex } from "gpui-base";

export const MONO = "JetBrains Mono";

export const P = {
  red: "#e8453a", redDark: "#9c2a22",
  cream: "#fbf6e6", ink: "#14203c",
  card: "#3b7fd0", cardEdge: "#163a76", cardHi: "#62a4ee",
  sel: "#f08a3c", selEdge: "#7c3210", selHi: "#ffbb78",
  empty: "#244c86",
  yellow: "#f8d030",
  hpG: "#58d068", hpY: "#f8c830", hpR: "#f05038", hpTrack: "#1c2a48",
  box: "#f8f8f0", boxEdge: "#33466e", boxInner: "#a8bce0", boxText: "#283048",
};

// A capsule ball: red top, cream bottom, dark band and a round button.
export function ball(size, { dim = false } = {}) {
  // Original "party capsule": a rounded square, red lid over a cream base,
  // with a small yellow gem latch in the middle.
  const edge = size >= 20 ? 2 : 1;
  const inner = size - edge * 2;
  const band = Math.max(2, Math.round(size / 9));
  const gem = Math.max(4, Math.round(size * 0.34));
  return div().relative().flex_none().size(size).rounded(Math.round(size * 0.3)).overflow_hidden().bg(P.ink)
    .when(dim, (el) => el.opacity(0.4))
    .child(div().absolute().left(edge).top(edge).size(inner).rounded(Math.round(inner * 0.26)).overflow_hidden()
      .child(div().absolute().left(0).right(0).top(0).h(inner * 0.46).bg(P.red))
      .child(div().absolute().left(0).right(0).bottom(0).h(inner * 0.54).bg(P.cream))
      .child(div().absolute().left(0).right(0).top(inner * 0.46 - band / 2).h(band).bg(P.ink))
      .child(div().absolute().left(Math.max(1, inner * 0.14)).top(Math.max(1, inner * 0.1)).w(Math.max(2, inner * 0.22)).h(Math.max(1, inner * 0.1)).rounded(2).bg("#ffffff66")))
    .child(div().absolute().left(size / 2 - gem / 2).top(size * 0.46 - gem / 2 + edge * 0.5).size(gem).rounded(Math.max(1, Math.round(gem * 0.25))).bg(P.ink)
      .child(div().absolute().left(edge).top(edge).size(gem - edge * 2).rounded(Math.max(1, Math.round(gem * 0.2))).bg(P.yellow)));
}

// Each agent program has its own partner creature (original pixel art in
// mods/party-agents/creatures/); anything else gets the party capsule.
// Each family has a pool; every agent session (terminal) gets its own member,
// kept in shared "party.creatures" ({ address: creature }) so it stays across restarts.
const FAMILIES = [
  [/claude/i, "claude", ["claude-fox", "claude-chick", "claude-blob", "claude-ghost"]],
  [/codex/i, "codex", ["codex-blob", "codex-fox", "codex-chick", "codex-ghost"]],
];
function familyOf(program, app) {
  const id = `${program?.key ?? ""} ${program?.name ?? ""} ${app ?? ""}`;
  return FAMILIES.find(([re]) => re.test(id)) ?? null;
}
export function creatureOf(program, app) { return familyOf(program, app)?.[1] ?? null; }

// Give every agent without a fitting creature the first one of its pool that no other
// live agent of that family has. Returns the new map, or null when nothing changed.
export function assignCreatures(list, current) {
  const map = { ...(current ?? {}) };
  let changed = false;
  for (const a of list) {
    const fam = familyOf(a.program, a.app);
    if (!fam) continue;
    const pool = fam[2];
    if (pool.includes(map[a.address])) continue;
    const taken = new Set(list.filter((b) => b.address !== a.address).map((b) => map[b.address]));
    map[a.address] = pool.find((c) => !taken.has(c)) ?? pool[list.indexOf(a) % pool.length];
    changed = true;
  }
  return changed ? map : null;
}

export function creatureFor(program, app, address, assigned) {
  const fam = familyOf(program, app);
  if (!fam) return null;
  const mine = assigned?.[address];
  return fam[2].includes(mine) ? mine : fam[2][0];
}

export function partner(program, app, size, opts = {}, address = null, assigned = null) {
  const c = creatureFor(program, app, address, assigned);
  if (!c) return ball(size, opts);
  return image(`mods/party-agents/creatures/${c}.svg`).flex_none().size(size).when(Boolean(opts.dim), (el) => el.opacity(0.4));
}

// HP: what is left of the context window (100 − used). null when the agent doesn't report it.
export const hpColor = (hp) => (hp == null ? "#8fa6cc" : hp > 50 ? P.hpG : hp > 20 ? P.hpY : P.hpR);

export function hpBar(hp, width, height = 6) {
  const fill = hp == null ? width : Math.max(hp > 0 ? 2 : 0, Math.round(((width - 4) * hp) / 100));
  return h_flex().flex_none().h(height + 4).w(width).items_center().px(2).rounded(height).bg(P.ink)
    .child(div().h(height).w(width - 4).rounded(height / 2).bg(P.hpTrack)
      .child(div().h_full().w(hp == null ? width - 4 : fill).rounded(height / 2).bg(hpColor(hp))
        .when(hp == null, (el) => el.opacity(0.35))));
}

// Context left, read off the agent's screen ("Context 27% used", "Context left until
// auto-compact: 12%", "40% context left"). Returns HP 0..100 or null.
export function hpFromScreen(text) {
  let hp = null;
  for (const line of (text ?? "").split("\n")) {
    let m = /context\s+(\d{1,3})%\s+used/i.exec(line);
    if (m) { hp = 100 - Number(m[1]); continue; }
    m = /context left[^\d]{0,30}(\d{1,3})%/i.exec(line) ?? /(\d{1,3})%\s+context\s+left/i.exec(line);
    if (m) { hp = Number(m[1]); continue; }
    // A status line's "Context ▓▓░░ 19% 187k/1M": the percent used.
    m = /context[^\d%\n]{0,30}?(\d{1,3})%\s+[\d.]+k?\s*\/\s*[\d.]+[kKmM]/i.exec(line);
    if (m) hp = 100 - Number(m[1]);
  }
  return hp == null ? null : Math.max(0, Math.min(100, hp));
}

// HP for a terminal: what party-agents last read off its screen (shared "party.hp"),
// else the context labels the Pixel HQ status-line scripts leave on terminals.
export function vitals(term, prog, seen) {
  const labels = term?.labels ?? {};
  const p = (prog ?? "").toLowerCase();
  const pick = (k) => (/claude/.test(p) ? labels[`claude.${k}`] : /codex/.test(p) ? labels[`codex.${k}`] : p === "antigravity" ? labels[`agy.${k}`] : undefined) ?? labels[`agent.${k}`];
  const used = Number.parseInt(pick("context"), 10);
  const fromScreen = seen?.[term?.address];
  return {
    hp: Number.isFinite(fromScreen) ? fromScreen : Number.isFinite(used) ? Math.max(0, Math.min(100, 100 - used)) : null,
    model: pick("model") || null,
  };
}

// Status as a battle condition tag.
export const COND = {
  working: { tag: "ATK", text: "出招中", color: "#58c8f0" },
  blocked: { tag: "!!", text: "等你下指令", color: "#f05038" },
  done: { tag: "WIN", text: "完成", color: "#58d068" },
  idle: { tag: "SLP", text: "休息", color: "#a0acc4" },
};

export function condChip(status, { short = false } = {}) {
  const c = COND[status] ?? COND.idle;
  return h_flex().flex_none().h(16).px(5).gap(4).items_center().rounded(4).bg(c.color)
    .font_family(MONO).font_bold().text_size(9).text_color(P.ink)
    .child(c.tag)
    .when(!short, (el) => el.child(div().text_size(9).child(c.text)));
}

// A message box: cream fill, dark frame, light inner line, like a game's text window.
export function textBox(el) {
  return el.rounded(8).bg(P.box).border(3).border_color(P.boxEdge).text_color(P.boxText).font_family(MONO);
}

// Agent display name: the name given in the pane header, else the pane's, else the program's.
export function agentName(a, names) {
  const custom = (names ?? {})[a.pane]?.name;
  if (custom) return custom;
  if (a.pane_name) return a.pane_name;
  return a.program?.name ?? a.app ?? "夥伴";
}

export function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

// Moments: how each one looks on the party card and how long it plays.
export const FX = {
  win: { ms: 3500, tag: "WIN!", fill: "#f8d030", edge: "#9a7400", hi: "#fff0a0", ink: P.ink, sub: "#5a4400", chip: "#ffffff", chipInk: "#c07a00", say: (n) => `${n} 完成任務！` },
  alert: { ms: 3500, tag: "HELP", fill: "#f05038", edge: "#7a1a10", hi: "#ff9a88", ink: "#ffffff", sub: "#ffe0da", chip: "#ffffff", chipInk: P.hpR, say: (n) => `${n} 需要你！` },
  go: { ms: 1800, tag: "GO!", fill: "#ffffff", edge: P.cardEdge, hi: "#ffffff", ink: P.ink, sub: "#4a5878", chip: P.red, chipInk: "#ffffff", say: (n) => `去吧！${n}！` },
};

// Toasts for the moments. The kind rides in the title as "⟦kind⟧" for party-toast.
export function fxToast(kind, name, space, icon) {
  const t = {
    win: { title: `${name} 完成任務！`, body: `${space} · 獲得了經驗值！`, level: "success" },
    alert: { title: `${name} 需要你下指令！`, body: `${space} · 快回去看看`, level: "warning" },
    go: { title: `去吧！${name}！`, body: `${space} · 加入了隊伍`, level: "info" },
    faint: { title: `${name} 回到球裡了`, body: `${space} · 辛苦了`, level: "info" },
  }[kind];
  return { ...t, title: `⟦${kind}⟧${t.title}`, timeout: kind === "go" || kind === "faint" ? 3000 : 5000, ...(icon ? { icon } : {}) };
}
