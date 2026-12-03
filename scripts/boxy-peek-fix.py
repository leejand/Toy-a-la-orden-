"""Limpia las capas del Boxy asomado (cabeza y manos) para que no se vean cortes al moverse."""
import sys
from PIL import Image, ImageFilter
S, OUT = sys.argv[1], sys.argv[2]

def kind(c):
    r, g, b, a = c
    if a < 40: return 'empty'
    # azul del logo viejo (verde >= rojo); el morado de la gorra tiene más rojo que verde y no entra aquí
    if b > r + 30 and b > g + 10 and g >= r * 0.8: return 'blue'
    if r > 150 and b < 120 and g > 60: return 'body'
    if r < 80 and g < 80 and b < 90: return 'ink'
    if r > 110 and b > 140 and g < 130: return 'cap'
    return 'other'

# ── Cabeza: quitar restos del contorno azul del logo y rellenar el cuerpo bajo los guantes ──
cab = Image.open(f'{S}/peek-orig/cabeza.webp').convert('RGBA')
W, H = cab.size
px = cab.load()
for y in range(560, H):
    for x in range(W):
        if px[x, y][3] and kind(px[x, y]) == 'blue':
            px[x, y] = (0, 0, 0, 0)
X0, X1, FILL_TO = 410, 992, 820
Y_FILL = 640
xl = lambda y: 436 - 0.7 * (y - 640)   # borde izquierdo (lado naranja) inclinado como en el dibujo
XR0, XR1 = 975, 991                     # contorno derecho
OUT_W = 9                               # grosor del contorno
SIDE = px[450, 650]                     # naranja del lado izquierdo de la caja
for x in range(X0 - 140, X1):
    last = None
    for y in range(560, H):
        if kind(px[x, y]) in ('body', 'ink'):
            last = y
    ref = None
    if last is not None:
        for y in range(last - 3, max(560, last - 45), -1):
            if kind(px[x, y]) == 'body':
                ref = px[x, y]
                break
    for y in range(Y_FILL, FILL_TO):
        left = xl(y)
        if x < left - OUT_W:
            continue
        cur = kind(px[x, y])
        if x < left or XR0 <= x <= XR1:
            # contorno: solo donde no hay gorra ni cuerpo ya dibujado arriba del corte
            if cur in ('empty', 'blue', 'other') or y >= (last or 0):
                px[x, y] = (20, 18, 24, 255)
        elif x < XR0:
            if ref is None and x < 520:
                ref = SIDE
            if ref is not None and (cur in ('empty', 'blue', 'other') or (last is not None and y > last)):
                px[x, y] = (ref[0], ref[1], ref[2], 255)
# restos del contorno del logo bajo la visera (a la izquierda del cuerpo)
for y in range(700, H):
    for x in range(0, 330):
        if kind(px[x, y]) in ('ink', 'other'):
            px[x, y] = (0, 0, 0, 0)
cab.save(f'{OUT}/cabeza.webp', quality=92, method=6)

# ── Manos: solo guantes (blanco) y su contorno negro pegado a ellos ──
man = Image.open(f'{S}/peek-orig/manos.webp').convert('RGBA')
mp = man.load()
white = Image.new('L', man.size, 0)
wp = white.load()
for y in range(H):
    for x in range(W):
        r, g, b, a = mp[x, y]
        if a > 100 and r > 190 and g > 190 and b > 190:
            wp[x, y] = 255
near = white.filter(ImageFilter.MaxFilter(23))  # ~11 px alrededor del blanco
npx = near.load()
for y in range(H):
    for x in range(W):
        c = mp[x, y]
        if not c[3]:
            continue
        k = kind(c)
        if wp[x, y]:
            continue
        if npx[x, y] and k in ('ink', 'other'):
            continue
        mp[x, y] = (0, 0, 0, 0)
man.save(f'{OUT}/manos.webp', quality=92, method=6)
print('ok')


# ── Halo: anillo tenue de píxeles claros (restos del borde blanco del dibujo original) ──
# Se quedan solo las piezas grandes conectadas (cuerpo/gorra/corona/guantes) y un borde de 2 px.
from collections import deque

def clean_halo(path, min_area=1500, grow=2):
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    a = im.split()[3].load()
    solid = bytearray(w * h)
    for y in range(h):
        for x in range(w):
            if a[x, y] > 160:
                solid[y * w + x] = 1
    keep = Image.new('L', (w, h), 0)
    kp = keep.load()
    seen = bytearray(w * h)
    for start in range(w * h):
        if not solid[start] or seen[start]:
            continue
        comp = []
        q = deque([start])
        seen[start] = 1
        while q:
            i = q.popleft()
            comp.append(i)
            x, y = i % w, i // w
            for j in (i - 1 if x else -1, i + 1 if x < w - 1 else -1, i - w if y else -1, i + w if y < h - 1 else -1):
                if j >= 0 and solid[j] and not seen[j]:
                    seen[j] = 1
                    q.append(j)
        if len(comp) >= min_area:
            for i in comp:
                kp[i % w, i // w] = 255
    keep = keep.filter(ImageFilter.MaxFilter(grow * 2 + 1)).load()
    p = im.load()
    for y in range(h):
        for x in range(w):
            if p[x, y][3] and not keep[x, y]:
                p[x, y] = (0, 0, 0, 0)
    im.save(path, quality=92, method=6)

clean_halo(f'{OUT}/cabeza.webp')
clean_halo(f'{OUT}/manos.webp')
print('halo ok')
