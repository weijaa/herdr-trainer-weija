# 訓練家 weija — a Herdr layout

A party-screen style layout for the Herdr desktop app.
Your coding agents are party members: each session gets its own pixel
creature, an HP bar for the context it has left, and little animations when
it starts, finishes, needs you, or closes.

![訓練家 weija](preview.png)

To have an agent build it from scratch instead, see [RECIPE.md](RECIPE.md).

All creatures and the party egg are original art. This project is not
affiliated with or endorsed by Nintendo, Game Freak, The Pokémon Company,
OpenAI or Anthropic.

## What's inside

| Part | What it does |
| --- | --- |
| `party-brand` | Sidebar title and the bottom menu box |
| `party-spaces` | Spaces shown as boxes (B01, B02…) with mini partners |
| `party-agents` | The party for the current box, six slots. Click an empty slot to add a partner |
| `party-recruit` | The "who goes out?" popup: start Claude Code, Codex, other installed agents or a plain shell |
| `party-tabs` | Tabs as move buttons, plus the FILES / CHANGES pills |
| `party-pane` | Each pane's header as a battle status box (name, condition, HP) |
| `party-status` | Bottom message bar with ATK / !! / WIN / SLP counts |
| `party-toast` | Notifications as a game message window, with win / alert / go / faint animations |
| `party-office` | The OFFICE button (bottom right): a floating window where every agent works at a desk, waves for help or wanders the lounge; click one to jump to it |
| `party-files` | The FILES panel: select text in a preview and press Ctrl+C, a 複製 button, right-click a row to copy its path; open `.html` and `.md` files in the browser (`.md` needs `node`) and folders in VS Code (local spaces only) |

Conditions: **ATK** working, **!!** waiting for you, **WIN** done, **SLP** idle.

HP is read from the agent's screen ("context N% used", "N% context left" or a
`Context … N%` status line) every 15 seconds while the window is visible.

## Install

1. Copy `layouts/`, `themes/` and `mods/` into your Herdr config folder,
   merging with what is there:
   - Windows: `%USERPROFILE%\.config\herdr-app`
   - macOS / Linux: `~/.config/herdr-app`
2. Pick **訓練家 weija** in Herdr's Settings, or run
   `herdr-app do layout.switch '{"name":"party-hq"}'`.

The status bar's MUSIC / SWITCH / HOTKEYS buttons open Herdr's shipped
`company-music`, `company-switcher` and `company-hotkeys` mods.

## Customizing

- **Rename yourself**: change `"title"` in `layouts/party-hq.json`, and the
  `訓練家 weija` text in `mods/party-brand/main.js` and `mods/party-status/main.js`.
- **Trainer avatar**: the pixel head next to the title is `mods/party-brand/avatar.svg`,
  drawn by `mods/party-brand/tools/trainer.js` (run it with node after editing `ROWS`).
  It is set by the `avatar` prop on the top `party-brand` block in the layout;
  remove the prop to show the egg instead.
- **Creatures**: edit `SHAPES` (16×16 letter grids) or `CREATURES` (colors) in
  `mods/party-agents/tools/sprites.js`, then run
  `node mods/party-agents/tools/sprites.js`. New creature names also go in
  `FAMILIES` in `mods/party-agents/kit.js`.
- **Shared kit**: `kit.js` is copied into each `party-*` mod. After editing the
  one in `party-agents`, copy it to the others.
- Check a mod with `herdr-app check mods/<name>`.

## License

Apache License 2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE).
The Lucide / Feather icons in `mods/party-files` are under their own licenses, see [LICENSE-Lucide.txt](LICENSE-Lucide.txt).
