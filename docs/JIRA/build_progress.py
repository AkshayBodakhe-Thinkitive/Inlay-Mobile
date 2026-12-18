"""Builds milestone-1-progress.html from milestone-1-progress.md.

Run after updating the tracker:
    PYTHONDONTWRITEBYTECODE=1 python3 docs/JIRA/build_progress.py

Reads (all optional except the tracker):
  - milestone-1-progress.md      the tracker: one row per story, the source of truth
  - milestone-1-mobile-tickets.md the full user-story text
  - ../BE_docs/screens/milestone-1-api-integration.html  each API's stories and status
  - ../BE_docs/_source/screens_data.py  each screen's stories, and its design image in ../BE_docs/screens/
Writes milestone-1-progress.html (self-contained: no network, opens from the file system).
"""

import base64
import html
import importlib.util
import json
import re
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
TRACKER = HERE / "milestone-1-progress.md"
TICKETS = HERE / "milestone-1-mobile-tickets.md"
API_PAGE = HERE.parent / "BE_docs" / "screens" / "milestone-1-api-integration.html"
SCREENS_DATA = HERE.parent / "BE_docs" / "_source" / "screens_data.py"
IMAGE_DIR = API_PAGE.parent
OUT = HERE / "milestone-1-progress.html"
JIRA = "https://inlayhealth.atlassian.net/browse/"

DONE, TODO, NA = "✅", "⬜", "➖"  # NA: the story needs no work of that kind in the app


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def inline_md(text):
    """Escapes, then renders the tracker's inline markdown: **bold**, `code` and [links](url)."""
    out = html.escape(text, quote=False)
    out = re.sub(r"`([^`]+)`", r"<code>\1</code>", out)
    out = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", out)
    out = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', out)
    return out


def parse_tracker():
    lines = TRACKER.read_text(encoding="utf-8").splitlines()
    updated = next((m.group(1) for l in lines if (m := re.match(r"Last updated: (.+?)\.?$", l))), "")
    sections, current, header = [], None, None
    for line in lines:
        if line.startswith("## "):
            current = {"title": line[3:].strip(), "rows": []}
            sections.append(current)
            header = None
        elif line.startswith("|") and current is not None:
            row = cells(line)
            if header is None:
                header = row
            elif not set("".join(row)) <= set("-: "):
                current["rows"].append(dict(zip(header, row)))
    return updated, sections


def parse_ticket_text():
    if not TICKETS.exists():
        return {}
    text = {}
    for line in TICKETS.read_text(encoding="utf-8").splitlines():
        if line.startswith("| INLAY-"):
            row = cells(line)
            if len(row) >= 4:
                text[row[0]] = row[3]
    return text


def parse_apis():
    """Each API's id, title, stories and status, from the API integration page (if it's there)."""
    if not API_PAGE.exists():
        return {}
    page = API_PAGE.read_text(encoding="utf-8")
    status = json.loads(re.search(r'<script id="status-map" type="application/json">(.*?)</script>', page, re.S).group(1))
    contract = json.loads(re.search(r'<script id="contract" type="application/json">\s*(.*?)\s*</script>', page, re.S).group(1))
    return {
        a["id"]: {"id": a["id"], "title": a["title"], "method": a["method"], "path": a["path"],
                  "stories": a["stories"], "status": status.get(a["id"], "not-started")}
        for a in contract["apis"].values()
    }


def load_screens():
    """The screens from the BE docs (each with its stories and design image), and the images as data URIs.

    The images are embedded because docs/BE_docs/screens/ is gitignored: a link to it would break for anyone else."""
    if not SCREENS_DATA.exists():
        return [], {}
    spec = importlib.util.spec_from_file_location("screens_data", SCREENS_DATA)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    screens, images = [], {}
    for sc in mod.SCREENS:
        image = sc.get("image")
        path = IMAGE_DIR / f"{image}.jpg" if image else None
        if path and path.exists():
            images.setdefault(image, base64.b64encode(path.read_bytes()).decode("ascii"))
        else:
            image = None
        screens.append({"title": sc["title"], "stories": sc["stories"], "image": image,
                        "built": sc.get("built", False), "note": sc.get("note", "")})
    return screens, images


