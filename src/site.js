/* The shelf is data; the verb card is the only thing that computes.
   Nothing here needs a framework, and nothing loads from anywhere else. */

const BOOKS = /*BOOKS*/[];
const ART   = /*ART*/{};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const ROMAN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI" };

/* ---------------- the rail ---------------- */
const course = BOOKS.filter(b => b.cat === "Course");
const guides = BOOKS.filter(b => b.cat === "Picture guide");

const rail = $("#rail");
LEVELS.forEach((lvl, i) => {
  const b = document.createElement("button");
  b.dataset.level = lvl;
  b.style.setProperty("--c", `var(--${lvl.toLowerCase()})`);
  b.textContent = lvl;
  b.title = `${lvl} · Volume ${ROMAN[i + 1]}`;
  b.addEventListener("click", () => {
    const row = $(`.book[data-level="${lvl}"]`);
    if (row) {
      row.scrollIntoView({ behavior: "smooth", block: "center" });
      row.animate(
        [{ background: "var(--tint)" }, { background: "transparent" }],
        { duration: 1200, easing: "ease-out" }
      );
    }
  });
  rail.appendChild(b);
});

const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    $$("#rail button").forEach(b => b.classList.toggle("on", b.dataset.level === e.target.dataset.level));
  });
}, { rootMargin: "-40% 0px -50% 0px" });

/* ---------------- the shelf ---------------- */
function row(b) {
  const built = !b.soon;
  const el = document.createElement(built ? "a" : "div");
  el.className = "book rv" + (built ? "" : " soon");
  el.dataset.level = b.level;
  el.style.setProperty("--c", b.ac);
  el.style.setProperty("--cv", b.cv || "#f2f4f5");
  if (built) el.href = b.pdf;

  const strip = built
    ? `<img src="${b.strip || "shots/pages.png"}" alt="Three pages from ${b.short}" loading="lazy">`
    : `<div class="ghost-plate"><b>${b.level}</b>${b.pages} pp<br>in preparation</div>`;

  el.innerHTML = `
    <div class="lvl">${b.level}<small>Vol. ${ROMAN[course.indexOf(b) + 1] || ""}</small></div>
    <div class="text">
      <div class="kick">Course · 36 chapters · 4 tests</div>
      <h3>${b.short}</h3>
      <p>${b.note}</p>
      <div class="meta">${built ? b.meta : `Planned: ${b.pages} pages`}</div>
    </div>
    <div class="strip${built ? "" : " ghost"}">${strip}</div>
    <div class="act">${built
      ? `<span class="go">Read the PDF ↓</span>`
      : `<span class="soon-t">In preparation</span>`}</div>`;
  spy.observe(el);
  return el;
}

const shelf = $("#shelf");
course.forEach(b => shelf.appendChild(row(b)));

/* ---------------- the guides ---------------- */
const SAY = {
  g1: "¿Cuánto cuesta?",
  g2: "Un kilo, por favor.",
  g3: "¿Dónde está el metro?",
  g4: "Sin cebolla, por favor.",
  g5: "Necesito ayuda.",
};
guides.forEach((b, i) => {
  const built = !b.soon;
  const el = document.createElement(built ? "a" : "div");
  el.className = "guide rv" + (built ? "" : " soon");
  el.style.setProperty("--c", b.ac);
  if (built) el.href = b.pdf;
  el.innerHTML = `
    <div class="n">0${i + 1}</div>
    <h3>${b.short}</h3>
    <div class="en">${b.level} · Picture guide</div>
    <div class="say">${SAY[b.id] || ""}</div>
    <div class="pg">${built ? `<b>${b.pages}</b> pages · PDF` : `<b>${b.pages}</b> pages · in preparation`}</div>`;
  $("#guides-shelf").appendChild(el);
});

/* ---------------- the reference sheets ---------------- */
const refs = BOOKS.filter(b => b.cat === "Reference");
refs.forEach((b, i) => {
  const el = document.createElement("a");
  el.className = "guide ref rv";
  el.style.setProperty("--c", b.ac);
  el.href = b.pdf;
  el.innerHTML = `
    <div class="n">${["I", "II"][i] || ""}</div>
    <h3>${b.short}</h3>
    <div class="en">Reference · ${b.pages} pages</div>
    <div class="say">${b.note}</div>
    <div class="pg"><b>${b.pages}</b> pages · PDF</div>`;
  $("#ref-shelf").appendChild(el);
});

/* ---------------- the plate ---------------- */
if (ART.hero) {
  const fig = $("#plate");
  $("#plateImg").src = ART.hero;
  $("#plateImg").alt = ART.alt || "";
  if (ART.caption) fig.querySelector("figcaption").innerHTML = ART.caption;
  fig.hidden = false;
}

/* ---------------- stats ---------------- */
const out = BOOKS.filter(b => !b.soon);
$("#s-books").textContent = out.length;
$("#s-books").nextElementSibling.textContent = out.length === 1 ? "book out" : "books out";
$("#s-pages").textContent = out.reduce((n, b) => n + b.pages, 0).toLocaleString("en-US");

