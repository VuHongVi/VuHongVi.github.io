"""The two shorter project pages: holiday sales (GA4) and stock.

Text lives in cases/*.toml, the SQL excerpts in code/*.sql. The numbers of the charts are here.
"""
import tomllib
from html import escape

from build import CASES, DEEP, GITHUB, HOME, ICON, ROOT, dec, footer, head, interval_chart, topbar

# results/tables/periods.csv, funnel.csv, propensity_deciles_test.csv of ga4-ecommerce-analytics
CONVERSION = [1.2849, 1.8518, 0.9131]
FUNNEL = [21.4, 16.7, 34.3, 52.3]
TRACKING = [32, 26, 82]
MODEL = [0, 74.2, 89.3, 94.2, 96.2, 97.0, 98.4, 98.9, 99.2, 99.5, 100]
RULE = [0, 75.0, 77.2, 79.1, 82.7, 86.0, 88.5, 92.6, 95.1, 98.4, 100]
# results/metrics.json (stock.levers) and results/robustness.json of clv-driven-inventory
IDEAS = [(85808, 71848, 101489), (37151, 25483, 49238), (70281, 60177, 81626), (9021, 1717, 20350), (6287, -1057, 17641),
         (645, -4130, 3959), (-5620, -18135, 148), (-27698, None, None), (-175191, -216196, -139710)]
ACCEPT = [(122958, 103707, 141843), (95914, 79452, 112483), (68871, 53891, 83333), (55349, 40495, 69289), (41827, 26663, 56214), (29038, 19565, 39013)]

PAGES = {
    "ga4": {
        "repo": "ga4-ecommerce-analytics", "id": "ga4", "code": "sql/04_int_sessions.sql", "next": "stock",
        "pdf": f"{GITHUB}/ga4-ecommerce-analytics/raw/main/reports/GA4Shop_PowerBI_report.pdf",
        "images": ["ga4-funnel", "ga4-channels", "ga4-attribution", "ga4-propensity", "ga4-customers", "ga4-quality"],
    },
    "stock": {
        "repo": "clv-driven-inventory", "id": "stock", "code": "dbt/models/intermediate/int_credit_note__matched.sql", "next": None,
        "pdf": "/files/inventory-report.pdf",
        "images": ["clv", "stock-simulator", "stock-orders", "stock-customers", "stock-product", "stock-quality"],
    },
}


def bars(rows):
    """rows: (text, width in percent, class, label)"""
    return '<ol class="chn">' + "".join(
        f'<li><b>{a}</b><span class="cbar"><i class="{k}" style="width:{w:.1f}%"></i></span><span class="ct">{x}</span></li>' for a, w, k, x in rows
    ) + "</ol>"


def phase(labels, lang):
    changes, out = [("+44%", "o"), ("−51%", "x")], ""
    for i, value in enumerate(CONVERSION):
        out += (
            f'<div class="pcol"><span class="pb"><i class="{"non"[i]}" style="height:{value / 1.95 * 100:.1f}%"><b>{dec(value, lang)}%</b></i></span>'
            f"<em>{labels[i]}</em></div>"
        )
        if i < 2:
            out += f'<div class="pd2 {changes[i][1]}">{changes[i][0]}</div>'
    return f'<div class="ph">{out}</div>'


def gain(labels):
    line = lambda ys: " ".join(f"{i * 10},{100 - y:.1f}" for i, y in enumerate(ys))
    marks = "".join(
        f'<span class="dot {k}" style="left:20%;top:{100 - y}%"></span><b class="gv {k}" style="left:20%;top:{100 - y}%">{y:.0f}%</b>'
        for y, k in ((89.3, "o"), (77.2, "n"))
    )
    ticks = "".join(f'<span class="gx" style="left:{x}%">{x}%</span>' for x in (0, 20, 50, 80, 100))
    return (
        f'<p class="gk"><span class="o">{labels[0]}</span><span class="n">{labels[1]}</span><span class="r">{labels[2]}</span></p>'
        '<div class="gn"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'
        f'<path class="v" d="M20 10.7V100"/><path class="r" d="M0 100L100 0"/><polyline class="n" points="{line(RULE)}"/><polyline class="o" points="{line(MODEL)}"/></svg>'
        f"{marks}{ticks}</div>"
    )


def chart(s, lang):
    kind, x = s["chart"], s["labels"]
    if kind in ("ideas", "accept"):
        rows, low, high, dim = (IDEAS, -225000, 125000, range(3, 9)) if kind == "ideas" else (ACCEPT, 0, 150000, (1, 2, 3, 4))
        out = interval_chart(s["cap"], s["note"], x, s["subs"], rows, lang, low, high, dim=dim, none=s.get("none", ""))
        return out.replace('class="iv"', 'class="iv many"')
    if kind == "phase":
        body = phase(x, lang)
    elif kind == "funnel":
        body = bars([(f"{v:.0f}%", v, "x" if i == 1 else "o", x[i]) for i, v in enumerate(FUNNEL)])
    elif kind == "track":
        body = bars([(f"{v}%", v, "x", x[i]) for i, v in enumerate(TRACKING)])
    elif kind == "bowl":
        body = bars([("84", 8.4, "o", x[0]), ("1,010" if lang == "en" else "1.010", 100, "x", x[1])])
    elif kind == "gone":
        body = bars([("46%", 46, "x", x[0]), ("11%", 11, "o", x[1])])
    else:
        body = gain(x)
    note = f'<p class="fig-n">{s["note"]}</p>' if s["note"] else ""
    return f'<figure class="fig"><figcaption>{s["cap"]}</figcaption>{body}{note}</figure>'


