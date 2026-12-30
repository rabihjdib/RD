import {continueRender, delayRender, staticFile} from 'remotion';

export const W = 1080;
export const H = 1920;
export const RED = '#DA1F26';
export const INK = '#0B0B0C';
export const WHITE = '#FFFFFF';
export type Ctx = CanvasRenderingContext2D;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0..1 progress of t between a and b. */
export const p = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const outCubic = (x: number) => 1 - Math.pow(1 - x, 3);
export const inCubic = (x: number) => x * x * x;
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Damped wobble that starts at 1 when t = 0. */
export const ring = (t: number, freq: number, decay: number) => (t < 0 ? 0 : Math.cos(t * freq * Math.PI * 2) * Math.exp(-t * decay));

export const rng = (seed: number) => {
	let s = seed * 7919 + 13;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let z = Math.imul(s ^ (s >>> 15), 1 | s);
		z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
		return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
	};
};

export const canvas = (w = W, h = H): [HTMLCanvasElement, Ctx] => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	return [c, c.getContext('2d') as Ctx];
};

const IMAGES = ['chef', 'kiritsuke', 'petty', 'bad-rusty', 'bad-bent', 'bad-chipped', 'wordmark', 'grain', 'steel'] as const;
export type ImgName = (typeof IMAGES)[number];
export type Assets = Record<ImgName, HTMLImageElement>;

let loaded: Promise<Assets> | null = null;
export const loadAssets = () => {
	if (!loaded) {
		const handle = delayRender('new year assets', {timeoutInMilliseconds: 60000});
		loaded = (async () => {
			const fonts = [
				new FontFace('NYAnton', `url(${staticFile('fonts/Anton-400.woff2')})`),
				new FontFace('NYManrope', `url(${staticFile('fonts/Manrope-Bold.ttf')})`),
			];
			await Promise.all(fonts.map(async (f) => document.fonts.add(await f.load())));
			const out = {} as Assets;
			await Promise.all(
				IMAGES.map(async (n) => {
					const im = new Image();
					im.src = staticFile(`newyear/${n}.${n === 'steel' ? 'jpg' : 'png'}`);
					await im.decode();
					out[n] = im;
				}),
			);
			continueRender(handle);
			return out;
		})();
	}
	return loaded;
};

/** Distance tip to butt in the source PNGs; the tip sits at (350, height - 30). */
const LEN = {chef: 2054, kiritsuke: 1917, petty: 1512};
export type Good = keyof typeof LEN;

/** Places a knife by its tip. deg = lean of the handle to the right of vertical. */
export const knife = (c: Ctx, a: Assets, k: Good, x: number, y: number, len: number, deg: number, flip = 1) => {
	const im = a[k];
	const s = len / LEN[k];
	c.save();
	c.translate(x, y);
	c.rotate((deg * Math.PI) / 180);
	c.scale(s * flip, s);
	c.drawImage(im, -350, -(im.height - 30));
	c.restore();
};

/** Bright band travelling along a knife (k: 0 tip, 1 handle), masked by the knife. */
const [glintC, glintX] = typeof document === 'undefined' ? ([null, null] as never) : canvas();
export const glint = (c: Ctx, a: Assets, k: Good, x: number, y: number, len: number, deg: number, at: number, power = 0.9, flip = 1) => {
	if (at <= -0.1 || at >= 1.1) return;
	glintX.setTransform(1, 0, 0, 1, 0, 0);
	glintX.globalCompositeOperation = 'source-over';
	glintX.clearRect(0, 0, W, H);
	knife(glintX, a, k, x, y, len, deg, flip);
	glintX.globalCompositeOperation = 'source-in';
	glintX.translate(x, y);
	glintX.rotate((deg * Math.PI) / 180);
	const yy = -at * len;
	const g = glintX.createLinearGradient(-60, yy - 90, 60, yy + 90);
	g.addColorStop(0, 'rgba(255,255,255,0)');
	g.addColorStop(0.5, `rgba(255,255,255,${power})`);
	g.addColorStop(1, 'rgba(255,255,255,0)');
	glintX.fillStyle = g;
	glintX.fillRect(-3000, -3000, 6000, 6000);
	c.save();
	c.globalCompositeOperation = 'lighter';
	c.setTransform(1, 0, 0, 1, 0, 0);
	c.drawImage(glintC, 0, 0);
	c.restore();
};

export const anton = (c: Ctx, size: number) => {
	c.font = `${size}px NYAnton`;
	c.textBaseline = 'alphabetic';
};
/** Font size at which a line of Anton fills the given width. */
export const fit = (c: Ctx, text: string, width: number) => {
	anton(c, 100);
	return (width / c.measureText(text).width) * 100;
};
export const CAP = 0.8628; // Anton cap height / font size

