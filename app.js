"use strict";
{
/* Verze a kolik okének je postavených. Při každém updatu zvednout. */
const VER = "6. 12. 2026", BUILT = 1;
const DOORS = [
  ["Ranní režim", "Vede tě ránem krok za krokem s odpočtem. Máš ho na záložce Dnes."],
  ["Vlastní oznámení", "Appka ti píše sama a Claude vidí, jak jedeš. Potřebuje napojit databázi."],
  ["Jídlo za málo", "Protokol 67 přepsaný na to, co je doma a v akci."],
  ["Trénink 25 minut", "Z tvých návodů, krátce a tak, aby to nebolelo."],
  ["Zámek na sítě", "Dokud není hotové ráno, iPhone tě z TradingView a sítí hodí zpátky."],
  ["Zpráva blízkému", "Po dvou dnech ticha odejde sama člověku, kterého určíš."],
  ["Týdenní účet", "Co drží, co padá a co změnit."],
  ["Peníze", "Co kdy přijde, co hoří a jaký je další krok."],
  ["Hlas a video", "Večer si nahraješ vzkaz a ráno tě s ním appka vzbudí."],
  ["Kroky a spánek", "Kilometry a spánek se zapíšou samy z iPhonu."],
  ["Energie", "Zjistíš, co ti ji bere a co dodává."],
  ["Nákup", "Seznam podle toho, kolik stojí gram bílkoviny."],
  ["Soustředění", "Časovač na jednu těžkou věc denně."],
  ["Blueprint levně", "Spánek, krev a doplňky podle toho, co dá nejvíc za korunu."],
  ["Plavání", "První plán do bazénu."],
  ["Úrovně", "Postupuješ za dny, ne za řeči."],
  ["Mapa k 226", "Týden po týdnu do 7. března."],
  ["Kapitola 2", "226 kilometrů na splátky: voda, kolo, nohy."]
];
const FULL = [
  ["okno", "Okno dokořán", "Rozsviť všechno, co máš.", 2],
  ["voda", "Voda", "Vypij velkou sklenici a opláchni si obličej studenou.", 3],
  ["ven", "Ven se psy", "Když teď ven nemůžeš, rozhýbej se u okna a jdi později.", 20],
  ["jidlo", "Snídaně", "Něco s bílkovinou: vejce, tvaroh, jogurt nebo včerejší zbytek.", 10],
  ["cviky", "Cviky", "Krátká sestava, kterou máš nachystanou. Nemáš? Pomalu rozhýbej, co nebolí.", 10]
];
const MINI = [FULL[0], FULL[1], ["pohyb", "Pohyb, který nebolí", "Přes byt tam a zpátky. Počítá se to.", 5]];
const DEF = { start: "2026-12-07", end: "2026-12-24", goal: 42.2, why: "", wake: "08:30", video: "", reward: "Xbox", pains: ["Bolest"], setup: false };

/* pomocníci */
const $ = i => document.getElementById(i), el = (t, p, ...k) => { const e = Object.assign(document.createElement(t), p || {}); e.append(...k.filter(x => x != null && x !== "")); return e; };
const pad = n => String(n).padStart(2, "0"), ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const dt = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return ymd(d); };
const diff = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const WD = ["ne", "po", "út", "st", "čt", "pá", "so"], dm = s => { const d = dt(s); return d.getDate() + ". " + (d.getMonth() + 1) + "."; }, short = s => WD[dt(s).getDay()] + " " + dm(s);
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : null; };
const cz = n => (Math.round(n * 10) / 10).toFixed(1).replace(".", ","), cz0 = n => String(n).replace(".", ",");
const stamp = () => { const d = new Date(); return ymd(d) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const hm = s => s.slice(-5).replace(/^0/, "");
const pl = (n, a, b, c) => n === 1 ? a : n > 1 && n < 5 ? b : c;
const mix = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? mix(o[k] || {}, b[k]) : b[k]; return o; };
const val = (e, v) => { if (document.activeElement !== e && e.value !== v) e.value = v; };
let toastT; const toast = t => { $("toast").hidden = true; void $("toast").offsetWidth; $("toast").textContent = t; $("toast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $("toast").hidden = true, 2600); };
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch (e) { const t = el("textarea", { value: text, style: "position:fixed;top:0;opacity:0" }); document.body.append(t); t.select(); const done = document.execCommand("copy"); t.remove(); toast(done ? ok : "Nepovedlo se zkopírovat"); }
}

/* data: jen v telefonu */
const KEY = "p226";
let C = { ...DEF }, D = {}, tab = "dnes", openEve = false, door = null;
try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) { C = { ...DEF, ...s.C }; D = s.D || {}; } } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ C, D })); } catch (e) { toast("Telefon data neuložil. Uvolni místo."); } paint(); }
const today = () => { const d = new Date(); if (d.getHours() < 4) d.setDate(d.getDate() - 1); return ymd(d); };
const T = () => D[today()] || {}, Z = () => D[add(today(), 1)] || {};
const day = (date, patch) => { D[date] = mix(D[date] || { date }, patch); save(); };
const conf = patch => { C = mix(C, patch); save(); };
function load(text) {
  let o; try { o = JSON.parse(String(text).trim().replace(/^```\w*|```$/g, "").replace(/[“”„]/g, '"')); } catch (e) { return false; }
  if (!o || typeof o !== "object" || !(o.C || o.D)) return false;
  if (o.C) C = { ...C, ...o.C };
  for (const d in o.D || {}) if (/^\d{4}-\d\d-\d\d$/.test(d)) D[d] = mix(D[d] || { date: d }, o.D[d]);
  C.setup = true; save(); return true;
}

