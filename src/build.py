#!/usr/bin/env python3
"""Build every page of the site from vi.toml and en.toml.

Run from anywhere:  python src/build.py
Needs Python 3.11 or newer and nothing else. The pages are plain HTML, so all text can be
read without JavaScript. Do not edit index.html by hand: the next build overwrites it.
"""
import hashlib
import json
import sys
import tomllib
from datetime import date
from html import escape
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://vuhongvi.github.io"
MAIL = "vuhongvi2211@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/vu-vi-79563b1b4/"
GITHUB = "https://github.com/VuHongVi"
CV = "/Vu_Hong_Vi_CV.pdf"
HOME = {"vi": "/", "en": "/en/"}
DEEP = {"vi": "/ngan-sach/", "en": "/en/ad-budget/"}
CASES = {"ga4": {"vi": "/mua-le/", "en": "/en/holiday-sales/"}, "stock": {"vi": "/ton-kho/", "en": "/en/stock/"}}
CVPAGE = {"vi": "/cv/", "en": "/en/cv/"}

# ---------------------------------------------------------------- numbers of the main project
# Source: marketing-budget-allocation, results/metrics.json and results/robustness.json
DEFINITIONS = [(45927, -4665, 83169), (38767, -16238, 76190), (58330, -9687, 95848), (46338, 10033, 95792), (34196, 7784, 68417), (28870, 5697, 79961), (25874, -21118, 85218)]  # cut by 60, 70, 75, 80, 85, 90, 95%
OPTIONS = [(18535, 4013, 38317), (63745, 7362, 103411), (17056, -68995, 75274)]

# ---------------------------------------------------------------- small helpers
ICON = {
    "down": '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11"/></svg>',
    "chev": '<svg class="cv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>',
    "prev": '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg>',
    "next": '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>',
    "theme": '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 2.8a7.2 7.2 0 0 1 0 14.4z" fill="currentColor"/></svg>',
    "copy": '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg>',
}


def version(name):
    """Short fingerprint, so a browser never keeps an old CSS or JS file after an update."""
    return hashlib.sha256((ROOT / name).read_bytes()).hexdigest()[:8]


def asset(name):
    return f"/{name}?v={version(name)}"


def dec(value, lang, digits=2):
    text = f"{value:.{digits}f}"
    return text if lang == "en" else text.replace(".", ",")


def thousands(value, lang, sign=True):
    """46338 -> +46,3 (Vietnamese) or +46.3 (English), in thousands."""
    mark = "−" if value < 0 else ("+" if sign else "")
    return mark + dec(abs(value) / 1000, lang, 1)


FONT_TEXT = "".join(chr(c) for c in range(32, 127)) + (
    "ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯư"
    + "".join(chr(c) for c in range(0x1EA0, 0x1EFA))
    + "–—−·•“”‘’…→←↑↓↗×≤≥≈±°£€©ớ"
)
FONTS = (
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600"
    "&family=Newsreader:ital,opsz,wght@0,36,300;1,36,300&display=swap&text="
    + quote("".join(sorted(set(FONT_TEXT))), safe="")
)

THEME_JS = (
    '(function(){var d=document.documentElement,t;try{t=localStorage.getItem("vv-theme")}catch(e){}'
    'if(t!=="light"&&t!=="dark")t=window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";'
    'd.setAttribute("data-theme",t);d.classList.add("js");var m=document.querySelector(\'meta[name="theme-color"]\');'
    'if(m)m.content=t==="light"?"#F5F2EA":"#0D0D0B"})();'
)


