/* The simulator: one budget change for every shop, computed with the model of the project.
   sim.json holds the central estimate, sim.bin holds 500 versions of every effect. */
(() => {
  const box = document.getElementById("simBox");
  if (!box) return;
  const en = document.documentElement.lang === "en", $ = id => document.getElementById(id);
  const PLAN = [46337.72, 10032.68, 95791.84]; // extra net sales a week of the shop-by-shop plan, with its 95% interval
  const L = en ? {
    less: "less", more: "more", idle: "Move a slider, or press one of the scenarios above.",
    what: (s, a, g, b) => `Every week the shops spend ${s} ${a} on ads and sell ${g} ${b}.`,
    up: "Gross profit rises across the whole 95% interval.", down: "Gross profit falls across the whole 95% interval.",
    open: p => `Gross profit may go up or down: ${p}% of the 500 versions earn more than today.`,
    range: (a, b) => `95%: ${a} to ${b}`, shops: (a, b) => `Gross profit rises in ${a} shops and falls in ${b}`, none: "89 shops, one square each",
    fail: "The model could not be loaded. Reload the page to try again."
  } : {
    less: "ít hơn", more: "nhiều hơn", idle: "Kéo một thanh trượt, hoặc bấm một kịch bản ở trên.",
    what: (s, a, g, b) => `Mỗi tuần các cửa hàng chi ${a} ${s} cho quảng cáo và bán ${b} ${g}.`,
    up: "Lợi nhuận gộp tăng trên cả khoảng tin cậy 95%.", down: "Lợi nhuận gộp giảm trên cả khoảng tin cậy 95%.",
    open: p => `Lợi nhuận gộp có thể tăng hoặc giảm: ${p}% trong 500 phiên bản cho lãi hơn hiện tại.`,
    range: (a, b) => `95%: ${a} đến ${b}`, shops: (a, b) => `Lợi nhuận gộp tăng ở ${a} cửa hàng, giảm ở ${b}`, none: "89 cửa hàng, mỗi ô là một cửa hàng",
    fail: "Không tải được mô hình. Bạn tải lại trang để thử lần nữa."
  };
  const number = v => Math.abs(Math.round(v)).toLocaleString(en ? "en-US" : "vi-VN");
  const usd = v => en ? "$" + number(v) : number(v) + " USD";
  const signed = v => (Math.round(v) > 0 ? "+" : Math.round(v) < 0 ? "−" : "") + usd(v);
  const sliders = [0, 1, 2].map(i => $("r" + i)), presets = [...box.querySelectorAll("[data-set]")], margins = [...box.querySelectorAll("[data-m]")];
  let M = null, margin = .4;

  async function load() {
    try {
      const [meta, raw] = await Promise.all(["/data/sim.json", "/data/sim.bin"].map((u, i) => fetch(u).then(r => { if (!r.ok) throw new Error(u); return i ? r.arrayBuffer() : r.json(); })));
      const rows = meta.rows, all = new Float32Array(raw), half = meta.draws * rows.length;
      M = {
        shops: meta.brands.length, draws: meta.draws, rows: rows.length, sales: meta.brands.map(b => b[1]),
        shop: rows.map(r => r[0]), channel: rows.map(r => r[1]), spend: rows.map(r => r[2]), scale: rows.map(r => r[3]), slope: rows.map(r => r[4]),
        current: meta.cur, slopes: all.subarray(0, half), scales: all.subarray(half, 2 * half)
      };
      $("shops").innerHTML = "<i></i>".repeat(M.shops);
      box.classList.remove("wait"); run();
    } catch { $("simSay").textContent = L.fail; }
  }

  /* Net sales follow a curve with diminishing returns: each channel adds slope × ln(1 + extra / (scale + spend)). */
  function result(change) {
    const effect = new Float64Array(M.shops), extra = new Float64Array(M.shops);
    let spend = 0, sales = 0, up = 0, down = 0;
    for (let j = 0; j < M.rows; j++) {
      const x = change[M.channel[j]], s = M.spend[j]; if (!x) continue;
      effect[M.shop[j]] += M.slope[j] * Math.log(1 + s * x / (M.scale[j] + s)); extra[M.shop[j]] += s * x; spend += s * x;
    }
    const state = M.sales.map((base, b) => {
      const gain = base * (Math.exp(effect[b]) - 1), profit = margin * gain - extra[b]; sales += gain;
      if (!extra[b] && !effect[b]) return "";
      if (profit > 0) { up++; return "h"; } down++; return "x";
    });
    const gains = new Float64Array(M.draws), e = new Float64Array(M.shops);
    for (let d = 0; d < M.draws; d++) {
      e.fill(0);
      for (let j = 0, o = d * M.rows; j < M.rows; j++) { const x = change[M.channel[j]]; if (x) e[M.shop[j]] += M.slopes[o + j] * Math.log(1 + M.current[j] * x / (M.scales[o + j] + M.current[j])); }
      for (let b = 0; b < M.shops; b++) gains[d] += M.sales[b] * (Math.exp(e[b]) - 1);
    }
    const wins = gains.reduce((n, g) => n + (margin * g - spend > 0), 0) / M.draws; gains.sort();
    const at = q => { const h = (M.draws - 1) * q, i = Math.floor(h); return gains[i] + (gains[Math.min(i + 1, M.draws - 1)] - gains[i]) * (h - i); };
    return { spend, sales, up, down, state, wins, low: at(.025), high: at(.975) };
  }

  function row(id, value, low, high, x) {
    const r = $(id); r.querySelector(".w").style.cssText = `left:${x(low)}%;width:${x(high) - x(low)}%`; r.querySelector(".d").style.left = x(value) + "%";
    r.querySelector(".iv-v b").textContent = signed(value); r.querySelector(".iv-v span").textContent = L.range(signed(low), signed(high));
  }
  function run() {
    const v = sliders.map(s => +s.value), any = v.some(Boolean), key = v.join();
    sliders.forEach((s, i) => { const text = (v[i] > 0 ? "+" : v[i] < 0 ? "−" : "") + Math.abs(v[i]) + "%"; $("o" + i).textContent = text; s.setAttribute("aria-valuetext", text); });
    presets.forEach(b => b.setAttribute("aria-pressed", b.dataset.set === key)); margins.forEach(b => b.setAttribute("aria-pressed", +b.dataset.m === margin));
    if (!M) return;
    const r = result(v.map(x => x / 100)), profit = margin * r.sales - r.spend, low = margin * r.low - r.spend, high = margin * r.high - r.spend;
    $("simSay").textContent = !any ? L.idle : L.what(usd(r.spend), r.spend < 0 ? L.less : L.more, usd(r.sales), r.sales < 0 ? L.less : L.more) + " " + (low > 0 ? L.up : high < 0 ? L.down : L.open(Math.round(r.wins * 100)));
    const put = (id, value, tone) => { const e = $(id); e.textContent = signed(value); e.className = "v" + (tone && Math.round(value) ? value > 0 ? " pos" : " neg" : ""); };
    put("v1", profit, true); put("v2", r.sales); put("v3", r.spend);
    $("s1").textContent = any ? L.range(signed(low), signed(high)) : ""; $("s2").textContent = any ? L.range(signed(r.low), signed(r.high)) : "";
    const plan = PLAN.map(p => p * margin), left = Math.min(0, low, plan[1]), right = Math.max(0, high, plan[2]), pad = (right - left) * .05, x = n => (n - left + pad) / (right - left + 2 * pad) * 100;
    $("simChart").style.setProperty("--z", x(0) + "%"); row("rowYou", profit, low, high, x); row("rowPlan", plan[0], plan[1], plan[2], x);
    $("shopsT").textContent = any ? L.shops(r.up, r.down) : L.none; [...$("shops").children].forEach((e, i) => { e.className = any ? r.state[i] : ""; });
  }
  sliders.forEach(s => s.addEventListener("input", run));
  presets.forEach(b => b.addEventListener("click", () => { b.dataset.set.split(",").forEach((x, i) => { sliders[i].value = x; }); run(); }));
  margins.forEach(b => b.addEventListener("click", () => { margin = +b.dataset.m; run(); }));
  run();
  new IntersectionObserver((list, o) => { if (list.some(e => e.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: "900px 0px" }).observe(box);
})();