/* výpočty */
const steps = t => t.mini ? MINI : FULL, ranoN = t => steps(t).filter(s => t.steps && t.steps[s[0]]).length;
const miss = t => (t.missions || []).filter(m => m && m.t);
const closed = () => Object.keys(D).filter(d => D[d].closedAt).length;
const pains = x => C.pains.filter(p => x.pain && x.pain[p] != null).map(p => [p, x.pain[p]]);
const line = x => [x.km != null ? "ušel " + cz0(x.km) + " km" : "", x.sleep != null ? "spánek " + cz0(x.sleep) + " h" : "", x.energy != null ? "energie " + x.energy + "/10" : "", x.mood != null ? "nálada " + x.mood + "/10" : "", ...pains(x).map(([p, v]) => p.toLowerCase() + " " + v + "/10")].filter(Boolean).join(", ") + (x.text ? ". " + x.text : "");
const sum = x => "ráno " + ranoN(x) + " z " + steps(x).length + (x.startedAt ? " (start " + hm(x.startedAt) + ")" : "") + (miss(x).length ? ", mise " + miss(x).filter(m => m.done).length + " z " + miss(x).length : "");

/* kreslení */
const tick = (label, small, right, on, fn) => { const b = el("button", { type: "button", className: "tick", onclick: fn }, el("i"), el("span", {}, el("b", { textContent: label }), small ? el("small", { textContent: small }) : ""), right ? el("em", { textContent: right }) : ""); b.setAttribute("aria-pressed", !!on); return el("li", {}, b); };
function paint() {
  const h = new Date().getHours(), td = today(), t = T(), z = Z(), pre = td < C.start, N = diff(C.start, C.end) + 1, idx = diff(C.start, td) + 1;
  for (const b of $("nav").children) { const on = b.dataset.t === tab; on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); $("t-" + b.dataset.t).hidden = !on; }
  document.body.className = tab === "dnes" ? "" : "slim";
  $("date").textContent = short(td);
  if (tab === "okna") return paintDoors(td);
  if (tab === "pokrok") return paintStats(td, N);
  if (tab === "ja") { val($("whyI"), C.why); val($("wakeD"), C.wake); val($("video"), C.video); val($("reward"), C.reward); val($("pains"), C.pains.join(", ")); $("ver").textContent = "Verze " + VER; return; }

  const total = Object.values(D).reduce((a, d) => a + (d.km || 0), 0), left = Math.max(0, C.goal - total), rest = pre ? N : Math.max(1, N - idx + (t.closedAt ? 0 : 1));
  $("day").textContent = pre ? "0" : idx;
  $("dayLbl").textContent = pre ? (add(td, 1) === C.start ? "start zítra" : "start " + dm(C.start)) : idx > N ? "dní od startu" : "den z " + N;
  $("km").textContent = cz(total) + " km";
  $("left").textContent = left <= 0 ? "Maraton je hotový." : "zbývá " + cz(left) + " km, to je " + cz(Math.ceil(left / rest * 10 - 1e-9) / 10) + " km denně";
  $("strip").replaceChildren(...Array.from({ length: N }, (_, i) => { const d = add(C.start, i), x = D[d] || {}, li = el("li", { className: (x.closedAt ? "c " : d < td ? "x " : "") + (d === td ? "t" : "") }); li.setAttribute("aria-label", short(d) + (x.closedAt ? " uzavřeno" : d < td ? " vynecháno" : "")); return li; }));
  $("why").textContent = C.why ? "„" + C.why + "“" : ""; $("why").hidden = !C.why;

  const mode = pre || h >= 19 || h < 4 ? "vecer" : h < 12 ? "rano" : "den", eve = mode === "vecer" || openEve, y = add(td, -1);
  $("t-dnes").className = "tab " + mode;
  $("setup").hidden = C.setup;
  $("stop").hidden = !(y >= C.start && !(D[y] || {}).closedAt) || !!t.closedAt;
  $("rano").hidden = $("mise").hidden = $("dnesF").hidden = pre;
  const all = ranoN(t) === steps(t).length;
  $("ranoH").textContent = all ? "Ráno máš hotové" : t.startedAt ? "Rozjeto v " + hm(t.startedAt) : "Ráno v " + hm(t.wake || C.wake);
  $("noteBox").hidden = !t.note; $("noteT").textContent = t.note || "";
  $("go").hidden = all; $("go").textContent = t.startedAt ? "Pokračovat v ránu" : "Nohy na zem";
  $("steps").replaceChildren(...steps(t).map(s => tick(s[1], s[2], s[3] + " min", t.steps && t.steps[s[0]], () => { const c = T(); day(td, { steps: { [s[0]]: !(c.steps && c.steps[s[0]]) }, ...(c.startedAt ? {} : { startedAt: stamp() }) }); })));
  $("mini").hidden = all; $("mini").textContent = t.mini ? "Dám celou verzi" : "Bolí to nebo to fakt nejde? Dej verzi na 10 minut";
  const ms = miss(t), m1 = !ms.length || ms[0].done;
  $("missions").replaceChildren(...(ms.length ? ms.map((x, i) => tick(x.t, "", "", x.done, () => { const c = miss(T()).map(m => ({ ...m })); c[i].done = !c[i].done; day(td, { missions: c }); })) : [el("li", { className: "none", textContent: "Na dnešek nemáš žádnou misi. Večer si je nachystej." })]));
  $("lock").className = "lock" + (all && m1 ? " ok" : "");
  $("lock").textContent = all && m1 ? C.reward + ": odemčeno. Zasloužil sis to." : C.reward + ": zamčeno. Chybí " + [all ? "" : "ráno (" + ranoN(t) + " z " + steps(t).length + ")", m1 ? "" : "první mise"].filter(Boolean).join(" a ") + ".";

  $("vecer").hidden = !eve; $("early").hidden = eve;
  val($("kmI"), t.km == null ? "" : cz0(t.km)); val($("sleep"), t.sleep == null ? "" : cz0(t.sleep)); val($("txt"), t.text || "");
  sliders(t);
  $("prepH").textContent = pre ? "Nachystej start" : "Nachystej zítřek";
  val($("note"), z.note || ""); val($("wake"), z.wake || C.wake); val($("ms"), miss(z).map(m => m.t).join("\n"));
  const done = pre ? z.preparedAt : t.closedAt;
  $("close").hidden = !!done; $("close").textContent = pre ? "Mám nachystáno" : "Uzavřít den " + idx;
  $("bye").hidden = !done; $("byeH").textContent = pre ? "Nachystáno, ráno jedeme" : "Den " + idx + " je uzavřený";
  $("report").hidden = pre || !done;
}
let slKey = "";
function sliders(t) {
  const defs = [["energy", "Energie"], ["mood", "Nálada"], ...C.pains.map(p => ["pain:" + p, p])], key = defs.join();
  if (key !== slKey) {
    slKey = key;
    $("sliders").replaceChildren(...defs.map(([k, n], i) => {
      const r = el("input", { type: "range", min: 0, max: 10, step: 1, value: 5, id: "s" + i }), l = el("label", { textContent: n }); l.htmlFor = "s" + i;
      const set = () => { const v = +r.value, p = k.startsWith("pain:") ? { pain: { [k.slice(5)]: v } } : { [k]: v }; day(today(), p); };
      r.oninput = set; r.onpointerup = set; const w = el("div", { className: "sl" }, l, r, el("output")); w.dataset.k = k; return w;
    }));
  }
  for (const w of $("sliders").children) { const k = w.dataset.k, v = k.startsWith("pain:") ? (t.pain || {})[k.slice(5)] : t[k], r = w.children[1]; w.classList.toggle("on", v != null); if (document.activeElement !== r) r.value = v == null ? 5 : v; w.children[2].textContent = v == null ? "–" : v; }
}
function paintDoors(td) {
  const ready = Math.min(DOORS.length, closed() + 1), sel = door == null ? Math.min(BUILT, DOORS.length - 1) : door;
  $("oknaP").textContent = "Každý uzavřený den otevře jedno okénko a Claude ho postaví. Vynecháš den, stavba stojí.";
  $("doors").replaceChildren(...DOORS.map(([n], i) => { const b = el("button", { type: "button", className: i < BUILT ? "open" : i < ready ? "next" : "", onclick: () => { door = i; paint(); } }, el("strong", { className: "big", textContent: i + 1 }), el("span", { textContent: n })); b.setAttribute("aria-pressed", i === sel); return el("li", {}, b); }));
  $("doorH").textContent = sel + 1 + ". " + DOORS[sel][0] + (sel < BUILT ? ": hotové" : sel < ready ? ": na řadě" : ": zamčené");
  const more = sel + 1 - ready;
  $("doorT").textContent = DOORS[sel][1] + (sel < BUILT ? "" : sel < ready ? "\nOtevřel sis ho. Napiš Claudovi „další okénko“." : "\nOtevře se za " + more + " " + pl(more, "uzavřený den", "uzavřené dny", "uzavřených dní") + ".");
}
let kmPts = [];
function paintStats(td, N) {
  const ds = Array.from({ length: N }, (_, i) => add(C.start, i)), s = $("kmC"), W = s.clientWidth || 340, H = 280, L = 4, R = 46, TT = 26, B = 30;
  const last = ds.filter(d => d <= td).length, x = i => L + (W - L - R) * i / N, total = Object.values(D).reduce((a, d) => a + (d.km || 0), 0), top = Math.max(C.goal, total), yy = v => H - B - (H - B - TT) * v / top;
  let a = 0; kmPts = [{ x: x(0), y: yy(0), t: "start" }]; ds.slice(0, last).forEach((d, i) => { a += (D[d] || {}).km || 0; kmPts.push({ x: x(i + 1), y: yy(a), t: short(d) + ": " + cz(a) + " km" }); });
  const plan = C.goal * Math.max(0, last - (T().closedAt ? 0 : 1)) / N, gap = a - plan;
  $("kmH").textContent = !last || (last === 1 && !a) ? "Maraton začíná prvním kilometrem" : a >= C.goal ? "Maraton je hotový" : gap >= -.05 ? "Jsi na plánu: " + cz(a) + " km" : "Chybí ti " + cz(-gap) + " km do plánu";
  const p = kmPts[kmPts.length - 1];
  s.innerHTML = [0, 10, 20, 30, 42.2].map(v => `<line x1="${L}" x2="${W - R}" y1="${yy(v)}" y2="${yy(v)}" stroke="var(--hair)"/><text x="${W - R + 8}" y="${yy(v) + 5}">${cz0(v)}</text>`).join("")
    + `<line x1="${x(0)}" y1="${yy(0)}" x2="${x(N)}" y2="${yy(C.goal)}" stroke="var(--line)" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/><text x="${x(N) * .56}" y="${yy(C.goal * .56) - 14}" text-anchor="end">plán</text>`
    + (kmPts.length > 1 ? `<polyline points="${kmPts.map(q => q.x + "," + q.y).join(" ")}" fill="none" stroke="var(--lake)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${p.x}" cy="${p.y}" r="6" fill="var(--lake)" stroke="var(--bg)" stroke-width="2"/>` : "")
    + `<text x="${L}" y="${H - 6}">${dm(C.start)}</text><text x="${x(N)}" y="${H - 6}" text-anchor="end">${dm(C.end)} (km)</text>`;
  const row = (n, f) => { const v = ds.map(d => f(D[d] || {})), k = v.filter(q => q != null), bars = el("div", { className: "bars" }, ...v.map((q, i) => el("i", q == null ? { className: "no" } : { style: "height:" + Math.max(3, q * 10) + "%", title: short(ds[i]) + ": " + q }))); return el("div", { className: "mm" }, el("b", {}, n, el("span", { textContent: k.length ? "naposled " + k[k.length - 1] + " z 10" : "zatím nic" })), bars); };
  $("multi").replaceChildren(row("Energie", d => d.energy), row("Nálada", d => d.mood), ...C.pains.map(q => row(q, d => (d.pain || {})[q])));
  const past = Object.keys(D).filter(d => D[d].closedAt || D[d].km != null || D[d].text).sort().reverse();
  $("log").replaceChildren(...(past.length ? past.map(d => el("p", { textContent: short(d) + ": " + [sum(D[d]), line(D[d])].filter(Boolean).join(", ") })) : [el("p", { className: "sub", textContent: "Zatím prázdný. První zápis přibude po prvním uzavřeném dni." })]));
  $("copyLog").hidden = !past.length;
}
const tipAt = e => { const r = $("kmC").getBoundingClientRect(), mx = e.clientX - r.left, q = kmPts.reduce((a, b) => Math.abs(b.x - mx) < Math.abs(a.x - mx) ? b : a); $("tip").textContent = q.t; $("tip").hidden = false; $("tip").style.left = Math.max(64, Math.min(r.width - 64, q.x)) + "px"; $("tip").style.top = Math.max(0, q.y - 48) + "px"; };
$("kmC").onpointermove = tipAt; $("kmC").onpointerdown = tipAt; $("kmC").onpointerleave = () => $("tip").hidden = true;

