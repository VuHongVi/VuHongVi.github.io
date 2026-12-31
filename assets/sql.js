/* The SQL console. Queries run in sql-worker.js; if SQLite cannot start, the saved results are shown. */
(() => {
  const box = document.getElementById("sqlBox");
  if (!box) return;
  const en = document.documentElement.lang === "en", $ = id => document.getElementById(id), LIMIT = 5000;
  const L = en ? {
    loading: "Loading SQLite, about 330 KB…", running: "Running…", rows: (n, ms, more) => `${more ? "First " : ""}${n} row${n === "1" ? "" : "s"}, ${ms} ms`, none: "The query returned no rows.", error: "Error: ",
    slow: "Stopped after 5 seconds. Try a smaller query.", only: "Only one query that starts with SELECT or WITH can run here.", saved: "Saved result. SQLite does not run in this browser.", off: "SQLite does not run in this browser. Pick a sample question to see its saved result."
  } : {
    loading: "Đang tải SQLite, khoảng 330 KB…", running: "Đang chạy…", rows: (n, ms, more) => `${more ? "Hiện " : ""}${n} dòng${more ? " đầu" : ""}, ${ms} ms`, none: "Truy vấn không trả về dòng nào.", error: "Lỗi: ",
    slow: "Đã dừng sau 5 giây. Bạn thử truy vấn nhỏ hơn.", only: "Ở đây chỉ chạy được một truy vấn bắt đầu bằng SELECT hoặc WITH.", saved: "Kết quả lưu sẵn. Trình duyệt này không chạy được SQLite.", off: "Trình duyệt này không chạy được SQLite. Bạn chọn một câu hỏi mẫu để xem kết quả lưu sẵn."
  };
  const QUERIES = JSON.parse($("sqData").textContent), buttons = [...box.querySelectorAll("[data-q]")], editor = $("sqEd"), status = $("sqStat");
  const say = (text, bad) => { status.textContent = text; status.className = bad ? "err" : ""; };
  const safe = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const show = v => v === null ? "NULL" : typeof v === "number" ? v.toLocaleString(en ? "en-US" : "vi-VN", { maximumFractionDigits: 4 }) : safe(v);

  let worker = null, starting = null, broken = false, id = 0;
  function start() {
    return starting ||= new Promise((ok, no) => {
      say(L.loading);
      worker = new Worker("/assets/sql-worker.js"); const late = setTimeout(() => no(new Error("timeout")), 20000);
      worker.onerror = e => { clearTimeout(late); no(e); };
      worker.onmessage = ({ data }) => {
        clearTimeout(late); if (data.broken) return no(new Error(data.broken));
        $("sqTables").innerHTML = data.tables.map(([name, n, columns]) => `<p><b>${name}</b> (${show(n)})<br>${columns.join(", ")}</p>`).join(""); ok();
      };
    }).catch(e => { broken = true; if (worker) worker.terminate(); throw e; });
  }
  const ask = sql => new Promise((ok, no) => {
    const mine = ++id, stop = setTimeout(() => { worker.terminate(); worker = starting = null; no(new Error("slow")); }, LIMIT);
    worker.onmessage = ({ data }) => { if (data.id !== mine) return; clearTimeout(stop); data.error ? no(new Error(data.error)) : ok(data); };
    worker.postMessage({ id: mine, sql });
  });

  async function run() {
    const sql = editor.value.trim().replace(/;\s*$/, ""), sample = QUERIES.findIndex(q => q.sql === editor.value), chart = sample < 0 ? null : QUERIES[sample].chart;
    const bare = sql.replace(/--.*$/gm, "").trim();
    if (!/^(select|with)\b/i.test(bare) || bare.includes(";")) { clear(); return say(L.only, true); }
    if (!broken) try { await start(); } catch { /* use the saved results below */ }
    if (broken) {
      if (sample < 0) { clear(); return say(L.off, true); }
      const saved = (await fetch("/data/samples.json").then(r => r.json()))[sample]; say(L.saved); return draw(saved.columns, saved.values, chart);
    }
    say(L.running);
    try { const r = await ask(sql); say(r.values.length ? L.rows(show(r.values.length), r.ms, r.more) : L.none); draw(r.columns, r.values, chart); }
    catch (e) { clear(); say(e.message === "slow" ? L.slow : L.error + e.message, true); }
  }
  const clear = () => { $("sqTab").innerHTML = $("sqChart").innerHTML = ""; };

  function draw(columns, values, chart) {
    const numeric = columns.map((_, i) => values.length > 0 && values.every(r => r[i] === null || typeof r[i] === "number")), cls = i => numeric[i] ? ' class="num"' : "";
    $("sqTab").innerHTML = values.length ? `<table><thead><tr>${columns.map((c, i) => `<th scope="col"${cls(i)}>${safe(c)}</th>`).join("")}</tr></thead><tbody>${values.slice(0, 200).map(r => `<tr>${r.map((v, i) => `<td${cls(i)}>${show(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : "";
    const name = numeric.findIndex(n => !n), col = chart != null && numeric[chart] ? chart : numeric.findIndex(Boolean), out = $("sqChart"); out.innerHTML = "";
    if (name < 0 || col < 0 || !values.length || values.length > 70) return;
    const ys = values.map(r => +r[col] || 0), title = `<p class="ct">${safe(columns[col])}</p>`, top = Math.max(0, ...ys), bottom = Math.min(0, ...ys), span = top - bottom || 1;
    if (values.length > 2 && values.every(r => /^\d{4}-\d{2}/.test(r[name]))) {
      const x = i => i / (ys.length - 1) * 100, y = v => (top - v) / span * 100;
      out.innerHTML = `${title}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="100" y1="${y(0)}" y2="${y(0)}" style="stroke:var(--n4)" vector-effect="non-scaling-stroke"/><polyline points="${ys.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ")}" fill="none" style="stroke:var(--ok2)" stroke-width="2.25" vector-effect="non-scaling-stroke"/></svg><p class="lg" style="justify-content:space-between"><span>${safe(values[0][name])}</span><span>${safe(values[values.length - 1][name])}</span></p>`;
      return;
    }
    const zero = -bottom / span * 100, wide = Math.max(...values.map(r => show(r[col]).length));
    out.innerHTML = `${title}<div style="--vw:${wide}">${values.map((r, i) => { const w = Math.abs(ys[i]) / span * 100, l = ys[i] < 0 ? zero - w : zero; return `<div class="cbr"><span title="${safe(r[name])}">${safe(r[name])}</span><div><i class="${ys[i] < 0 ? "n" : ""}" style="left:${l}%;width:${w}%"></i><em style="left:${ys[i] < 0 ? zero : l + w}%">${show(r[col])}</em></div></div>`; }).join("")}</div>`;
  }

  const mark = i => buttons.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  buttons.forEach((b, i) => b.addEventListener("click", () => { editor.value = QUERIES[i].sql; mark(i); run(); }));
  editor.addEventListener("input", () => mark(QUERIES.findIndex(q => q.sql === editor.value)));
  editor.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
  $("sqRun").addEventListener("click", run);
  new IntersectionObserver((list, o) => { if (list.some(e => e.isIntersecting)) { o.disconnect(); run(); } }, { rootMargin: "300px 0px" }).observe(box);
})();
