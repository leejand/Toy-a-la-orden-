"""
Corta a Boxy (public/brand/boxy/principal.webp) en capas para animarlo:
cuerpo, brazo izquierdo, brazo derecho, pierna izquierda y pierna derecha.

Cada capa es un PNG/WebP del mismo tamaño que el original (600×753), así se apilan
sin cálculos y cada parte gira sobre su articulación (ver PIVOTS en boxy-rig.tsx).

Uso:  python scripts/boxy-rig.py [--preview carpeta]
Requiere solo Pillow.
"""

import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'public/brand/boxy/principal.webp'
OUT = ROOT / 'public/brand/boxy/rig'

W, H = 600, 753

# Borde inferior de la caja (frente amarillo): de (215,474) a (460,446)
def edge_y(x: float) -> float:
    return 474 + (x - 215) * (446 - 474) / (460 - 215)

LEFT_ARM = [(52, 380), (78, 352), (120, 338), (165, 342), (200, 352), (214, 380), (214, 420), (228, 455), (229, 548), (150, 560), (95, 548), (58, 495), (48, 430)]
# Corte del brazo derecho: justo afuera del contorno negro del cuerpo (que es inclinado)
def rarm_cut(y: float) -> float:
    return 497 - (y - 300) * 25 / 120

RIGHT_ARM = [(508, 250), (600, 250), (600, 438), (rarm_cut(438), 438), (rarm_cut(300), 300), (504, 280)]
# Zona de la cara lateral (naranja) que tapa el brazo izquierdo: se rellena en el cuerpo
FACE_FILL = [(90, 340), (232, 340), (234, 476), (212, 476), (150, 410), (92, 362)]
# División entre piernas (arriba / zapatos)
def is_left_leg(x: int, y: int) -> bool:
    return x < (322 if y < 550 else 300)


def poly_mask(points) -> Image.Image:
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return m


def is_orange(px) -> bool:
    r, g, b, a = px
    return a > 200 and r > 200 and g > 110 and b < 90


