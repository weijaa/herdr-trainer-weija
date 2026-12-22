# 訓練家 weija

Your coding agents as a party of pixel creatures. The left sidebar is a party
screen: each agent session in the current space is a card with its own
creature, a battle condition and an HP bar that shows how much context it has
left. Tabs are move buttons, pane headers are battle status boxes, and
notifications are game message windows that play a different animation when
an agent starts, finishes, needs you or closes.

![訓練家 weija](preview.png)

## What you see

The window is a row with 8px padding and gaps, on `#163563`. Text in the
party pieces is JetBrains Mono, bold, with Traditional Chinese labels.

**Left sidebar (284px wide, 44–480px)**, a column on chrome `#1f4c8a`:

- **Title bar (54px).** The trainer avatar (a 24×24 pixel head, 30px) and two
  lines: 訓練家 weija (14px, white) over AGENT TRAINER (9px, yellow `#f8d030`).
  On the right, three 26px round icon buttons in cream: hotkeys, search and
  collapse sidebar.
- **Boxes (132px, min 90).** A header 箱子 N (yellow, 11px) with a round +.
  One 30px row per space: a code `B01`, `B02`… (9px), the space name (12px)
  plus `@machine` for remote spaces, up to four 14px creatures of that
  space's agents, and a status dot (8px) when anything is not idle. The
  active space's row is cream `#fbf6e6` with a 2px yellow border and dark text.
- **Party (fills the rest, min 90).** A header 隊伍 n/6 (yellow) with six 13px
  icons: the party's creatures, then dimmed eggs for free slots. Below it,
  one card per agent in the **active space only**, pinned agents first, then
  empty slots up to six:
  - Card: 12px rounding, a 2px dark edge, blue fill `#3b7fd0` with a lighter
    top line. The focused agent's card is orange `#f08a3c`. Left: the
    creature (34px). Middle: the name (12.5px, white; ★ when pinned) and
    `分頁 <tab> · <program>` (9.5px). Right: the condition chip. Bottom row:
    a dark `HP` tag, a 118px HP bar and `NN/100` (or `??/100`).
  - Empty slot: 38px tall, darker blue `#244c86`, a dim egg and — 空位 —.
- **Message box.** A cream text window (8px rounding, 3px border `#33466e`)
  with a blinking ▶ and one line: who is waiting for you, how many are
  working, 要讓誰出場？, or that the box has no partners yet.
- **Footer menu (70px).** The same text window with two rows, 設定 and
  新增機器; a red ▶ marks the hovered row; a red NEW tag when an update is ready.

**Right work column:**

- **Tab bar (46px).** Each tab is a 32px pill: a 6px program-colored strip on
  the left (the program key hashed into ten type colors), the program icon
  and the tab's label. The active tab is cream with a red ▶ and a × to close;
  others are blue. A dot shows working or blocked. On the right: a round +,
  FILES and CHANGES pills (yellow when that panel is open), and window
  buttons when the platform has no title bar buttons.
- **Panes.** The active tab's panes, 2px border `#0d2244`, 2px yellow focus
  border, background `#1a2132`. Each pane has a 40px cream header (3px bottom
  border): the creature (22px; an egg for shells), the name, a role chip if
  one is set, the condition chip, `HP` + a 110px bar + `NN/100`, the terminal
  id and the folder (`~` for home). Hovering shows split right, split down,
  zoom and close.
- **Side panel (368px, 280–900, hidden by default).** A stack of FILES
  (a file tree with a read-only preview) and Herdr's CHANGES.
- **Status bar (34px).** A cream message bar: 訓練家 weija in red, 本機 or
  `@machine`, the branch, 夥伴 N, and four counts as chips ATK / !! / WIN /
  SLP, then MUSIC, SWITCH, HOTKEYS, COMMANDS and OFFICE buttons.

**Theme `party-hq`:** background `#1a2132`, foreground `#e6edf7`, selection
`#3d5a8a`, cursor `#f8d030`, a bright 16-color ANSI set.

**Creatures:** eight original 16×16 pixel sprites in four shapes (fox, blob,
chick, ghost). Claude sessions get warm colors (orange fox, yellow chick, pink
blob, gold ghost), Codex sessions cool ones (blue blob, ice fox, green chick,
purple ghost). Anything else gets a cream pixel egg with orange and blue spots.