def head(t, lang, path, alt, title, desc, og, scripts=(), styles=(), extra=""):
    pages = "".join(f'<link rel="alternate" hreflang="{k}" href="{SITE}{v}">\n' for k, v in alt.items())
    css = "".join(f'<link rel="stylesheet" href="{asset(s)}">\n' for s in ("assets/site.css", *styles))
    js = "".join(f'<script defer src="{asset(s)}"></script>\n' for s in ("assets/site.js", *scripts))
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<meta name="theme-color" content="#0D0D0B">
<script>{THEME_JS}</script>
<link rel="canonical" href="{SITE}{path}">
{pages}<link rel="alternate" hreflang="x-default" href="{SITE}{alt['en']}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{escape(FONTS)}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="{escape(FONTS)}"></noscript>
{css}{js}<meta name="google-site-verification" content="SEyEmX_DDCWb8HV4CLapgBtA_8ZwqJhS6a70C5HaIgI">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(desc)}">
<meta property="og:image" content="{SITE}/img/{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{t['meta']['locale']}">
<meta name="twitter:card" content="summary_large_image">
{extra}</head>
"""


def topbar(t, lang, other, links):
    u = t["ui"]
    nav = "".join(f'<a href="{h}">{escape(x)}</a>' for h, x in links)
    return f"""<a class="skip" href="#main">{u['skip']}</a>
<header class="top"><div class="wrap">
 <a class="logo" href="{HOME[lang]}">Vũ Hồng Vị</a>
 <div class="panel" id="panel">
  <nav class="nav" aria-label="{u['nav_label']}">{nav}</nav>
  <div class="prow"><a class="lng" href="{other}" hreflang="{u['other_lang_code']}" lang="{u['other_lang_code']}">{u['other_lang']}</a>
  <button type="button" class="thm" aria-label="{u['theme']}" title="{u['theme']}">{ICON['theme']}</button></div>
 </div>
 <a class="btn pri" href="{CV}" download>{u['cv']}</a>
 <button type="button" class="mbtn" aria-expanded="false" aria-controls="panel">{u['menu']}</button>
</div></header>
"""


def footer(t):
    return f"""<footer><div class="wrap"><p>{t['ui']['foot']}</p><p>© 2026 Vũ Hồng Vị</p></div></footer>
