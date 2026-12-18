// Modified from Herdr's shipped "company-pane" mod (Apache-2.0); changed for the 訓練家 weija layout. See NOTICE.
// Party HQ: each pane's header as a battle status box (name, condition, HP).
import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, terminals, props, run, home, layout, shared } from "herdr";
import { MONO, P, ball, partner, hpBar, vitals, condChip } from "./kit.js";

function paneFrame(node) {
  if (!node || node.hidden) return null;
  if (node.content?.tab && node.content.pane) return node.content.pane;
  let children = node.children ?? [];
  if (node.type === "stack") {
    const visible = children.filter((c) => !c.hidden);
    children = [visible.find((c) => c.id === node.active) ?? visible[0]];
  }
  for (const c of children) { const f = paneFrame(c); if (f) return f; }
  return null;
}

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") || cwd.startsWith(h + "\\") ? "~" + cwd.slice(h.length) : cwd;
}

export default class PartyPane extends View {
  init() { this.hovered = false; }

  me() { return panes().find((p) => p.pane === props()?.pane); }

  button(id, icon, command, args) {
    return div().id(id).p(4).rounded(6).cursor_pointer()
      .hover((s) => s.bg("#00000014"))
      .on_click((_e, cx) => { cx.stop_propagation(); run(command, args); })
      .child(svg(`mods/party-pane/${icon}.svg`).size(14).text_color(P.boxText));
  }

  render() {
    const p = this.me();
    if (!p) return div();
    const pane = p.pane;
    const bottom = paneFrame(layout())?.header?.position === "bottom";
    const custom = (shared("pixel-hq.names") ?? {})[pane] ?? {};
    const agent = Boolean(p.program?.agent);
    const name = custom.name ?? (((agent || p.program?.shell) && p.program.name) || p.title || p.program?.name || "shell");
    const term = (terminals() ?? []).find((k) => k.address === p.terminal);
    const v = vitals(term ?? { address: p.terminal }, p.program?.name ?? p.app, shared("party.hp"));
    const st = p.status ?? "idle";

    let mark = div().child(agent ? partner(p.program, p.app, 22, {}, p.terminal, shared("party.creatures")) : ball(20, { dim: true }));
    if (st === "working") mark = mark.loop("top", { from: -1.5, to: 1.5, period: 520 });

    return h_flex().id(`pane-head-${pane}`).size_full().px(12).gap(10).items_center()
      .bg(P.box).when(bottom, (el) => el.border_t(3)).when(!bottom, (el) => el.border_b(3)).border_color(P.boxEdge)
      .on_hover((h, cx) => { this.hovered = h; cx.notify(); })
      .on_click(() => run("pane.focus", { pane }))
      .child(div().flex_none().relative().w(20).h(20).child(div().absolute().left(0).top(0).child(mark)))
      .child(div().flex_none().max_w(200).truncate().font_family(MONO).font_bold().text_size(12.5).text_color(P.boxText).child(name))
      .when(Boolean(custom.role), (el) => el.child(div().flex_none().px(6).h(17).rounded(4).bg(P.card).flex().items_center()
        .font_family(MONO).font_bold().text_size(9).text_color("#ffffff").child(custom.role.toUpperCase())))
      .when(agent, (el) => el.child(condChip(st))
        .child(h_flex().flex_none().gap(5).items_center()
          .child(div().px(4).h(13).rounded(3).bg(P.ink).flex().items_center().font_family(MONO).font_bold().text_size(8.5).text_color(P.yellow).child("HP"))
          .child(hpBar(v.hp, 110))
          .child(div().font_family(MONO).font_bold().text_size(10).text_color(P.boxText).child(v.hp == null ? "??" : `${v.hp}/100`))))
      .when(Boolean(p.terminal), (el) => el.child(div().flex_none().font_family(MONO).text_size(10).text_color("#7886a6").child(p.terminal)))
      .child(div().flex_1().min_w(0).truncate().font_family(MONO).text_size(10.5).text_color("#5c6a8a").child(folder(p.cwd)))
      .when(this.hovered, (el) => el
        .child(this.button(`ph-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
        .child(this.button(`ph-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
        .child(this.button(`ph-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
        .child(this.button(`ph-x-${pane}`, "close", "pane.close", { pane })));
  }
}