## How it behaves

- **Conditions.** working = **ATK** 出招中 (`#58c8f0`, the creature bobs),
  blocked = **!!** 等你下指令 (`#f05038`, the creature blinks), done = **WIN**
  完成 (`#58d068`), idle = **SLP** 休息 (`#a0acc4`, the creature at 75%).
- **HP.** Every 15 seconds, while the window is visible, the party reads each
  agent's screen and takes the context left: `Context 27% used` → 73,
  `Context left … 12%` or `40% context left` → that number, a status line
  `Context ▓░ 19% 187k/1M` → 81. Green above 50, yellow above 20, red below.
  Unknown is `??` with a faded full bar.
- **One creature per session.** The first time a Claude or Codex session is
  seen it gets the first creature of its family that no other live session
  has. The choice is kept across restarts. A fifth session of one family
  reuses one.
- **Moments.** When an agent appears (**go**), goes from working to done or
  idle (**win**), becomes blocked (**alert**) or disappears (**faint**), its
  card plays a short animation and a toast appears:
  - go: card flashes, creature drops in; toast GO! 去吧！<name>！ (3 s).
  - win: card turns gold with twinkling ✦✧★ sparkles; each creature shape
    celebrates its own way (fox jumps, blob bounces, chick sways, ghost
    floats and fades); toast WIN! <name> 完成任務！ with an EXP bar that
    fills (5 s).
  - alert: card turns red, creature shakes, a "!!" bubble; toast HELP (5 s).
  - faint: toast BYE <name> 回去休息了 with a wobbling egg and zZz (3 s).
  Other notifications use the same message window with a level chip
  (OK, i, ?!, !!).
- **Clicks.** A card focuses its agent (switching space if needed);
  right-click pins or unpins it. The message box jumps to the agent that is
  waiting. An empty slot lights up yellow (＋ 加入夥伴) and opens 要派誰出場？:
  the installed agents (Claude and Codex rows preview the creature they would
  get) and 一般終端機; picking one opens a new tab in that space.
- **Boxes.** Click to switch, right-click for the space menu, + adds a space.
- **Tabs.** Click selects, double-click renames, right-click opens the tab
  menu, the wheel steps through tabs. FILES and CHANGES toggle the side
  panel, which is remembered per space.
- **FILES.** Click a folder to open it, a file to preview it. Click the
  preview, select text and press Ctrl+C to copy; the 複製 button copies the
  selection or the whole file; right-click a row to copy its full path. In local spaces, `.html` and `.md`
  files have a 瀏覽器 button (`.md` is first rendered to a temporary HTML page)
  and folders a VS Code button.
- **Office.** OFFICE opens a draggable window (640px wide) showing the agents
  of all spaces in a pixel office: working ones sit at desks with a typing
  monitor, blocked ones shake under a "!", idle and done ones wander the
  lounge. Clicking one focuses it and closes the window.
- **Sidebar collapse.** Below 160px the title bar shows only an egg (click to
  expand), boxes become letter tiles and the footer becomes two icons.
- Clicking the title sends a test toast 野生的通知跳出來了！.

## Built from

Layout `layouts/party-hq.json` (`"title": "訓練家 weija"`, `"theme":
"party-hq"`, `"titlebar": "none"`, `"toast": "party-toast"`, layout `colors`
with accent `#f8d030`):

```
root row
├─ sidebar column 284px
│  ├─ brand        party-brand  props { avatar: "mods/party-brand/avatar.svg" }  54px
│  ├─ sidebar-lists column
│  │  ├─ spaces    party-spaces 132px
│  │  └─ agents    party-agents weight 1
│  └─ sidebar-footer party-brand props { footer: true }  70px
└─ work column
   ├─ tabs         party-tabs   46px
   ├─ work-body row
   │  ├─ main      { tab: "active", pane: { header: party-pane, 40px, top, always } }
   │  └─ panel     column 368px hidden → stack panel-body: files (party-files), changes (Herdr's changes)
   └─ status       party-status 34px
```

- **kit.js** (the same file copied into each party-* mod): palette, `ball()`
  (the egg image, despite the name), `partner()`, creature families and
  `assignCreatures()`, `hpFromScreen()`, `hpBar()`, condition chips, the text
  window style, the moment looks `FX` and `fxToast()`.