/** The Garasuki lattice mark, drawn as six strokes so it can be "cut" on. prog 0..1. */
export const mark = (c: Ctx, x: number, y: number, size: number, prog = 1, color = RED) => {
	const u = size / 750;
	const strokes: number[][] = [
		[-328, -328, 328, 328],
		[328, -328, -328, 328],
	];
	for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
		const q = sx * sy;
		strokes.push([sx * 189 - 120, sy * 189 + 120 * q, sx * 189 + 120, sy * 189 - 120 * q]);
	}
	c.save();
	c.translate(x, y);
	c.scale(u, u);
	c.strokeStyle = color;
	c.lineWidth = 128;
	strokes.forEach(([x0, y0, x1, y1], i) => {
		const k = outExpo(clamp(prog * 3.2 - i * 0.42));
		if (k <= 0) return;
		c.beginPath();
		c.moveTo(x0, y0);
		c.lineTo(lerp(x0, x1, k), lerp(y0, y1, k));
		c.stroke();
	});
	c.restore();
};

/** Clips to one side of the line through (x, y) at angle (radians). side = +1 or -1. */
export const halfPlane = (c: Ctx, x: number, y: number, ang: number, side: number) => {
	c.translate(x, y);
	c.rotate(ang);
	c.beginPath();
	c.rect(-4000, side > 0 ? 0 : -4000, 8000, 4000);
	c.rotate(-ang);
	c.translate(-x, -y);
	c.clip();
};

export type Burst = {t0: number; x: number; y: number; n: number; seed: number; speed: number; dir?: number; spread?: number; life?: number; g?: number; colors: string[]; size?: number};
/** Closed-form spark burst, drawn as streaks along the velocity. */
export const sparks = (c: Ctx, t: number, b: Burst) => {
	const dt = t - b.t0;
	const life = b.life ?? 0.9;
	if (dt < 0 || dt > life) return;
	const r = rng(b.seed);
	const g = b.g ?? 1800;
	const drag = 3.2;
	c.save();
	c.lineCap = 'round';
	for (let i = 0; i < b.n; i++) {
		const a = (b.dir ?? 0) + (r() - 0.5) * (b.spread ?? Math.PI * 2);
		const v = b.speed * (0.25 + 0.75 * r());
		const l = life * (0.4 + 0.6 * r());
		const col = b.colors[Math.floor(r() * b.colors.length)];
		const w = (b.size ?? 5) * (0.4 + 0.9 * r());
		if (dt > l) continue;
		const at = (q: number) => {
			const e = (1 - Math.exp(-drag * q)) / drag;
			return [b.x + Math.cos(a) * v * e, b.y + Math.sin(a) * v * e + 0.5 * g * q * q];
		};
		const [x1, y1] = at(dt);
		const [x0, y0] = at(Math.max(0, dt - 0.03));
		c.globalAlpha = 1 - Math.pow(dt / l, 3);
		c.strokeStyle = col;
		c.lineWidth = w * (1 - 0.6 * (dt / l));
		c.beginPath();
		c.moveTo(x0, y0);
		c.lineTo(x1 + 0.1, y1);
		c.stroke();
	}
	c.restore();
};

/** Tumbling lattice marks, the brand's own confetti. */
export const latticeBurst = (c: Ctx, t: number, o: {t0: number; x: number; y: number; n: number; seed: number; speed: number; life: number; colors: string[]; min?: number; max?: number}) => {
	const dt = t - o.t0;
	if (dt < 0 || dt > o.life) return;
	const r = rng(o.seed);
	for (let i = 0; i < o.n; i++) {
		const a = r() * Math.PI * 2;
		const v = o.speed * (0.3 + 0.7 * r());
		const e = (1 - Math.exp(-3 * dt)) / 3;
		const sz = lerp(o.min ?? 14, o.max ?? 54, r() * r());
		const spin = (r() - 0.5) * 9;
		const ph = r() * 6.3;
		const flipf = 2 + r() * 5;
		const col = o.colors[Math.floor(r() * o.colors.length)];
		c.save();
		c.globalAlpha = 1 - Math.pow(dt / o.life, 4);
		c.translate(o.x + Math.cos(a) * v * e, o.y + Math.sin(a) * v * e + 260 * dt * dt);
		c.rotate(ph + spin * dt);
		c.scale(1, Math.cos(ph + flipf * dt));
		mark(c, 0, 0, sz, 9, col);
		c.restore();
	}
};
