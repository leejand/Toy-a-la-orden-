"""Limpia las capas del Boxy asomado (cabeza y manos) para que no se vean cortes al moverse."""
import sys
from PIL import Image, ImageFilter
S, OUT = sys.argv[1], sys.argv[2]

def kind(c):
    r, g, b, a = c
    if a < 40: return 'empty'
    if b > r + 30 and b > g + 10: return 'blue'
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