</body>
</html>
"""


CROPS = {"decision": (990, 619), "ga4": (773, 486), "clv": (814, 540)}  # one readable chart of the page


def crop(name, alt):
    w, h = CROPS[name]
    return f'<img src="/img/{name}-crop.webp" width="{w}" height="{h}" alt="{escape(alt)}" loading="lazy" decoding="async">'


def picture(name, alt, sizes, eager=False, lazy_src=False):
    """One report page in three widths."""
    srcset = ", ".join(f"/img/{name}-{w}.webp {w}w" for w in (720, 1200, 1600))
    if lazy_src:
        src = f'data-srcset="{srcset}" data-src="/img/{name}-1200.webp"'
    else:
        src = f'srcset="{srcset}" src="/img/{name}-1200.webp"'
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return f'<img {src} sizes="{sizes}" width="1600" height="900" alt="{escape(alt)}" {load}>'


# ---------------------------------------------------------------- charts
def interval_chart(title, note, names, subs, rows, lang, low, high, dim=(), none=""):
    def x(v):
        return (v - low) / (high - low) * 100

    out = []
    for i, (value, lo, hi) in enumerate(rows):
        if lo is None:  # no interval was computed
            between, bar = none, ""
        else:
            between = f"{thousands(lo, lang, False)} {'to' if lang == 'en' else 'đến'} {thousands(hi, lang, False)}"
            bar = f'<i class="w" style="left:{x(lo):.2f}%;width:{x(hi) - x(lo):.2f}%"></i>'
        out.append(
            f'<div class="iv-r{" dimr" if i in dim else ""}"><div class="iv-l"><b>{names[i]}</b><span>{subs[i]}</span></div>'
            f'<div class="iv-p" aria-hidden="true">{bar}'
            f'<i class="d" style="left:{x(value):.2f}%"></i></div>'
            f'<div class="iv-v"><b>{thousands(value, lang)}</b><span>{between}</span></div></div>'
        )
    return (
        f'<figure class="fig" style="--z:{x(0):.2f}%"><figcaption>{title}</figcaption>'
        '<div class="iv-0" aria-hidden="true"><b><span>0</span></b></div><div class="iv">'
        + "".join(out)
        + f'</div><p class="fig-n">{note}</p></figure>'
    )


def case_chart(kind, t, lang):
    c = t["charts"]
    if kind == "phase":
        bars, classes = [62.3, 37.9, 45.1], "nxo"
        steps = [("−24.4", "x"), ("+7.2", "o")]
        out = ""
        for i, value in enumerate(bars):
            out += (
                f'<div class="pcol"><span class="pb"><i class="{classes[i]}" style="height:{value / 66 * 100:.1f}%"><b>{dec(value, lang, 1)}%</b></i></span>'
                f"<em>{c['phase'][i]}</em></div>"
            )
            if i < 2:
                text = steps[i][0] if lang == "en" else steps[i][0].replace(".", ",")
                out += f'<div class="pd2 {steps[i][1]}">{text}<br>{c["points"]}</div>'
        return f'<div class="ph">{out}</div>'
    if kind == "slope":
        y = lambda v: 8 + (180 - v) / 140 * 80
        ends = [(162, "x"), (120, "o"), (51, "x")]
        lines = "".join(f'<line x1="6" y1="{y(100):.1f}" x2="52" y2="{y(v):.1f}" class="{k}"/>' for v, k in ends)
        marks = "".join(
            f'<span class="dot {k}" style="left:52%;top:{y(v):.1f}%"></span><span class="sll" style="top:{y(v):.1f}%">{c["slope"][i]}</span>'
            for i, (v, k) in enumerate(ends)
        )
        return (
            f'<div class="sl2"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{lines}</svg>'
            f'<span class="dot n" style="left:6%;top:{y(100):.1f}%"></span>{marks}'
            '<span class="sla" style="left:6%">2025</span><span class="sla" style="left:52%">2026</span></div>'
        )
    if kind == "chain":
        rows = [(62, 26, "x"), (38, 0, "x"), (97.6, 0, "o")]
        out = ""
        for i, (value, part, k) in enumerate(rows):
            extra = f'<i class="hi" style="width:{part}%"></i>' if part else ""
            text = dec(value, lang, 1) if value % 1 else str(value)
            out += f'<li><b>{text}%</b><span class="cbar"><i class="{k}" style="width:{value}%"></i>{extra}</span><span class="ct">{c["chain"][i]}</span></li>'
        return f'<ol class="chn">{out}</ol>'
    rows = "".join(
        f'<div class="srow"><span>{c["share"][i]}</span><span class="sbar"><i style="width:{v}%">A + B {v}%</i></span></div>'
        for i, v in enumerate((22, 43))
    )
    return f'<div class="shr">{rows}<span class="sx" style="left:calc(var(--lw) + (100% - var(--lw)) * .43)"></span></div>'


# ---------------------------------------------------------------- the main page
def home(t, lang):
    u, h, e, c, p = t["ui"], t["hero"], t["exp"], t["cases"], t["project"]
    slides = "".join(
        f'<li><a href="{link}" aria-label="{escape(cap)}"><picture><source media="(max-width:600px)" {"data-srcset" if i else "srcset"}="/img/{img}-crop.webp">{picture(img, alt, "(max-width:940px) 94vw, 520px", i == 0, i > 0)}</picture></a></li>'
        for i, (img, link, cap, alt) in enumerate(h["slides"])
    )
    caps = json.dumps([s[2] for s in h["slides"]], ensure_ascii=False)
    nums = "".join(
        f'<div{" class=long" if len(a) > 6 else ""}><dt>{a}</dt><dd>{b}</dd></div>' for a, b in h["nums"]
    )
    results = "".join(f"<li><b>{a}</b><p>{b}</p></li>" for a, b in e["results"])
    cases = ""
    for i, k in enumerate(c["list"]):
        how = f'<p class="how">{k["how"]}</p>' if k["how"] else ""
        cases += (
            f'<details class="case"{" open" if i == 0 else ""}><summary><span><span class="cq">{k["q"]}</span><span class="cf">{k["find"]}</span></span>'
            f'<span class="cn"><b>{k["num"]}</b><span>{k["num_note"]}</span></span>{ICON["chev"]}</summary>'
            f'<div class="cb"><figure class="fig"><figcaption>{k["cap"]}</figcaption>{case_chart(k["chart"], t, lang)}{how}</figure>'
            f'<div><dl><div><dt>{c["do"]}</dt><dd>{k["do"]}</dd></div><div><dt>{c["result"]}</dt><dd class="r">{k["result"]}</dd></div></dl>'
            f'<p class="st" style="margin-top:16px">{k["state"]}</p></div></div></details>\n'
        )
    facts = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in p["facts"])
    side = ""
    for s in t["side"]["list"]:
        repo = f"{GITHUB}/{s['repo']}"
        side += (
            f'<article class="sp" id="{s["id"]}"><a href="{CASES[s["id"]][lang]}" tabindex="-1" aria-hidden="true">{crop(s["img"], s["alt"])}</a>'
            f'<div><h3>{s["title"]}</h3><p class="tg">{s["tags"]}</p><dl><dt>{u["a"]}</dt><dd class="a">{s["a"]}</dd><dt>{u["data"]}</dt><dd>{s["data"]}</dd>'
            f'<dt>{u["kinds"]}</dt><dd>{s["kinds"]}</dd><dt>{u["limit"]}</dt><dd>{s["limit"]}</dd></dl><p class="two"><a class="btn" href="{CASES[s["id"]][lang]}">{u["case"]}<span class="sr"> ({s["title"]})</span></a> <a class="lk" href="{repo}" target="_blank" rel="noopener">{u["github"]}<span class="sr"> ({s["title"]}, {u["new_tab"]})</span></a> <a class="lk" href="{s["pdf"]}">{u["pdf"]}<span class="sr"> ({s["title"]})</span></a></p></div></article>\n'
        )
    steps = "".join(f"<li><h3>{a}</h3><p>{b}</p></li>" for a, b in t["how"]["steps"])
    skills = "".join(
        f"<div><dt>{a}</dt><dd>{b}</dd>"
        + (f'<dd><a class="lk" href="{link}" target="_blank" rel="noopener">{text}</a></dd>' if link else "")
        + "</div>"
        for a, b, link, text in t["how"]["skills"]
    )
    edu = "".join(f"<div><dt>{a}</dt><dd><b>{b}</b>{x}</dd></div>" for a, b, x in t["edu"]["rows"])
    person = json.dumps(
        {
            "@context": "https://schema.org",
            "@type": "Person",
            "name": "Vũ Hồng Vị",
            "alternateName": "Vu Hong Vi",
            "jobTitle": "Data Analyst",
            "url": SITE + HOME[lang],
            "image": SITE + "/img/portrait.jpg",
            "address": {"@type": "PostalAddress", "addressLocality": "Hà Nội", "addressCountry": "VN"},
            "knowsAbout": ["SQL", "Power BI", "DAX", "Apache Superset", "Python", "Marketing analytics", "Sales analytics"],
            "sameAs": [LINKEDIN, GITHUB],
        },
        ensure_ascii=False,
    )
    links = [("#exp", u["exp"]), ("#project", u["projects"]), ("#how", u["how"]), ("#contact", u["contact"])]
    other = HOME[u["other_lang_code"]]
    page = head(
        t, lang, HOME[lang], HOME, t["meta"]["title"], t["meta"]["desc"], f"og-{lang}.jpg",
        scripts=("assets/dash.js",), styles=("assets/dash.css",),
        extra=f'<script type="application/ld+json">{person}</script>\n',
    )
    page += "<body>\n" + topbar(t, lang, other, links)
    page += f"""<main id="main">
