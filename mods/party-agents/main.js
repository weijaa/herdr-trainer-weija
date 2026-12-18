// Modified from Herdr's shipped "company-agents" mod (Apache-2.0); changed for the 訓練家 weija layout. See NOTICE.
// Party HQ: agents as a party screen. Each agent is a party card with a bobbing
// capsule, its battle condition and an HP bar (what is left of its context window).
import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, terminals, spaces, run, shared, setShared, appHome, readTextFile, theme, hc, checking, window, notify, openOverlay } from "herdr";
import { MONO, P, ball, partner, creatureOf, creatureFor, assignCreatures, FX, fxToast, hpBar, vitals, hpFromScreen, condChip, textBox, agentName, COND } from "./kit.js";

const SLOTS = 6;

export default class PartyAgents extends View {
  init(_props, cx) {
    // HP: read each agent's screen every 15 s (only while the window shows) and
    // share what was found, so pane headers show the same number.
    this.reading = false;
    // Moments (a win, a call for help, an entrance): { address: { kind, until } }.
    this.prev = null;
    this.fx = new Map();
    cx.timer.every(500, (cx) => {
      if (!this.fx.size) return;
      const now = Date.now();
      for (const [k, v] of this.fx) if (v.until <= now) this.fx.delete(k);
      cx.notify();
    });
    const scan = (cx) => {
      if (this.reading || checking() || window()?.visible === false) return;
      this.reading = true;
      cx.spawn(async (cx) => {
        const next = {};
        for (const a of agents()) {
          const r = await hc(["read", a.address]).catch(() => null);
          const hp = r?.code === 0 ? hpFromScreen(r.stdout) : null;
          if (hp != null) next[a.address] = hp;
        }
        const old = shared("party.hp") ?? {};
        const merged = { ...old, ...next };
        if (JSON.stringify(merged) !== JSON.stringify(old)) setShared("party.hp", merged);
        this.reading = false;
        cx.notify();
      });
    };
    cx.timer.every(15000, scan);
    scan(cx);
    cx.spawn(async (cx) => {
      if (shared("pixel-hq.names")) return;
      const raw = await readTextFile(`${appHome()}/pixel-hq-names.json`).catch(() => null);
      try {
        const v = JSON.parse(raw ?? "{}");
        if (v && typeof v === "object" && !shared("pixel-hq.names")) { setShared("pixel-hq.names", v); cx.notify(); }
      } catch {}
    });
  }

  go(a) {
    const here = spaces().find((s) => s.active)?.id;
    if (a.space === here) run("pane.focus", { pane: a.pane });
    else run("agent.focus", { terminal: a.address });
  }

  icon(a, size) {
    const prog = a.program;
    // Claude and Codex have their own partner creature; others keep the capsule and program badge.
    if (creatureOf(prog, a.app)) return div().flex_none().size(size + 6).flex().items_center().justify_center().child(partner(prog, a.app, size + 6, {}, a.address, shared("party.creatures")));
    const glyph = prog?.icon
      ? (prog.tint ? svg(prog.icon).size(size - 10).text_color(P.ink) : image(prog.icon).size(size - 10))
      : null;
    // The capsule, with the program's mark on a cream badge in its corner.
    return div().relative().flex_none().size(size + 6)
      .child(div().absolute().left(0).top(0).child(ball(size)))
      .when(Boolean(glyph), (el) => el.child(div().absolute().right(0).bottom(0).size(16).rounded_full().bg(P.cream)
        .border(2).border_color(P.ink).flex().items_center().justify_center()
        .child(prog.tint ? svg(prog.icon).size(9).text_color(P.ink) : image(prog.icon).size(9))));
  }

  // What happened since the last render: a finished job (win), a call for help (alert),
  // a new partner (go) or one that left (faint). Each plays its own animation.
  moments(all, names, assigned) {
    const now = Date.now();
    const seen = new Map(all.map((a) => [a.address, a.status ?? "idle"]));
    if (this.prev && !checking()) {
      const icon = (a) => {
        const c = creatureFor(a.program, a.app, a.address, assigned);
        return c ? `mods/party-agents/creatures/${c}.svg` : null;
      };
      for (const a of all) {
        const before = this.prev.get(a.address)?.status;
        const st = a.status ?? "idle";
        let kind = null;
        if (before === undefined) kind = "go";
        else if (before === "working" && (st === "done" || st === "idle")) kind = "win";
        else if (before !== "blocked" && st === "blocked") kind = "alert";
        if (!kind) continue;
        this.fx.set(a.address, { kind, until: now + FX[kind].ms });
        notify(fxToast(kind, agentName(a, names), a.space_name, icon(a)));
      }
      for (const [addr, old] of this.prev) {
        if (seen.has(addr)) continue;
        this.fx.delete(addr);
        notify(fxToast("faint", old.name, old.space, null));
      }
    }
    this.prev = new Map(all.map((a) => [a.address, { status: a.status ?? "idle", name: agentName(a, names), space: a.space_name }]));
  }

