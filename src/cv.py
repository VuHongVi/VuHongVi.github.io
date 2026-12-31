"""The CV as a web page, so nobody has to download the PDF first. Text: cv_vi.toml and cv_en.toml."""
import tomllib

from build import CASES, CV, CVPAGE, DEEP, GITHUB, HOME, ICON, LINKEDIN, MAIL, ROOT, footer, head, topbar


def cv_page(t, lang):
    c = tomllib.loads((ROOT / "src" / f"cv_{lang}.toml").read_text(encoding="utf-8"))
    links = {"ad": DEEP[lang], "ga4": CASES["ga4"][lang], "stock": CASES["stock"][lang]}
    skills = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in c["skills"])
    jobs = "".join(
        f'<article class="job"><h3>{j["role"]}</h3><p class="jo">{j["org"]}</p><p class="jw">{j["when"]}</p>'
        f'<ul class="lim">{"".join(f"<li><b>{a}</b> {b}</li>" if a else f"<li>{b}</li>" for a, b in j["rows"])}</ul></article>'
        for j in c["jobs"]
    )
    projects = "".join(f'<div><dt>{d}</dt><dd><b><a href="{links[k]}">{a}</a></b>{b}</dd></div>' for k, d, a, b in c["projects"])
    edu = "".join(f"<div><dt>{a}</dt><dd><b>{b}</b>{x}</dd></div>" for a, b, x in t["edu"]["rows"])
    page = head(t, lang, CVPAGE[lang], CVPAGE, c["title"], c["desc"], f"og-{lang}.jpg", styles=("assets/project.css",))
    nav = [("#exp", t["exp"]["title"]), ("#skills", c["skills_t"]), ("#projects", c["projects_t"]), ("#edu", t["edu"]["title"])]
    return page + '<body class="deep cvp">\n' + topbar(t, lang, CVPAGE[t["ui"]["other_lang_code"]], nav) + f"""<main id="main">
<section class="p-head wrap" aria-labelledby="page-t">
 <a class="lk back" href="{HOME[lang]}">{ICON['prev']}{t['ui']['back']}</a>
 <h1 id="page-t">Vũ Hồng Vị</h1>
 <p class="kick cvk">{c['role']}</p>
 <p class="lede">{c['profile']}</p>
 <div class="go"><a class="btn pri" href="{CV}" download>{ICON['down']}{c['pdf']}</a><a class="lk" href="mailto:{MAIL}">{MAIL}</a><a class="lk" href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a><a class="lk" href="{GITHUB}" target="_blank" rel="noopener">GitHub</a></div>
</section>
<section class="sec wrap" id="exp" aria-labelledby="exp-t"><h2 id="exp-t">{t['exp']['title']}</h2>{jobs}</section>
<section class="sec wrap" id="skills" aria-labelledby="skills-t"><h2 id="skills-t">{c['skills_t']}</h2><dl class="rows">{skills}</dl></section>
<section class="sec wrap" id="projects" aria-labelledby="projects-t"><h2 id="projects-t">{c['projects_t']}</h2><p class="lede">{c['projects_note']}</p><dl class="rows">{projects}</dl></section>
<section class="sec wrap" id="edu" aria-labelledby="edu-t"><h2 id="edu-t">{t['edu']['title']}</h2><dl class="rows">{edu}</dl></section>
</main>
""" + footer(t)