- **party-agents**: `agents()`, `terminals()`, `spaces()`, `hc(["read",
  address])` for HP, `shared`/`setShared` for `party.hp` and
  `party.creatures`, `notify()`, `run("pane.focus" | "agent.focus" |
  "terminal.pin")`, `openOverlay` for the recruit popup. Reads
  `pixel-hq-names.json` from the Herdr home for custom pane names, if present.
- **party-recruit** (popup): `knownAgents({ on })`, `run("tab.new", { space, argv })`.
- **party-brand**: `notify`, `updates()`, `run("app.settings" | "mod.open" |
  "layout.resize")`; opens Herdr's `company-hotkeys`, `picker` and
  `machine-add`.
- **party-spaces**: `run("space.select" | "space.new")`, Herdr's `menu` popup.
- **party-tabs**: `run("tab.select" | "tab.rename" | "tab.close" |
  "tab.next" | "tab.prev" | "layout.select" | "layout.show" |
  "layout.hide" | "window.*")`, Herdr's `menu` and `new-menu` popups.
- **party-pane**: `panes()`, `run("pane.split" | "pane.zoom" | "pane.close" | "pane.focus")`.
- **party-status**: opens Herdr's `company-music`, `company-switcher`,
  `company-hotkeys` and `app.palette`.
- **party-office** (window): `agents()`, `spaces()`, `run("pane.focus" |
  "agent.focus")`; movement is native `transition` and `loop`.
- **party-toast**: reads the `⟦win|alert|go|faint⟧` prefix party-agents puts
  in the toast title; `mod.json` has `"overlay": { "frame": "none" }`.
- **party-files**: Herdr's `files` mod plus copy: runs `git status` and lists
  folders (PowerShell on Windows, `sh` elsewhere), reads files with
  `readTextFile` for the preview. The browser and VS Code buttons start the
  default app, `tools/md2html.js` (node) or `code`.
- **Art**: `mods/party-agents/creatures/*.svg` and `egg.svg` from
  `tools/sprites.js` (letter grids + palettes); `mods/party-brand/avatar.svg`
  from `tools/trainer.js`. Small icons in party-brand, party-pane and
  party-tabs come from Herdr's shipped mods; the file tree icons are Lucide.

**What it reaches:** no network. It runs `hc read` on agent terminals (every
15 s), and party-files runs `git` and a folder listing in the focused pane's
folder and reads files there for the preview.

## Watch out

- Nested rounded `div`s don't clip their children: round shapes made of divs
  came out square, so the egg, creatures and avatar are SVG images.
- `"transparent"` is not a color here; use `#00000000`.
- Toasts carry their kind as a `⟦kind⟧` title prefix; party-toast strips it.
  Notifications from elsewhere show as plain message windows.
- HP depends on what the agent prints. Agents that never show a context
  percentage stay at `??`.
- The party shows only the active space; an agent waiting in another space is
  announced in the message box.
- Creature pools have four per family; past that, sessions share creatures.
- kit.js is duplicated per mod. Edit the one in party-agents and copy it to
  the others.
- The side panel and its FILES/CHANGES pills follow the shared
  `workspace.panels` setting (default both).
- If the mod folders are symlinks or junctions, hot reload may not notice
  edits; switch layouts away and back.

## Done when

- `herdr-app check mods/<name>` passes for all ten party-* mods and
  `layout.switch {"name":"party-hq"}` shows the layout with no errors in
  `herdr-app status`.
- Opening Claude Code and Codex in one space shows two cards with different
  creatures, a GO! toast for each, and the space's row shows both minis.
- Switching space shows only that space's agents; empty slots fill to six.
- An agent printing `Context 30% used` shows HP 70/100 in its card and pane
  header within 15 s.
- An agent finishing a job turns its card gold with sparkles and shows a WIN!
  toast with a filling EXP bar; closing its tab shows a BYE toast.
- Clicking an empty slot opens 要派誰出場？ listing installed agents; picking
  one opens a new tab in that space.
- In FILES, selecting preview text and pressing Ctrl+C copies it; the 複製
  button and right-click on a row copy text and paths.
