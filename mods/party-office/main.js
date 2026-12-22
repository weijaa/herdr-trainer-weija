// Party HQ: the office. A floating window where every agent shows up as its partner:
// working ones sit at a desk, blocked ones wave for help, the rest wander the lounge.
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, spaces, run, shared, setShared, theme, window, props, closeOverlay } from "herdr";
import { MONO, P, partner, assignCreatures, agentName, COND } from "./kit.js";

const W = 640, H = 380;          // the room
const WALL = 46, COLS = 4;       // back wall height, desks per row
const LOUNGE = 250;              // the floor below this line is for wandering
const STEP = 2200;               // ms between a wanderer's moves

const rand = (lo, hi) => Math.round(lo + Math.random() * (hi - lo));
const box = (x, y, w, h, color) => div().absolute().left(x).top(y).w(w).h(h).bg(color);

export default class PartyOffice extends View {
  init(_props, cx) {
    this.spots = new Map(); // address -> where a wanderer is headed
    cx.timer.every(STEP, (cx) => {
      if (window()?.visible === false) return;
      for (const [k] of this.spots) if (Math.random() < 0.7) this.spots.set(k, this.somewhere());
      cx.notify();
    });
  }

  somewhere() { return { x: rand(20, W - 180), y: rand(LOUNGE, H - 66) }; }

  go(a) {
    const here = spaces().find((s) => s.active)?.id;
    if (a.space === here) run("pane.focus", { pane: a.pane });
    else run("agent.focus", { terminal: a.address });
    this.close();
  }

  close() { if (props()?.overlay) closeOverlay(props().overlay); }

  // Desk i of n: rows of COLS, squeezed together when the office gets crowded.
  desk(i, n) {
    const rows = Math.max(2, Math.ceil(n / COLS)), gap = Math.min(96, Math.floor((LOUNGE - WALL - 30) / rows));
    return { x: 30 + (i % COLS) * 154, y: WALL + 12 + Math.floor(i / COLS) * gap };
  }

  furniture(d, a) {
    const on = a?.status === "working";
    return [
      box(d.x + 4, d.y + 40, 104, 22, "#a8713e").rounded(4).border(2).border_color("#5a3618"),
      box(d.x + 12, d.y + 62, 6, 12, "#5a3618"),
      box(d.x + 94, d.y + 62, 6, 12, "#5a3618"),
      // the monitor, beside whoever sits here
      box(d.x + 66, d.y + 14, 40, 28, P.ink).rounded(4),
      box(d.x + 70, d.y + 18, 32, 20, on ? "#1d5c48" : "#39445e").rounded(2),
      box(d.x + 83, d.y + 42, 6, 4, P.ink),
      ...(on ? [div().absolute().left(d.x + 73).top(d.y + 19).font_family(MONO).font_bold().text_size(9).text_color("#7dffb0")
        .frames([">_", ">=_", ">==_", ">===_"], 260)] : []),
    ];
  }

  actor(a, at, desk, names) {
    const st = a.status ?? "idle";
    const name = agentName(a, names);
    let body = div().relative().w(40).h(40).child(partner(a.program, a.app, 40, {}, a.address, shared("party.creatures")));
    if (st === "working") body = body.loop("top", { from: -2, to: 2, period: 320 });
    else if (st === "blocked") body = body.loop("left", { from: -3, to: 3, period: 120 });
    else body = body.loop("top", { from: -5, to: 0, period: 420 });
    const bubble = (text, color) => div().absolute().left(40).top(6).px(5).h(16).rounded(8).bg("#ffffff").border(2).border_color(P.ink)
      .flex().items_center().font_family(MONO).font_bold().text_size(10).text_color(color).child(text);
    return v_flex().id(`actor-${a.address}`).absolute().left(at.x).top(at.y).w(64).items_center().cursor_pointer()
      .transition("left", desk ? 700 : STEP - 200).transition("top", desk ? 700 : STEP - 200)
      .tooltip(`${name} · ${a.space_name} 箱 · ${COND[st]?.text ?? st}（點一下跳過去）`)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click(() => this.go(a))
      .child(div().max_w(64).px(4).rounded(4).bg("#14203ccc").truncate().font_family(MONO).font_bold().text_size(8.5)
        .text_color("#ffffff").child(name))
      .child(body)
      .when(st === "blocked", (el) => el.child(bubble("!", P.hpR).loop("opacity", { from: 0.3, to: 1, period: 500 })))
      .when(st === "done", (el) => el.child(bubble("✦", "#c07a00")));
  }

