// Hand-drawn 24x24 pixel head of the trainer, shown next to the title in the sidebar.
// Run:  node mods/party-brand/tools/trainer.js   (writes ../avatar.svg)
// ROWS: one letter per pixel ("." empty). K outline, H hair, h hair shine, S skin,
//   s nose, B blush, F glasses frame, g lens, E eyes, M mouth, T teeth, R tongue.
const fs = require("fs");
const path = require("path");
const out = path.join(__dirname, "..", "avatar.svg");
const ROWS = [
  "........................",
  "..........K.KK..........",
  "........KKHKHHKK........",
  "......KKHHHHHHHHKK......",
  ".....KHHHHHHHHHHHHK.....",
  "....KHHHhhHHHHhHHHHK....",
  "...KHHHHHhHHHHHhhHHHK...",
  "...KHHHHHHHHHHHHHHHHHK..",
  "..KHHHHHSSSSHHHHHHHHHK..",
  "..KHHHHSSSSSSSSHHHHHHK..",
  "..KHHHSSSSSSSSSSSSHHHK..",
  "..KHHSSSSSSSSSSSSSSHHK..",
  "..KHSFFFFFFSSFFFFFFSHK..",
  ".KSSSFgEEgFFFFgEEgFSSK..",
  ".KSSSFEggEFSSFEggEFSSK..",
  "..KSSFFFFFFSSFFFFFFSSK..",
  "..KSBSSSSSSsSSSSSSSBSK..",
  "..KSSSSSSMMMMMMSSSSSSK..",
  "...KSSSSMTTTTTTMSSSSK...",
  "...KSSSSSMRRRRMSSSSSK...",
  "....KSSSSSSSSSSSSSSK....",
  ".....KKSSSSSSSSSSKK.....",
  ".......KKKKKKKKKK.......",
  "........................",
];
const C = {
  K: "#120c10", H: "#2e2522", h: "#5a483c", S: "#f2c09c", s: "#d9997a", B: "#f4a08e",
  F: "#4a3c36", g: "#f9dcc4", w: "#ffffff", E: "#1a1420", M: "#5a1e1e", R: "#c0504a", T: "#ffffff",
};
const N = 24;
ROWS.forEach((r, i) => { if (r.length !== N) throw new Error(`row ${i} is ${r.length}`); });
let rects = "";
ROWS.forEach((row, y) => {
  for (let x = 0; x < N;) {
    const ch = row[x];
    if (ch === ".") { x++; continue; }
    let w = 1; while (x + w < N && row[x + w] === ch) w++;
    rects += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${C[ch]}"/>`; x += w;
  }
});
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" width="96" height="96" shape-rendering="crispEdges">${rects}</svg>\n`);
console.log("ok");
