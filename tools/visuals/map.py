"""Erzeugt src/partials/map-de.html: Deutschlandkarte aus Punkten, Niedersachsen
hervorgehoben, Standort Salzgitter mit Beschriftung. Aufruf: python3 tools/visuals/map.py"""
import json, math, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Umriss aus Natural Earth 1:10 Mio. (gemeinfrei), vereinfacht, bereits in SVG-Koordinaten
UMRISS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "de-umriss.json")))
# Niedersachsen (vereinfacht, ohne Bremen/Hamburg-Feinheiten)
NDS = [(53.62,6.95),(53.75,7.6),(53.88,8.6),(53.6,9.05),(53.45,9.65),(53.42,10.3),(53.3,10.65),(53.05,11.3),(52.85,11.6),(52.55,11.0),(52.25,11.05),(51.95,10.95),(51.62,10.68),(51.42,10.35),(51.52,9.9),(51.38,9.62),(51.7,9.42),(52.02,9.1),(52.25,8.6),(52.5,8.3),(52.38,7.95),(52.2,7.6),(52.32,7.02),(52.62,6.72),(53.2,7.2)]
def inside(poly, lat, lon):
    c = False
    for i in range(len(poly)):
        y1, x1 = poly[i]; y2, x2 = poly[(i + 1) % len(poly)]
        if (y1 > lat) != (y2 > lat) and lon < x1 + (lat - y1) * (x2 - x1) / (y2 - y1):
            c = not c
    return c
W, H = 400, 480
lat0, lat1, lon0, lon1 = 47.2, 55.1, 5.7, 15.2
k = math.cos(math.radians(51))
s = min(W / ((lon1 - lon0) * k), H / (lat1 - lat0))
proj = lambda lat, lon: ((lon - lon0) * k * s, (lat1 - lat) * s)
dots = []
for py in range(0, H, 9):
    for px in range(0, W, 9):
        lon = px / s / k + lon0; lat = lat1 - py / s
        if any(inside(u, px, py) for u in UMRISS):
            dots.append((px, py, inside(NDS, lat, lon)))
sx, sy = proj(52.15, 10.33)
out = ['<svg viewBox="0 0 %d %d" role="img" aria-label="Deutschlandkarte: Standort Salzgitter in Niedersachsen">' % (W, H)]
out.append('<path class="map-umriss" d="' + ''.join('M' + 'L'.join('%g %g' % tuple(q) for q in u) + 'Z' for u in UMRISS) + '"/>')
out.append('<g>' + ''.join('<circle class="map-dot%s" cx="%d" cy="%d" r="%s"/>' % (' map-dot--ns' if n else '', x, y, '2.4' if n else '2') for x, y, n in dots) + '</g>')
out.append('<circle class="map-glow" cx="%.0f" cy="%.0f" r="34"/>' % (sx, sy))
out.append('<circle class="map-ring" cx="%.0f" cy="%.0f" r="10"/>' % (sx, sy))
out.append('<circle class="map-pin" cx="%.0f" cy="%.0f" r="7"/>' % (sx, sy))
bx, by = sx + 18, sy - 30
out.append('<path class="map-tick" d="M%.0f %.0f H%.0f"/>' % (sx + 8, sy, bx))
out.append('<rect class="map-badge" x="%.0f" y="%.0f" width="164" height="58" rx="12"/>' % (bx, by))
out.append('<text class="map-label" x="%.0f" y="%.0f">Salzgitter</text>' % (bx + 14, by + 26))
out.append('<text class="map-sub" x="%.0f" y="%.0f">Niedersachsen</text>' % (bx + 14, by + 45))
out.append('</svg>')
open(os.path.join(ROOT, 'src', 'partials', 'map-de.html'), 'w').write(''.join(out) + '\n')
print(len(dots), 'Punkte, davon Niedersachsen:', sum(1 for d in dots if d[2]))