  room(list, names) {
    const busy = list.filter((a) => a.status === "working" || a.status === "blocked");
    const n = Math.max(busy.length, COLS * 2);
    const scene = [
      box(0, 0, W, WALL, "#c9d7f0"),
      box(0, WALL - 6, W, 6, "#8ea3c8"),
      // windows and the sign
      ...[40, 130, 450, 540].flatMap((x) => [box(x, 8, 60, 28, "#8fd4ff").border(3).border_color("#ffffff"), box(x + 29, 8, 3, 28, "#ffffff")]),
      div().absolute().left(W / 2 - 80).top(11).w(160).h(22).rounded(5).bg(P.ink).flex().items_center().justify_center()
        .font_family(MONO).font_bold().text_size(11).text_color(P.yellow).child("訓練家事務所"),
      // the lounge: rug, sofa, plants
      box(24, LOUNGE + 10, W - 170, H - LOUNGE - 24, "#b9574f66").rounded(16),
      box(W - 110, H - 92, 90, 64, "#3b7fd0").rounded(12).border(3).border_color(P.cardEdge),
      box(W - 100, H - 70, 70, 34, "#62a4ee").rounded(8),
      ...[[W - 44, LOUNGE - 8], [8, H - 52]].flatMap(([x, y]) => [
        box(x, y, 28, 28, "#4a9830").rounded(14), box(x + 6, y - 8, 16, 18, "#78c850").rounded(8), box(x + 7, y + 24, 14, 16, "#a0522d").rounded(3),
      ]),
    ];
    let seat = 0;
    const desks = Array.from({ length: n }, (_, i) => this.desk(i, n));
    const actors = [];
    for (const a of list) {
      if (busy.includes(a)) {
        const d = desks[seat++];
        this.spots.delete(a.address);
        actors.push(this.actor(a, { x: d.x + 6, y: d.y - 12 }, d, names));
      } else {
        if (!this.spots.has(a.address)) this.spots.set(a.address, this.somewhere());
        actors.push(this.actor(a, this.spots.get(a.address), null, names));
      }
    }
    for (const k of [...this.spots.keys()]) if (!list.some((a) => a.address === k)) this.spots.delete(k);
    // Desks go over their sitter's legs, so draw them after the actors.
    return div().relative().flex_none().w(W).h(H).overflow_hidden().bg("#e2c79a")
      .children(scene)
      .children(actors)
      .children(desks.flatMap((d, i) => this.furniture(d, busy[i])))
      .when(!list.length, (el) => el.child(div().absolute().left(0).top(LOUNGE + 40).w(W).text_center()
        .font_family(MONO).font_bold().text_size(13).text_color(P.ink).child("辦公室空空的，開一個 agent 吧！")));
  }

  render() {
    const t = theme();
    const names = shared("pixel-hq.names") ?? {};
    const list = agents();
    const fresh = assignCreatures(list, shared("party.creatures"));
    if (fresh) setShared("party.creatures", fresh);
    const n = (k) => list.filter((a) => (a.status ?? "idle") === k).length;
    return v_flex().w(W).bg(t.chrome).text_color("#ffffff")
      .child(h_flex().h(32).w_full().px(10).gap(12).items_center().font_family(MONO).font_bold().text_size(11)
        .child(div().text_color(P.yellow).child("OFFICE"))
        .child(div().flex_1().text_size(10).text_color("#cfe0fb").child(`上班 ${n("working")} · 等你 ${n("blocked")} · 休息 ${n("idle") + n("done")}`))
        .child(div().id("office-close").px(8).h(20).rounded(6).flex().items_center().cursor_pointer().bg(P.card)
          .hover((s) => s.bg(P.red)).on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .on_click(() => this.close()).child("✕")))
      .child(this.room(list, names));
  }
}
