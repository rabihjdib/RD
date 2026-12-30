"""Draws the three worn-out 2026 knives (rusty, bent, chipped) as transparent PNGs."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates
import sys
OUT = sys.argv[1]
W, H = 520, 1700
def noise(seed, scales, w=W, h=H):
    r = np.random.default_rng(seed); o = np.zeros((h, w))
    for sx, sy, a in scales:
        n = gaussian_filter(r.standard_normal((h, w)), (sy, sx)); o += a * n / n.std()
    return o / sum(a for *_, a in scales)
def mask(poly, ss=3):
    im = Image.new('L', (W*ss, H*ss)); ImageDraw.Draw(im).polygon([(x*ss, y*ss) for x, y in poly], fill=255)
    return np.asarray(im.resize((W, H), Image.LANCZOS)) / 255.
def bez(p0, p1, p2, p3, n=60):
    t = np.linspace(0, 1, n)[:, None]; p = [np.array(q, float) for q in (p0, p1, p2, p3)]
    return ((1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]).tolist()
smooth = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)**2*(3-2*np.clip((x-a)/(b-a), 0, 1))
def knife(seed, rust, nicks, tip_off, handle, name, bend=0, tape=False, bigchip=False):
    r = np.random.default_rng(seed)
    # blade: spine on the left (x=170), edge on the right (x=360), tip up
    edge = bez((172, 90), (290, 200), (352, 420), (352, 620)) + [(350, 1080)]
    pts = np.array(edge); e = []
    for x, y in pts: e.append((x, y))
    ys = np.linspace(250, 1070, 420); ex = np.interp(ys, pts[:, 1], pts[:, 0]); dx = np.zeros_like(ys)
    for _ in range(nicks):
        c = r.uniform(300, 1040); w = r.uniform(5, 15); d = r.uniform(6, 20); dx = np.maximum(dx, d*np.clip(1-np.abs(ys-c)/w, 0, 1))
    if bigchip: dx = np.maximum(dx, 74*np.clip(1-np.abs(ys-560)/62, 0, 1)**.6)
    dx += np.abs(noise(seed+9, [(2, 1, 1)], 1, 420)[:, 0])*1.5
    head = [p for p in edge if p[1] < 250]
    poly = head + list(zip(ex-dx, ys)) + [(348, 1085), (262, 1092), (250, 1120), (172, 1120)]
    if tip_off: poly = [(172, 330), (196, 300), (214, 322), (238, 282), (262, 296), (281, 262)] + [p for p in poly if p[1] > 262 and p[0] > 262] + [(262, 1092), (250, 1120), (172, 1120)]
    A = mask(poly); yy, xx = np.mgrid[0:H, 0:W]
    u = (xx-172)/180.
    brushed = noise(seed, [(26, .7, 1), (6, .6, .6)])
    base = 118 + 34*np.exp(-((u-.28)/.16)**2) - 30*smooth(u, .62, .7) + 26*smooth(u, .86, 1) + 9*brushed + 14*noise(seed+1, [(70, 90, 1)])
    col = np.stack([base*1.0, base*1.0, base*.97], -1)
    st = noise(seed+2, [(60, 90, 1), (18, 24, .8), (5, 6, .45), (1.4, 1.4, .3)])
    R = smooth(st, 1.0-rust*1.5, 1.5-rust*1.3)[..., None]
    g = noise(seed+3, [(12, 14, 1), (2.2, 2.2, 1), (.8, .8, .8)])
    rc = np.stack([134+38*g, 70+26*g, 34+15*g], -1)
    pit = smooth(noise(seed+4, [(2.6, 2.6, 1), (6, 6, .5)]), .9, 1.5)[..., None]*R
    rc = rc*(1-.62*pit)
    col = col*(1-R)+rc*R
    sm = smooth(noise(seed+5, [(40, 60, 1), (9, 9, .4)]), .4, 1.4)[..., None]*.35; col = col*(1-sm)+np.array([72, 62, 50])*sm
    dist = distance_transform_edt(A > .5); rim = np.exp(-dist/3.)[..., None]; col = col*(1-.35*rim)+22*np.exp(-((dist-4)/2.)**2)[..., None]
    # handle
    hp = [(166, 1104), (262, 1100)]+bez((268, 1106), (274, 1250), (244, 1330), (262, 1480))+bez((266, 1540), (262, 1600), (196, 1612), (170, 1572))+bez((158, 1500), (164, 1300), (160, 1200), (166, 1104))
    B = mask(hp); v = (xx-160)/110.; shade = .45+.75*np.exp(-((v-.36)/.3)**2)
    hc = np.array(handle, float)*shade[..., None]
    if handle[0] > 120 and not tape: hc = hc*(1+.2*noise(seed+6, [(2.2, 90, 1), (1, 30, .6)]))[..., None]
    else: hc = hc*(1+.07*noise(seed+6, [(.9, .9, 1), (20, 20, 1)]))[..., None]
    crack = np.abs(xx-(214+9*noise(seed+7, [(400, 16, 1)])[:, :1]+(yy-1300)*.05)); cm = np.exp(-(crack/2.1)**2)*((yy > 1150) & (yy < 1470)); hc = hc*(1-.85*cm[..., None])
    for cy in (1180, 1330, 1480):
        d = np.hypot(xx-212, yy-cy); hc = np.where((d < 13)[..., None], (105+60*np.clip((212-xx+cy-yy)/20, -1, 1))[..., None]*np.array([1, .86, .72]), hc); hc = hc*(1-.5*np.exp(-((d-14)/2)**2))[..., None]
    if tape:
        k = ((yy+.35*xx) % 62)/62; tm = ((yy > 1200) & (yy < 1420))[..., None]
        tc = np.array([150, 142, 122])*((.62+.38*smooth(k, 0, .14))*shade*1.05*(1+.1*noise(seed+8, [(6, 6, 1), (1, 1, .6)])))[..., None]; hc = np.where(tm, tc, hc)
    dist = distance_transform_edt(B > .5); hc = hc*(1-.45*np.exp(-dist/5.))[..., None]
    a = np.maximum(A, B); img = np.where((B > .5)[..., None], hc, col)
    img = img*(1-.5*np.exp(-np.clip(1104-yy, 0, None)/10.)*(B < .5))[..., None]
    rgba = np.dstack([np.clip(img, 0, 255), a*255])
    if bend:
        s = np.clip((1040-yy)/900., 0, 1.1); off = bend*s**2.1
        rgba = np.dstack([map_coordinates(rgba[..., c], [yy, xx-off], order=1) for c in range(4)])
    Image.fromarray(rgba.astype(np.uint8), 'RGBA').save(f'{OUT}/{name}.png')
knife(3, .95, 9, False, (44, 42, 42), 'bad-rusty', bigchip=True)
knife(11, .22, 6, False, (150, 138, 112), 'bad-bent', bend=130, tape=True)
knife(23, .42, 26, True, (128, 84, 52), 'bad-chipped')
