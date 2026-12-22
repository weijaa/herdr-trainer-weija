// Modified from Herdr's shipped "company-status" mod (Apache-2.0); changed for the 訓練家 weija layout. See NOTICE.
// Party HQ: the status row as a game message bar.
import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { spaces, panes, agents, focused, run, theme, window, setBadge, openOverlay } from "herdr";
import { MONO, P, COND } from "./kit.js";

export default class PartyStatus extends View {
  render() {
    const t = theme();
    const space = spaces().find((s) => s.active);
    const tab = (space?.tabs ?? []).find((x) => x.active) ?? space?.tabs?.[0];
    const lead = panes().find((p) => p.tab === tab?.id && p.terminal) ?? focused();
    const branch = space?.branch || lead?.branch;
    const list = agents();
    const n = (k) => list.filter((a) => (a.status ?? "idle") === k).length;
    const wants = n("blocked") ? String(n("blocked")) : null;
    if (window()?.platform === "macos" && this.badge !== wants) { this.badge = wants; try { setBadge(wants); } catch {} }

    const count = (k) => {
      const c = COND[k];
      return h_flex().gap(4).items_center()
        .child(div().px(4).h(14).rounded(3).bg(c.color).flex().items_center().text_size(8.5).font_bold().text_color(P.ink).child(c.tag))
        .child(div().text_size(10.5).font_bold().text_color(P.boxText).child(`${n(k)}`));
    };
    const btn = (id, text, tip, action) => div().id(id).px(8).h(20).rounded(10).flex().items_center().cursor_pointer()
      .bg(P.card).border(1).border_color(P.cardEdge).text_size(9.5).font_bold().text_color("#ffffff")
      .hover((s) => s.bg(P.cardHi)).tooltip(tip).on_click(action).child(text);

    return h_flex().size_full().px(8).py(3).bg(t.chrome)
      .child(h_flex().size_full().px(12).gap(14).items_center().rounded(8).bg(P.box).border(2).border_color(P.boxEdge)
        .font_family(MONO).text_size(10.5).text_color(P.boxText)
        .child(div().font_bold().text_color(P.red).child("訓練家 weija"))
        .child(div().font_bold().child(space?.machine ? `@${space.machine}` : "本機"))
        .when(Boolean(branch), (el) => el.child(h_flex().gap(4).items_center().child(div().text_color("#7886a6").child("⎇")).child(branch)))
        .child(div().text_color("#5c6a8a").child(`夥伴 ${list.length}`))
        .child(count("working")).child(count("blocked")).child(count("done")).child(count("idle"))
        .child(div().flex_1())
        .child(btn("btn-music", "MUSIC", "音樂盒", () => run("mod.open", { name: "company-music" })))
        .child(btn("btn-switcher", "SWITCH", "切換", () => run("mod.open", { name: "company-switcher" })))
        .child(btn("btn-hotkeys", "HOTKEYS", "快捷鍵", () => run("mod.open", { name: "company-hotkeys" })))
        .child(btn("btn-palette", "COMMANDS", "指令面板", () => run("app.palette")))
        .child(btn("btn-office", "OFFICE", "看夥伴們在辦公室做什麼", () => openOverlay({ mod: "party-office", kind: "window", key: "party-office", width: 642 }))));
  }
}
