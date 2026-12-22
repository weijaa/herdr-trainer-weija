// Renders a Markdown file to a temporary HTML page and opens it in the default app for .html.
// usage: node md2html.js <file.md> [--no-open]     (prints the HTML path)
// Small built-in renderer, no dependencies. Raw HTML in the file is shown as text, never run.
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const { pathToFileURL } = require("url");
const { spawn } = require("child_process");

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function render(md, dir) {
  const href = url => {
    if (/^(https?:|mailto:|#)/i.test(url)) return url;
    if (/^[a-z][a-z0-9+.-]+:/i.test(url)) return "#";
    const [file, hash] = url.split("#");
    let decoded = file;
    try { decoded = decodeURIComponent(file); } catch {}
    return pathToFileURL(path.resolve(dir, decoded)).href + (hash ? "#" + hash : "");
  };

  const inline = text => {
    const kept = [];
    const keep = html => `\u0000${kept.push(html) - 1}\u0000`;
    let s = text
      .replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_m, _t, code) => keep(`<code>${esc(code.trim())}</code>`))
      .replace(/(!?)\[((?:[^\[\]]|\[[^\]]*\])*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g, (_m, bang, label, url) =>
        keep(bang ? `<img src="${esc(href(url))}" alt="${esc(label)}">` : `<a href="${esc(href(url))}">${inline(label)}</a>`))
      .replace(/<(https?:\/\/[^\s<>]+)>|(https?:\/\/[^\s<>()\u0000]+[^\s<>()\u0000.,;:!?。，、」』）])/g, (_m, a, b) =>
        keep(`<a href="${esc(a || b)}">${esc(a || b)}</a>`));
    s = esc(s)
      .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(?=\S)([^*]*?\S)\*/g, "<em>$1</em>")
      .replace(/~~(?=\S)([\s\S]*?\S)~~/g, "<del>$1</del>")
      .replace(/(?: {2,}|\\)\n/g, "<br>");
    return s.replace(/\u0000(\d+)\u0000/g, (_m, i) => kept[i]);
  };

  const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const FENCE = /^\s*(```+|~~~+)/;
  const HR = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
  const cells = line => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
  const isTable = (a, b) => a.includes("|") && b !== undefined && b.includes("-") && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(b);

  function blocks(lines) {
    const out = [];
    let i = 0, m;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      if ((m = line.match(FENCE))) {
        const body = [];
        for (i++; i < lines.length && !lines[i].trim().startsWith(m[1]); i++) body.push(lines[i]);
        i++;
        out.push(`<pre><code>${esc(body.join("\n"))}</code></pre>`);
      } else if ((m = line.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/))) {
        const id = m[2].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");
        out.push(`<h${m[1].length} id="${esc(id)}">${inline(m[2])}</h${m[1].length}>`);
        i++;
      } else if (HR.test(line)) {
        out.push("<hr>"); i++;
      } else if (/^\s*>/.test(line)) {
        const body = [];
        for (; i < lines.length && /^\s*>/.test(lines[i]); i++) body.push(lines[i].replace(/^\s*>\s?/, ""));
        out.push(`<blockquote>${blocks(body)}</blockquote>`);
      } else if (isTable(line, lines[i + 1])) {
        const row = (tag, l) => `<tr>${cells(l).map(c => `<${tag}>${inline(c)}</${tag}>`).join("")}</tr>`;
        const rows = [row("th", line)];
        for (i += 2; i < lines.length && lines[i].trim() && lines[i].includes("|"); i++) rows.push(row("td", lines[i]));
        out.push(`<table>${rows.join("")}</table>`);
      } else if ((m = line.match(ITEM))) {
        const indent = m[1].length, ordered = /\d/.test(m[2]), start = ordered ? parseInt(m[2], 10) : 1, items = [];
        while (i < lines.length) {
          const item = lines[i].match(ITEM);
          if (!item || item[1].length !== indent || /\d/.test(item[2]) !== ordered) break;
          const width = lines[i].length - item[3].length, body = [item[3]];
          for (i++; i < lines.length; i++) {
            const l = lines[i], spaces = l.length - l.trimStart().length;
            if (!l.trim()) {
              const next = lines.slice(i + 1).find(x => x.trim());
              if (next === undefined || next.length - next.trimStart().length <= indent) break;
              body.push("");
            } else if (spaces > indent) body.push(l.slice(Math.min(spaces, width)));
            else if (ITEM.test(l) || HR.test(l) || FENCE.test(l) || /^\s*(#{1,6}\s|>)/.test(l) || !body[body.length - 1]) break;
            else body.push(l);
          }
          while (i < lines.length && !lines[i].trim()) i++;
          let html = blocks(body).replace(/^<p>([\s\S]*?)<\/p>/, "$1");
          html = html.replace(/^\[([ xX])\]\s/, (_m, x) => `<input type="checkbox" disabled${x === " " ? "" : " checked"}> `);
          items.push(`<li>${html}</li>`);
        }
        out.push(ordered ? `<ol start="${start}">${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
      } else {
        const body = [line];
        for (i++; i < lines.length && lines[i].trim() && !FENCE.test(lines[i]) && !HR.test(lines[i])
          && !ITEM.test(lines[i]) && !/^\s*(#{1,6}\s|>)/.test(lines[i]) && !isTable(lines[i], lines[i + 1]); i++) body.push(lines[i]);
        out.push(`<p>${inline(body.map(l => l.trimStart()).join("\n"))}</p>`);
      }
    }
    return out.join("\n");
  }

  let front = "";
  md = md.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/\u0000/g, "")
    .replace(/^---\n([\s\S]*?)\n---\n/, (_m, y) => { front = `<pre><code>${esc(y)}</code></pre>`; return ""; });
  return front + blocks(md.replace(/\t/g, "    ").split("\n"));
}

const STYLE = `
:root{color-scheme:light dark}
body{max-width:860px;margin:0 auto;padding:32px 24px 80px;font:16px/1.7 system-ui,"Segoe UI","Microsoft JhengHei",sans-serif}
h1,h2{border-bottom:1px solid #8884;padding-bottom:.3em}
h1,h2,h3,h4{line-height:1.3;margin:1.6em 0 .6em}
code{font-family:Consolas,monospace;font-size:.9em;background:#8882;padding:.1em .35em;border-radius:4px}
pre{background:#8882;padding:14px;border-radius:8px;overflow:auto}
pre code{background:none;padding:0}
table{border-collapse:collapse;display:block;overflow:auto}
th,td{border:1px solid #8886;padding:6px 12px;text-align:left}
blockquote{margin:0;padding:0 16px;border-left:4px solid #8886;opacity:.8}
img{max-width:100%}`;

const file = path.resolve(process.argv[2]);
const out = path.join(os.tmpdir(), "herdr-md",
  crypto.createHash("sha1").update(file).digest("hex").slice(0, 12) + ".html");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `<!DOCTYPE html>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="script-src 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(path.basename(file))}</title>
<style>${STYLE}</style>
<body>
${render(fs.readFileSync(file, "utf8"), path.dirname(file))}
`);
console.log(out);

if (!process.argv.includes("--no-open")) {
  const [cmd, args] = process.platform === "win32" ? ["cmd", ["/d", "/c", "start", "", out]]
    : [process.platform === "darwin" ? "open" : "xdg-open", [out]];
  spawn(cmd, args, { stdio: "ignore", windowsHide: true }).on("error", () => process.exit(1)).on("exit", code => process.exit(code ?? 1));
}
