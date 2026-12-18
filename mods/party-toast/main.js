// Modified from Herdr's shipped "toast" mod (Apache-2.0); changed for the 訓練家 weija layout. See NOTICE.
// Party HQ: notifications as a game message window. Party moments ("⟦win⟧…",
// "⟦alert⟧…", "⟦go⟧…", "⟦faint⟧…" from party-agents) each get their own animation.
import { View, div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, run } from "herdr";
import { MONO, P, ball } from "./kit.js";

const LEVEL = {
  error: { tag: "!!", color: P.hpR },
  warning: { tag: "?!", color: P.hpY },
  success: { tag: "OK", color: P.hpG },
  info: { tag: "i", color: "#58a8f0" },
};

const MOMENT = {
  win: { tag: "WIN!", color: "#f8d030", edge: "#9a7400", bg: "#fffbe6" },
  alert: { tag: "HELP", color: P.hpR, edge: "#7a1a10", bg: "#fff1ee" },
  go: { tag: "GO!", color: P.red, edge: P.boxEdge, bg: P.box },
  faint: { tag: "BYE", color: "#a0acc4", edge: P.boxEdge, bg: P.box },
};

// The partner (or a ball), moving the way the moment asks.
function actor(kind, icon) {
  const pic = icon ? image(icon).size(34).flex_none() : ball(26);
  const el = div().relative().flex_none();
  if (kind === "win") return el.child(pic).loop("top", { from: -6, to: 0, period: 380 });
  if (kind === "alert") return el.child(pic).loop("left", { from: -3, to: 3, period: 110 });
  if (kind === "go") return el.child(pic).loop("top", { from: -10, to: 0, period: 600 });
  if (kind === "faint") return el.child(ball(26)).loop("left", { from: -3, to: 3, period: 420 });
  return el.child(pic);
}

export default class PartyToast extends View {
  render() {
    const p = props() ?? {};
    const m = /^⟦(win|alert|go|faint)⟧/.exec(p.title ?? "");
    const kind = m?.[1] ?? null;
    const title = kind ? p.title.slice(m[0].length) : p.title ?? "";
    const close = () => { if (p.action?.name) run(p.action.name, p.action.args ?? {}); closeOverlay(p.overlay); };

    if (kind) {
      const mo = MOMENT[kind];
      return h_flex().id("party-toast").size_full().rounded(10).bg(mo.bg).border(3).border_color(mo.edge)
        .px(12).py(6).gap(12).items_center().cursor_pointer().font_family(MONO).on_click(close)
        .child(div().flex_none().w(40).h(40).relative().flex().items_center().justify_center().child(actor(kind, p.icon))
          .when(kind === "win", (el) => el
            .child(div().absolute().top(-2).right(-4).font_bold().text_size(12).text_color("#e0a800").frames(["✦", "✧", "★", "✧"], 160))
            .child(div().absolute().bottom(0).left(-4).font_bold().text_size(10).text_color("#e0a800").frames(["✧", " ", "✦", "✧"], 200)))
          .when(kind === "alert", (el) => el
            .child(div().absolute().top(-4).right(-6).font_bold().text_size(14).text_color(P.hpR).frames(["!", "!!", "!"], 180)))
          .when(kind === "faint", (el) => el
            .child(div().absolute().top(-6).right(-2).text_size(10).text_color("#7886a6").frames(["z", "zZ", "zZz", ""], 400))))
        .child(v_flex().flex_1().min_w(0).gap(2)
          .child(h_flex().gap(6).items_center()
            .child(div().flex_none().px(5).h(15).rounded(3).bg(mo.color).flex().items_center().text_size(9).font_bold()
              .text_color(kind === "faint" || kind === "win" ? P.ink : "#ffffff").child(mo.tag))
            .child(div().truncate().font_bold().text_size(12).text_color(P.boxText).child(title)))
          .when(Boolean(p.body), (el) => el.child(div().truncate().text_size(10).text_color("#4a5878").child(p.body)))
          // A win fills the EXP bar.
          .when(kind === "win", (el) => el.child(h_flex().gap(5).items_center()
            .child(div().text_size(8.5).font_bold().text_color("#2f7ad0").child("EXP"))
            .child(div().w(150).h(5).rounded(3).bg("#d8e0f0")
              .child(div().h_full().rounded(3).bg("#58a8f0").loop("width", { from: 0, to: 150, period: 1400 }))))))
        .child(div().flex_none().text_size(10).font_bold().text_color(P.red).frames(["▼", "▽"], 500));
    }

    const lvl = LEVEL[p.level] ?? LEVEL.info;
    const login = /^([a-z0-9][a-z0-9_.-]{0,31}) needs login; run hc machine login \1$/.exec(p.body ?? "");
    const command = login ? `hc machine login ${login[1]}` : null;
    return h_flex().id("party-toast").size_full().rounded(10).bg(P.box).border(3).border_color(P.boxEdge)
      .px(12).py(8).gap(10).items_center().cursor_pointer().font_family(MONO)
      .on_click(close)
      .child(p.icon ? image(p.icon).size(20).flex_none() : ball(20))
      .child(v_flex().flex_1().min_w(0).gap(1)
        .child(h_flex().gap(6).items_center()
          .child(div().flex_none().px(4).h(14).rounded(3).bg(lvl.color).flex().items_center().text_size(8.5).font_bold().text_color(P.ink).child(lvl.tag))
          .child(div().truncate().font_bold().text_size(11.5).text_color(P.boxText).child(login ? `${login[1]} 需要登入` : title)))
        .when(Boolean(p.body) && !login, (el) => el.child(div().truncate().text_size(10).text_color("#4a5878").child(p.body)))
        .when(Boolean(login), (el) => el.child(h_flex().gap(8).items_center()
          .child(div().flex_1().min_w(0).truncate().text_size(10).text_color("#4a5878").child(command))
          .child(div().id("toast-copy").px(6).h(18).rounded(9).bg(P.card).flex().items_center().cursor_pointer()
            .text_size(9).font_bold().text_color("#ffffff")
            .on_click((_e, cx) => { cx.stop_propagation(); cx.write_to_clipboard(command); this.copied = true; cx.notify(); })
            .child(this.copied ? "COPIED" : "COPY")))))
      .child(div().flex_none().text_size(10).font_bold().text_color(P.red).frames(["▼", "▽"], 500));
  }
}
