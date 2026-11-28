"""Genera data/mappa.json: contorni delle regioni italiane (da un topojson di
openpolis/geojson-italy, semplificato con Douglas-Peucker e proiettato con una
proiezione equirettangolare con correzione del coseno, sufficiente per una
mappa editoriale di piccolo formato) e i punti di ogni caso (confermato o
escluso), geocodificati sul comune tramite il dataset di opendatasicilia/comuni-italiani.

Uso: python3 data/build_map.py
Richiede in locale (non versionati, vanno riscaricati se mancano):
  /tmp/geojson-italy/topojson/limits_IT_regions.topo.json
  /tmp/comuni-italiani/dati/comuni.csv
  /tmp/comuni-italiani/dati/coordinate.csv
"""
import json, csv, re, unicodedata, math

TOPO_PATH = "/tmp/geojson-italy/topojson/limits_IT_regions.topo.json"
COMUNI_CSV = "/tmp/comuni-italiani/dati/comuni.csv"
COORD_CSV = "/tmp/comuni-italiani/dati/coordinate.csv"
OUT_PATH = "data/mappa.json"
DATA_JSON = "data/femminicidi.json"

# ---------- proiezione ----------
LON0, LAT0 = 12.5, 42.0
K = 68.0  # scala: gradi -> unita SVG

def project(lon, lat):
    x = (lon - LON0) * math.cos(math.radians(LAT0)) * K
    y = (LAT0 - lat) * K
    return x, y

# ---------- topojson: decodifica archi ----------
def decode_topojson(path):
    topo = json.load(open(path))
    scale = topo["transform"]["scale"]
    translate = topo["transform"]["translate"]

    def decode_arc(arc):
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx
            y += dy
            pts.append((x * scale[0] + translate[0], y * scale[1] + translate[1]))
        return pts

    arcs = [decode_arc(a) for a in topo["arcs"]]

    def arc_coords(i):
        return arcs[i] if i >= 0 else list(reversed(arcs[-i - 1]))

    def ring_coords(ring_arc_indices):
        coords = []
        for idx in ring_arc_indices:
            c = arc_coords(idx)
            if coords and coords[-1] == c[0]:
                coords.extend(c[1:])
            else:
                coords.extend(c)
        return coords

    regions = []
    for geom in topo["objects"]["regions"]["geometries"]:
        name = geom["properties"]["reg_name"]
        rings = []
        if geom["type"] == "Polygon":
            rings = [ring_coords(r) for r in geom["arcs"]]
        elif geom["type"] == "MultiPolygon":
            for poly in geom["arcs"]:
                for r in poly:
                    rings.append(ring_coords(r))
        regions.append({"name": name, "rings": rings})
    return regions

# ---------- semplificazione Douglas-Peucker ----------
def dp_simplify(points, epsilon):
    if len(points) < 3:
        return points
    def perp_dist(p, a, b):
        (x, y), (ax, ay), (bx, by) = p, a, b
        dx, dy = bx - ax, by - ay
        if dx == 0 and dy == 0:
            return math.hypot(x - ax, y - ay)
        t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)
        px, py = ax + t * dx, ay + t * dy
        return math.hypot(x - px, y - py)
    dmax, index = 0, 0
    for i in range(1, len(points) - 1):
        d = perp_dist(points[i], points[0], points[-1])
        if d > dmax:
            dmax, index = d, i
    if dmax > epsilon:
        left = dp_simplify(points[: index + 1], epsilon)
        right = dp_simplify(points[index:], epsilon)
        return left[:-1] + right
    return [points[0], points[-1]]

