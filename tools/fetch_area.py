"""Fetch railway map data in cells of about 2 km into public/cells/.

Sources: OpenStreetMap via the Overpass API ((c) OpenStreetMap contributors, ODbL) for track, stations, roads and
the buildings beside the track; GSI Japan tiles for the elevation (the aerial photo is loaded by the game as it runs).

Run:  python tools/fetch_area.py --station 品川 [--km 4]
      python tools/fetch_area.py --lat 35.681 --lon 139.767 --km 4
      python tools/fetch_area.py --cells 1981_6352,1981_6353
Cells already there are not fetched again, unless --refresh is given. The raw downloads are kept in tools/.cache.

A cell holds only what the map has: heights of track and road are worked out by the game over all the cells it
loads together (src/world.ts), so that they meet without a step.
  <i>_<j>.json       track ways, stations, what the track crosses, main roads (positions as latitude, longitude)
  <i>_<j>.dem        int16 little-endian, decimetres, DEM + 1 rows (south to north) of DEM + 1 samples
  <i>_<j>.bld.json   buildings: [height dm, then latitude and longitude from the cell corner in 1e-6 degrees ...]
"""
import argparse, io, json, math, os, time, urllib.parse, urllib.request
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELLS = os.path.join(ROOT, 'public', 'cells')
CACHE = os.path.join(ROOT, 'tools', '.cache')
UA = {'User-Agent': 'open-world-map-baker/1.0'}
HOSTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
CLAT, CLON = 0.018, 0.022  # one cell, about 2 km: the same numbers are in src/cells.ts
DEM = 200  # elevation intervals along a cell side
CORRIDOR = 500  # roads and buildings this close to the track are kept
MLAT = 110920.0

BRIDGE, TUNNEL, EMBANKMENT, CUTTING, VIADUCT, TRAM = 1, 2, 4, 8, 16, 32
LIGHT = 128  # light rail: 64 is taken by the game, for track in a street
# how wide each class of road is drawn when the map does not give its lanes, and which lies on top
ROADS = {'motorway': (9.0, 4), 'trunk': (13.0, 3), 'primary': (12.0, 3), 'secondary': (10.0, 2), 'tertiary': (7.5, 1),
         'residential': (5.0, 0)}
RAILS = '"railway"~"^(rail|light_rail|monorail|tram)$"'


def get(url, data=None):
    for attempt in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, data=data, headers=UA), timeout=200).read()
        except urllib.error.HTTPError as ex:
            if ex.code == 404:
                return None
            print('  retry', ex, flush=True)
        except Exception as ex:  # noqa
            print('  retry', ex, flush=True)
        time.sleep(5 + attempt * 10)
    raise RuntimeError('download failed: ' + url)


REFRESH = False  # ask for the map anew
KEPT = 3600  # seconds: when refreshing, what has just come is still used, so that a failed run carries on


def overpass(name, query):
    path = os.path.join(CACHE, name)
    if os.path.exists(path) and (not REFRESH or time.time() - os.path.getmtime(path) < KEPT):
        return json.load(open(path, encoding='utf-8'))['elements']
    body = urllib.parse.urlencode({'data': query}).encode()
    for attempt in range(8):
        for host in HOSTS:
            try:
                raw = urllib.request.urlopen(urllib.request.Request(host, data=body, headers=UA), timeout=200).read()
                parsed = json.loads(raw)
                if 'remark' in parsed:  # ran out of time or memory: the answer is partial
                    raise RuntimeError(parsed['remark'])
                open(path, 'wb').write(raw)
                time.sleep(2)  # be gentle with the shared server
                return parsed['elements']
            except Exception as ex:  # noqa
                print('  overpass', host.split('/')[2], ex, flush=True)
        time.sleep(10 + attempt * 15)
    raise RuntimeError('Overpass unavailable')


def layer_of(tags, tunnel, bridge):
    """What passes over what: the mapped layer, or 1 for a bridge and -1 for a tunnel that have none."""
    try:
        layer = int(float(str(tags.get('layer', '0')).split(';')[0]))
    except ValueError:
        layer = 0
    if layer == 0:
        layer = 1 if bridge else -1 if tunnel else 0
    return max(-5, min(5, layer))


