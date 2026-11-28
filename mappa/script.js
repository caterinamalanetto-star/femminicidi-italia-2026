(function () {
  var R = window.Radar || {};

  function fmtData(iso) {
    var d = new Date(iso + "T00:00:00");
    var mesi = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
    return d.getDate() + " " + mesi[d.getMonth()];
  }

  fetch("../data/mappa.json")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var view = d.view;
      var svg = document.getElementById("map-svg");
      svg.setAttribute("viewBox", view.minx + " " + view.miny + " " + view.w + " " + view.h);

      var gRegioni = document.getElementById("map-regioni");
      var gPunti = document.getElementById("map-punti");
      var ns = "http://www.w3.org/2000/svg";

      d.regioni.forEach(function (reg) {
        var path = document.createElementNS(ns, "path");
        path.setAttribute("d", reg.d);
        path.setAttribute("class", "m-regione");
        path.setAttribute("data-nome", reg.name);
        gRegioni.appendChild(path);
      });

      // rilievo decrescente di raggio in base alla densita' cosi' i pallini non si strozzano troppo
      var R_CONF = 2.6, R_ESC = 1.9;

      var tooltip = document.getElementById("tooltip");
      var wrap = document.querySelector(".m-map-wrap");

      function showTooltip(p, evt) {
        var statoLabel = p.stato === "confermato" ? "Caso accertato" : "Caso escluso";
        var statoClass = p.stato === "confermato" ? "m-tooltip__stato--conf" : "m-tooltip__stato--esc";
        tooltip.innerHTML =
          "<strong>" + p.nome + "</strong>" +
          "<span class=\"m-tooltip__meta\">" + p.comune + " (" + p.provincia + ") — " + fmtData(p.data) + "</span>" +
          "<span class=\"m-tooltip__stato " + statoClass + "\">" + statoLabel + "</span>";
        tooltip.hidden = false;
        positionTooltip(evt);
        svg.classList.add("is-hover");
      }

      function positionTooltip(evt) {
        var rect = wrap.getBoundingClientRect();
        var x, y;
        if (evt.touches && evt.touches[0]) {
          x = evt.touches[0].clientX; y = evt.touches[0].clientY;
        } else {
          x = evt.clientX; y = evt.clientY;
        }
        tooltip.style.left = (x - rect.left) + "px";
        tooltip.style.top = (y - rect.top) + "px";
      }

      function hideTooltip() {
        tooltip.hidden = true;
        svg.classList.remove("is-hover");
        var active = svg.querySelector(".m-punto.is-active");
        if (active) active.classList.remove("is-active");
      }

      // ordina: esclusi prima (sotto), confermati sopra, cosi' il dato da notare non resta coperto
      var punti = d.punti.slice().sort(function (a, b) {
        if (a.stato === b.stato) return 0;
        return a.stato === "confermato" ? 1 : -1;
      });

      punti.forEach(function (p) {
        var c = document.createElementNS(ns, "circle");
        c.setAttribute("cx", p.x);
        c.setAttribute("cy", p.y);
        c.setAttribute("r", p.stato === "confermato" ? R_CONF : R_ESC);
        c.setAttribute("class", "m-punto " + (p.stato === "confermato" ? "m-punto--conf" : "m-punto--esc"));
        c.setAttribute("tabindex", "0");
        c.setAttribute("role", "img");
        c.setAttribute("aria-label", p.nome + ", " + p.comune + ", " + (p.stato === "confermato" ? "caso accertato" : "caso escluso"));
        c.addEventListener("mouseenter", function (evt) {
          c.classList.add("is-active");
          showTooltip(p, evt);
        });
        c.addEventListener("mousemove", positionTooltip);
        c.addEventListener("mouseleave", hideTooltip);
        c.addEventListener("focus", function (evt) {
          c.classList.add("is-active");
          var rect = c.getBoundingClientRect();
          showTooltip(p, { clientX: rect.left + rect.width / 2, clientY: rect.top });
        });
        c.addEventListener("blur", hideTooltip);
        c.addEventListener("touchstart", function (evt) {
          c.classList.add("is-active");
          showTooltip(p, evt);
        }, { passive: true });
        gPunti.appendChild(c);
      });

      document.addEventListener("pointerdown", function (evt) {
        if (!svg.contains(evt.target)) hideTooltip();
      });

      if (R.onFirstView) {
        var mapWrap = document.querySelector(".m-map-wrap");
        gPunti.style.opacity = 0;
        R.onFirstView(mapWrap, function () {
          gPunti.style.transition = "opacity .6s ease";
          requestAnimationFrame(function () { gPunti.style.opacity = 1; });
        });
      }
    });
})();
