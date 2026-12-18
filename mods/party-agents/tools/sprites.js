// Draws the party creatures as 16x16 pixel SVGs into ../creatures/.
// Run:  node mods/party-agents/tools/sprites.js   (any cwd; also redraws ../egg.svg)
// SHAPES: one string per row, one letter per pixel. "." is empty; K outline, M body,
//   L light, S shade, C belly, W/E eye white/black, P blush, A/B accents.
// CREATURES: name -> [shape, colors]. Names must match FAMILIES in ../kit.js.
const fs = require("fs");
const path = require("path");
const out = path.join(__dirname, "..", "creatures");
const SHAPES = {
  fox: [
    "................", "..K.......K.....", ".KMK.....KMK....", ".KMMK...KMMK..A.",
    ".KMMMKKKMMMK.ABA", ".KMMMMMMMMMK.ABA", "KMMWEMMMMWEMK.A.", "KMMEEMMMMEEMKKA.",
    "KMPMMMKKMMMPKMK.", ".KMLMMMMMMLMKMK.", "..KMMCCCCMMKMK..", "..KMCCCCCCMKK...",
    "..KMCCCCCCMK....", "...KMMKKMMK.....", "...KKK..KKK.....", "................",
  ],
  blob: [
    ".......B........", "......BBB.......", ".......K........", ".....KKKKK......",
    "...KKMMMMMKK....", "..KMMMMMMMMMK...", ".KMMWEMMMWEMMK..", ".KMMEEMMMEEMMK..",
    "KMPMMMKKKMMMPMK.", "KSMMMMMMMMMMMSK.", "KSSMMCCCCCMMSSK.", ".KSSMCCCCCMSSK..",
    ".KSSSSSSSSSSSK..", "..KSKKSSSKKSK...", "..KK..KKK..KK...", "................",
  ],
  chick: [
    ".......KK.......", "......KAAK......", ".....KKAKK......", "....KMMMMMK.....",
    "...KMMMMMMMK....", "..KMWEMMMWEMK...", "..KMEEMMMEEMK...", "..KMPMKBKMPMK...",
    ".KSMMMMBMMMMSK..", "KSSKMMMMMMMKSSK.", ".KK.KMCCCMK.KK..", "....KMCCCMK.....",
    ".....KKKKK......", ".....KB.BK......", "....KBB.BBK.....", "................",
  ],
  ghost: [
    "................", ".....KKKKKK.....", "...KKMMMMMMKK...", "..KMMMMMMMMMMK..",
    ".KMMLMMMMMMMMMK.", ".KMLWEMMMMWEMMK.", ".KMMEEMMMMEEMMK.", ".KMMMMMKKMMMMMK.",
    "AKMPMMMMMMMMPMKA", ".KMMMMMMMMMMMMK.", ".KMMMMMMMMMMMMK.", ".KSMMMMMMMMMMSK.",
    ".KSSMMSMMSMMSSK.", ".KSKSSKSSKSSKSK.", "..K.KK.KK.KK.K..", "................",
  ],
};
const base = { W: "#ffffff", E: "#14203c", P: "#f5a0b0" };
const CREATURES = {
  // Claude: warm
  "claude-fox":   ["fox",   { K: "#2a1a10", M: "#f08a3c", L: "#ffc27a", C: "#fbe6c0", S: "#d06a28", A: "#e8453a", B: "#f8d030" }],
  "claude-chick": ["chick", { K: "#3a2a08", M: "#f8d030", L: "#fff0a0", C: "#fff6d0", S: "#e0a820", A: "#f08a3c", B: "#e8453a" }],
  "claude-blob":  ["blob",  { K: "#3a1020", M: "#f07a8a", L: "#ffb0b8", C: "#ffe0e4", S: "#c84a5c", A: "#f8d030", B: "#f8d030" }],
  "claude-ghost": ["ghost", { K: "#3a2008", M: "#e0a040", L: "#ffd890", C: "#fff0d0", S: "#b07020", A: "#f8d030", B: "#f8d030" }],
  // Codex: cool
  "codex-blob":   ["blob",  { K: "#0e1c3a", M: "#62c4ee", L: "#a0e0ff", C: "#ffffff", S: "#3b7fd0", A: "#f8d030", B: "#f8d030" }],
  "codex-fox":    ["fox",   { K: "#102040", M: "#9ad8f8", L: "#d8f4ff", C: "#ffffff", S: "#5aa8d8", A: "#3b7fd0", B: "#e0f8ff" }],
  "codex-chick":  ["chick", { K: "#10280c", M: "#78c850", L: "#b8f0a0", C: "#e8ffd8", S: "#4a9830", A: "#2f7a28", B: "#f8d030" }],
  "codex-ghost":  ["ghost", { K: "#1a1030", M: "#a070d8", L: "#d0b0f8", C: "#f0e0ff", S: "#7048a8", A: "#62c4ee", B: "#62c4ee" }],
};
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (f.endsWith(".svg")) fs.unlinkSync(`${out}/${f}`);
for (const [name, [shape, pal]] of Object.entries(CREATURES)) {
  const colors = { ...base, ...pal };
  let rects = "";
  SHAPES[shape].forEach((row, y) => [...row.padEnd(16, ".")].forEach((ch, x) => {
    if (colors[ch]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[ch]}"/>`;
  }));
  fs.writeFileSync(`${out}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="64" height="64" shape-rendering="crispEdges">${rects}</svg>\n`);
}

// The party egg (../egg.svg): stands in for anything without a creature
// (empty slots, plain shells, the faint toast). Cream with orange and blue spots.
const EGG = [
  "................", "......KKKK......", ".....KCCCCK.....", "....KCWCCCCK....",
  "....KCWCCOCK....", "...KCCCCOOCCK...", "...KCCCCCCCCK...", "..KCBBCCCCCCCK..",
  "..KCBBCCCCCOCK..", "..KCCCCCCCOOCK..", "..KCCCCOCCCCCK..", "..KSCCCOOCCCSK..",
  "...KSCCCCCCSK...", "....KSSSSSSK....", ".....KKKKKK.....", "................",
];
const EGG_COLORS = { K: "#14203c", C: "#fbf6e6", S: "#e6d6b8", W: "#ffffff", O: "#f08a3c", B: "#62a4ee" };
let egg = "";
EGG.forEach((row, y) => [...row].forEach((ch, x) => {
  if (EGG_COLORS[ch]) egg += `<rect x="${x}" y="${y}" width="1" height="1" fill="${EGG_COLORS[ch]}"/>`;
}));
fs.writeFileSync(path.join(__dirname, "..", "egg.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="64" height="64" shape-rendering="crispEdges">${egg}</svg>\n`);
