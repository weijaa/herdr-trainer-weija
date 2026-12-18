// Modified from Herdr's shipped "company-brand" mod (Apache-2.0); changed for the 訓練家 weija layout. See NOTICE.
// Party HQ: the sidebar's title bar (props.footer: its menu box at the bottom).
import { View, div, svg, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { theme, run, props, window, shared, setShared, updates, layout, notify } from "herdr";
import { MONO, P, ball, textBox, find } from "./kit.js";

const narrow = () => (find(layout(), "sidebar")?.size?.px ?? Infinity) < 160;

function toggleSidebar() {
  const width = find(layout(), "sidebar")?.size?.px;
  if (!narrow()) setShared("sidebar.width", width);
  setShared("sidebar.collapsed", !narrow());
  run("layout.resize", { id: "sidebar", px: narrow() ? (shared("sidebar.width") ?? 284) : window()?.platform === "macos" ? 76 : 48 });
}

export default class PartyBrand extends View {
  button(id, icon, tip, action) {
    return div().id(id).size(26).flex_none().flex().items_center().justify_center().rounded(13).cursor_pointer()
      .tooltip(tip)
      .hover((s) => s.bg("#ffffff22"))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action)
      .child(svg(`mods/party-brand/${icon}.svg`).size(15).text_color(P.cream));
  }

  render() {
    const t = theme();
    const collapsed = narrow();
    if (props()?.footer) {
      const ready = Boolean(updates().app.ready);
      const row = (id, label, action, extra) => h_flex().id(id).h(20).gap(6).items_center().cursor_pointer()
        .text_size(11).font_bold()
        .on_click(action)
        .child(div().w(10).text_color(this.hover === id ? P.red : "#00000000").child("▶"))
        .child(label)
        .when(Boolean(extra), (el) => el.child(extra))
        .on_hover((h, cx) => { this.hover = h ? id : this.hover === id ? null : this.hover; cx.notify(); });
      if (collapsed) {
        return v_flex().size_full().bg(t.chrome).items_center().justify_center().gap(4)
          .child(this.button("settings", "settings", "設定", () => run("app.settings")))
          .child(this.button("machine", "plus", "新增機器", () => run("mod.open", { name: "machine-add" })));
      }
      return div().size_full().bg(t.chrome).px(8).pb(8).pt(2)
        .child(textBox(v_flex().size_full().px(10).py(4).justify_center())
          .child(row("settings", "設定", () => run("app.settings"),
            ready ? div().px(4).rounded(3).bg(P.red).text_color("#ffffff").text_size(8.5).child("NEW") : null))
          .child(row("machine", "新增機器", () => run("mod.open", { name: "machine-add" }))));
    }
    return h_flex().size_full().bg(t.chrome).pl(collapsed ? 9 : 12).pr(8).gap(4).items_center()
      .when(window()?.platform === "macos" && !window()?.fullscreen && !collapsed, (el) => el.pl(76))
      .when(!collapsed, (el) => el.child(h_flex().id("brand").flex_1().min_w(0).gap(9).items_center().cursor_pointer()
        .tooltip("訓練家 weija：點一下測試通知")
        .on_click(() => notify({ title: "訓練家 weija", body: "野生的通知跳出來了！", level: "success" }))
        .child(props()?.avatar ? image(props().avatar).flex_none().size(30) : ball(30))
        .child(v_flex().min_w(0)
          .child(div().font_family(MONO).font_bold().text_size(14).text_color("#ffffff").child("訓練家 weija"))
          .child(div().font_family(MONO).font_bold().text_size(9).text_color(P.yellow).child("AGENT TRAINER")))))
      .when(collapsed, (el) => el.child(div().id("brand-ball").cursor_pointer().on_click(toggleSidebar).child(ball(28))))
      .when(!collapsed, (el) => el
        .child(this.button("hotkeys", "keyboard", "快捷鍵", () => run("mod.open", { name: "company-hotkeys" })))
        .child(this.button("search", "search", "搜尋", () => run("mod.open", { name: "picker" })))
        .child(this.button("sidebar-toggle", "sidebar", "收合側欄", toggleSidebar)));
  }
}
