const byId = (id) => document.getElementById(id);
const summary = (item) => `${item.area} m² · ${item.suites} suítes · ${item.destaque}`;
const locationLabel = (item) => `${item.cidade} · ${item.condominio}`;
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const slides = byId("slides");
const dots = byId("dots");
const catalog = byId("catalog");
const counter = byId("count");
const play = byId("play");
const hero = byId("inicio");
const heroCopy = byId("hero-copy");
const heroButton = document.querySelector(".hero-button");
const details = byId("details");
const privacy = byId("privacy");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const padded = (n) => String(n).padStart(2, "0");

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function openDetails(item) {
  byId("details-title").textContent = item.nome;
  byId("details-location").textContent = locationLabel(item);
  byId("details-price").textContent = `Valor demonstrativo · ${currency.format(item.valor)}`;
  byId("details-photo").src = item.imagem;
  byId("details-features").replaceChildren(
    element("li", "", `${item.area} m² de área construída`),
    element("li", "", `${item.suites} suítes`),
    ...item.caracteristicas.map((feature) => element("li", "", feature))
  );
  details.showModal();
}

imoveis.forEach((item, index) => {
  const photo = element("img", "slide");
  photo.alt = "";
  photo.decoding = "async";
  if (index === 0) photo.fetchPriority = "high";
  photo.src = item.imagem;
  slides.append(photo);

  const dot = element("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Exibir ${item.nome}`);
  dot.addEventListener("click", () => moveTo(index, true));
  dots.append(dot);

  const property = element("article", "property");
  const picture = element("img");
  picture.src = item.imagem;
  picture.alt = `Vista arquitetônica ilustrativa da ${item.nome}`;
  picture.loading = "lazy";
  picture.decoding = "async";
  const body = element("div", "property-body");
  const info = element("div", "property-info");
  info.append(element("h3", "", item.nome), element("span", "price", currency.format(item.valor)));
  const button = element("button", "button", "Visualizar detalhes ↗");
  button.type = "button";
  button.setAttribute("aria-label", `Visualizar detalhes da ${item.nome}`);
  button.addEventListener("click", () => openDetails(item));
  body.append(
    info,
    element("p", "catalog-location", locationLabel(item)), element("p", "", summary(item)),
    element("p", "catalog-location", "Indisponível"), button
  );
  property.append(picture, body);
  catalog.append(property);
});

let active = 0;
let playing = !motion.matches;
let hover = false;
let focus = false;
let timer;

function schedule() {
  clearTimeout(timer);
  play.textContent = playing ? "Ⅱ" : "▶";
  play.setAttribute("aria-label", playing ? "Pausar carrossel" : "Reproduzir carrossel");
  if (playing && !hover && !focus && !document.hidden && !details.open && !privacy.open) {
    timer = setTimeout(() => moveTo(active + 1), 7000);
  }
}

function moveTo(index, manual = false) {
  active = (index + imoveis.length) % imoveis.length;
  const item = imoveis[active];
  heroCopy.setAttribute("aria-live", manual ? "polite" : "off");
  const title = byId("hero-title");
  title.replaceChildren("Residência", document.createElement("br"), item.nome.replace("Residência ", ""));
  byId("hero-location").textContent = locationLabel(item);
  byId("hero-features").textContent = summary(item);
  byId("hero-price").textContent = currency.format(item.valor);
  counter.textContent = `${padded(active + 1)} / ${padded(imoveis.length)}`;
  Array.from(slides.children).forEach((photo, i) => photo.classList.toggle("active", i === active));
  Array.from(dots.children).forEach((dot, i) => dot.setAttribute("aria-current", String(i === active)));
  schedule();
}

const previous = () => moveTo(active - 1, true);
const next = () => moveTo(active + 1, true);
document.querySelector(".prev").addEventListener("click", previous);
document.querySelector(".next").addEventListener("click", next);
heroButton.addEventListener("click", () => {
  openDetails(imoveis[active]);
  schedule();
});
play.addEventListener("click", () => {
  playing = !playing;
  schedule();
});
hero.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  if (event.key === "ArrowLeft") previous();
  else next();
});
hero.addEventListener("mouseenter", () => { hover = true; schedule(); });
hero.addEventListener("mouseleave", () => { hover = false; schedule(); });
hero.addEventListener("focusin", () => { focus = true; schedule(); });
hero.addEventListener("focusout", (event) => {
  focus = hero.contains(event.relatedTarget);
  schedule();
});
document.addEventListener("visibilitychange", schedule);
motion.addEventListener("change", (event) => {
  if (event.matches) playing = false;
  schedule();
});
let touchStart;
hero.addEventListener("touchstart", (event) => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
hero.addEventListener("touchend", (event) => {
  if (!touchStart) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchStart.clientX;
  const dy = end.clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  if (dx < 0) next();
  else previous();
}, { passive: true });

const header = byId("topo");
const menu = document.querySelector(".menu");
function setMenu(open) {
  header.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Fechar" : "Menu";
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
byId("nav").querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  if (header.classList.contains("open")) menu.focus();
  setMenu(false);
}));
header.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  setMenu(false);
  menu.focus();
});
const desktop = matchMedia("(min-width: 851px)");
desktop.addEventListener("change", () => setMenu(false));

const updateHeader = () => header.classList.toggle("solid", window.scrollY > 24);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();
byId("privacy-button").addEventListener("click", () => {
  privacy.showModal();
  schedule();
});
[details, privacy].forEach((dialog) => dialog.addEventListener("close", schedule));
byId("year").textContent = new Date().getFullYear();
moveTo(0);