<section class="hero wrap" aria-labelledby="name">
 <div class="hero-g">
  <div>
   <p class="kick">{h['eyebrow']}</p>
   <h1 id="name">Vũ Hồng <em>Vị</em></h1>
   <p class="pitch">{h['pitch']}</p>
   <p class="toolsl"><b>{h['tools_label']}:</b> {h['tools']}</p>
   <div class="cta"><a class="btn pri" href="{CV}" download>{ICON['down']}{h['cta_cv']}</a><a class="btn" href="#project">{h['cta_proj']}</a><a class="btn" href="#exp">{h['cta_work']}</a><span class="cta-l"><a class="lk" href="{CVPAGE[lang]}">{h['cta_web']}</a>
   <a class="lk" href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a><a class="lk" href="{GITHUB}" target="_blank" rel="noopener">GitHub</a></span></div>
  </div>
  <div class="shots" role="group" aria-label="{u['slides']}">
   <div class="shots-f"><ul class="track" id="track">{slides}</ul></div>
   <div class="shots-b"><p><b id="cap" style="font-weight:600">{h['slides'][0][2]}</b><span>{h['slide_note']}</span></p>
   <button type="button" id="prev" aria-label="{u['prev']}">{ICON['prev']}</button><button type="button" id="next" aria-label="{u['next']}">{ICON['next']}</button></div>
   <script type="application/json" id="caps">{caps}</script>
  </div>
 </div>
 <dl class="nums">{nums}</dl>