/* ---------------- the verb card ---------------- */
const PERSONS = [
  ["yo", "I"],
  ["tú", "you"],
  ["usted · él · ella", "you · he · she"],
  ["nosotros", "we"],
  ["ustedes · ellos", "you all · they"],
];

const TENSES = {
  pres: { name: "presente", en: "I speak, I am speaking" },
  pret: { name: "pretérito", en: "I spoke" },
  imp:  { name: "imperfecto", en: "I used to speak" },
  fut:  { name: "futuro", en: "I will speak" },
};

const ENDINGS = {
  pres: { ar: ["o", "as", "a", "amos", "an"], er: ["o", "es", "e", "emos", "en"], ir: ["o", "es", "e", "imos", "en"] },
  pret: { ar: ["é", "aste", "ó", "amos", "aron"], er: ["í", "iste", "ió", "imos", "ieron"], ir: ["í", "iste", "ió", "imos", "ieron"] },
  imp:  { ar: ["aba", "abas", "aba", "ábamos", "aban"], er: ["ía", "ías", "ía", "íamos", "ían"], ir: ["ía", "ías", "ía", "íamos", "ían"] },
  fut:  { ar: ["é", "ás", "á", "emos", "án"], er: ["é", "ás", "á", "emos", "án"], ir: ["é", "ás", "á", "emos", "án"] },
};

/* The four the reader will meet first, fully irregular. Everything else is regular. */
const IRREG = {
  ser:   { pres: ["soy", "eres", "es", "somos", "son"], pret: ["fui", "fuiste", "fue", "fuimos", "fueron"], imp: ["era", "eras", "era", "éramos", "eran"], fut: ["seré", "serás", "será", "seremos", "serán"] },
  estar: { pres: ["estoy", "estás", "está", "estamos", "están"], pret: ["estuve", "estuviste", "estuvo", "estuvimos", "estuvieron"], imp: ["estaba", "estabas", "estaba", "estábamos", "estaban"], fut: ["estaré", "estarás", "estará", "estaremos", "estarán"] },
  ir:    { pres: ["voy", "vas", "va", "vamos", "van"], pret: ["fui", "fuiste", "fue", "fuimos", "fueron"], imp: ["iba", "ibas", "iba", "íbamos", "iban"], fut: ["iré", "irás", "irá", "iremos", "irán"] },
  tener: { pres: ["tengo", "tienes", "tiene", "tenemos", "tienen"], pret: ["tuve", "tuviste", "tuvo", "tuvimos", "tuvieron"], imp: ["tenía", "tenías", "tenía", "teníamos", "tenían"], fut: ["tendré", "tendrás", "tendrá", "tendremos", "tendrán"] },
};

let tense = "pres";

function conjugate(inf) {
  const v = inf.trim().toLowerCase();
  if (!/^[a-záéíóúüñ]+$/.test(v) || v.length < 3) return null;
  const end = v.slice(-2);
  if (!["ar", "er", "ir"].includes(end)) return null;
  const stem = v.slice(0, -2);
  if (IRREG[v]) return { forms: IRREG[v][tense], irregular: true };
  const forms = ENDINGS[tense][end].map(e => stem + e);
  return { forms, stem, irregular: false };
}

function drawVerb() {
  const inf = $("#infinitive").value;
  const res = conjugate(inf);
  const table = $("#conj");
  const note = $("#verbNote");
  if (!res) {
    table.innerHTML = `<tr><td colspan="3" style="color:var(--mute);font-size:12.5px">Write an infinitive in -ar, -er or -ir — hablar, comer, vivir.</td></tr>`;
    note.textContent = "";
    return;
  }
  const { forms, stem, irregular } = res;
  table.innerHTML = PERSONS.map(([p, e], i) => {
    const f = forms[i] || "";
    const body = (!irregular && stem && f.startsWith(stem))
      ? `${stem}<mark>${f.slice(stem.length)}</mark>` : f;
    return `<tr><td class="p">${p}</td><td class="f">${body}</td><td class="e">${e}</td></tr>`;
  }).join("");

  $("#tenseName").textContent = TENSES[tense].name;
  const end = inf.trim().toLowerCase().slice(-2);
  const presentNos = stem + ENDINGS.pres[end][3];
  if (irregular) {
    note.innerHTML = `<b>${inf.trim().toLowerCase()}</b> is irregular. The book marks the irregulars as they arrive; the endings above are the regular ones.`;
  } else if (tense === "pret" && forms[3] === presentNos) {
    note.innerHTML = `The <b>nosotros</b> form is the same in the present and the preterite: <i>${forms[3]}</i>. The time word does the work.`;
  } else {
    note.innerHTML = `Regular <i>-${end}</i> verb. Latin American Spanish uses <b>ustedes</b>, never <i>vosotros</i>.`;
  }
}

$("#infinitive").addEventListener("input", drawVerb);
$$("#tenses button").forEach(btn => btn.addEventListener("click", () => {
  tense = btn.dataset.t;
  $$("#tenses button").forEach(b => b.classList.toggle("on", b === btn));
  drawVerb();
}));
drawVerb();

/* ---------------- reveal ---------------- */
const rev = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rev.unobserve(e.target); } });
}, { rootMargin: "0px 0px -8% 0px" });
$$(".rv").forEach(el => rev.observe(el));
