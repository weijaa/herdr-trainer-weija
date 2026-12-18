// Modified from Herdr's shipped "company-tabs" mod (Apache-2.0); changed for the 訓練家 weija layout. See NOTICE.
// Party HQ: the tab bar as a row of move buttons. Click to pick, double-click to
// rename, right-click for the tab menu, wheel to step through them.
import { View, div, svg, image } from "gpui-kit";
import { h_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, run, openOverlay, theme, window, shared, layout } from "herdr";
import { MONO, P, COND, find } from "./kit.js";

// Same cleanup as the agents list: drop a leading status glyph.
const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").replace(/^\[ [!.] \] /, "").trim();

function label(tab, lead) {
  const prog = lead?.program?.name;
  const base = tab.named ? tab.name : prog ?? "Terminal";
  if (!lead?.program?.agent) return base;
  const live = clean(lead.title);
  const path = /^[~/]|^[A-Za-z]:\\/.test((lead.title ?? "").replace(/^[^\p{L}\p{N}~/]+/u, ""));
  const telling = live && live !== lead.terminal && live !== prog && !path && !live.includes("@") && live.toLowerCase() !== lead.program.key;
  return (tab.name === prog || !tab.named) && telling ? live : base;
}

// Each program gets a "type" color, like a move's type.
const TYPES = ["#f08030", "#6890f0", "#78c850", "#f8d030", "#a040a0", "#e0c068", "#98d8d8", "#f85888", "#b8a038", "#705898"];
const typeOf = (key) => {
  if (!key) return "#a8a878";
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TYPES[h % TYPES.length];
};

export default class PartyTabs extends View {
  init() {
    this.scroll = ScrollHandle.new();
    try { this.panels = JSON.parse(localStorage.getItem("panels") ?? "{}"); } catch { this.panels = {}; }
    if (!this.panels || typeof this.panels !== "object" || Array.isArray(this.panels)) this.panels = {};
    this.swipe = { acc: 0, at: 0, last: 0 };
  }

  wheel(e) {
    if (e.delta_lines) {
      if (e.delta_lines.y) run(e.delta_lines.y > 0 ? "tab.prev" : "tab.next");
      return;
    }
    const s = this.swipe, now = Date.now();
    if (now - s.at > 250 || e.delta.y * s.acc < 0) s.acc = 0;
    s.at = now;
    s.acc += e.delta.y;
    if (Math.abs(s.acc) < 30 || now - s.last < 120) return;
    s.acc = 0; s.last = now;
    run(e.delta.y > 0 ? "tab.prev" : "tab.next");
  }

  // The side panel is remembered per space, as in Pixel HQ.
  syncPanel(space, panel, body, enabled) {
    if (!space || !panel) return;
    const now = panel.hidden ? null : body?.active ?? null;
    if (space.id !== this.space) {
      const first = this.space === undefined;
      this.space = space.id; this.pending = null;
      if (!(first && !(space.id in this.panels))) {
        const stored = this.panels[space.id] ?? null, want = enabled.includes(stored) ? stored : null;
        if (want !== now) {
          this.pending = { want, until: Date.now() + 1000 };
          if (want) { run("layout.select", { stack: "panel-body", child: want }); run("layout.show", { id: "panel" }); }
          else run("layout.hide", { id: "panel" });
          return;
        }
      }
    }
    if (this.pending) {
      if (this.pending.want !== now && Date.now() < this.pending.until) return;
      this.pending = null;
    }
    if (this.panels[space.id] === now) return;
    this.panels[space.id] = now;
    localStorage.setItem("panels", JSON.stringify(this.panels));
  }