  // Each creature celebrates its own way.
  winMove(el, creature) {
    const shape = (creature ?? "").split("-")[1];
    if (shape === "chick") return el.loop("left", { from: -4, to: 4, period: 260 });
    if (shape === "blob") return el.loop("top", { from: -2, to: 2, period: 220 });
    if (shape === "ghost") return el.loop("top", { from: -6, to: 0, period: 900 }).loop("opacity", { from: 0.55, to: 1, period: 450 });
    return el.loop("top", { from: -7, to: 0, period: 380 });
  }

  card(a, term, names) {
    const sel = a.focused;
    const v = vitals(term ?? { address: a.address }, a.program?.name ?? a.app, shared("party.hp"));
    const name = agentName(a, names);
    const fx = this.fx.get(a.address)?.kind ?? null;
    const look = fx ? FX[fx] : null;
    const fill = look?.fill ?? (sel ? P.sel : P.card), edge = look?.edge ?? (sel ? P.selEdge : P.cardEdge), hi = look?.hi ?? (sel ? P.selHi : P.cardHi);
    const ink = look?.ink ?? "#ffffff", sub = look?.sub ?? (sel ? "#fff1df" : "#cfe0fb");
    const st = a.status ?? "idle";
    let mark = div().relative().child(this.icon(a, 28));
    if (fx === "win") mark = this.winMove(mark, creatureFor(a.program, a.app, a.address, shared("party.creatures")));
    else if (fx === "alert") mark = mark.loop("left", { from: -3, to: 3, period: 110 });
    else if (fx === "go") mark = mark.loop("top", { from: -8, to: 0, period: 500 });
    else if (st === "working") mark = mark.loop("top", { from: -2, to: 2, period: 520 });
    else if (st === "blocked") mark = mark.loop("opacity", { from: 0.35, to: 1, period: 700 });
    else if (st === "idle") mark = mark.opacity(0.75);
    const tip = [name, COND[st]?.text, v.hp != null ? `HP ${v.hp}/100（context 剩餘）` : "HP 未回報", v.model].filter(Boolean).join(" · ");
    const chip = look
      ? h_flex().flex_none().h(16).px(6).items_center().rounded(4).bg(look.chip).font_family(MONO).font_bold().text_size(9.5).text_color(look.chipInk).child(look.tag)
      : condChip(st, { short: true });
    let card = v_flex().id(`card-${a.address}`).relative().flex_none().w_full().rounded(12).bg(edge).p(2).cursor_pointer()
      .tooltip(tip)
      .on_click(() => this.go(a))
      .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); run("terminal.pin", { terminal: a.address, pinned: !a.pinned }); })
      .child(v_flex().w_full().rounded(10).bg(fill).border_t(2).border_color(hi).px(8).pt(6).pb(7).gap(4)
        .when(!look, (el) => el.hover((s) => s.bg(sel ? P.selHi : P.cardHi)))
        .child(h_flex().w_full().gap(8).items_center()
          .child(div().flex_none().w(34).h(30).relative().child(div().absolute().left(0).top(0).child(mark)))
          .child(v_flex().flex_1().min_w(0).gap(1)
            .child(h_flex().gap(5).items_center()
              .when(a.pinned, (el) => el.child(div().flex_none().text_size(9).text_color(look ? ink : P.yellow).child("★")))
              .child(div().truncate().font_family(MONO).font_bold().text_size(12.5).text_color(ink).child(look?.say ? look.say(name) : name)))
            .child(div().truncate().font_family(MONO).text_size(9.5).text_color(sub)
              .child(`分頁 ${a.tab_name} · ${a.program?.name ?? a.app ?? "shell"}`)))
          .child(chip))
        .child(h_flex().w_full().gap(6).items_center().pl(42)
          .child(div().flex_none().px(4).h(13).rounded(3).bg(P.ink).font_family(MONO).font_bold().text_size(8.5)
            .text_color(P.yellow).flex().items_center().child("HP"))
          .child(div().flex_1().min_w(0).child(hpBar(v.hp, 118)))
          .child(div().flex_none().w(46).font_family(MONO).font_bold().text_size(10).text_color(ink)
            .child(v.hp == null ? "??/100" : `${v.hp}/100`))));
    // Sparkles for a win, an exclamation bubble for an alert, a flash for an entrance.
    if (fx === "win") card = card
      .child(div().absolute().top(2).right(56).font_bold().text_size(13).text_color("#ffffff").frames(["✦", "✧", "★", "✧"], 180))
      .child(div().absolute().bottom(6).left(4).font_bold().text_size(11).text_color("#fff6c0").frames(["✧", "✦", " ", "✦"], 220));
    else if (fx === "alert") card = card
      .child(div().absolute().top(0).left(30).px(4).h(16).rounded(8).bg("#ffffff").border(2).border_color(P.ink).flex().items_center()
        .font_family(MONO).font_bold().text_size(10).text_color(P.hpR).frames(["!", "!!", "!"], 200));
    else if (fx === "go") card = card.loop("opacity", { from: 0.45, to: 1, period: 300 });
    return card;
  }

  // An empty slot: click to pick a partner for this box.
  emptySlot(i, space) {
    const on = this.slotHover === i;
    return h_flex().id(`slot-${i}`).flex_none().w_full().h(38).rounded(12).bg(on ? P.card : P.empty).border(2)
      .border_color(on ? P.yellow : P.cardEdge).px(12).gap(8).items_center().cursor_pointer()
      .tooltip("點一下：讓新夥伴加入這個箱子")
      .on_hover((h, cx) => { this.slotHover = h ? i : this.slotHover === i ? null : this.slotHover; cx.notify(); })
      .on_click(() => openOverlay({ mod: "party-recruit", kind: "popup", width: 260, height: 280, props: { space: space?.id } }))
      .child(ball(16, { dim: !on }))
      .child(div().font_family(MONO).font_bold().text_size(10).text_color(on ? "#ffffff" : "#7f9cc8").child(on ? "＋ 加入夥伴" : "— 空位 —"));
  }

  render() {
    const t = theme();
    const names = shared("pixel-hq.names") ?? {};
    const terms = new Map((terminals() ?? []).map((k) => [k.address, k]));
    // Every session keeps its own partner creature, unique within its family.
    const all = agents();
    const fresh = assignCreatures(all, shared("party.creatures"));
    if (fresh) setShared("party.creatures", fresh);
    this.moments(all, names, fresh ?? shared("party.creatures"));
    // The party is the shown box's (space's) agents.
    const here = spaces().find((s) => s.active);
    const list = all.filter((a) => a.space === here?.id).sort((x, y) => Number(y.pinned) - Number(x.pinned));
    const blocked = list.find((a) => a.status === "blocked");
    const away = all.find((a) => a.status === "blocked" && a.space !== here?.id);
    const working = list.filter((a) => a.status === "working").length;
    const lead = list.find((a) => a.focused) ?? list[0];

    const header = h_flex().flex_none().h(30).px(12).items_center().justify_between()
      .child(div().font_family(MONO).font_bold().text_size(11).text_color(P.yellow).child(`隊伍 ${list.length}/${Math.max(SLOTS, list.length)}`))
      .child(h_flex().gap(3).children(Array.from({ length: SLOTS }, (_, i) => (list[i] ? partner(list[i].program, list[i].app, 13, {}, list[i].address, shared("party.creatures")) : ball(11, { dim: true })))));

    const message = blocked
      ? `${agentName(blocked, names)} 在等你下指令！`
      : away ? `${away.space_name} 箱裡的 ${agentName(away, names)} 在等你！`
      : working ? `${working} 位夥伴正在出招…`
      : list.length ? `要讓誰出場？` : `${here?.name ?? "這個箱子"} 裡還沒有夥伴。開一個 agent 吧！`;

    const cards = [
      ...list.map((a) => this.card(a, terms.get(a.address), names)),
      ...Array.from({ length: Math.max(0, SLOTS - list.length) }, (_, i) => this.emptySlot(i, here)),
    ];

    return v_flex().size_full().bg(t.chrome)
      .child(header)
      .child(v_flex().id("party-list").flex_1().min_h(0).px(10).pb(6).gap(6).overflow_y_scrollbar().children(cards))
      .child(div().flex_none().px(8).pb(8).pt(2)
        .child(textBox(h_flex().id("party-msg").w_full().min_h(46).px(12).py(7).gap(6).items_center())
          .when(Boolean(blocked ?? away), (el) => el.cursor_pointer().on_click(() => this.go(blocked ?? away)))
          .child(div().flex_none().font_bold().text_size(11).text_color(P.red).frames(["▶", "▷"], 500))
          .child(div().flex_1().min_w(0).text_size(11.5).font_bold().child(message))
          .when(Boolean(lead) && !blocked, (el) => el.tooltip(`目前：${agentName(lead, names)}`))));
  }
}