def outlines(el):
    """The outer rings of a building: a closed way, or a multipolygon's outer ways joined end to end."""
    if el['type'] == 'way':
        return [el.get('geometry', [])]
    parts = [[(g['lat'], g['lon']) for g in m['geometry'] if g] for m in el.get('members', [])
             if m.get('type') == 'way' and m.get('role') != 'inner' and m.get('geometry')]
    rings = []
    while parts:
        ring = parts.pop()
        while ring and ring[0] != ring[-1]:
            for i, q in enumerate(parts):
                if q and ring[-1] in (q[0], q[-1]):
                    ring += (q if q[0] == ring[-1] else q[::-1])[1:]
                    parts.pop(i)
                    break
            else:
                break
        if ring and ring[0] == ring[-1]:
            rings.append([{'lat': a, 'lon': b} for a, b in ring])
    return rings


def locate(name, near):
    """Where the station of that name is. Of several in the country, the one closest to `near`."""
    name = name.strip().removesuffix('駅')
    if not name or len(name) > 30 or any(c in name for c in '"\\/:*?<>|.^$()[]{}+'):
        raise SystemExit('駅名に使えない文字があります')
    print(f'{name}駅を探しています', flush=True)
    found = overpass(f'station_{name}.json', f'[out:json][timeout:180];node["railway"~"^(station|halt|tram_stop)$"]'
                     f'["name"~"^{name}駅?$"](24,122,46,146);out body;')
    if not found:
        raise SystemExit(f'「{name}」という駅が見つかりません')
    far = lambda el: math.hypot(el['lat'] - near[0], (el['lon'] - near[1]) * math.cos(math.radians(near[0])))
    best = min(found, key=far)
    if any(abs(el['lat'] - best['lat']) + abs(el['lon'] - best['lon']) > 0.05 for el in found):
        print('    同じ名前の駅が他にもあるため、今の地図に近い方にします', flush=True)
    return name, round(best['lat'], 4), round(best['lon'], 4)


DLAT, DLON = 0.18, 0.22  # a square of the map page's grid, 10 x 10 cells, as in src/mapsPage.ts


def operators(tags):
    return {o.split('(')[0].strip() for o in tags.get('operator', '').split(';') if o.strip()}


def underground(tags):
    return tags.get('subway') == 'yes' or tags.get('station') == 'subway'


def served(node, ways):
    """
    Whether trains other than underground ones call at a station that is tagged as a subway one, as some on ordinary
    lines are: one of their tracks runs by it, and it says it has trains or it is run by the same company.
    """
    k = math.cos(math.radians(node['lat']))
    for way in ways:
        if node['tags'].get('train') != 'yes' and not operators(node['tags']) & operators(way.get('tags', {})):
            continue
        g = way.get('geometry', [])
        for a, b in zip(g, g[1:]):
            x, y = (node['lon'] - a['lon']) * k, node['lat'] - a['lat']
            dx, dy = (b['lon'] - a['lon']) * k, b['lat'] - a['lat']
            u = max(0, min(1, (x * dx + y * dy) / (dx * dx + dy * dy or 1)))
            if math.hypot(x - dx * u, y - dy * u) * 111320 < 20:
                return True
    return False


def overview(key):
    """The lines and stations of one grid square, for choosing from on the map page."""
    i, j = (int(v) for v in key.split('_'))
    box = f'{i * DLAT:.2f},{j * DLON:.2f},{(i + 1) * DLAT:.2f},{(j + 1) * DLON:.2f}'
    print('線路と駅を取得しています', flush=True)
    els = overpass(f'view_{key}.json', f'[out:json][timeout:180];(way["railway"~"^(rail|light_rail|monorail|tram)$"][!"service"]({box});'
                   f'node["railway"~"^(station|halt|tram_stop)$"]({box}););out body geom;')
    lines, names, stations = [], [], []
    ways = [el for el in els if el['type'] == 'way']
    used = {}
    for el in els:
        for n in el.get('nodes', []):
            used[n] = used.get(n, 0) + 1
    # ordinary stations first: one tagged as a subway one stands for a name only where there is no other
    for el in sorted(els, key=lambda el: underground(el.get('tags', {}))):
        t = el.get('tags', {})
        if el['type'] == 'way':
            p = [(n, round(g['lat'], 5), round(g['lon'], 5)) for n, g in zip(el['nodes'], el.get('geometry', [])) if g]
            kept = p[:1]
            for q in p[1:-1]:  # points closer than some 30 m add nothing at this size, unless lines meet there
                if used[q[0]] > 1 or abs(q[1] - kept[-1][1]) + abs(q[2] - kept[-1][2]) > 0.0003:
                    kept.append(q)
            lines.append([v for q in kept + p[-1:] for v in q[1:]])
            names.append(t.get('name', ''))
            continue
        name = (t.get('name') or '').removesuffix('駅')
        if not name or underground(t) and not served(el, ways):
            continue
        if not any(n == name and abs(a - el['lat']) + abs(o - el['lon']) < 0.01 for n, a, o in stations):
            stations.append([name, round(el['lat'], 5), round(el['lon'], 5)])
    folder = os.path.join(ROOT, 'public', 'overview')
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, f'{key}.json'), 'w', encoding='utf-8') as f:
        json.dump({'lines': lines, 'names': names, 'stations': stations}, f, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(folder, 'index.json'), 'w') as f:
        json.dump(sorted(n[:-5] for n in os.listdir(folder) if n != 'index.json'), f)
    print(f'完了: 線路 {len(lines)} 本、駅 {len(stations)}', flush=True)


