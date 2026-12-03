/* The shelf is data. One array, rendered twice: course and guides. */
const BOOKS = /*BOOKS*/[];

const $ = (s, r = document) => r.querySelector(s);

function row(b) {
  const built = !!b.pdf;
  const el = document.createElement(built ? "a" : "div");
  el.className = "book" + (built ? "" : " soon");
  el.dataset.level = b.level || "";
  el.dataset.cat = b.cat;
  if (built) el.href = b.pdf;
  el.style.setProperty("--c", b.ac);
  el.style.setProperty("--cv", b.cv || "#f2f4f5");

  const cover = built
    ? `<img src="${b.cover}" alt="${b.short} cover" loading="lazy">`
    : `<span class="ghost"><b>${b.level}</b>${b.pages} pp<br>in preparation</span>`;

  el.innerHTML = `
    <span class="spine"><b>${b.level || "—"}</b><i>${built ? b.pages + " pp" : "soon"}</i></span>
    <span class="text">
      <span class="kicker">${b.cat}${b.level ? " · " + b.level : ""}</span>
      <h3>${b.short}</h3>
      <p>${b.note}</p>
      <span class="meta">${built ? b.meta : "Being written · " + b.pages + " pages planned"}</span>
      ${built ? `<a class="dl" href="${b.pdf}">Download the PDF ↓</a>` : ""}
    </span>
    <span class="cover">${cover}</span>`;
  return el;
}

function fill(target, list) {
  const box = $(target);
  list.forEach(b => box.appendChild(row(b)));
}

const course = BOOKS.filter(b => b.cat === "Course");
const guides = BOOKS.filter(b => b.cat === "Picture guide");
fill("#shelf", course);
fill("#guides-shelf", guides);

/* stats */
const out = BOOKS.filter(b => b.pdf);
$("#s-books").textContent = out.length;
$("#s-books").nextElementSibling.textContent = out.length === 1 ? "book out" : "books out";
$("#s-pages").textContent = out.reduce((n, b) => n + b.pages, 0).toLocaleString("en-US");

/* the ladder filters the course; click the lit level again to clear */
let active = null;
document.querySelectorAll("#ladder button").forEach(btn => {
  btn.addEventListener("click", () => {
    const lvl = btn.dataset.level;
    active = active === lvl ? null : lvl;
    document.querySelectorAll("#ladder button").forEach(b =>
      b.classList.toggle("on", b.dataset.level === active));
    document.querySelectorAll("#shelf .book").forEach(el => {
      el.style.display = (!active || el.dataset.level === active) ? "" : "none";
    });
    if (active) $("#shelf").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

/* the newest built volume is lit on load */
const first = course.find(b => b.pdf);
if (first) {
  const btn = document.querySelector(`#ladder button[data-level="${first.level}"]`);
  if (btn) btn.classList.add("on");
}