/* ranní režim */
let loop, wl, ac, rung;
const beep = () => { try { for (const o of [0, .28, .56]) { const g = ac.createGain(), s = ac.createOscillator(); s.frequency.value = 880; s.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.0001, ac.currentTime + o); g.gain.exponentialRampToValueAtTime(.4, ac.currentTime + o + .02); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + o + .22); s.start(ac.currentTime + o); s.stop(ac.currentTime + o + .24); } } catch (e) {} };
const nextStep = (t, from) => { const s = steps(t); for (let i = from; i < s.length; i++) if (!(t.steps && t.steps[s[i][0]])) return i; return s.length; };
function runOpen() {
  const t = T(), td = today();
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
  if (!t.run || !t.startedAt) day(td, { startedAt: t.startedAt || stamp(), run: { i: nextStep(t, 0), at: Date.now() } });
  $("run").hidden = false; document.documentElement.style.overflow = "hidden"; rung = null; runPaint(); clearInterval(loop); loop = setInterval(runTime, 250); awake(); $("runOk").focus({ preventScroll: true });
}
const awake = async () => { try { wl = await navigator.wakeLock.request("screen"); } catch (e) {} };
function runClose() { clearInterval(loop); $("run").hidden = true; document.documentElement.style.overflow = ""; try { wl && wl.release(); } catch (e) {} wl = null; paint(); }
function runPaint() {
  const t = T(), s = steps(t), i = t.run ? t.run.i : s.length, end = i >= s.length, cur = s[i], v = /^https:\/\//.test(C.video || "");
  $("runP").replaceChildren(...s.map((q, j) => el("li", { className: j < i ? "d" : "" })));
  $("sun").style.transform = "translateY(" + (-12 - 62 * i / s.length) + "%)";
  const first = miss(t).find(m => !m.done), mins = t.startedAt ? Math.max(1, Math.round((Date.now() - new Date(t.startedAt)) / 6e4)) : 0;
  $("runN").textContent = end ? "Trvalo to " + mins + " " + pl(mins, "minutu", "minuty", "minut") + "." : i === 0 && t.note ? t.note : (i + 1) + ". krok z " + s.length;
  $("runT").textContent = end ? (ranoN(t) === s.length ? "Ráno máš" : "Jsi vzhůru") : cur[1];
  $("runS").textContent = end ? (first ? "Teď první mise: " + first.t : "Na dnešek nemáš otevřenou žádnou misi.") : cur[2];
  $("runC").hidden = end; $("runSkip").hidden = end; $("runX").hidden = end; $("runV").hidden = !(v && i === 0); if (v) $("runV").href = C.video;
  $("runOk").textContent = end ? (first ? "Jdu na ni" : "Zavřít") : "Hotovo";
  runTime();
}
function runTime() {
  const t = T(), s = steps(t); if (!t.run || t.run.i >= s.length) return;
  const left = Math.ceil(s[t.run.i][3] * 60 - (Date.now() - t.run.at) / 1e3);
  $("runC").textContent = left > 0 ? Math.floor(left / 60) + ":" + pad(left % 60) : "Dál";
  if (left <= 0 && rung !== t.run.i) { rung = t.run.i; if (left > -5) beep(); }
}
function runNext(ok) {
  const t = T(), s = steps(t), i = t.run ? t.run.i : s.length; if (i >= s.length) return runClose();
  const st = ok ? { steps: { [s[i][0]]: true } } : {}, n = mix(t, st), j = nextStep(n, i + 1);
  day(today(), { ...st, run: { i: j, at: Date.now() } }); runPaint();
}
$("go").onclick = () => { if (T().run && T().run.i >= steps(T()).length) day(today(), { run: { i: nextStep(T(), 0), at: Date.now() } }); runOpen(); };
$("runOk").onclick = () => runNext(true); $("runSkip").onclick = () => runNext(false); $("runX").onclick = runClose;

