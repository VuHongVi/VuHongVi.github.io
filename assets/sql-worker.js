/* SQLite runs here, away from the page, so a slow query never freezes it and can be stopped. */
importScripts("/vendor/sql-wasm.js");
const MOST = 1000; // rows sent back to the page
let db;
const ready = (async () => {
  const [SQL, file] = await Promise.all([initSqlJs({ locateFile: f => "/vendor/" + f }), fetch("/data/budget.sqlite").then(r => r.arrayBuffer())]);
  db = new SQL.Database(new Uint8Array(file));
  const names = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")[0].values.flat();
  const tables = names.map(n => [n, db.exec(`SELECT COUNT(*) FROM ${n}`)[0].values[0][0], db.exec(`PRAGMA table_info(${n})`)[0].values.map(c => c[1])]);
  db.run("PRAGMA query_only = ON");
  return tables;
})();
ready.then(tables => postMessage({ tables }), e => postMessage({ broken: e.message }));
onmessage = async ({ data: { id, sql } }) => {
  await ready;
  let s;
  try {
    const start = performance.now(); s = db.prepare(sql);
    const values = []; let more = false;
    while (s.step()) { if (values.length === MOST) { more = true; break; } values.push(s.get()); }
    postMessage({ id, columns: s.getColumnNames(), values, more, ms: Math.max(1, Math.round(performance.now() - start)) });
  } catch (e) { postMessage({ id, error: e.message }); } finally { if (s) s.free(); }
};
