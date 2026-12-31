/* Shared behaviour: light or dark, the menu on small screens, the report pictures, copy email.
   Every page works without this file. */
(() => {
  const root = document.documentElement, $ = id => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  /* light or dark */
  const meta = document.querySelector('meta[name="theme-color"]'), system = matchMedia("(prefers-color-scheme: light)");
  const saved = () => { try { return localStorage.getItem("vv-theme"); } catch { return null; } };
  function setTheme(name, from) {
    if (name === root.dataset.theme) return;
    const go = () => {
      root.dataset.theme = name;
      if (meta) meta.content = name === "light" ? "#F5F2EA" : "#0D0D0B";
      document.dispatchEvent(new CustomEvent("vv-theme", { detail: name }));
    };
    if (!document.startViewTransition || still.matches || !from) return go();
    const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const size = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("vt");
    const t = document.startViewTransition(go);
    t.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${size}px at ${x}px ${y}px)`] },
      { duration: 550, easing: "cubic-bezier(.2,.8,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    t.finished.finally(() => root.classList.remove("vt"));
  }
  document.querySelectorAll(".thm").forEach(b => b.addEventListener("click", () => {
    const name = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("vv-theme", name); } catch {}
    setTheme(name, b);
  }));
  system.addEventListener("change", e => { if (!saved()) setTheme(e.matches ? "light" : "dark"); });

  /* menu on small screens */
  const panel = $("panel"), menu = document.querySelector(".mbtn");
  const show = open => { panel.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
  menu.addEventListener("click", () => show(!panel.classList.contains("open")));
  panel.addEventListener("click", e => { if (e.target.closest("a")) show(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && panel.classList.contains("open")) { show(false); menu.focus(); } });
  document.addEventListener("click", e => { if (!e.target.closest(".top")) show(false); });

  /* keep the reader at the same place when the language changes */
  const lng = document.querySelector(".lng"), base = lng.getAttribute("href");
  lng.addEventListener("click", () => {
    const at = [...document.querySelectorAll("main section[id]")].filter(s => s.getBoundingClientRect().top < innerHeight * .4).pop();
    lng.setAttribute("href", base + (at ? "#" + at.id : ""));
  });

  /* mark the current section in the menu */
  const links = [...document.querySelectorAll('.nav a[href^="#"]')], group = { side: "project", dash: "exp" };
  if (links.length) {
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      const id = group[e.target.id] || e.target.id;
      links.forEach(a => a.getAttribute("href") === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    }), { rootMargin: "-30% 0px -65% 0px" });
    document.querySelectorAll("main section").forEach(s => seen.observe(s));
  }

  /* report pictures: the first one is in the page, the others load after everything else */
  const track = $("track");
  if (track) {
    const caps = JSON.parse($("caps").textContent), items = [...track.children];
    const load = () => track.querySelectorAll("img[data-src]").forEach(i => {
      const s = i.parentNode.querySelector("source[data-srcset]");
      if (s) { s.srcset = s.dataset.srcset; s.removeAttribute("data-srcset"); }
      i.srcset = i.dataset.srcset; i.src = i.dataset.src; i.removeAttribute("data-src"); i.removeAttribute("data-srcset");
    });
    addEventListener("load", () => setTimeout(load, 1500));
    let now = 0;
    const paint = () => {
      now = Math.round(track.scrollLeft / track.clientWidth);
      $("cap").textContent = caps[now];
      items.forEach((li, k) => { li.inert = k !== now; });
    };
    const move = by => { load(); track.scrollTo({ left: ((now + by + items.length) % items.length) * track.clientWidth, behavior: still.matches ? "auto" : "smooth" }); };
    $("prev").addEventListener("click", () => move(-1));
    $("next").addEventListener("click", () => move(1));
    track.addEventListener("touchstart", load, { passive: true });
    let wait; track.addEventListener("scroll", () => { clearTimeout(wait); wait = setTimeout(paint, 90); }, { passive: true });
    paint();
  }

  /* copy email */
  const copy = $("copy");
  if (copy) copy.addEventListener("click", async () => {
    const label = copy.querySelector("span"), text = copy.dataset.text ||= label.textContent;
    let ok = true;
    try { await navigator.clipboard.writeText($("mail").textContent); }
    catch { ok = false; const r = document.createRange(); r.selectNodeContents($("mail")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    label.textContent = $("said").textContent = ok ? copy.dataset.done : copy.dataset.fail;
    clearTimeout(copy.wait); copy.wait = setTimeout(() => { label.textContent = text; }, 2400);
  });
})();