def story_state(ui, be, where, ui_na=False, be_na=False):
    if ui_na and be_na:
        return "na"
    if (ui or ui_na) and (be or be_na):
        return "done"
    if ui:
        return "ui"
    return "progress" if where else "todo"


def build():
    updated, sections = parse_tracker()
    ticket_text = parse_ticket_text()
    apis = parse_apis()
    screens, images = load_screens()

    groups, extras, across, backend = [], [], [], []
    for s in sections:
        rows = s["rows"]
        if not rows or s["title"] in ("Progress", "How to read it"):
            continue
        if "Need" in rows[0]:
            backend = [{"need": r["Need"], "stories": r.get("Stories", ""), "endpoint": inline_md(r.get("Backend endpoint", "")),
                        "has": r.get("Backend", "").startswith(DONE), "app": inline_md(r.get("App", ""))} for r in rows]
            continue
        if "Work" in rows[0]:
            across = [{"work": r["Work"], "ui": r.get("Static UI") == DONE,
                       "where": inline_md(r.get("Where", "")), "notes": inline_md(r.get("Notes", ""))} for r in rows]
            continue
        stories = []
        for r in rows:
            key = r["Story"]
            ui, be = r.get("Static UI") == DONE, r.get("BE integration") == DONE
            ui_na, be_na = r.get("Static UI") == NA, r.get("BE integration") == NA
            num = int(key.split("-")[1])
            story_apis = sorted(
                ({"id": a["id"], "title": a["title"], "status": a["status"]} for a in apis.values() if num in a["stories"]),
                key=lambda a: a["id"],
            )
            stories.append({
                "key": key, "title": r.get("Title", ""), "subtask": r.get("Frontend subtask", ""),
                "ui": ui, "be": be, "uiNa": ui_na, "beNa": be_na,
                "state": story_state(ui, be, r.get("Where", ""), ui_na, be_na),
                "where": inline_md(r.get("Where", "")),
                "notes": inline_md(r.get("Notes", "")),
                "story": ticket_text.get(key, ""), "apis": story_apis,
                "screens": [{k: sc[k] for k in ("title", "image", "built", "note")} for sc in screens if num in sc["stories"]],
            })
        (extras if s["title"].startswith("Milestone") else groups).append({"title": s["title"], "stories": stories})

    all_m1 = [st for g in groups for st in g["stories"]]
    api_counts = {k: sum(1 for a in apis.values() if a["status"] == k) for k in ("integrated", "mocked", "not-started")}
    data = {
        "updated": updated, "built": date.today().isoformat(), "jira": JIRA,
        "groups": groups, "extras": extras, "across": across, "backend": backend,
        "totals": {
            "stories": len(all_m1),
            "ui": sum(st["ui"] for st in all_m1),
            "uiOf": sum(not st["uiNa"] for st in all_m1),
            "be": sum(st["be"] for st in all_m1),
            "beOf": sum(not st["beNa"] for st in all_m1),
            "done": sum(st["state"] == "done" for st in all_m1),
            "doneOf": sum(st["state"] != "na" for st in all_m1),
        },
        "apis": api_counts if apis else None,
        "images": images,
    }
    payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    OUT.write_text(TEMPLATE.replace("__DATA__", payload), encoding="utf-8")
    t = data["totals"]
    print(f"wrote {OUT.name}: {t['stories']} stories, UI {t['ui']}, BE {t['be']}, both {t['done']}, {len(images)} screen images")


TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Inlay mobile app · Milestone 1 progress</title>
<!-- Generated by docs/JIRA/build_progress.py from milestone-1-progress.md. Don't edit by hand: update the .md and rebuild. -->
<style>
:root{
  --bg:#f6f7f9; --surface:#fff; --text:#101828; --muted:#5b6472; --faint:#8a929e; --border:#e4e7ec;
  --accent:#01837E; --accent-tint:#e6f3f2; --code-bg:#f2f4f7; --shadow:0 1px 2px rgba(16,24,40,.06);
  --done:#067647; --done-bg:#ecfdf3; --done-bar:#12b76a;
  --ui:#01837E; --ui-bg:#e6f3f2;
  --prog:#b54708; --prog-bg:#fffaeb; --prog-bar:#f79009;
  --todo:#475467; --todo-bg:#f2f4f7; --todo-bar:#d0d5dd;
  --track:#eef0f3;
}
@media (prefers-color-scheme:dark){
  :root{
    --bg:#0e1116; --surface:#161b22; --text:#e6e9ef; --muted:#9aa4b2; --faint:#6b7686; --border:#2a313c;
    --accent:#3cc4bd; --accent-tint:#12312f; --code-bg:#0e1116; --shadow:none;
    --done:#47cd89; --done-bg:#0f2e1f; --done-bar:#12b76a;
    --ui:#3cc4bd; --ui-bg:#12312f;
    --prog:#fdb022; --prog-bg:#3a2a0d; --prog-bar:#f79009;
    --todo:#b6bfcc; --todo-bg:#232a34; --todo-bar:#3a4250;
    --track:#232a34;
  }
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--accent)}
code{font:12.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:var(--code-bg);padding:1px 5px;border-radius:4px;word-break:break-word}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
header{background:var(--surface);border-bottom:1px solid var(--border);padding:28px 0 22px}
h1{margin:0;font-size:24px;letter-spacing:-.01em}
.sub{margin:4px 0 0;color:var(--muted)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:20px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px 16px;box-shadow:var(--shadow)}
.card .label{color:var(--muted);font-size:13px}
.card .big{font-size:28px;font-weight:650;line-height:1.2;margin:2px 0 8px}
.card .big small{font-size:15px;font-weight:500;color:var(--muted)}
.card .hint{color:var(--faint);font-size:12.5px;margin-top:6px}
.bar{height:8px;border-radius:5px;background:var(--track);overflow:hidden;display:flex}
.bar i{display:block;height:100%}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:8px;color:var(--muted);font-size:12.5px}
.legend span::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:var(--c)}
main{padding:24px 0 64px}
h2{font-size:17px;margin:32px 0 12px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
h2 small{color:var(--muted);font-weight:400;font-size:13px}
.areas{display:grid;gap:8px;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px 16px}
.area{display:grid;grid-template-columns:170px 1fr 1fr;gap:16px;align-items:center;padding:4px 0}
.area a{color:var(--text);text-decoration:none;font-weight:550}
.area a:hover{color:var(--accent)}
.metric{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;font-size:12.5px;color:var(--muted)}
.metric .bar{grid-column:1/-1}
.metric .lbl{display:none}
.areas .head{color:var(--faint);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
@media (max-width:640px){.area{grid-template-columns:1fr;gap:6px;padding:8px 0;border-top:1px solid var(--border)}.area:nth-child(2){border-top:0}.areas .head{display:none}.metric .lbl{display:inline}}
.controls{position:sticky;top:0;z-index:2;background:var(--bg);padding:12px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-bottom:1px solid var(--border)}
.controls input{flex:1;min-width:200px;font:inherit;padding:8px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text)}
.chip{font:inherit;font-size:13px;padding:6px 12px;border:1px solid var(--border);border-radius:999px;background:var(--surface);color:var(--text);cursor:pointer}
.chip[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}
.chip .n{opacity:.7;margin-left:4px}
.link{font:inherit;font-size:13px;background:none;border:0;color:var(--accent);cursor:pointer;padding:6px 4px}
.story{background:var(--surface);border:1px solid var(--border);border-radius:12px;margin:0 0 8px;box-shadow:var(--shadow)}
.story summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:12px 16px}
.story summary::-webkit-details-marker{display:none}
.dot{width:10px;height:10px;border-radius:50%;background:var(--c)}
.title{font-weight:560}
.key{color:var(--muted);font-size:13px;font-weight:450;margin-right:6px}
details[open] .line{display:none}
.line{color:var(--muted);font-size:13px;margin-top:1px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.pills{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.pill{font-size:12px;font-weight:550;padding:3px 9px;border-radius:999px;white-space:nowrap;color:var(--fg);background:var(--bgc)}
.body{padding:0 16px 16px 38px;display:grid;gap:12px}
.body h4{margin:0 0 4px;font-size:12px;color:var(--faint);text-transform:uppercase;letter-spacing:.04em;font-weight:600}
.body p{margin:0}
.quote{color:var(--muted);font-style:italic}
.apis{display:flex;flex-wrap:wrap;gap:6px}
.api{font-size:12px;padding:3px 8px;border-radius:6px;color:var(--fg);background:var(--bgc)}
.api b{font-weight:600;margin-right:4px}
.meta{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;color:var(--muted)}
.empty{color:var(--muted);padding:16px;text-align:center;background:var(--surface);border:1px dashed var(--border);border-radius:12px}
.note{color:var(--muted);font-size:13px;margin:-4px 0 12px}
@media (max-width:640px){.story summary{grid-template-columns:auto 1fr}.pills{grid-column:2;justify-content:flex-start}.body{padding-left:16px}}

.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.shot{margin:0;display:flex;flex-direction:column;gap:6px}
.shot button{padding:0;border:1px solid var(--border);border-radius:10px;overflow:hidden;background:var(--code-bg);cursor:zoom-in;display:block;aspect-ratio:9/19.5}
.shot button:hover{border-color:var(--accent)}
.shot img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.shot .none{aspect-ratio:9/19.5;border:1px dashed var(--border);border-radius:10px;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px;color:var(--faint);font-size:12.5px;background:var(--surface)}
.shot figcaption{font-size:12.5px;line-height:1.35}
.shot figcaption small{display:block;color:var(--faint);font-size:11.5px}
.shots-note{color:var(--faint);font-size:12px;margin:-2px 0 8px}
dialog.zoom{border:0;padding:0;background:transparent;max-width:min(92vw,520px);max-height:92vh}
dialog.zoom::backdrop{background:rgba(0,0,0,.72)}
dialog.zoom .box{background:var(--surface);color:var(--text);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;max-height:92vh}
dialog.zoom img{display:block;margin:0 auto;max-width:100%;max-height:calc(92vh - 64px);width:auto;height:auto;object-fit:contain}
dialog.zoom .cap{padding:10px 14px;font-size:13px;display:grid;grid-template-columns:1fr auto;gap:8px;align-items:start}
dialog.zoom .cap p{margin:2px 0 0;color:var(--muted)}
dialog.zoom .x{font:inherit;font-size:13px;background:var(--code-bg);color:var(--text);border:0;border-radius:8px;padding:6px 10px;cursor:pointer}
@media print{.controls{display:none}.story{break-inside:avoid}details.story>.body{display:grid}}
</style>
</head>
<body>
<header>
  <div class="wrap">
    <h1>Inlay mobile app · Milestone 1 progress</h1>
    <p class="sub" id="sub"></p>
    <div class="cards" id="cards"></div>
  </div>
</header>
<main class="wrap">
  <h2>By area <small>Static UI: screens built (sample data is fine) · BE integration: works against the real API</small></h2>
  <div class="areas" id="areas"></div>

  <h2 id="stories-title">Stories</h2>
  <div class="controls" role="search">
    <input id="q" type="search" placeholder="Search stories, notes, APIs…" aria-label="Search stories">
    <div id="filters" style="display:flex;gap:6px;flex-wrap:wrap"></div>
    <button class="link" id="expand" type="button">Expand all</button>
  </div>
  <div id="list"></div>

  <div id="backend"></div>
  <div id="across"></div>
  <div id="extras"></div>
</main>
<dialog class="zoom" id="zoom" aria-label="Screen design"><div class="box"><img id="zoom-img" alt="">
  <div class="cap"><div><strong id="zoom-title"></strong><p id="zoom-note"></p></div><button class="x" type="button" id="zoom-close">Close</button></div></div></dialog>
<script id="data" type="application/json">__DATA__</script>
<script>
const D = JSON.parse(document.getElementById('data').textContent);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pct = (n, of) => of ? Math.round(n / of * 100) : 0;

const STATES = {
  done:     { label: 'Done',               fg: 'var(--done)', bg: 'var(--done-bg)', c: 'var(--done-bar)' },
  ui:       { label: 'UI done · API next', fg: 'var(--ui)',   bg: 'var(--ui-bg)',   c: 'var(--ui)' },
  progress: { label: 'In progress',        fg: 'var(--prog)', bg: 'var(--prog-bg)', c: 'var(--prog-bar)' },
  todo:     { label: 'Not started',        fg: 'var(--todo)', bg: 'var(--todo-bg)', c: 'var(--todo-bar)' },
  na:       { label: 'No app work',        fg: 'var(--todo)', bg: 'var(--todo-bg)', c: 'var(--todo-bar)' },
};
const API_STATES = {
  integrated:    { label: 'integrated',  fg: 'var(--done)', bg: 'var(--done-bg)' },
  mocked:        { label: 'mocked',      fg: 'var(--prog)', bg: 'var(--prog-bg)' },
  'not-started': { label: 'not started', fg: 'var(--todo)', bg: 'var(--todo-bg)' },
};

// Screen designs are embedded as base64; turn each into a short blob: URL once, so re-rendering the list stays cheap.
const IMG = {};
for (const [id, b64] of Object.entries(D.images || {})) {
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  IMG[id] = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
}

const all = D.groups.flatMap((g) => g.stories);
const T = D.totals;

$('sub').textContent = `${T.stories} stories · tracker last updated ${D.updated} · page built ${D.built}`;

function card(label, n, of, color, hint) {
  return `<div class="card"><div class="label">${label}</div>
    <div class="big">${n}<small> / ${of} · ${pct(n, of)}%</small></div>
    <div class="bar" role="img" aria-label="${pct(n, of)}%"><i style="width:${pct(n, of)}%;background:${color}"></i></div>
    ${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
}
const notNeeded = (n) => n ? ` · ${n} not needed` : '';
let cards = card('Static UI built', T.ui, T.uiOf, 'var(--ui)', 'Screens built; sample data is fine' + notNeeded(T.stories - T.uiOf))
  + card('BE integration', T.be, T.beOf, 'var(--done-bar)', 'Working against the real backend' + notNeeded(T.stories - T.beOf))
  + card('Fully done', T.done, T.doneOf, 'var(--done-bar)', 'Everything the story needs' + notNeeded(T.stories - T.doneOf));
if (D.apis) {
  const a = D.apis, total = a.integrated + a.mocked + a['not-started'];
  cards += `<div class="card"><div class="label">APIs</div>
    <div class="big">${a.integrated}<small> / ${total} integrated</small></div>
    <div class="bar" role="img" aria-label="${a.integrated} integrated, ${a.mocked} mocked, ${a['not-started']} not started">
      <i style="width:${pct(a.integrated, total)}%;background:var(--done-bar)"></i>
      <i style="width:${pct(a.mocked, total)}%;background:var(--prog-bar)"></i></div>
    <div class="legend"><span style="--c:var(--done-bar)">${a.integrated} integrated</span><span style="--c:var(--prog-bar)">${a.mocked} mocked</span><span style="--c:var(--todo-bar)">${a['not-started']} not started</span></div></div>`;
}
$('cards').innerHTML = cards;

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
function metric(label, n, of, color) {
  return `<div class="metric"><span><span class="lbl">${label}</span></span><span>${n} / ${of}</span>
    <div class="bar"><i style="width:${pct(n, of)}%;background:${color}"></i></div></div>`;
}
$('areas').innerHTML = `<div class="area head"><span>Area</span><span>Static UI</span><span>BE integration</span></div>`
  + D.groups.map((g) => {
    return `<div class="area"><a href="#${slug(g.title)}">${esc(g.title)}</a>
      ${metric('Static UI', g.stories.filter((s) => s.ui).length, g.stories.filter((s) => !s.uiNa).length, 'var(--ui)')}
      ${metric('BE integration', g.stories.filter((s) => s.be).length, g.stories.filter((s) => !s.beNa).length, 'var(--done-bar)')}</div>`;
  }).join('');

let filter = 'all';
const counts = { all: all.length };
for (const k of Object.keys(STATES)) counts[k] = all.filter((s) => s.state === k).length;
$('filters').innerHTML = [['all', 'All'], ...Object.entries(STATES).map(([k, v]) => [k, v.label])]
  .map(([k, l]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${k === filter}">${l}<span class="n">${counts[k]}</span></button>`).join('');
$('filters').addEventListener('click', (e) => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  filter = b.dataset.f;
  document.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  render();
});
$('q').addEventListener('input', render);

function pill(text, s) { return `<span class="pill" style="--fg:${s.fg};--bgc:${s.bg}">${text}</span>`; }
function storyHtml(s, open) {
  const st = STATES[s.state];
  const apis = s.apis.length ? `<div><h4>APIs</h4><div class="apis">${s.apis.map((a) => {
      const as = API_STATES[a.status] || API_STATES['not-started'];
      return `<span class="api" style="--fg:${as.fg};--bgc:${as.bg}" title="${esc(a.title)}"><b>${esc(a.id)}</b>${esc(a.title)} · ${as.label}</span>`;
    }).join('')}</div></div>` : '';
  const screens = (s.screens || []).length ? `<div><h4>Screens</h4>
      <p class="shots-note">Prototype designs. Tap one to see it full size.</p>
      <div class="shots">${s.screens.map((sc) => {
        const tag = sc.built ? 'Built in the app' : 'Not built yet';
        const pic = sc.image && IMG[sc.image]
          ? `<button type="button" data-zoom="${esc(sc.image)}" data-title="${esc(sc.title)}" data-note="${esc(sc.note)}" aria-label="Open ${esc(sc.title)} full size"><img src="${IMG[sc.image]}" alt="${esc(sc.title)} design" loading="lazy"></button>`
          : `<div class="none" title="${esc(sc.note)}">${sc.note ? esc(sc.note) : 'No design yet'}</div>`;
        return `<figure class="shot">${pic}<figcaption>${esc(sc.title)}<small>${sc.image && IMG[sc.image] ? '' : 'No design · '}${tag}</small></figcaption></figure>`;
      }).join('')}</div></div>` : '';
  return `<details class="story" ${open ? 'open' : ''}>
    <summary><span class="dot" style="--c:${st.c}" title="${st.label}"></span>
      <span><span class="title"><span class="key">${esc(s.key)}</span>${esc(s.title)}</span>
      ${s.story ? `<div class="line">${esc(s.story)}</div>` : ''}</span>
      <span class="pills">${pill(st.label, st)}</span></summary>
    <div class="body">
      ${s.story ? `<p class="quote">“${esc(s.story)}”</p>` : ''}
      <div class="meta"><span>Static UI ${s.uiNa ? 'not needed (no app screen)' : s.ui ? '<strong>✓ built</strong>' : 'not yet'}</span>
        <span>BE integration ${s.beNa ? 'not needed (no API in the app)' : s.be ? '<strong>✓ working with the real API</strong>' : 'not yet'}</span></div>
      ${s.notes ? `<div><h4>Status notes</h4><p>${s.notes}</p></div>` : ''}
      ${apis}
      <div class="meta">
        <span>Story <a href="${D.jira}${esc(s.key)}" target="_blank" rel="noopener">${esc(s.key)}</a></span>
        ${s.subtask ? `<span>Frontend subtask <a href="${D.jira}${esc(s.subtask)}" target="_blank" rel="noopener">${esc(s.subtask)}</a></span>` : ''}
        ${s.where ? `<span>Code ${s.where}</span>` : ''}
      </div>
      ${screens}
    </div></details>`;
}

const text = (s) => [s.key, s.title, s.story, s.notes.replace(/<[^>]+>/g, ''), s.where.replace(/<[^>]+>/g, ''),
  s.apis.map((a) => a.id + ' ' + a.title).join(' '), (s.screens || []).map((sc) => sc.title).join(' ')].join(' ').toLowerCase();

function render() {
  const q = $('q').value.trim().toLowerCase();
  const match = (s) => (filter === 'all' || s.state === filter) && (!q || text(s).includes(q));
  const html = D.groups.map((g) => {
    const shown = g.stories.filter(match);
    if (!shown.length) return '';
    const ui = g.stories.filter((s) => s.ui).length, be = g.stories.filter((s) => s.be).length;
    const uiOf = g.stories.filter((s) => !s.uiNa).length, beOf = g.stories.filter((s) => !s.beNa).length;
    return `<h2 id="${slug(g.title)}">${esc(g.title)} <small>UI ${ui}/${uiOf} · API ${be}/${beOf}</small></h2>`
      + shown.map((s) => storyHtml(s, !!q)).join('');
  }).join('');
  $('list').innerHTML = html || '<p class="empty">No stories match.</p>';
}
render();

const zoom = $('zoom');
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-zoom]');
  if (b) {
    $('zoom-img').src = IMG[b.dataset.zoom];
    $('zoom-img').alt = b.dataset.title + ' design';
    $('zoom-title').textContent = b.dataset.title;
    $('zoom-note').textContent = b.dataset.note;
    zoom.showModal();
  } else if (e.target === zoom || e.target.id === 'zoom-close') {
    zoom.close();
  }
});