def numbers(rows):
    """Headline figures. Each one says whether it was measured, estimated or assumed."""
    return '<dl class="nums kinds">' + "".join(
        f'<div{" class=long" if len(b) > 6 else ""}><dt>{b}</dt><dd><b>{a}</b>{c}</dd></div>' for a, b, c in rows
    ) + "</dl>"


def table(cols, rows):
    return (
        '<table class="t3"><thead><tr>' + "".join(f'<th scope="col">{c}</th>' for c in cols) + "</tr></thead><tbody>"
        + "".join(f'<tr><td>{a}</td><td data-h="{escape(cols[1])}">{b}</td><td data-h="{escape(cols[2])}">{c}</td></tr>' for a, b, c in rows)
        + "</tbody></table>"
    )


def case_page(name, t, lang):
    p = tomllib.loads((ROOT / "src" / "cases" / f"{name}_{lang}.toml").read_text(encoding="utf-8"))
    o, u = PAGES[name], t["ui"]
    path, repo, out = CASES[name], f"{GITHUB}/{o['repo']}", 'target="_blank" rel="noopener"'
    h, r, l = p["head"], p["report"], p["limits"]
    facts = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in h["facts"])
    steps = "".join(f'<div class="stp"><div><h3>{s["h"]}</h3><div class="in">{s["p"]}</div></div>{chart(s, lang)}</div>\n' for s in p["story"]["steps"])
    pages = "".join(
        f'<li><a href="/img/{img}-1600.webp"><img src="/img/{img}-720.webp" width="1600" height="900" alt="{escape(alt)}" loading="lazy" decoding="async">'
        f"<b>{a}</b><span>{b}</span></a></li>"
        for img, (a, b, alt) in zip(o["images"], r["pages"], strict=True)
    )
    docs = "".join(f'<li><a class="lk" href="{repo}/blob/main/{b}" {out}>{a}</a></li>' for a, b in l["links"])
    following = CASES[o["next"]][lang] if o["next"] else DEEP[lang]
    sql = escape((ROOT / "src" / "code" / f"{name}.sql").read_text(encoding="utf-8").strip())
    page = head(t, lang, path[lang], path, p["meta"]["title"], p["meta"]["desc"], f"og-{lang}.jpg", styles=("assets/project.css",))
    links = [(f"#{k}", p[k]["nav"]) for k in ("story", "do", "code", "report")]
    return page + '<body class="deep">\n' + topbar(t, lang, path[u["other_lang_code"]], links) + f"""<main id="main">
<section class="p-head wrap" aria-labelledby="page-t">
 <a class="lk back" href="{HOME[lang]}#{o['id']}">{ICON['prev']}{u['back']}</a>
 <p class="kick">{t['project']['kicker']}</p>
 <h1 id="page-t">{h['title']}</h1>
 <p class="lede">{h['lede']}</p>
 <div class="go"><a class="btn pri" href="{repo}" {out}>{u['github']}</a><a class="btn" href="{o['pdf']}">{ICON['down']}{u['pdf']}</a></div>
 {numbers(h['nums'])}
 <dl class="facts">{facts}</dl>
</section>

<section class="sec wrap" id="story" aria-labelledby="story-t">
 <h2 id="story-t">{p['story']['title']}</h2>
{steps}</section>

<section class="sec wrap" id="do" aria-labelledby="do-t">
 <h2 id="do-t">{p['do']['title']}</h2>
 <p class="lede">{p['do']['note']}</p>
 {table(p['do']['cols'], p['do']['rows'])}
</section>

<section class="sec wrap" id="why" aria-labelledby="why-t">
 <h2 id="why-t">{p['why']['title']}</h2>
 {table(p['why']['cols'], p['why']['rows'])}
</section>

<section class="sec wrap" id="code" aria-labelledby="code-t">
 <h2 id="code-t">{p['code']['title']}</h2>
 <p class="lede">{p['code']['lede']}</p>
 <pre class="src" tabindex="0" role="region" aria-labelledby="code-t"><code>{sql}</code></pre>
 <a class="lk" href="{repo}/blob/main/{o['code']}" {out}>{p['code']['link']}</a>
</section>

<section class="sec wrap" id="report" aria-labelledby="report-t">
 <h2 id="report-t">{r['title']}</h2>
 <p class="lede">{r['lede']}</p>
 <ul class="pg">{pages}</ul>
</section>

<section class="sec wrap" id="limits" aria-labelledby="limits-t">
 <h2 id="limits-t">{l['title']}</h2>
 <div class="two"><ul class="lim">{"".join(f"<li>{x}</li>" for x in l['rows'])}</ul>
 <div><h3>{l['links_t']}</h3><ul class="lk-l">{docs}</ul></div></div>
 <div class="go"><a class="btn pri" href="{following}">{l['next']}</a><a class="lk" href="{HOME[lang]}#contact">{t['contact']['title']}</a></div>
</section>
</main>
""" + footer(t)