def main():
    src = Image.open(SRC).convert('RGBA')
    assert src.size == (W, H), src.size
    sp = src.load()

    larm_poly = poly_mask(LEFT_ARM).load()
    rarm_poly = poly_mask(RIGHT_ARM).load()
    face_poly = poly_mask(FACE_FILL).load()

    part = {}  # (x,y) -> 'larm' | 'rarm' | 'lleg' | 'rleg'
    for y in range(H):
        for x in range(W):
            if sp[x, y][3] == 0:
                continue
            if larm_poly[x, y] and not is_orange(sp[x, y]):
                part[x, y] = 'larm'
            elif rarm_poly[x, y]:
                part[x, y] = 'rarm'
            elif y > edge_y(x) + 4 and not larm_poly[x, y]:
                part[x, y] = 'lleg' if is_left_leg(x, y) else 'rleg'

    # Limpieza: cada extremidad se queda con su pieza principal; los fragmentos sueltos
    # pasan a la parte con la que más se tocan
    for name in ('larm', 'rarm', 'lleg', 'rleg'):
        pixels = {k for k, v in part.items() if v == name}
        comps = []
        while pixels:
            start = pixels.pop()
            comp = [start]
            q = deque([start])
            while q:
                x, y = q.popleft()
                for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if n in pixels:
                        pixels.remove(n)
                        comp.append(n)
                        q.append(n)
            comps.append(comp)
        comps.sort(key=len, reverse=True)
        for comp in comps[1:]:
            votes = {}
            cs = set(comp)
            for x, y in comp:
                for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if n not in cs and 0 <= n[0] < W and 0 <= n[1] < H and sp[n][3] > 0:
                        k = part.get(n, 'body')
                        votes[k] = votes.get(k, 0) + 1
            dest = max(votes, key=votes.get) if votes else 'body'
            for k in comp:
                if dest == 'body':
                    part.pop(k, None)
                else:
                    part[k] = dest

    layers = {name: Image.new('RGBA', (W, H), (0, 0, 0, 0)) for name in ('body', 'larm', 'rarm', 'lleg', 'rleg')}
    lp = {k: v.load() for k, v in layers.items()}
    for y in range(H):
        for x in range(W):
            px = sp[x, y]
            if px[3] == 0:
                continue
            lp[part.get((x, y), 'body')][x, y] = px

    # ── Cuerpo: rellena (color plano de la cara lateral) lo que tapaba el brazo izquierdo ──
    body = lp['body']
    face_color = sp[198, 430]
    for y in range(H):
        for x in range(W):
            if face_poly[x, y] and body[x, y][3] < 255:
                body[x, y] = face_color
    # Contorno de la cara lateral (lo tapaba el brazo)
    ImageDraw.Draw(layers['body']).line([(93, 352), (150, 412), (213, 474)], fill=(17, 17, 17, 255), width=7, joint='curve')

    # ── Piernas: prolonga el palito hacia arriba (queda escondido detrás del cuerpo) ──
    for name, x0, x1 in (('lleg', 228, 322), ('rleg', 322, 470)):
        leg = lp[name]
        for x in range(x0, x1):
            ey = int(edge_y(x))
            sample = leg[x, ey + 10]
            if sample[3] == 0:
                continue
            for y in range(ey - 30, ey + 10):
                if leg[x, y][3] == 0:
                    leg[x, y] = sample

    # ── Brazo derecho: prolonga la manga hacia la izquierda (detrás del cuerpo) ──
    rarm = lp['rarm']
    for y in range(300, 438):
        cut = int(rarm_cut(y))
        sample = rarm[cut + 6, y]
        if sample[3] == 0:
            continue
        for x in range(cut - 30, cut + 6):
            if rarm[x, y][3] == 0:
                rarm[x, y] = sample

    OUT.mkdir(parents=True, exist_ok=True)
    for name, img in layers.items():
        img.save(OUT / f'{name}.webp', quality=90, method=6)
    print('Capas guardadas en', OUT)

    if '--preview' in sys.argv:
        prev = Path(sys.argv[sys.argv.index('--preview') + 1])
        prev.mkdir(parents=True, exist_ok=True)
        tints = {'larm': (255, 0, 0), 'rarm': (0, 160, 0), 'lleg': (0, 0, 255), 'rleg': (200, 0, 200)}
        sheet = Image.new('RGBA', (W * 4, H), (200, 200, 200, 255))
        # 1) partes coloreadas
        a = Image.new('RGBA', (W, H), (200, 200, 200, 255))
        a.alpha_composite(layers['body'])
        for name, c in tints.items():
            tint = Image.new('RGBA', (W, H), c + (255,))
            mask = layers[name].getchannel('A').point(lambda v: v // 2)
            a.paste(tint, (0, 0), mask)
        sheet.paste(a, (0, 0))
        # 2) solo cuerpo
        b = Image.new('RGBA', (W, H), (200, 200, 200, 255))
        b.alpha_composite(layers['body'])
        sheet.paste(b, (W, 0))
        # 3 y 4) poses de prueba
        pivots = {'larm': (200, 390), 'rarm': (480, 372), 'lleg': (268, 466), 'rleg': (372, 450)}
        for i, sgn in enumerate((1, -1)):
            c = Image.new('RGBA', (W, H), (200, 200, 200, 255))
            ang = {'larm': -14 * sgn, 'rarm': 16 * sgn, 'lleg': 20 * sgn, 'rleg': -20 * sgn}
            for name in ('rarm', 'lleg', 'rleg', 'body', 'larm'):
                img = layers[name]
                if name != 'body':
                    img = img.rotate(ang[name], resample=Image.BICUBIC, center=pivots[name])
                c.alpha_composite(img)
            sheet.paste(c, (W * (2 + i), 0))
        sheet.save(prev / 'rig-preview.png')
        print('Vista previa en', prev / 'rig-preview.png')


if __name__ == '__main__':
    main()