</section>

<section class="sec wrap" id="exp" aria-labelledby="exp-t">
 <h2 id="exp-t">{e['title']}</h2>
 <div class="exp">
  <div class="who"><img src="/img/portrait-480.webp" srcset="/img/portrait-240.webp 240w, /img/portrait-480.webp 480w" sizes="236px" width="640" height="800" alt="{e['portrait']}" loading="lazy" decoding="async">
   <h3>{e['role']}</h3><p>{e['org']}</p><p>{e['when']}</p><p>{e['field']}</p></div>
  <div><p class="bio">{e['bio']}</p><ul class="res">{results}</ul></div>
 </div>
 <div class="cases" id="cases"><h3>{c['title']}</h3><p>{c['note']}</p>
{cases} </div>
 <h3 class="rowh">{t['before']['title']}</h3>
 <dl class="rows"><div><dt>{t['before']['when']}</dt><dd><b>{t['before']['role']}, {t['before']['org']}</b>{t['before']['text']}</dd></div></dl>
</section>

<section class="sec wrap" id="project" aria-labelledby="project-t">
 <p class="kick">{p['kicker']}</p>
 <h2 id="project-t" style="max-width:24ch">{p['title']}</h2>
 <p class="lede">{p['lede']}</p>
 <dl class="facts">{facts}</dl>
 <div class="stp ans"><div><p class="kick">{p['s2_tag']}</p><h3>{p['s2_t']}</h3><div class="in">{p['s2']}</div></div>
 <figure class="pic"><picture><source media="(max-width:600px)" srcset="/img/decision-crop.webp">{picture("decision", h['slides'][0][3], "(max-width:860px) 94vw, 660px")}</picture><figcaption>{p['fig']}</figcaption></figure></div>
 <div class="go"><a class="btn pri" href="{DEEP[lang]}">{p['more']}</a><a class="lk" href="{DEEP[lang]}#sql">{p['sql_link']}</a><a class="lk" href="{GITHUB}/marketing-budget-allocation" target="_blank" rel="noopener">{u['github']}</a><p>{p['more_note']}</p></div>
</section>

<section class="sec wrap" id="side" aria-labelledby="side-t">
 <h2 id="side-t">{t['side']['title']}</h2>
{side} <div class="ab"><p>{t['ab']['text']}</p><div><a class="lk" href="{GITHUB}/cookie-cats-ab-test" target="_blank" rel="noopener">{t['ab']['link']}</a><a class="lk" href="{GITHUB}?tab=repositories" target="_blank" rel="noopener">{t['ab']['rest']}</a></div></div>
</section>