def main():
    regions = decode_topojson(TOPO_PATH)
    EPS = 0.004  # gradi: abbastanza per una mappa piccola, profilo costiero leggibile
    region_paths = []
    allx, ally = [], []
    for reg in regions:
        ring_ds = []
        for ring in reg["rings"]:
            simplified = dp_simplify(ring, EPS)
            proj = [project(lon, lat) for lon, lat in simplified]
            for x, y in proj:
                allx.append(x); ally.append(y)
            d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in proj) + "Z"
            ring_ds.append(d)
        region_paths.append({"name": reg["name"], "d": " ".join(ring_ds)})

    pad = 10
    minx, maxx, miny, maxy = min(allx) - pad, max(allx) + pad, min(ally) - pad, max(ally) + pad
    view = {"minx": round(minx, 1), "miny": round(miny, 1), "w": round(maxx - minx, 1), "h": round(maxy - miny, 1)}

    # ---------- geocodifica comuni ----------
    def strip_accents(s):
        return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    def norm(s):
        return strip_accents(s).lower().strip()

    comuni = list(csv.DictReader(open(COMUNI_CSV, encoding="utf-8")))
    coords = {row["pro_com_t"]: (float(row["lat"]), float(row["long"])) for row in csv.DictReader(open(COORD_CSV, encoding="utf-8"))}

    by_name_prov, by_name = {}, {}
    for row in comuni:
        k1 = (norm(row["comune"]), row["sigla"].upper())
        by_name_prov[k1] = row
        by_name.setdefault(norm(row["comune"]), []).append(row)

    # correzioni manuali: frazioni/localita non presenti come comuni a se stanti
    MANUAL = {
        ("caselle", "TO"): ("Caselle Torinese", "TO"),
        ("piobesi", "TO"): ("Piobesi Torinese", "TO"),
        ("pelos", "BL"): ("San Vito di Cadore", "BL"),
        ("marina palmense", "FM"): ("Fermo", "FM"),
        ("lido di camaiore", "LU"): ("Camaiore", "LU"),
        ("marola", "RE"): ("Carpineti", "RE"),
        ("solanas", "CA"): ("Sinnai", "CA"),
        ("villatora di saonara", "PD"): ("Saonara", "PD"),
    }

    def parse_luogo(luogo):
        m = re.match(r"^(.*?)\s*\(([A-Z]{2})\)\s*$", luogo)
        if m:
            return m.group(1).strip(), m.group(2).upper()
        return luogo.strip(), None

    def geocode(luogo):
        comune_raw, prov = parse_luogo(luogo)
        comune_first = re.split(r"\s*/\s*", comune_raw)[0]
        comune_clean = re.sub(r"\s*\([^)]*\)\s*$", "", comune_first).strip()
        key = (norm(comune_clean), prov)
        if key in MANUAL:
            name, prov = MANUAL[key]
            comune_clean = name
        row = by_name_prov.get((norm(comune_clean), prov)) if prov else None
        if row is None:
            cands = by_name.get(norm(comune_clean))
            if cands and len(cands) == 1:
                row = cands[0]
            elif cands and prov:
                row = next((c for c in cands if c["sigla"].upper() == prov), None)
        if row is None:
            return None
        lat, lon = coords.get(row["pro_com_t"].lstrip("0") or "0", (None, None))
        if lat is None:
            # pro_com_t in coordinate.csv non ha zero iniziali
            lat, lon = coords.get(str(int(row["pro_com_t"])), (None, None))
        if lat is None:
            return None
        return {"comune": row["comune"], "provincia": row["sigla"], "lat": lat, "lon": lon}

    d = json.load(open(DATA_JSON))
    points = []
    unresolved = []
    seen_xy = {}
    for stato, lista in (("confermato", d["femminicidi"]), ("escluso", d["escluse"])):
        for v in lista:
            geo = geocode(v["luogo"])
            if geo is None:
                unresolved.append((stato, v["nome"], v["luogo"]))
                continue
            x, y = project(geo["lon"], geo["lat"])
            key = (round(x, 1), round(y, 1))
            n = seen_xy.get(key, 0)
            seen_xy[key] = n + 1
            if n:
                ang = n * 2.4
                r = 2.0 + 0.9 * n
                x += r * math.cos(ang)
                y += r * math.sin(ang)
            points.append({
                "nome": v["nome"], "stato": stato,
                "categoria": v.get("categoria"),
                "comune": geo["comune"], "provincia": geo["provincia"],
                "data": v["data"], "x": round(x, 2), "y": round(y, 2)
            })

    print(f"punti geocodificati: {len(points)}, non risolti: {len(unresolved)}")
    for u in unresolved:
        print("  NON RISOLTO:", u)

    out = {"view": view, "regioni": region_paths, "punti": points}
    json.dump(out, open(OUT_PATH, "w", encoding="utf-8"), ensure_ascii=False)
    print("scritto", OUT_PATH, "dimensione KB:", round(len(json.dumps(out)) / 1024, 1))

if __name__ == "__main__":
    main()