$('expand').addEventListener('click', (e) => {
  const open = e.target.textContent === 'Expand all';
  document.querySelectorAll('#list details').forEach((d) => d.open = open);
  e.target.textContent = open ? 'Collapse all' : 'Expand all';
});

if (D.backend.length) {
  const have = D.backend.filter((b) => b.has).length;
  $('backend').innerHTML = `<h2>Backend APIs for Milestone 1 <small>${have} of ${D.backend.length} needs have an endpoint</small></h2>`
    + D.backend.map((b) => `<details class="story"><summary>
        <span class="dot" style="--c:${b.has ? 'var(--ui)' : 'var(--todo-bar)'}"></span>
        <span class="title">${esc(b.need)}</span>
        <span class="pills">${b.has ? pill('In backend', STATES.ui) : pill('Missing', STATES.todo)}</span></summary>
        <div class="body"><div class="meta"><span>Stories ${esc(b.stories)}</span><span>Endpoint ${b.endpoint}</span></div><p>App: ${b.app}</p></div></details>`).join('');
}
if (D.across.length) {
  $('across').innerHTML = `<h2>Across the app <small>Work that touches every screen; not counted above</small></h2>`
    + D.across.map((w) => `<details class="story"><summary>
        <span class="dot" style="--c:${w.ui ? 'var(--ui)' : 'var(--todo-bar)'}"></span>
        <span class="title">${esc(w.work)}</span>
        <span class="pills">${w.ui ? pill('Built', STATES.ui) : pill('Not started', STATES.todo)}</span></summary>
        <div class="body"><p>${w.notes}</p>${w.where ? `<div class="meta"><span>Code ${w.where}</span></div>` : ''}</div></details>`).join('');
}
if (D.extras.length) {
  $('extras').innerHTML = D.extras.map((g) => `<h2>${esc(g.title)} <small>Started early; not counted in Milestone 1</small></h2>`
    + g.stories.map((s) => storyHtml(s, false)).join('')).join('');
}
</script>
</body>
</html>
"""

if __name__ == "__main__":
    build()
