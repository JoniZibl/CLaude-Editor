"""Copy POGO PLANET art from the website + Unity project into compositions/assets,
upscaled so the 4K render (DPR 2) stays crisp. Run with: python3 -I tools/prep_assets.py"""
import json, math, os, glob
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'compositions', 'assets', 'img')
W = '/home/user/pogoplanet-Website/src/assets/game'
U = '/home/user/PogoStick/Assets/PogoGame'
M = U + '/Assets/MainMenü'

def save(im, rel, quality=None):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    if rel.endswith('.jpg'): im.convert('RGB').save(p, quality=quality or 92, subsampling=0)
    else: im.save(p, optimize=True)
    return p

def sharpen_alpha(im, scale):
    """after a Lanczos upscale, pull the soft alpha edge back to ~1px antialiasing"""
    a = np.asarray(im.getchannel('A')).astype(np.float32) / 255
    k = max(1.0, scale * 0.8)
    s = np.clip((a - 0.5) * k + 0.5, 0, 1)
    a2 = a + 0.75 * (s - a)
    im.putalpha(Image.fromarray((a2 * 255).round().astype(np.uint8)))
    return im

def sprite(src, rel, target=1024, max_scale=4):
    im = Image.open(src).convert('RGBA')
    m = max(im.size)
    scale = min(max_scale, max(1, math.ceil(target / m)))
    if scale > 1:
        im = im.resize((im.width * scale, im.height * scale), Image.LANCZOS)
        im = sharpen_alpha(im, scale)
    return save(im, rel)

def photo(src, rel, scale=2):
    im = Image.open(src).convert('RGB')
    if scale != 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=40, threshold=2))
    return save(im, rel)

meta = {'bgTop': {}, 'bgSize': {}}
# world backgrounds (1844x853 sources)
bgs = {1: 'Stiller Waldhintergrund mit Sonne und Wolken-1.png', 2: 'Ruhige blaue Waldlandschaft mit Mond-2.png',
       3: 'Violette Burgenlandschaft im sanften Zwielicht-3.png', 4: 'Ruhiger Vulkanhintergrund mit offenem Zentrum-4.png'}
for n, f in bgs.items():
    src = Image.open(f'{M}/{f}').convert('RGB')
    top = np.asarray(src)[2:14, 400:1400].reshape(-1, 3).mean(0)
    meta['bgTop'][n] = '#%02x%02x%02x' % tuple(int(round(c)) for c in top)
    p = photo(f'{M}/{f}', f'bg/w{n}.jpg')
    meta['bgSize'][n] = Image.open(p).size
photo(f'{M}/BG.png', 'bg/menu.jpg', scale=1.75)
# planets: plain (1371) and decorated
for n in range(1, 5):
    sprite(f'{M}/WorldPanel/PlanetWorld{n}.png', f'planet/p{n}.png', target=1371, max_scale=1)
sprite(f'{M}/Runder Waldplanet mit Pilzen und Bäumen-12.png', 'planet/d1.png', target=1200, max_scale=1)
sprite(f'{M}/Blauer Planeten-Sprite mit Rundum-Dekoration-2.png', 'planet/d2.png', target=1200, max_scale=1)
sprite(f'{M}/Violetter Spieleplanet mit Pilzen und Türmen-3.png', 'planet/d3.png', target=1200, max_scale=1)
sprite(f'{W}/worlds/deco_planet4.webp', 'planet/d4.png', target=1500, max_scale=2)
# logo + ui
sprite(f'{W}/ui/logo.webp', 'ui/logo.png', target=2400, max_scale=4)
for f in ['ic_trophy', 'ic_fight', 'ic_editor', 'globe', 'go', 'coin', 'crystal', 'cloud', 'shop', 'challenges',
          'hatmachine', 'changelook', 'eggs', 'rank_gold', 'rank_silver', 'rank_bronze', 'console_ps',
          'console_switch', 'console_xbox', 'menu_ground']:
    sprite(f'{W}/ui/{f}.webp', f'ui/{f}.png', target=900, max_scale=4)
# hats, sticks
for f in sorted(glob.glob(f'{W}/hats/*.webp')):
    sprite(f, 'hats/' + os.path.basename(f).replace('.webp', '.png'), target=480, max_scale=3)
for f in sorted(glob.glob(f'{W}/sticks/*.webp')):
    sprite(f, 'sticks/' + os.path.basename(f).replace('.webp', '.png'), target=960, max_scale=3)
# skaboos (Unity 256px album art) + birds
for f in sorted(glob.glob(f'{U}/Resources/SkabooAlbum/*.png')) + [f'{U}/Resources/{n}.png' for n in ['CrystalSkaboo', 'GoldVogel', 'MenuGoldBird', 'MenuCrystalBird']]:
    sprite(f, 'skaboo/' + os.path.basename(f), target=768, max_scale=3)
# level previews (Unity 952x330)
for f in sorted(glob.glob(f'{U}/Resources/LevelPreviews/*.png')):
    photo(f, 'levels/' + os.path.basename(f).replace('.png', '.jpg'), scale=1.5)

meta['hatRarity'] = json.load(open(f'{W}/meta.json'))['hatRarity']
json.dump(meta, open(os.path.join(OUT, '..', 'meta.json'), 'w'), indent=1)
print('ok', meta['bgTop'], meta['bgSize'])
