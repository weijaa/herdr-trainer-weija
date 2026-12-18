// Modified from Herdr's shipped "company-spaces" mod (Apache-2.0); changed for the 訓練家 weija layout. See NOTICE.
// Party HQ: spaces as storage boxes. Click to switch, right-click for the space menu.
import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, agents, run, openOverlay, theme, layout, shared } from "herdr";
import { MONO, P, ball, partner, COND, find } from "./kit.js";

const RANK = { blocked: 3, working: 2, done: 1, idle: 0 };

export default class PartySpaces extends View {
  render() {
    const t = theme();
    const all = spaces();
    const crew = agents();
    const collapsed = (find(layout(), "sidebar")?.size?.px ?? Infinity) < 160;

    const row = (s, i) => {
      const mine = crew.filter((a) => a.space === s.id);
      const st = mine.reduce((best, a) => (RANK[a.status] > RANK[best] ? a.status : best), s.status ?? "idle");
      const cond = COND[st] ?? COND.idle;
      const active = s.active;
      if (collapsed) {
        return div().id(`sp-${s.id}`).size(30).flex_none().rounded(8).cursor_pointer().flex().items_center().justify_center()
          .bg(active ? P.cream : P.card).border(2).border_color(active ? P.yellow : P.cardEdge)
          .font_family(MONO).font_bold().text_size(12).text_color(active ? P.ink : "#ffffff")
          .tooltip(s.name).on_click(() => run("space.select", { id: s.id }))
          .child((s.name || "?").slice(0, 1).toUpperCase());
      }
      return h_flex().id(`sp-${s.id}`).flex_none().w_full().h(30).px(8).gap(7).items_center().rounded(8).cursor_pointer()
        .bg(active ? P.cream : "#00000000").border(2).border_color(active ? P.yellow : "#00000000")
        .hover((x) => x.bg(active ? P.cream : "#ffffff18"))
        .on_click(() => run("space.select", { id: s.id }))
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, height: 260, props: { tab: "space", target: { id: s.id } } }); })
        .child(div().flex_none().w(28).font_family(MONO).font_bold().text_size(9).text_color(active ? P.red : P.yellow).child(`B${String(i + 1).padStart(2, "0")}`))
        .child(div().flex_1().min_w(0).truncate().font_family(MONO).font_bold().text_size(12).text_color(active ? P.ink : "#ffffff")
          .child(s.machine ? `${s.name} @${s.machine}` : s.name))
        .child(h_flex().flex_none().gap(2).children(mine.slice(0, 4).map((a) => partner(a.program, a.app, 14, {}, a.address, shared("party.creatures")))))
        .when(st !== "idle", (el) => el.child(div().flex_none().size(8).rounded_full().bg(cond.color)
          .when(st === "working" || st === "blocked", (d) => d.loop("opacity", { from: 0.3, to: 1, period: 800 }))));
    };

    return v_flex().size_full().bg(t.chrome).px(collapsed ? 0 : 10).pt(4).pb(6).gap(3)
      .when(collapsed, (el) => el.items_center())
      .when(!collapsed, (el) => el.child(h_flex().flex_none().h(22).px(2).items_center().justify_between()
        .child(div().font_family(MONO).font_bold().text_size(11).text_color(P.yellow).child(`箱子 ${all.length}`))
        .child(div().id("space-new").size(22).rounded(11).flex().items_center().justify_center().cursor_pointer()
          .tooltip("新增箱子（space）").hover((s) => s.bg("#ffffff22"))
          .on_click(() => run("space.new"))
          .child(div().font_family(MONO).font_bold().text_size(14).text_color(P.cream).child("+")))))
      .child(v_flex().id("space-list").flex_1().min_h(0).gap(2).overflow_y_scrollbar().when(collapsed, (el) => el.items_center()).children(all.map(row)));
  }
}
