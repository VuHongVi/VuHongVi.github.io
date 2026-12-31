"""The ad budget project page: story, choices, simulator, SQL console, report pages, limits.

Text lives in project_vi.toml and project_en.toml, the sample queries in sql/*.sql.
"""
import json
import sqlite3
import tomllib
from html import escape

from build import DEFINITIONS, DEEP, GITHUB, HOME, ICON, LINKEDIN, OPTIONS, ROOT, SITE, footer, head, interval_chart, topbar

from case import numbers

REPO = f"{GITHUB}/marketing-budget-allocation"
PDF = "/files/ad-budget-report.pdf"
PYTHON_TESTS = 103  # marketing-budget-allocation, printed by pytest
CHART_COLUMN = [1, 2, 1, 3, 1, 2]  # which column of each sample query is drawn
IMAGES = {"decision": "decision", "simulator": "simulator", "evidence": "evidence", "next_test": "next-test",
          "business": "business", "data_quality": "data-quality"}


def queries():
    return [f.read_text(encoding="utf-8").strip() for f in sorted((ROOT / "src" / "sql").glob("*.sql"))]


def save_samples():
    """Results of the sample queries, shown when SQLite cannot start in a browser."""
    db = sqlite3.connect(f"file:{(ROOT / 'data' / 'budget.sqlite').as_posix()}?mode=ro", uri=True)
    out = []
    for sql in queries():
        cursor = db.execute(sql)
        out.append({"columns": [c[0] for c in cursor.description], "values": cursor.fetchall()})
    db.close()
    (ROOT / "data" / "samples.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8", newline="\n")


def interval_row(key, name, sub):
    return (
        f'<div class="iv-r" id="{key}"><div class="iv-l"><b>{name}</b><span>{sub}</span></div>'
        '<div class="iv-p" aria-hidden="true"><i class="w"></i><i class="d"></i></div>'
        '<div class="iv-v"><b></b><span></span></div></div>'
    )


def simulator(s):
    names = ("Google Search", "Shopping + PMax", "Meta")
    presets = "".join(f'<button type="button" class="chip" data-set="{v}" aria-pressed="false">{x}</button>' for x, v in s["presets"])
    sliders = "".join(
        f'<label class="sl"><span><b>{n}</b><output id="o{i}">0%</output></span>'
        f'<input type="range" id="r{i}" aria-label="{n}" min="-30" max="30" step="5" value="0"></label>'
        for i, n in enumerate(names)
    )
    margins = "".join(
        f'<button type="button" class="chip" data-m="{m / 100}" aria-pressed="{"true" if m == 40 else "false"}">{m}%</button>' for m in (30, 40, 50)
    )
    cards = "".join(
        f'<div><p class="k">{s[k]}</p><p class="v" id="v{i}">0</p><p class="d" id="s{i}"></p></div>'
        for i, k in enumerate(("profit", "sales", "spend"), 1)
    )
    return f"""<div class="box wait" id="simBox">
 <noscript><p class="s-say">{s['nojs']}</p></noscript>
 <div class="s-pre">{presets}</div>
 <div class="s-ctl">{sliders}<div class="s-mg" role="group" aria-labelledby="mg-t"><span id="mg-t">{s['margin']}</span><div class="s-mb">{margins}</div></div></div>
 <p class="s-say" id="simSay" aria-live="polite">{s['loading']}</p>
 <div class="d-k">{cards}</div>
 <div class="s-viz">
  <div><h3>{s['chart']}</h3><div class="iv" id="simChart">{interval_row('rowYou', s['yours'], '')}{interval_row('rowPlan', s['plan'], s['plan_sub'])}</div></div>
  <div><h3 id="shopsT">{s['shops']}</h3><div class="sh" id="shops" aria-hidden="true"></div>
  <p class="lg"><span><i class="sw a"></i>{s['helped']}</span><span><i class="sw x"></i>{s['hurt']}</span><span><i class="sw e"></i>{s['same']}</span></p></div>
 </div>
 <p class="s-note">{s['note']}</p>
</div>"""


