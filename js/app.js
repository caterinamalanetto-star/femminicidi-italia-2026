// Carica data.json e costruisce le tre viste (vittime, escluse, metodo)

const MESI = ["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"];

function fmtData(iso){
  if(!iso) return "";
  const [y,m,d] = iso.split("-");
  return `${parseInt(d,10)} ${MESI[parseInt(m,10)-1]} ${y}`;
}

function slugify(nome){
  return nome.toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g,"")
    .replace(/[^a-z0-9]+/g,"-")
    .replace(/(^-|-$)/g,"");
}

let DATA = null;
let currentIndex = 0;

fetch("data.json")
  .then(r => r.json())
  .then(json => {
    DATA = json;
    document.getElementById("footer-date").textContent = fmtData(json.aggiornato_al);
    document.getElementById("counter").textContent = `${json.femminicidi.length} vittime`;
    renderVittime(json.femminicidi);
    renderEscluse(json.escluse);
    renderMetodo(json.metodo);
    setupTabs();
    setupLightbox();
  })
  .catch(err => {
    document.getElementById("grid-vittime").innerHTML =
      `<p style="color:#b9a9a9">Impossibile caricare data.json: ${err}</p>`;
  });

function renderVittime(lista){
  const grid = document.getElementById("grid-vittime");
  grid.innerHTML = "";
  lista.forEach((v, i) => {
    const slug = slugify(v.nome);
    const card = document.createElement("div");
    card.className = "photo-card";
    card.dataset.index = i;

    const img = document.createElement("img");
    img.src = `img/vittime/${slug}.jpg`;
    img.alt = v.nome;
    img.loading = "lazy";
    img.onerror = () => {
      // nessuna foto disponibile: segnaposto
      card.classList.add("placeholder");
      img.remove();
    };

    const label = document.createElement("div");
    label.className = "hover-name";
    label.textContent = v.nome;

    card.appendChild(img);
    card.appendChild(label);
    card.addEventListener("click", () => openLightbox(i));
    grid.appendChild(card);
  });
}

function renderEscluse(lista){
  const tbody = document.querySelector("#table-escluse tbody");
  tbody.innerHTML = "";
  lista.forEach(v => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${v.nome}</td>
      <td>${v.eta ?? "—"}</td>
      <td>${fmtData(v.data)}</td>
      <td>${v.luogo}</td>
      <td class="motivo">${v.motivo}</td>
      <td class="dettaglio">${v.spiegazione}</td>`;
    tbody.appendChild(tr);
  });
}

function renderMetodo(metodo){
  const el = document.getElementById("metodo-content");
  el.innerHTML = `
    <h3>Definizione</h3>
    <p>${metodo.definizione}</p>
    <h3>Fonti</h3>
    <ul>${metodo.fonti.map(f => `<li>${f}</li>`).join("")}</ul>
    <h3>Categorie</h3>
    <ul>${metodo.categorie.map(c => `<li>${c}</li>`).join("")}</ul>
    <h3>Limiti</h3>
    <p>${metodo.limiti}</p>
  `;
}

function setupTabs(){
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });
}

function setupLightbox(){
  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev").addEventListener("click", () => step(-1));
  document.getElementById("lightbox-next").addEventListener("click", () => step(1));
  document.getElementById("lightbox").addEventListener("click", e => {
    if(e.target.id === "lightbox") closeLightbox();
  });
  document.addEventListener("keydown", e => {
    if(!document.getElementById("lightbox").classList.contains("open")) return;
    if(e.key === "Escape") closeLightbox();
    if(e.key === "ArrowLeft") step(-1);
    if(e.key === "ArrowRight") step(1);
  });
}

function openLightbox(i){
  currentIndex = i;
  updateLightbox();
  document.getElementById("lightbox").classList.add("open");
}
function closeLightbox(){
  document.getElementById("lightbox").classList.remove("open");
}
function step(dir){
  const n = DATA.femminicidi.length;
  currentIndex = (currentIndex + dir + n) % n;
  updateLightbox();
}
function updateLightbox(){
  const v = DATA.femminicidi[currentIndex];
  const slug = slugify(v.nome);
  document.getElementById("lightbox-img").src = `img/vittime/${slug}.jpg`;
  document.getElementById("lightbox-img").alt = v.nome;
  document.getElementById("lightbox-name").textContent = v.nome;
  document.getElementById("lightbox-meta").textContent =
    `${v.eta ? v.eta + " anni" : ""} — ${fmtData(v.data)} — ${v.luogo} — ${v.causa}`;
  document.getElementById("lightbox-note").textContent = v.nota;
}