def mlon(lat):
    return 111320.0 * math.cos(math.radians(lat))


def cell_of(lat, lon):
    return math.floor(lat / CLAT), math.floor(lon / CLON)


def cells_in(lat0, lon0, lat1, lon1):
    a, b = cell_of(lat0, lon0), cell_of(lat1, lon1)
    return [(i, j) for i in range(a[0], b[0] + 1) for j in range(a[1], b[1] + 1)]


def around(lat, lon, km):
    """The cells of a square of that side."""
    dlat, dlon = km * 500 / MLAT, km * 500 / mlon(lat)
    return cells_in(lat - dlat, lon - dlon, lat + dlat, lon + dlon)


def touched(geometry, wanted):
    """The wanted cells a line runs through."""
    found = set()
    for p, q in zip(geometry, geometry[1:] or geometry):
        for c in cells_in(min(p['lat'], q['lat']), min(p['lon'], q['lon']), max(p['lat'], q['lat']), max(p['lon'], q['lon'])):
            if c in wanted:
                found.add(c)
    return found


def flat(geometry):
    return [round(v, 6) for g in geometry for v in (g['lat'], g['lon'])]


_tiles = {}


def heights(layer, z, tx, ty):
    path = os.path.join(CACHE, f'{layer}_{z}_{tx}_{ty}.png')
    if path not in _tiles:
        if not os.path.exists(path):
            raw = get(f'https://cyberjapandata.gsi.go.jp/xyz/{layer}/{z}/{tx}/{ty}.png')
            open(path, 'wb').write(raw or b'')
        if not os.path.getsize(path):
            h = np.full((256, 256), np.nan)  # all sea, or not surveyed
        else:
            rgb = np.asarray(Image.open(path).convert('RGB'), np.int64)
            v = rgb[..., 0] * 65536 + rgb[..., 1] * 256 + rgb[..., 2]
            h = np.where(v < 2 ** 23, v * 0.01, (v - 2 ** 24) * 0.01)
            h[v == 2 ** 23] = np.nan
        _tiles[path] = h
    return _tiles[path]


