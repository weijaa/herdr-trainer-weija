// Party HQ: "who goes out?" — a popup from an empty party slot that starts an agent
// (or a plain terminal) in a new tab of the box (space) it was opened for.
import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, run, knownAgents, agents, spaces, shared } from "herdr";
import { MONO, P, ball, partner, assignCreatures, textBox } from "./kit.js";

export default class PartyRecruit extends View {
  init(_props, cx) {
    this.list = null;
    this.failed = false;
    this.hover = null;
    const space = spaces().find((s) => s.id === props()?.space);
    cx.spawn(async (cx) => {
      try { this.list = await knownAgents({ on: space?.machine ?? null }); }
      catch { this.list = []; this.failed = true; }
      cx.notify();
    });
  }

  start(argv) {
    const p = props() ?? {};
    run("tab.new", { space: p.space, ...(argv ? { argv } : {}) });
    closeOverlay(p.overlay);
  }

  // The creature this program would get: the next free one of its family.
  preview(prog) {
    const live = agents();
    const map = assignCreatures([...live, { address: "__new", program: prog, app: null }], shared("party.creatures") ?? {});
    return partner(prog, null, 26, {}, "__new", map ?? shared("party.creatures"));
  }

  row(id, pic, label, note, ok, action) {
    const on = this.hover === id;
    return h_flex().id(id).h(36).px(6).gap(8).items_center().rounded(6)
      .when(ok, (el) => el.cursor_pointer().on_click(action).hover((s) => s.bg("#e8eef8")))
      .on_hover((h, cx) => { this.hover = h ? id : this.hover === id ? null : this.hover; cx.notify(); })
      .child(div().w(10).text_size(10).font_bold().text_color(on && ok ? P.red : "#00000000").child("▶"))
      .child(div().flex_none().size(28).flex().items_center().justify_center().when(!ok, (el) => el.opacity(0.4)).child(pic))
      .child(v_flex().flex_1().min_w(0)
        .child(div().truncate().text_size(12).font_bold().text_color(ok ? P.boxText : "#9aa4b8").child(label))
        .when(Boolean(note), (el) => el.child(div().truncate().text_size(9).text_color("#7886a6").child(note))));
  }

  render() {
    const space = spaces().find((s) => s.id === props()?.space);
    const rows = [];
    if (this.list === null) rows.push(div().px(10).py(8).text_size(11).text_color("#5c6a8a").frames(["尋找夥伴中.", "尋找夥伴中..", "尋找夥伴中..."], 300));
    for (const a of (this.list ?? []).filter((x) => x.installed)) {
      const pic = a.icon && !/claude|codex/i.test(`${a.key} ${a.name}`)
        ? (a.tint ? svg(a.icon).size(20).text_color(P.ink) : image(a.icon).size(20))
        : this.preview(a);
      rows.push(this.row(`r-${a.key}`, pic, a.name, null, true, () => this.start(a.run)));
    }
    if (this.failed) rows.push(div().px(10).py(4).text_size(10).text_color(P.hpR).child("讀不到可用的 agent"));
    rows.push(this.row("r-shell", ball(22), "一般終端機", "不帶 agent 的 shell", true, () => this.start(null)));

    return textBox(v_flex().id("recruit").size_full().p(8).gap(2))
      .child(h_flex().px(6).pb(4).gap(6).items_center()
        .child(div().text_size(12).font_bold().text_color(P.boxText).child("要派誰出場？"))
        .child(div().text_size(9.5).text_color("#7886a6").child(space ? `→ ${space.name} 箱` : "")))
      .child(v_flex().id("recruit-list").flex_1().min_h(0).gap(1).overflow_y_scrollbar().children(rows));
  }
}
