"""Crown Dome. Run in Blender background mode with factory settings."""
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import box, plate, lens, render, iron, brass, steel, black, hot, white, red, glass


# Octagonal video cube. The sponsor slot is composited in the game.
plate('Drum', iron, [(54, 145), (842, 145), (805, 609), (91, 609)], 0, 270, 24)
for s in [-1, 1]:
    def side(x):
        return 448 + s*x
    for i, mat in enumerate([brass, black, iron]):
        box('Cheek', mat, side(336), 384, 10 + i*12, 118-i*13, 468, 24, 9, s*4)
    for x in [282, 388]:
        box('Pillar', brass, side(x), 378, 49, 9, 447, 12, 3, s*4)
    for y in range(250, 531, 28):
        box('Heat sink', black, side(336)-s*(y-384)*.07, y, 52, 68, 13, 12, 4)
    for y in [84, 675]:
        upper = y < 300
        t = 1 if upper else -1
        box('Return', iron, side(338), y+t*31, 74, 199, 100, 95, 14, s*t*19)
        for offset in [-42, 42]:
            box('Edge', brass, side(338)-s*offset*.34, y+t*(31+offset), 128, 183, 7, 8, 2, s*t*19)
        box('Recess', black, side(338), y+t*31, 129, 158, 53, 12, 6, s*t*19)
        box('Side lamp', hot, side(338), y+t*31, 138, 105, 18, 14, 6, s*t*19)

for m, w, h, d in [(black,578,508,44), (brass,558,470,72), (iron,543,455,96), (black,516,432,110)]:
    box('Display', m, 448, 384, d, w, h, 42, 9)
for y in [86, 672]:
    box('Fascia', iron, 448, y, 102, 546, 117, 109, 16)
    for dy in [-47, 47]:
        box('Beading', brass, 448, y+dy, 157, 521, 7, 9, 2)
    for x in [266, 448, 630]:
        box('Gasket', black, x, y, 163, 148, 57, 14, 7)
        box('Lens rim', brass, x, y, 172, 127, 34, 15, 7)
        box('Light bar', hot, x, y, 182, 108, 18, 14, 6)
    for x in [204, 357, 539, 692]:
        lens(steel, x, y, 166, 7)
for x in [212, 684]:
    box('Shackle', brass, x, 29, 66, 45, 50, 60, 9)

# Cable camera, with bellows, a flared matte box and gimbal.
box('Yoke', iron, 1300, 103, 0, 53, 120, 45)
for x in [1210, 1390]:
    lens(steel, x, 53, 18, 44, 38)
    lens(black, x, 53, 42, 28)
    lens(brass, x, 53, 54, 12)
box('Trolley', iron, 1300, 69, 70, 258, 46, 60, 11)
box('Tally base', black, 1300, 48, 101, 100, 60, 37, 10)
box('On air', red, 1300, 48, 127, 75, 38, 24, 8)
box('Battery', black, 1460, 212, 1, 82, 147, 112, 14)
box('Sensor', iron, 1290, 215, 8, 331, 186, 168, 22)
box('Service panel', steel, 1352, 214, 98, 149, 140, 27, 9)
for x in range(1305, 1410, 17):
    box('Vent', black, x, 195, 115, 10, 58, 12, 4)
box('Serial plate', brass, 1354, 252, 116, 117, 20, 12)
for i, m in enumerate([black, brass, steel, black]):
    lens(m, 1200, 209, 94+i*16, 69-16*i, 22)
for i in range(8):
    box('Focus ring', [iron, black, brass, iron][i%4], 1035+i*14, 216, 0, 15, 122+i*3, 104)
plate('Lens hood', black, [(920,102), (1044,152), (1044,280), (920,330)], 73, 158, 9)
box('Filter', steel, 930, 216, 80, 31, 236, 26)
box('Coated glass', glass, 929, 216, 96, 17, 211, 18)
box('Pan motor', black, 1282, 311, 7, 168, 51, 142, 12)
box('Motor collar', brass, 1282, 340, 7, 117, 14, 111)

# Two rows of tungsten lamps
for i, m in enumerate([iron, brass, black]):
    box('Flood bank', m, 1216, 544, i*34, 616-i*23, 295-i*23, 90, 14)
for x in range(996, 1437, 110):
    for y in [490, 598]:
        for i, m in enumerate([steel, brass, white]):
            lens(m, x, y, 112+i*12, 51-7*i, 21)

# Reusable deck fascia, corner shoe and downlight
box('Deck', iron, 448, 896, 0, 890, 248, 157, 13)
for y in [790, 1002]:
    box('Flange', black, 448, y, 75, 890, 34, 29)
    box('Flange edge', steel, 448, y+3, 93, 890, 7, 11, 3)
for x in [30, 866, 204, 692]:
    for y in [835, 957]:
        lens(steel, x, y, 85, 8)
box('Air intake', black, 448, 896, 83, 446, 144, 31, 10)
for x in range(246, 663, 20):
    box('Fin', iron, x, 896, 99, 12, 117, 14, 3, 9)
plate('Corner', brass, [(903,715),(1001,715),(1205,919),(1205,1014),(903,1014)], 51, 103, 11)
plate('Inlay', iron, [(916,815),(1104,1003),(916,1003)], 64, 21, 7)
box('Trim', steel, 1060, 872, 62, 341, 8, 9, 2, 45)
lens(black, 960, 960, 70, 22)
lens(brass, 960, 960, 81, 13)
for i, m in enumerate([iron, brass, black, hot]):
    box('Underlight', m, 1376, 858+i*19, i*6, 303-i*30, 84-i*13, 90, 13)
render()