def elevation(cell):
    """The ground of a cell, from the 5 m survey; where it has none, the 10 m one a zoom level up."""
    Z = 15
    i, j = cell
    lats = np.radians((i + np.arange(DEM + 1) / DEM) * CLAT)
    lons = (j + np.arange(DEM + 1) / DEM) * CLON
    px = (lons + 180) / 360 * 2 ** Z * 256 - 0.5
    py = (1 - np.arcsinh(np.tan(lats)) / math.pi) / 2 * 2 ** Z * 256 - 0.5
    tx0, tx1 = int(px.min() // 256), int((px.max() + 1) // 256)
    ty0, ty1 = int(py.min() // 256), int((py.max() + 1) // 256)
    mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            h = heights('dem5a_png', Z, tx, ty)
            if np.isnan(h).any():
                up = heights('dem_png', Z - 1, tx // 2, ty // 2)
                coarse = up[(ty % 2) * 128:(ty % 2 + 1) * 128, (tx % 2) * 128:(tx % 2 + 1) * 128].repeat(2, 0).repeat(2, 1)
                h = np.where(np.isnan(h), coarse, h)
            mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = np.nan_to_num(h)
    px, py = px - tx0 * 256, py - ty0 * 256
    ix, iy = px.astype(int), py.astype(int)
    fx, fy = px - ix, (py - iy)[:, None]
    top = mosaic[iy][:, ix] * (1 - fx) + mosaic[iy][:, ix + 1] * fx
    bottom = mosaic[iy + 1][:, ix] * (1 - fx) + mosaic[iy + 1][:, ix + 1] * fx
    return np.round((top * (1 - fy) + bottom * fy) * 10).astype('<i2')


def one_way(tags):
    """1 where a road may only be driven along its points, -1 only against them, 0 either way."""
    value = tags.get('oneway')
    if value == '-1':
        return -1
    if value in ('yes', '1', 'true'):
        return 1
    return int(value != 'no' and (tags.get('highway') == 'motorway' or tags.get('junction') == 'roundabout'))


def add_oneway():
    """Give the roads of cells saved without it their one-way direction, from what was cached or else asked again."""
    tags = {}
    for name in os.listdir(CACHE):
        if name.startswith(('c_road', 'oneway_')):
            with open(os.path.join(CACHE, name), encoding='utf-8') as f:
                tags.update((el['id'], el.get('tags', {})) for el in json.load(f)['elements'])
    cells = {}
    for name in os.listdir(CELLS):
        if name.endswith('.json') and not name.endswith('.bld.json') and name != 'index.json':
            with open(os.path.join(CELLS, name), encoding='utf-8') as f:
                data = json.load(f)
            if any('o' not in way for way in data['roads']):
                cells[name] = data
    missing = sorted({way['id'] for data in cells.values() for way in data['roads']} - tags.keys())
    for i in range(0, len(missing), 2000):
        part = missing[i:i + 2000]
        found = overpass(f'oneway_{part[0]}_{len(part)}.json', f'[out:json][timeout:180];way(id:{",".join(map(str, part))});out tags;')
        tags.update((el['id'], el.get('tags', {})) for el in found)
    for name, data in cells.items():
        for way in data['roads']:
            way['o'] = one_way(tags.get(way['id'], {}))
        with open(os.path.join(CELLS, name), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print(f'完了: {len(cells)} マス（地図に無かった道路 {len(missing)} 本を問い合わせ）', flush=True)


def bake(wanted, rail, cross, road, house):
    """Sort what was downloaded into the wanted cells and write them."""
    out = {c: {'rail': {}, 'stations': [], 'cross': {}, 'roads': {}, 'houses': {}} for c in wanted}
    spot = {el['id']: (el['lat'], el['lon']) for el in rail if el['type'] == 'node'}
    for el in rail:
        t = el.get('tags', {})
        if el['type'] == 'way':
            ids = [n for n in el['nodes'] if n in spot]
            geometry = [{'lat': spot[n][0], 'lon': spot[n][1]} for n in ids]
            tunnel = t.get('tunnel', 'no') not in ('no', 'building_passage')
            bridge = t.get('bridge', 'no') != 'no'
            level = layer_of(t, tunnel, bridge)
            if t.get('railway') == 'tram' and not bridge:
                level = min(0, level)  # a tram is not up in the air without a bridge, whatever its layer says
            flags = bridge * BRIDGE | tunnel * TUNNEL | (t.get('embankment', 'no') != 'no') * EMBANKMENT | (t.get('cutting', 'no') != 'no') * CUTTING
            flags |= (t.get('bridge') == 'viaduct') * VIADUCT | (t.get('railway') == 'tram') * TRAM | (t.get('railway') == 'light_rail') * LIGHT
            # yards, sidings and crossovers are kept: they are what connects the lines
            record = {'id': el['id'], 'l': level, 'f': flags, 'k': 0 if t.get('service') else 1, 'name': t.get('name', ''), 'n': ids, 'p': flat(geometry)}
            for c in touched(geometry, wanted):
                out[c]['rail'][el['id']] = record
        elif t.get('railway') in ('station', 'halt', 'stop', 'tram_stop'):
            name = (t.get('name') or '').removesuffix('駅')
            c = cell_of(el['lat'], el['lon'])
            if name and c in out and t.get('subway') != 'yes' and t.get('station') != 'subway':
                out[c]['stations'].append([name, round(el['lat'], 6), round(el['lon'], 6), 1 if t['railway'] in ('stop', 'tram_stop') else 0])
    for el in cross:
        t, geometry = el.get('tags', {}), el.get('geometry', [])
        if len(geometry) < 2:
            continue
        water = 'waterway' in t
        record = {'id': el['id'], 'l': 0 if water else layer_of(t, False, t.get('bridge', 'no') != 'no'), 'w': int(water),
                  's': int(t.get('highway') in ('trunk', 'primary', 'secondary', 'tertiary')), 'p': flat(geometry)}
        for c in touched(geometry, wanted):
            out[c]['cross'][el['id']] = record
    for el in road:
        t, geometry = el.get('tags', {}), el.get('geometry', [])
        kind = t.get('highway', '').removesuffix('_link')
        if len(geometry) < 2 or kind not in ROADS:
            continue
        width, rank = ROADS[kind]
        if t['highway'].endswith('_link'):
            width = 5.5
        elif t.get('oneway') == 'yes':
            width = min(width, 9.0)
        try:
            width = max(3.5, min(24.0, int(t['lanes']) * 3.0 + 1.0))
        except (KeyError, ValueError):
            pass
        bridge = t.get('bridge', 'no') != 'no'
        record = {'id': el['id'], 'w': width, 'r': rank, 'u': 6 * max(1, min(3, layer_of(t, False, True))) if bridge else 0,
                  'o': one_way(t), 'n': el['nodes'], 'p': flat(geometry)}
        for c in touched(geometry, wanted):
            out[c]['roads'][el['id']] = record
    for el in house:
        t = el.get('tags', {})
        if t.get('building') in ('roof', 'carport') or str(t.get('layer', '0')).startswith('-'):
            continue
        for number, ring in enumerate(outlines(el)):
            if len(ring) < 4:
                continue
            c = cell_of(ring[0]['lat'], ring[0]['lon'])
            if c not in out:
                continue
            m = mlon(ring[0]['lat'])
            pts = [((g['lon'] - ring[0]['lon']) * m, (ring[0]['lat'] - g['lat']) * MLAT, g) for g in ring[:-1]]
            area = sum(pts[k][0] * pts[(k + 1) % len(pts)][1] - pts[(k + 1) % len(pts)][0] * pts[k][1] for k in range(len(pts))) / 2
            if abs(area) < 25:
                continue
            if area < 0:
                pts.reverse()  # one winding for all, so that walls face outwards
            try:
                h = float(t['height'].replace('m', '')) if 'height' in t else float(t['building:levels']) * 3.3 + 1.5
            except (KeyError, ValueError):
                r = (el['id'] * 2654435761 % 1000) / 1000  # steady guess from the id
                h = 6 + r * (6 if abs(area) < 150 else 14 if abs(area) < 800 else 20)
            out[c]['houses'][el['type'], el['id'], number] = [round(min(h, 300) * 10)] + [
                v for _, _, g in pts for v in (round((g['lat'] - c[0] * CLAT) * 1e6), round((g['lon'] - c[1] * CLON) * 1e6))]

    os.makedirs(CELLS, exist_ok=True)
    for c, data in out.items():
        key = f'{c[0]}_{c[1]}'
        path = os.path.join(CELLS, key)
        elevation(c).tofile(path + '.dem')
        with open(path + '.bld.json', 'w') as f:
            json.dump(list(data['houses'].values()), f, separators=(',', ':'))
        # written last: a cell with this file is complete
        with open(path + '.json', 'w', encoding='utf-8') as f:
            json.dump({'rail': list(data['rail'].values()), 'stations': data['stations'], 'cross': list(data['cross'].values()),
                       'roads': list(data['roads'].values())}, f, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(CELLS, 'index.json'), 'w') as f:
        json.dump(sorted(n[:-5] for n in os.listdir(CELLS) if n.endswith('.json') and not n.endswith('.bld.json') and n != 'index.json'), f)


def chunks(box, step):
    """The box cut into pieces no more than `step` cells on a side, as Overpass boxes."""
    i0, j0, i1, j1 = box
    for i in range(i0, i1 + 1, step):
        for j in range(j0, j1 + 1, step):
            yield (i * CLAT, j * CLON, min(i + step, i1 + 1) * CLAT, min(j + step, j1 + 1) * CLON)


def fetch(wanted):
    """Download the cells that are not there yet, or all of them when refreshing: none is touched until all has come."""
    wanted = {c for c in wanted if REFRESH or not os.path.exists(os.path.join(CELLS, f'{c[0]}_{c[1]}.json'))}
    if not wanted:
        print('完了: 取得済みです', flush=True)
        return
    print(f'{len(wanted)} マスを取得します', flush=True)
    rows, cols = [c[0] for c in wanted], [c[1] for c in wanted]
    box = (min(rows), min(cols), max(rows), max(cols))
    name = lambda b: '_'.join(f'{v:.3f}' for v in b)
    text = lambda b: ','.join(f'{v:.5f}' for v in b)
    inside = lambda b: any(b[0] - 1e-9 <= (i + 0.5) * CLAT <= b[2] and b[1] - 1e-9 <= (j + 0.5) * CLON <= b[3] for i, j in wanted)
    rail, cross, road, house = [], [], [], []

    def gather(label, step, prefix, query, into):
        parts = [b for b in chunks(box, step) if inside(b)]
        for n, b in enumerate(parts):
            found = overpass(f'{prefix}_{name(b)}.json', query(b))
            print(f'    {label} {n + 1}/{len(parts)}', flush=True)
            into += found

    head = '[out:json][timeout:180][maxsize:536870912];'
    gather('線路と駅', 5, 'c_rail', lambda b: f'{head}(way[{RAILS}]({text(b)});node["railway"~"^(station|halt|stop|tram_stop)$"]({text(b)}););out body;>;out skel qt;', rail)
    gather('交わる道路と川', 3, 'c_cross', lambda b: f'{head}way[{RAILS}]({text(b)})->.r;(way(around.r:5)["highway"]["tunnel"!="yes"];'
           f'way(around.r:5)["waterway"~"^(river|canal|stream)$"]["tunnel"!~"."];);out tags geom;', cross)
    # track just outside a piece still has its roads and buildings reaching in
    wide = lambda b: text((b[0] - CORRIDOR / MLAT, b[1] - CORRIDOR / mlon(b[0]), b[2] + CORRIDOR / MLAT, b[3] + CORRIDOR / mlon(b[0])))
    near = lambda b: f'{head}way[{RAILS}]["tunnel"!="yes"]({wide(b)})->.r;'
    gather('道路', 2, 'c_road', lambda b: near(b) + f'way(around.r:{CORRIDOR})["highway"~"^({"|".join(ROADS)})(_link)?$"]["tunnel"!~"."]({text(b)});out body geom;', road)
    gather('建物', 1, 'c_bld', lambda b: near(b) + f'(way(around.r:{CORRIDOR})["building"]({text(b)});'
           f'relation(around.r:{CORRIDOR})["building"]["type"="multipolygon"]({text(b)}););out body geom;', house)
    print('標高（国土地理院）とまとめ', flush=True)
    bake(wanted, rail, cross, road, house)
    print(f'完了: {len(wanted)} マス', flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cells', help='cells to fetch, as I_J,I_J,...')
    ap.add_argument('--refresh', action='store_true', help='fetch again the cells that are there already')
    ap.add_argument('--overview', metavar='I_J', help='only the lines and stations of one square of the map page')
    ap.add_argument('--oneway', action='store_true', help='add one-way directions to cells fetched before they were kept')
    ap.add_argument('--station', help='the cells around this station')
    ap.add_argument('--near', default='35.681,139.767', help='lat,lon: which station is meant when several share the name')
    ap.add_argument('--lat', type=float)
    ap.add_argument('--lon', type=float)
    ap.add_argument('--km', type=float, default=4.0, help='side of the square wanted')
    args = ap.parse_args()
    os.makedirs(CACHE, exist_ok=True)
    global REFRESH
    REFRESH = args.refresh
    if args.oneway:
        return add_oneway()
    if args.overview:
        return overview(args.overview)
    if args.cells:
        return fetch({tuple(int(v) for v in c.split('_')) for c in args.cells.split(',')})
    if args.station:
        _, args.lat, args.lon = locate(args.station, [float(v) for v in args.near.split(',')])
    if args.lat is None or args.lon is None:
        ap.error('--cells、--station、--lat と --lon のどれかを指定してください')
    fetch(set(around(args.lat, args.lon, args.km)))


if __name__ == '__main__':
    main()