<section class="sec wrap" id="dash" aria-labelledby="dash-t">
 <h2 id="dash-t">{t['dash']['title']}</h2>
 <p class="lede">{t['dash']['lede']}</p>
 <div class="dash" id="board"><p class="dash-tag">{t['dash']['tag']}</p><noscript><p>{t['dash']['nojs']}</p></noscript></div>
</section>

<section class="sec wrap" id="how" aria-labelledby="how-t">
 <h2 id="how-t">{t['how']['title']}</h2>
 <ol class="steps5">{steps}</ol>
 <h3 class="sub">{t['how']['skills_t']}</h3>
 <dl class="sk">{skills}</dl>
 <div class="ai" id="ai"><h3>{t['how']['ai_t']}</h3><p>{t['how']['ai']}</p></div>
 <h3 class="rowh" id="edu">{t['edu']['title']}</h3>
 <dl class="rows">{edu}</dl>
</section>

<section class="sec wrap" id="contact" aria-labelledby="contact-t">
 <h2 id="contact-t">{t['contact']['title']}</h2>
 <p class="lede">{t['contact']['text']}</p>
 <div class="mail"><a href="mailto:{MAIL}" id="mail">{MAIL}</a><button type="button" class="btn copy" id="copy" data-done="{u['copied']}" data-fail="{u['copy_fail']}">{ICON['copy']}<span>{u['copy']}</span></button><span class="sr" id="said" aria-live="polite"></span></div>
 <div class="soc"><a class="btn" href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="{GITHUB}" target="_blank" rel="noopener">GitHub</a><a class="btn" href="{CV}" download>{ICON['down']}{h['cta_cv']}</a></div>
</section>
</main>
"""
    return page + footer(t)


def write(path, text):
    file = ROOT / path.strip("/") / "index.html" if path.endswith("/") else ROOT / path
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(text, encoding="utf-8", newline="\n")
    print(f"{file.relative_to(ROOT).as_posix():28} {len(text.encode()) / 1024:6.1f} KB")


def not_found():
    """One 404 page for both languages: GitHub Pages serves a single file."""
    css = f'<link rel="stylesheet" href="{asset("assets/site.css")}">'
    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Không tìm thấy trang · Page not found · Vũ Hồng Vị</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0D0D0B">
<script>{THEME_JS}</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{escape(FONTS)}">
{css}
</head>
<body>
<main class="wrap nf">
<section><h1>Không có trang này</h1><p>Đường dẫn có thể đã đổi. Dự án và cách liên hệ đều nằm ở trang chính.</p><a class="btn pri" href="{HOME['vi']}">Về trang chính</a></section>
<section lang="en"><h2>This page does not exist</h2><p>The link may have changed. My projects and contact details are on the main page.</p><a class="btn" href="{HOME['en']}">Go to the main page</a></section>
</main>
</body>
</html>
"""


def sitemap():
    urls = ""
    for pages in (HOME, DEEP, *CASES.values(), CVPAGE):
        same = "".join(f'<xhtml:link rel="alternate" hreflang="{k}" href="{SITE}{v}"/>' for k, v in pages.items())
        urls += "".join(f"<url><loc>{SITE}{v}</loc><lastmod>{date.today()}</lastmod>{same}</url>\n" for v in pages.values())
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        f'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{urls}</urlset>\n'
    )


def main():
    texts = {k: tomllib.loads((ROOT / "src" / f"{k}.toml").read_text(encoding="utf-8")) for k in ("vi", "en")}
    for lang, t in texts.items():
        write(HOME[lang], home(t, lang))
    from project import deep_page, save_samples  # imported here: project.py uses the helpers above

    save_samples()
    for lang, t in texts.items():
        write(DEEP[lang], deep_page(t, lang))
    from case import case_page
    from cv import cv_page

    for lang, t in texts.items():
        for name in CASES:
            write(CASES[name][lang], case_page(name, t, lang))
        write(CVPAGE[lang], cv_page(t, lang))
    write("404.html", not_found())
    write("sitemap.xml", sitemap())


if __name__ == "__main__":
    sys.modules["build"] = sys.modules["__main__"]
    main()
