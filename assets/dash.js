/* A sample dashboard for a training centre that does not exist.
   Every number is generated below from a fixed seed, so it is the same on every visit.
   Order of the page: what needs action, the five main numbers, where it happens, the detail. */
(() => {
  const board = document.getElementById("board");
  if (!board) return;
  const vi = document.documentElement.lang === "vi";
  const L = vi ? {
    title: "Quảng cáo và tư vấn", who: "trung tâm đào tạo hư cấu", tag: "Dữ liệu minh họa",
    days: n => `${n} ngày`, span: (n, d) => `${n} ngày tới ${d}, so với ${n} ngày trước đó`,
    period: "Kỳ xem", channel: "Kênh", all: "Tất cả",
    lead: "Lead", cpl: "Chi phí mỗi lead", close: "Tỷ lệ chốt", cpo: "Chi phí mỗi đơn", wait: "Lead chờ quá 15 phút",
    mature: "lead đã đủ 14 ngày", limit: v => `ngưỡng ${v}`, goal: v => `mục tiêu dưới ${v}`, points: "điểm", same: "không đổi",
    trend: "Chi phí mỗi đơn theo tuần", trendH: "Tuần có lead đăng ký, triệu đồng. Hai tuần cuối vẽ nét đứt vì lead chưa đủ 14 ngày để mua.",
    ch: "Theo kênh", chH: "Cả ba kênh, không đổi theo bộ lọc kênh.", share: "Phần tiền chi",
    hour: "Lead theo giờ đăng ký", late: "chờ quá 15 phút", fast: "được gọi kịp",
    camp: "Theo chiến dịch", spend: "Tiền chi", status: "Trạng thái", name: "Chiến dịch",
    over: "Vượt ngưỡng", good: "Trong ngưỡng", fresh: "Mới chạy, chưa đủ 14 ngày", few: "Ít đơn, chưa kết luận",
    note: "Tỷ lệ chốt và chi phí mỗi đơn chỉ tính lead đã đủ 14 ngày, vì lead mới chưa kịp mua. Trạng thái chỉ hiện khi chiến dịch có từ 10 đơn.",
    a1: (n, v, l) => `<b>${n}</b> tốn ${v} mỗi đơn, ngưỡng là ${l}.`, a1d: "Dừng nhóm quảng cáo đắt nhất, xem lại sau 3 ngày.",
    a2: (e, d) => `Từ 18h đến 23h, <b>${e} lead chờ quá 15 phút</b>. Ban ngày là ${d}.`, a2d: "Thêm một người trực buổi tối.",
    a3: (c, v, s) => `<b>${c}</b> có chi phí mỗi đơn thấp nhất (${v}) nhưng chỉ nhận ${s} tiền.`, a3d: "Tăng dần 15% mỗi tuần, theo dõi chi phí mỗi đơn.",
    none: "Không có gì vượt ngưỡng trong kỳ này.", week: d => `Tuần từ ${d}`, orders: "đơn", at: h => `${h}h đến ${h + 1}h`, h: h => `${h}h`
  } : {
    title: "Ads and sales calls", who: "a fictional training centre", tag: "Made-up data",
    days: n => `${n} days`, span: (n, d) => `${n} days to ${d}, against the ${n} days before`,
    period: "Period", channel: "Channel", all: "All",
    lead: "Leads", cpl: "Cost per lead", close: "Close rate", cpo: "Cost per order", wait: "Leads waiting over 15 minutes",
    mature: "leads past day 14", limit: v => `limit ${v}`, goal: v => `target below ${v}`, points: "points", same: "no change",
    trend: "Cost per order by week", trendH: "Week the lead signed up, million VND. The last two weeks are dashed: those leads have not had 14 days to buy.",
    ch: "By channel", chH: "All three channels; the channel filter does not change this table.", share: "Share of spend",
    hour: "Leads by hour of sign-up", late: "waited over 15 minutes", fast: "called in time",
    camp: "By campaign", spend: "Spend", status: "Status", name: "Campaign",
    over: "Over the limit", good: "Within the limit", fresh: "New, not yet 14 days old", few: "Few orders, no verdict yet",
    note: "Close rate and cost per order only count leads past day 14, because newer leads have not had time to buy. A campaign gets a status once it has 10 orders.",
    a1: (n, v, l) => `<b>${n}</b> costs ${v} per order; the limit is ${l}.`, a1d: "Pause the most expensive ad set and review in 3 days.",
    a2: (e, d) => `From 6 pm to 11 pm, <b>${e} of leads wait over 15 minutes</b>. In the daytime it is ${d}.`, a2d: "Add one adviser to the evening shift.",
    a3: (c, v, s) => `<b>${c}</b> has the lowest cost per order (${v}) but gets only ${s} of the money.`, a3d: "Raise it by 15% a week and watch the cost per order.",
    none: "Nothing is over its limit in this period.", week: d => `Week of ${d}`, orders: "orders", at: h => `${h}:00 to ${h + 1}:00`, h: h => `${h}h`
  };

  /* ---------- made-up data: one row per campaign and day ---------- */
  const DAYS = 112, MATURE = 14, WEEKS = 12, LIMIT = 3.5e6, GOAL = .15, LAST = Date.UTC(2026, 10, 29);
  const CHANNELS = ["Facebook", "YouTube", "Google"];
  // name, channel, first day, spend a day, cost per lead, close rate, how much the cost per lead has risen by the last day
  const CAMPAIGNS = [
    [vi ? "Tiếng Anh giao tiếp, video" : "Spoken English, video", 0, 0, 4.2e6, 118e3, .052, .05],
    [vi ? "Tiếng Anh giao tiếp, ảnh" : "Spoken English, photo", 0, 0, 3.1e6, 97e3, .037, .08],
    [vi ? "Kế toán cho người mới" : "Accounting for beginners", 0, 28, 2.6e6, 131e3, .036, .38],
    [vi ? "Thiết kế cơ bản" : "Design basics", 0, 101, 1.9e6, 126e3, .044, 0],
    [vi ? "Tiếng Anh giao tiếp, clip dài" : "Spoken English, long video", 1, 0, 1.5e6, 121e3, .071, 0],
    [vi ? "Lập trình nhập môn" : "Intro to coding", 1, 35, 1.3e6, 146e3, .064, .04],
    [vi ? "Từ khóa tên trung tâm" : "Brand keywords", 2, 0, .7e6, 84e3, .091, 0],
    [vi ? "Từ khóa khóa học" : "Course keywords", 2, 0, 2.2e6, 172e3, .043, .1]
  ];
  const BY_HOUR = [2, 1, 1, 0, 0, 1, 2, 4, 6, 7, 7, 8, 9, 7, 6, 6, 6, 5, 6, 9, 12, 12, 9, 5];
  const LATE = h => h >= 8 && h < 18 ? .07 : h >= 18 && h < 23 ? .35 : .8;
  const rows = [];
  {
    let seed = 798;
    const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const bell = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
    const total = BY_HOUR.reduce((a, b) => a + b);
    const hour = () => { let x = rnd() * total, h = 0; while ((x -= BY_HOUR[h]) >= 0) h++; return h; };
    CAMPAIGNS.forEach(([, channel, first, budget, cost, close, rise], campaign) => {
      for (let day = first; day < DAYS; day++) {
        const spend = Math.round(budget * (1 + .08 * bell()) / 1e3) * 1e3;
        const mean = spend / (cost * (1 + rise * day / (DAYS - 1)));
        const leads = Math.max(0, Math.round(mean + Math.sqrt(mean) * bell()));
        const row = { campaign, channel, day, spend, leads, orders: 0, late: 0, hours: new Uint16Array(24), lateHours: new Uint16Array(24) };
        for (let i = 0; i < leads; i++) {
          const h = hour(); row.hours[h]++;
          if (rnd() < LATE(h)) { row.late++; row.lateHours[h]++; }
          if (rnd() < close) row.orders++;
        }
        rows.push(row);
      }
    });
  }
  board.rows = rows;

  /* ---------- numbers ---------- */
  const add = (list, keys) => list.reduce((s, r) => { keys.forEach(k => s[k] += r[k]); return s; }, Object.fromEntries(keys.map(k => [k, 0])));
  const between = (from, to, keep) => rows.filter(r => r.day >= from && r.day <= to && keep(r));
  function numbers(end, days, keep) {
    const now = add(between(end - days + 1, end, keep), ["spend", "leads", "late"]);
    const ripe = add(between(end - MATURE - days + 1, end - MATURE, keep), ["spend", "leads", "orders"]);
    return {
      spend: now.spend, leads: now.leads, cpl: now.leads ? now.spend / now.leads : null, wait: now.leads ? now.late / now.leads : null,
      orders: ripe.orders, close: ripe.leads ? ripe.orders / ripe.leads : null, cpo: ripe.orders ? ripe.spend / ripe.orders : null
    };
  }
  const point = s => vi ? s.replace(".", ",") : s;
  const int = v => v.toLocaleString(vi ? "vi-VN" : "en-US");
  const pct = (v, d = 0) => v == null ? "—" : point((v * 100).toFixed(d)) + "%";
  const mil = v => v == null ? "—" : vi ? point((v / 1e6).toFixed(1)) + " triệu" : `VND ${(v / 1e6).toFixed(1)}M`;
  const tho = v => v == null ? "—" : vi ? Math.round(v / 1e3) + " nghìn" : `VND ${Math.round(v / 1e3)}k`;
  const date = (day, year) => { const d = new Date(LAST - (DAYS - 1 - day) * 864e5), m = d.getUTCMonth(); return vi ? `${d.getUTCDate()}/${m + 1}${year ? "/" + d.getUTCFullYear() : ""}` : `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m]} ${d.getUTCDate()}${year ? ", " + d.getUTCFullYear() : ""}`; };

  /* ---------- drawing ---------- */
  const view = { days: 28, channel: -1 };
  const mine = r => view.channel < 0 || r.channel === view.channel;
  const tip = document.createElement("div"); tip.className = "d-tip"; tip.setAttribute("aria-hidden", "true");

  board.innerHTML = `
   <div class="d-top"><div><h3>${L.title}, ${L.who}<span class="dash-tag">${L.tag}</span></h3><p id="dSpan"></p></div>
    <div class="seg" role="group" aria-label="${L.period}">${[7, 28].map(n => `<button type="button" data-days="${n}">${L.days(n)}</button>`).join("")}</div>
    <div class="seg" role="group" aria-label="${L.channel}">${[L.all, ...CHANNELS].map((n, i) => `<button type="button" data-channel="${i - 1}">${n}</button>`).join("")}</div></div>
   <ul class="d-al" id="dAlerts" aria-live="polite"></ul>
   <dl class="d-k" id="dKpi"></dl>
   <div class="d-row"><figure><h4>${L.trend}</h4><p class="hint">${L.trendH}</p><svg id="dTrend" role="img"></svg></figure>
    <div><h4>${L.ch}</h4><p class="hint">${L.chH}</p><table class="d-t" id="dChannels"></table></div></div>
   <div class="d-row one"><figure><h4>${L.hour}</h4><p class="hint"><i class="sw x"></i><span>${L.late}</span><i class="sw o"></i><span>${L.fast}</span></p><svg id="dHours" role="img"></svg></figure></div>
   <div class="d-b"><h4>${L.camp}</h4><table class="d-t" id="dCampaigns"></table></div>
   <p class="d-n">${L.note}</p>`;
  board.append(tip);
  const $ = id => document.getElementById(id);

  function kpis(now, before) {
    const change = (a, b, lowerIsBetter, asPoints) => {
      if (a == null || b == null || !b) return "";
      const d = asPoints ? (a - b) * 100 : (a / b - 1) * 100, small = Math.abs(d) < (asPoints ? .05 : .5);
      if (small) return `<b>${L.same}</b>`;
      const bad = Math.abs(a / b - 1) >= .05 && (lowerIsBetter ? d > 0 : d < 0); // small moves stay uncoloured
      const text = point(Math.abs(d).toFixed(asPoints ? 1 : 0)) + (asPoints ? " " + L.points : "%");
      return `<b class="${bad ? "bad" : ""}">${d > 0 ? "▲" : "▼"} ${text}</b>`;
    };
    const card = (label, value, delta, note) => `<div><dt>${label}</dt><dd class="v">${value}</dd><dd class="c">${[delta, note].filter(Boolean).join(" · ")}</dd></div>`;
    return card(L.lead, int(now.leads), change(now.leads, before.leads), "")
      + card(L.cpl, tho(now.cpl), change(now.cpl, before.cpl, true), "")
      + card(L.close, pct(now.close, 1), change(now.close, before.close, false, true), L.mature)
      + card(L.cpo, mil(now.cpo), change(now.cpo, before.cpo, true), L.limit(mil(LIMIT)))
      + card(L.wait, pct(now.wait), change(now.wait, before.wait, true, true), L.goal(pct(GOAL)));
  }

  function verdict(c, n) {
    if (CAMPAIGNS[c][2] > DAYS - 1 - MATURE) return ["", L.fresh];
    if (n.orders < 10) return ["", L.few];
    return n.cpo > LIMIT ? ["bad", "▲ " + L.over] : ["", L.good];
  }

  function alerts(end, camps, channels) {
    const out = [];
    const worst = camps.filter(x => x.state[0] === "bad").sort((a, b) => b.n.cpo - a.n.cpo)[0];
    if (worst) out.push(["", L.a1(CAMPAIGNS[worst.c][0], mil(worst.n.cpo), mil(LIMIT)), L.a1d]);
    const list = between(end - view.days + 1, end, mine), part = (a, b) => { let all = 0, late = 0; list.forEach(r => { for (let h = a; h < b; h++) { all += r.hours[h]; late += r.lateHours[h]; } }); return all ? late / all : 0; };
    const evening = part(18, 23), daytime = part(8, 18);
    if (evening > GOAL) out.push(["", L.a2(pct(evening), pct(daytime)), L.a2d]);
    if (view.channel < 0) {
      const best = channels.filter(x => x.n.orders >= 10).sort((a, b) => a.n.cpo - b.n.cpo)[0], all = channels.reduce((s, x) => s + x.n.spend, 0);
      if (best && best.n.spend / all < .3) out.push(["up", L.a3(CHANNELS[best.c], mil(best.n.cpo), pct(best.n.spend / all)), L.a3d]);
    }
    return out.length ? out.map(([k, a, b]) => `<li class="${k}"><div>${a}</div><span>${b}</span></li>`).join("") : `<li class="none"><div>${L.none}</div></li>`;
  }

  const node = (name, attrs, text) => { const e = document.createElementNS("http://www.w3.org/2000/svg", name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
  function say(e, svg, x, y, html) {
    const a = svg.getBoundingClientRect(), b = board.getBoundingClientRect(), left = a.left - b.left + x;
    tip.innerHTML = html; tip.style.left = Math.max(118, Math.min(b.width - 118, left)) + "px"; tip.style.top = a.top - b.top + y + "px"; tip.classList.add("on");
  }
  function hover(svg, count, x0, step, show) {
    const mark = svg.querySelector(".hv");
    const at = e => { const i = Math.max(0, Math.min(count - 1, Math.floor((e.clientX - svg.getBoundingClientRect().left - x0) / step))); mark.setAttribute("x", x0 + i * step); mark.classList.add("on"); show(e, i); };
    svg.onpointermove = svg.onpointerdown = at;
    svg.onpointerleave = () => { mark.classList.remove("on"); tip.classList.remove("on"); };
  }

  function trend() {
    const svg = $("dTrend"), W = svg.clientWidth, H = 212, left = 4, right = 4, top = 26, bottom = 26;
    const weeks = Array.from({ length: WEEKS }, (_, i) => { const from = DAYS - (WEEKS - i) * 7; const s = add(between(from, from + 6, mine), ["spend", "leads", "orders"]); return { ...s, from, cpo: s.orders ? s.spend / s.orders : null, fresh: i >= WEEKS - MATURE / 7 }; });
    const high = Math.max(LIMIT * 1.08, ...weeks.filter(w => !w.fresh).map(w => w.cpo || 0)) * 1.08;
    const step = (W - left - right) / WEEKS, x = i => left + step * (i + .5), y = v => top + (1 - Math.min(v, high) / high) * (H - top - bottom);
    svg.replaceChildren(); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.append(node("rect", { class: "hv", x: 0, y: top - 8, width: step, height: H - top - bottom + 8 }), node("line", { class: "ax", x1: 0, x2: W, y1: H - bottom, y2: H - bottom }));
    svg.append(node("line", { class: "lim", x1: 0, x2: W, y1: y(LIMIT), y2: y(LIMIT) }), node("text", { class: "li", x: 0, y: y(LIMIT) - 8 }, L.limit(mil(LIMIT))));
    const path = list => list.map((w, k) => `${k ? "L" : "M"}${x(weeks.indexOf(w)).toFixed(1)} ${y(w.cpo).toFixed(1)}`).join("");
    const old = weeks.filter(w => !w.fresh && w.cpo), young = weeks.filter(w => w.fresh && w.cpo);
    svg.append(node("path", { class: "ln", d: path(old) }));
    if (old.length && young.length) svg.append(node("path", { class: "ln new", d: path([old[old.length - 1], ...young]) }));
    weeks.forEach((w, i) => {
      if (w.cpo) svg.append(node("circle", { class: "pt" + (w.fresh ? " new" : ""), cx: x(i), cy: y(w.cpo), r: 4 }));
      if (i % (W < 420 ? 4 : 2) === (W < 420 ? 3 : 1)) svg.append(node("text", { x: x(i), y: H - 6, "text-anchor": "middle" }, date(w.from)));
    });
    const last = old[old.length - 1];
    if (last) svg.append(node("text", { class: "in", x: x(weeks.indexOf(last)), y: y(last.cpo) + (last.cpo > LIMIT ? -12 : 22), "text-anchor": "middle" }, point((last.cpo / 1e6).toFixed(1))));
    svg.setAttribute("aria-label", L.trend + ": " + weeks.map(w => `${date(w.from)} ${mil(w.cpo)}`).join("; "));
    hover(svg, WEEKS, left, step, (e, i) => { const w = weeks[i]; say(e, svg, x(i), y(w.cpo || 0), `<b>${L.week(date(w.from))}</b><br>${L.cpo}: ${mil(w.cpo)}<br>${int(w.leads)} ${L.lead.toLowerCase()}, ${int(w.orders)} ${L.orders}`); });
  }

  function hours(end) {
    const svg = $("dHours"), W = svg.clientWidth, H = 150, bottom = 24, top = 8;
    const all = new Array(24).fill(0), late = new Array(24).fill(0);
    between(end - view.days + 1, end, mine).forEach(r => { for (let h = 0; h < 24; h++) { all[h] += r.hours[h]; late[h] += r.lateHours[h]; } });
    const high = Math.max(...all, 1), step = W / 24, y = v => v / high * (H - top - bottom), gap = Math.min(8, step * .28);
    svg.replaceChildren(); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.append(node("rect", { class: "hv", x: 0, y: 0, width: step, height: H - bottom }));
    for (let h = 0; h < 24; h++) {
      const a = y(late[h]), b = y(all[h] - late[h]), base = H - bottom, space = a && b > 3 ? 1.5 : 0;
      svg.append(node("rect", { class: "bla", x: h * step + gap / 2, y: base - a, width: step - gap, height: a }));
      svg.append(node("rect", { class: "bok", x: h * step + gap / 2, y: base - a - b, width: step - gap, height: Math.max(0, b - space) }));
      if (h % (W < 520 ? 6 : 3) === 0) svg.append(node("text", { x: (h + .5) * step, y: H - 5, "text-anchor": "middle" }, L.h(h)));
    }
    svg.append(node("line", { class: "ax", x1: 0, x2: W, y1: H - bottom, y2: H - bottom }));
    svg.setAttribute("aria-label", L.hour + ": " + all.map((v, h) => `${L.h(h)} ${v}, ${late[h]} ${L.late}`).join("; "));
    hover(svg, 24, 0, step, (e, h) => say(e, svg, (h + .5) * step, H - bottom - y(all[h]), `<b>${L.at(h)}</b><br>${int(all[h])} ${L.lead.toLowerCase()}<br>${pct(all[h] ? late[h] / all[h] : 0)} ${L.late}`));
  }

  function draw() {
    const end = DAYS - 1, now = numbers(end, view.days, mine), before = numbers(end - view.days, view.days, mine);
    board.querySelectorAll("[data-days]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.days === view.days));
    board.querySelectorAll("[data-channel]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.channel === view.channel));
    $("dSpan").textContent = L.span(view.days, date(end, true));
    const channels = CHANNELS.map((_, c) => ({ c, n: numbers(end, view.days, r => r.channel === c) }));
    const camps = CAMPAIGNS.map((x, c) => ({ c, n: numbers(end, view.days, r => r.campaign === c) })).filter(x => view.channel < 0 || CAMPAIGNS[x.c][1] === view.channel);
    camps.forEach(x => { x.state = verdict(x.c, x.n); });
    camps.sort((a, b) => (b.n.cpo || 0) - (a.n.cpo || 0));
    $("dAlerts").innerHTML = alerts(end, camps, channels);
    $("dKpi").innerHTML = kpis(now, before);
    const all = channels.reduce((s, x) => s + x.n.spend, 0);
    $("dChannels").innerHTML = `<thead><tr><th scope="col">${L.channel}</th><th scope="col">${L.share}</th><th scope="col" class="w">${L.cpl}</th><th scope="col">${L.close}</th><th scope="col">${L.cpo}</th></tr></thead><tbody>`
      + channels.map(({ c, n }) => `<tr class="${view.channel >= 0 && view.channel !== c ? "off" : ""}"><td>${CHANNELS[c]}</td><td><span class="shr1"><i style="width:${n.spend / all * 100}%"></i></span>${pct(n.spend / all)}</td><td class="w">${tho(n.cpl)}</td><td>${pct(n.close, 1)}</td><td class="cpo">${mil(n.cpo)}</td></tr>`).join("") + "</tbody>";
    $("dCampaigns").innerHTML = `<thead><tr><th scope="col">${L.name}</th><th scope="col" class="w">${L.spend}</th><th scope="col" class="w">${L.lead}</th><th scope="col" class="w">${L.cpl}</th><th scope="col" class="w">${L.close}</th><th scope="col">${L.cpo}</th><th scope="col" class="st">${L.status}</th></tr></thead><tbody>`
      + camps.map(({ c, n, state }) => `<tr class="${state[0]}"><td>${CAMPAIGNS[c][0]} <span class="sub1">· ${CHANNELS[CAMPAIGNS[c][1]]}</span>${state[1] === L.good ? "" : `<span class="ph1">${state[1]}</span>`}</td><td class="w">${mil(n.spend)}</td><td class="w">${int(n.leads)}</td><td class="w">${tho(n.cpl)}</td><td class="w">${pct(n.close, 1)}</td><td class="cpo">${mil(n.cpo)}</td><td class="st">${state[1]}</td></tr>`).join("") + "</tbody>";
    tip.classList.remove("on");
    trend(); hours(end);
  }
  board.addEventListener("click", e => {
    const b = e.target.closest("[data-days],[data-channel]"); if (!b) return;
    if (b.dataset.days) view.days = +b.dataset.days; else view.channel = +b.dataset.channel;
    draw();
  });
  draw();
  let width = board.clientWidth, wait;
  new ResizeObserver(() => { if (board.clientWidth === width) return; width = board.clientWidth; clearTimeout(wait); wait = setTimeout(draw, 120); }).observe(board);
})();