  render() {
    const t = theme();
    const space = spaces().find((p) => p.active);
    const shown = space?.tabs ?? [];
    const active = shown.findIndex((x) => x.active);
    if (active !== this.lastActive) { this.lastActive = active; if (active >= 0) this.scroll.scroll_to_item(active); }
    const stop = (_e, cx) => cx.stop_propagation();

    const move = (c) => {
      const lead = panes().find((p) => p.tab === c.id && p.program?.agent) ?? panes().find((p) => p.tab === c.id);
      const program = lead?.program;
      const type = typeOf(program?.key);
      const on = c.active;
      const st = c.status;
      return h_flex().id(`tab-${c.id}`).flex_none().h(32).rounded(9).bg(on ? P.boxEdge : P.cardEdge).p(2).cursor_pointer()
        .on_mouse_down("left", (e, cx) => { cx.stop_propagation(); if (e.click_count === 2) run("tab.rename", { id: c.id }); else run("tab.select", { id: c.id }); })
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: space.id } } }); })
        .child(h_flex().h_full().rounded(7).overflow_hidden().bg(on ? P.cream : P.card).items_center()
          .hover((s) => s.bg(on ? P.cream : P.cardHi))
          .child(div().w(6).h_full().bg(type))
          .child(h_flex().h_full().pl(7).pr(9).gap(6).items_center()
            .when(on, (el) => el.child(div().text_size(10).font_bold().text_color(P.red).child("▶")))
            .when(Boolean(program?.icon), (el) => el.child(program.tint ? svg(program.icon).size(13).text_color(on ? P.ink : "#ffffff") : image(program.icon).size(13)))
            .child(div().max_w(180).truncate().font_family(MONO).font_bold().text_size(11.5).text_color(on ? P.ink : "#ffffff")
              .child(c.zoomed ? `${label(c, lead)} ⤢` : label(c, lead)))
            .when(Boolean(st && st !== "idle"), (el) => el.child(div().size(7).rounded_full().bg(COND[st]?.color ?? "#fff")
              .when(st === "working" || st === "blocked", (d) => d.loop("opacity", { from: 0.3, to: 1, period: 800 }))))
            .when(on, (el) => el.child(div().id(`close-${c.id}`).px(3).rounded(4).cursor_pointer().text_size(11).font_bold().text_color(P.boxText)
              .hover((s) => s.bg("#00000018"))
              .on_mouse_down("left", stop)
              .on_click((_e, cx) => { cx.stop_propagation(); run("tab.close", { id: c.id }); })
              .child("×")))));
    };

    const pill = (id, child, tip, action, on = false) => div().id(id).flex_none().h(30).min_w(30).px(on === null ? 0 : 9).rounded(15).cursor_pointer()
      .flex().items_center().justify_center()
      .bg(on ? P.yellow : P.card).border(2).border_color(on ? "#a07800" : P.cardEdge)
      .font_family(MONO).font_bold().text_size(10.5).text_color(on ? P.ink : "#ffffff")
      .hover((s) => s.bg(on ? P.yellow : P.cardHi))
      .when(Boolean(tip), (el) => el.tooltip(tip))
      .on_mouse_down("left", stop).on_click(action).child(child);

    const root = layout(), w = window(), sidebar = find(root, "sidebar");
    const lightsPadding = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen && root?.traffic_lights
      ? Math.max(10, (root.traffic_lights[0] + 64) - (sidebar?.hidden ? 0 : sidebar?.size?.px ?? 0))
      : 10;
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const enabled = shared("workspace.panels") ?? ["files", "changes"];
    this.syncPanel(space, panel, body, enabled);
    const panelPill = (id, text) => {
      const on = Boolean(panel && !panel.hidden && body?.active === id);
      return pill(`panel-${id}`, text, null, () => {
        if (on) run("layout.hide", { id: "panel" });
        else { run("layout.select", { stack: "panel-body", child: id }); run("layout.show", { id: "panel" }); }
      }, on);
    };
    const winBtn = (id, icon, action) => div().id(id).flex_none().size(28).rounded(14).flex().items_center().justify_center().cursor_pointer()
      .hover((s) => s.bg(id === "close-window" ? P.red : "#ffffff22"))
      .on_mouse_down("left", stop).on_click(action)
      .child(svg(`mods/party-tabs/${icon}.svg`).size(13).text_color(P.cream));

    return h_flex().size_full().min_w(0).pr(8).pl(lightsPadding).gap(6).items_center().bg(t.chrome)
      .on_scroll_wheel((e) => this.wheel(e))
      .child(h_flex().id("tab-scroll").flex_1().min_w(0).h_full().items_center().gap(5).overflow_x_scrollbar().track_scroll(this.scroll)
        .children(shown.map(move)))
      .child(pill("tab-new", "+", "新分頁", () => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })))
      .when(enabled.includes("files"), (el) => el.child(panelPill("files", "FILES")))
      .when(enabled.includes("changes"), (el) => el.child(panelPill("changes", "CHANGES")))
      .when(Boolean(w?.buttons), (el) => el
        .child(winBtn("minimize", "win-min", () => run("window.minimize")))
        .child(winBtn("maximize", w.maximized ? "win-restore" : "win-max", () => run("window.maximize")))
        .child(winBtn("close-window", "win-close", () => run("window.close"))));
  }
}