def console(q):
    sql = queries()
    data = json.dumps([{"sql": s, "chart": c} for s, c in zip(sql, CHART_COLUMN, strict=True)], ensure_ascii=False).replace("<", "\\u003c")
    buttons = "".join(
        f'<button type="button" data-q="{i}" aria-pressed="{"true" if i == 0 else "false"}">{x}</button>' for i, x in enumerate(q["questions"])
    )
    return f"""<div class="box sq" id="sqlBox">
 <div class="sq-q" role="group" aria-labelledby="sq-s"><h3 id="sq-s">{q['samples']}</h3>{buttons}</div>
 <div><h3><label for="sqEd">{q['editor']}</label></h3>
  <textarea id="sqEd" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off">{escape(sql[0])}</textarea>
  <div class="sq-bar"><button type="button" class="btn pri" id="sqRun">{q['run']}</button><span id="sqStat" role="status"></span></div></div>
 <div class="sq-r"><div id="sqTab" tabindex="0" role="region" aria-label="{q['result']}"></div><div id="sqChart" aria-hidden="true"></div></div>
 <details class="sq-t"><summary>{q['tables']}</summary><div id="sqTables"></div></details>
 <script type="application/json" id="sqData">{data}</script>
</div>
<noscript><p>{q['nojs']}</p></noscript>"""