/* ovládání */
$("nav").onclick = e => { const b = e.target.closest("button"); if (!b) return; tab = b.dataset.t; openEve = false; $("tip").hidden = true; paint(); scrollTo(0, 0); };
$("paste").onclick = async () => { let s = ""; try { s = await navigator.clipboard.readText(); } catch (e) {} if (!s) { $("codeErr").textContent = "Schránka se nedá přečíst. Vlož kód do políčka."; $("code").focus(); return; } if (load(s)) toast("Nastaveno"); else $("codeErr").textContent = "Ve schránce není kód od Clauda. Zkopíruj ho v chatu celý."; };
$("code").oninput = e => { if (load(e.target.value)) { e.target.value = ""; e.target.blur(); toast("Nastaveno"); } else $("codeErr").textContent = e.target.value.length > 20 ? "Kód není celý. Zkopíruj ho v chatu znovu." : ""; };
$("noCode").onclick = () => conf({ setup: true });
$("restore").onclick = () => { C.setup = false; tab = "dnes"; $("codeErr").textContent = ""; paint(); scrollTo(0, $("setup").offsetTop - 20); };
$("backup").onclick = () => copy(JSON.stringify({ C, D }), "Záloha je ve schránce");
$("copyLog").onclick = () => copy(Object.keys(D).filter(d => D[d].closedAt).sort().map(d => short(d) + " " + d.slice(0, 4) + ": " + line(D[d])).join("\n"), "Deník je ve schránce");
$("report").onclick = () => { const td = today(), t = T(); copy("Projekt 226, den " + (diff(C.start, td) + 1) + " (" + short(td) + "): " + sum(t) + ", " + line(t) + "\nMise: " + (miss(t).map(m => (m.done ? "hotovo: " : "ne: ") + m.t).join("; ") || "žádné") + "\nZítra: " + (miss(Z()).map(m => m.t).join("; ") || "bez misí") + "\nDalší okénko, prosím.", "Vlož to Claudovi do chatu"); };
$("mini").onclick = () => day(today(), { mini: !T().mini, run: null });
$("early").onclick = () => { openEve = true; paint(); $("vecer").scrollIntoView({ block: "start" }); };
const km = n => { const v = Math.max(0, Math.round(((T().km || 0) + n) * 10) / 10); $("kmI").value = cz0(v); day(today(), { km: v }); };
$("kmM").onclick = () => km(-.5); $("kmP").onclick = () => km(.5);
$("kmI").oninput = e => day(today(), { km: num(e.target.value) });
$("sleep").oninput = e => day(today(), { sleep: num(e.target.value) });
$("txt").oninput = e => day(today(), { text: e.target.value });
$("note").oninput = e => day(add(today(), 1), { note: e.target.value });
$("ms").oninput = e => day(add(today(), 1), { missions: e.target.value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 3).map(t => ({ t, done: false })) });
$("wake").onchange = e => e.target.value && day(add(today(), 1), { wake: e.target.value });
$("wakeD").onchange = e => e.target.value && conf({ wake: e.target.value });
$("whyI").oninput = e => conf({ why: e.target.value });
$("video").oninput = e => conf({ video: e.target.value.trim() });
$("reward").oninput = e => conf({ reward: e.target.value || "Odměna" });
$("pains").onchange = e => conf({ pains: e.target.value.split(",").map(s => s.trim()).filter(Boolean).slice(0, 6) });
$("close").onclick = () => { const td = today(); td < C.start ? day(add(td, 1), { preparedAt: stamp(), wake: $("wake").value || C.wake }) : day(td, { closedAt: stamp() }); $("bye").scrollIntoView({ block: "center", behavior: "smooth" }); };

paint();
setInterval(() => { if (!/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) paint(); }, 60000);
document.addEventListener("visibilitychange", () => { if (document.hidden) return; paint(); if (!$("run").hidden) { runPaint(); awake(); } });
addEventListener("resize", () => tab === "pokrok" && paint());
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