def deep_page(t, lang):
    p = tomllib.loads((ROOT / "src" / f"project_{lang}.toml").read_text(encoding="utf-8"))
    u, n, h, s, w, d, q, r, l = t["ui"], p["nav"], p["head"], p["story"], p["why"], p["pipe"], p["sql"], p["report"], p["limits"]
    o = t["project"]
    out = f'target="_blank" rel="noopener"'
    facts = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in h["facts"])
    steps = "".join(
        f'<li class="step"><div><p class="n">{i}</p><h3>{a}</h3>{b}</div></li>\n' for i, (a, b) in enumerate(s["steps"], 1)
    )
    choices = "".join(
        f'<tr><td>{a}</td><td data-h="{escape(w["cols"][1])}">{b}</td><td>{c}</td></tr>' for a, b, c in w["rows"]
    )
    stages = "".join(f"<li><h3>{a}</h3><p>{b}</p><p>{c}</p></li>" for a, b, c in d["rows"])
    checks = "".join(f"<div><dt>{a.format(pytests=PYTHON_TESTS)}</dt><dd>{b}</dd></div>" for a, b in d["checks"])
    pages = "".join(
        f'<li><a href="/img/{IMAGES[k]}-1600.webp"><img src="/img/{IMAGES[k]}-720.webp" width="1600" height="900" alt="{escape(alt)}" loading="lazy" decoding="async">'
        f"<b>{a}</b><span>{b}</span></a></li>"
        for (k, a, b), alt in zip(r["pages"], r["alts"], strict=True)
    )
    docs = "".join(f'<li><a class="lk" href="{b}" {out}>{a}</a></li>' for a, b in l["links"])
    about = json.dumps(
        {
            "@context": "https://schema.org",
            "@type": "SoftwareSourceCode",
            "name": h["title"],
            "description": p["meta"]["desc"],
            "url": SITE + DEEP[lang],
            "codeRepository": REPO,
            "programmingLanguage": ["SQL", "Python", "DAX"],
            "inLanguage": lang,
            "author": {"@type": "Person", "name": "Vũ Hồng Vị", "url": SITE + HOME[lang], "sameAs": [LINKEDIN, GITHUB]},
        },
        ensure_ascii=False,
    )
    page = head(
        t, lang, DEEP[lang], DEEP, p["meta"]["title"], p["meta"]["desc"], f"og-budget-{lang}.jpg",
        scripts=("assets/story.js", "assets/sim.js", "assets/sql.js"),
        styles=("assets/dash.css", "assets/project.css"),
        extra=f'<script type="application/ld+json">{about}</script>\n',
    )
    links = [(f"#{k}", n[k]) for k in ("story", "why", "sim", "sql", "report")]
    page += '<body class="deep">\n' + topbar(t, lang, DEEP[u["other_lang_code"]], links)
    page += f"""<main id="main">
<section class="p-head wrap" aria-labelledby="page-t">
 <a class="lk back" href="{HOME[lang]}#project">{ICON['prev']}{h['back']}</a>
 <p class="kick">{h['kicker']}</p>
 <h1 id="page-t">{h['title']}</h1>
 <p class="lede">{h['lede']}</p>
 <div class="go"><a class="btn pri" href="{REPO}" {out}>{h['repo']}</a><a class="btn" href="{PDF}">{ICON['down']}{h['pdf']}</a></div>
 {numbers(h["nums"])}
 <dl class="facts">{facts}</dl>
</section>

<section class="sec wrap" id="story" aria-labelledby="story-t">
 <h2 id="story-t">{s['title']}</h2>
 <p class="lede st-note">{s['note']}</p>
 <div class="st-body">
  <div class="sc" aria-hidden="true"><div class="sc-hud"><b id="scCap"></b><span id="scStep"></span></div><div class="plot" id="plot"></div></div>
  <ol class="steps">
{steps}  </ol>
 </div>
</section>

<section class="sec wrap" id="why" aria-labelledby="why-t">
 <h2 id="why-t">{w['title']}</h2>
 <table class="t3"><thead><tr>{"".join(f'<th scope="col">{c}</th>' for c in w['cols'])}</tr></thead><tbody>{choices}</tbody></table>
 <div class="stp"><div><h3>{o['c2_h']}</h3><div class="in">{o['c2_p']}</div></div>{interval_chart(o['c2_t'], o['c2_n'], o['c2_rows'], o['c2_sub'], DEFINITIONS, lang, -30000, 100000, dim=(0, 1, 2, 4, 5, 6)).replace('class="iv"', 'class="iv many"')}</div>
 <div class="stp" id="cut"><div><h3>{o['s3_t']}</h3><div class="in">{o['s3']}</div></div>{interval_chart(o['c3_t'], o['c3_n'], o['c3_rows'], o['c3_sub'], OPTIONS, lang, -75000, 110000, dim=(1, 2))}</div>
</section>

<section class="sec wrap" id="sim" aria-labelledby="sim-t">
 <h2 id="sim-t">{p['sim']['title']}</h2>
 <p class="lede">{p['sim']['lede']}</p>
{simulator(p['sim'])}
</section>

<section class="sec wrap" id="pipe" aria-labelledby="pipe-t">
 <h2 id="pipe-t">{d['title']}</h2>
 <p class="lede">{d['lede']}</p>
 <ol class="pipe">{stages}</ol>
 <dl class="nums">{checks}</dl>
 <p class="ci">{d['ci']} <a class="lk" href="{REPO}/actions" {out}>{d['ci_link']}</a></p>
</section>

<section class="sec wrap" id="sql" aria-labelledby="sql-t">
 <h2 id="sql-t">{q['title']}</h2>
 <p class="lede">{q['lede']}</p>
{console(q)}
</section>

<section class="sec wrap" id="report" aria-labelledby="report-t">
 <h2 id="report-t">{r['title']}</h2>
 <p class="lede">{r['lede']}</p>
 <ul class="pg">{pages}</ul>
 <div class="go"><a class="btn" href="{PDF}">{ICON['down']}{h['pdf']}</a></div>
</section>

<section class="sec wrap" id="limits" aria-labelledby="limits-t">
 <h2 id="limits-t">{l['title']}</h2>
 <div class="two"><ul class="lim">{"".join(f"<li>{x}</li>" for x in l['rows'])}</ul>
 <div><h3>{l['links_t']}</h3><ul class="lk-l">{docs}</ul></div></div>
 <div class="go"><a class="btn pri" href="{HOME[lang]}#side">{l['next']}</a><a class="lk" href="{HOME[lang]}#contact">{l['contact']}</a></div>
</section>
</main>
"""
    return page + footer(t)
