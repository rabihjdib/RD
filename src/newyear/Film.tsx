import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
	Assets, CAP, Ctx, Good, H, INK, RED, W, WHITE, anton, canvas, clamp, fit, glint, halfPlane, inCubic, inOut, knife, latticeBurst, lerp, loadAssets, mark, outCubic, outExpo, p, ring, rng, sparks,
} from './lib';

export const NEWYEAR_FPS = 30;
export const NEWYEAR_DURATION = 600; // 20 s; every hit sits on the 120 BPM grid (0.5 s)

const HOT = ['#FFFFFF', '#FFE9B8', '#FFC45A', '#FF8A2A'];
const PARTY = [RED, RED, WHITE, '#FF4B50'];

/* ---------- the 20 / 26 stack ---------- */
const F = 940;
const ADV = F * (1012 / 2048);
const X0 = (W - ADV * 2) / 2;
const Y1 = 130 + F * CAP;
const Y2 = 168 + 2 * F * CAP;
// The knife that becomes the 7: tip, length, lean. The cut runs along the same line.
const K7 = {x: X0 + ADV + 84, y: Y2 + 6, len: 1190, deg: 17.5};
const CUT = Math.PI / 2 + (K7.deg * Math.PI) / 180;

const cache: Record<string, HTMLCanvasElement> = {};
const digits = (a: Assets, name: string, chars: [string, number, number][], fill: 'steel' | string) => {
	if (cache[name]) return cache[name];
	const [cv, c] = canvas();
	anton(c, F);
	c.fillStyle = fill === 'steel' ? '#888' : fill;
	for (const [ch, x, y] of chars) c.fillText(ch, x, y);
	if (fill === 'steel') {
		c.globalCompositeOperation = 'source-in';
		c.drawImage(a.steel, 0, 0, W, H);
		c.globalCompositeOperation = 'source-atop';
		const g = c.createLinearGradient(0, 100, 0, 1800);
		g.addColorStop(0, 'rgba(255,255,255,0.22)');
		g.addColorStop(0.45, 'rgba(0,0,0,0)');
		g.addColorStop(1, 'rgba(0,0,0,0.42)');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
	}
	return (cache[name] = cv);
};
const d202 = (a: Assets, fill: string) => digits(a, `202${fill}`, [['2', X0, Y1], ['0', X0 + ADV, Y1], ['2', X0, Y2]], fill);
const d6 = (a: Assets) => digits(a, '6', [['6', X0 + ADV, Y2]], 'steel');

/** Black ground with the lattice mark tiled almost invisibly, and a soft pool of light. */
const ground = (c: Ctx, t: number, light = 0.14, tint = '255,255,255') => {
	c.fillStyle = INK;
	c.fillRect(-W, -H, W * 3, H * 3);
	if (!cache.tile) {
		const [cv, x] = canvas(W + 180, H + 180);
		for (let j = 0; j * 90 < H + 180; j++) for (let i = 0; i * 90 < W + 180; i++) mark(x, i * 90 + 45, j * 90 + 45, 44, 9, '#FFFFFF');
		cache.tile = cv;
	}
	const g = c.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H * 0.45, 1250);
	g.addColorStop(0, `rgba(${tint},${light})`);
	g.addColorStop(1, `rgba(${tint},0)`);
	c.fillStyle = g;
	c.fillRect(-W, -H, W * 3, H * 3);
	c.save();
	c.globalAlpha = 0.032;
	c.drawImage(cache.tile, -((t * 12) % 90), -((t * 12) % 90));
	c.restore();
};

const bad = (c: Ctx, a: Assets, n: 'bad-rusty' | 'bad-bent' | 'bad-chipped', x: number, y: number, s: number, deg: number, flip = 1) => {
	c.save();
	c.translate(x, y);
	c.rotate((deg * Math.PI) / 180);
	c.scale(s * flip, s);
	c.drawImage(a[n], -260, -850);
	c.restore();
};

const shake = (c: Ctx, t: number, hits: [number, number][]) => {
	for (const [h, amp] of hits) {
		const d = t - h;
		if (d < 0 || d > 0.5) continue;
		c.translate(Math.sin(d * 95 + h) * amp * Math.exp(-d * 11), Math.cos(d * 83) * amp * Math.exp(-d * 11));
	}
};
const zoom = (c: Ctx, s: number, x = W / 2, y = H / 2) => {
	c.translate(x, y);
	c.scale(s, s);
	c.translate(-x, -y);
};

/* ---------- 1. A dull knife fails to cut 2026 (0 to 2.5) ---------- */
const sceneDull = (c: Ctx, a: Assets, t: number) => {
	const hits = [0.5, 1.0, 1.5];
	const top = 470;
	c.save();
	shake(c, t, [[0.5, 14], [1.0, 20], [1.5, 34]]);
	ground(c, t, 0.17);
	const S = 0.76;
	let sq = 0;
	hits.forEach((h, i) => (sq += [0.016, 0.022, 0.034][i] * ring(t - h, 7, 9)));
	c.save();
	c.translate(W / 2, top + 1660 * S);
	c.scale(S * (1 + sq * 0.6), S * (1 - sq));
	c.translate(-W / 2, -Y2);
	c.drawImage(d202(a, 'steel'), 0, 0);
	c.drawImage(d6(a), 0, 0);
	c.restore();
	// knife: edge down, tip left, hinged off the right side
	const lift = (h: number) => Math.pow(Math.sin(Math.PI * clamp((h - 0.0) / 1)), 0.8);
	let ang = 0;
	if (t < 0.5) ang = 24 * (1 - inCubic(p(t, 0.06, 0.5)));
	else if (t < 1.0) ang = t < 0.94 ? 20 * lift(p(t, 0.5, 1.0)) : 20 * lift(p(t, 0.5, 1.0));
	else if (t < 1.5) ang = 30 * lift(p(t, 1.0, 1.5));
	hits.slice(0, 2).forEach((h) => (ang += 1.3 * ring(t - h, 16, 12)));
	const px = 1190;
	const py = top - 78;
	const s = 0.86;
	const half = (part: 'blade' | 'handle' | 'all') => {
		c.save();
		// local frame: rotate -90 with a mirror so the edge faces down
		c.rotate(-Math.PI / 2);
		c.scale(-s, s);
		c.translate(-260, -1420);
		if (part !== 'all') {
			c.beginPath();
			const cutY = 560;
			if (part === 'blade') {
				c.moveTo(0, 0); c.lineTo(520, 0); c.lineTo(520, cutY); c.lineTo(286, cutY); c.lineTo(258, cutY + 34); c.lineTo(226, cutY - 14); c.lineTo(200, cutY + 22); c.lineTo(160, cutY - 6); c.lineTo(0, cutY);
			} else {
				c.moveTo(0, 1700); c.lineTo(520, 1700); c.lineTo(520, cutY); c.lineTo(286, cutY); c.lineTo(258, cutY + 34); c.lineTo(226, cutY - 14); c.lineTo(200, cutY + 22); c.lineTo(160, cutY - 6); c.lineTo(0, cutY);
			}
			c.closePath();
			c.clip();
		}
		c.drawImage(a['bad-rusty'], 0, 0);
		c.restore();
	};
	const q = t - 1.5;
	if (q < 0) {
		c.save();
		c.translate(px, py);
		c.rotate((ang * Math.PI) / 180);
		half('all');
		c.restore();
	} else {
		c.save();
		c.translate(px + 260 * q, py - 520 * q + 1500 * q * q);
		c.rotate(((16 * outCubic(clamp(q * 3)) + 60 * q * q) * Math.PI) / 180);
		half('handle');
		c.restore();
		// the broken front half spins toward camera
		const z = 1 + 1.3 * q;
		const cx = 210 + 330 * q;
		const cy = py - 900 * q + 2900 * q * q;
		c.save();
		c.translate(cx, cy);
		c.scale(z, z);
		c.rotate((-430 * q * Math.PI) / 180);
		c.translate(px - 210, 0);
		half('blade');
		c.restore();
	}
	sparks(c, t, {t0: 0.5, x: 560, y: top, n: 26, seed: 3, speed: 900, dir: -Math.PI / 2, spread: 2.9, colors: ['#B5642C', '#7C3E1A', '#9A9A98'], size: 7, life: 0.6});
	sparks(c, t, {t0: 1.0, x: 620, y: top, n: 40, seed: 4, speed: 1200, dir: -Math.PI / 2, spread: 2.9, colors: ['#B5642C', '#7C3E1A', '#9A9A98'], size: 8, life: 0.7});
	sparks(c, t, {t0: 1.5, x: 560, y: top, n: 120, seed: 5, speed: 2300, colors: ['#D07A36', '#8C481E', '#C9C9C6', '#FFD9A0'], size: 9, life: 1});
	c.restore();
};

/* ---------- 2. The line-up of offenders (2.5 to 4) ---------- */
const sceneLineup = (c: Ctx, a: Assets, t: number) => {
	const i = Math.min(2, Math.floor((t - 2.5) / 0.5));
	const u = t - 2.5 - i * 0.5;
	const word = ['RUSTY', 'BENT', 'CHIPPED'][i];
	const n = (['bad-rusty', 'bad-bent', 'bad-chipped'] as const)[i];
	const e = outExpo(clamp(u / 0.28));
	c.save();
	shake(c, t, [[2.5 + i * 0.5, 22]]);
	zoom(c, 1.04 - 0.04 * e + u * 0.05);
	c.fillStyle = ['#3A3936', '#A9A6A0', '#1B1B1C'][i];
	c.fillRect(-200, -200, W + 400, H + 400);
	c.save();
	c.globalAlpha = 0.35;
	c.globalCompositeOperation = 'multiply';
	c.drawImage(a.steel, -200, -200, W + 400, H + 400);
	c.restore();
	const fs = fit(c, word, 1000);
	const sx = Math.min(2.4, 1150 / (fs * CAP));
	anton(c, fs);
	c.fillStyle = ['#C96A2C', INK, '#D8D6D0'][i];
	c.textAlign = 'center';
	c.save();
	c.translate(W / 2, H / 2 + (fs * CAP * sx) / 2);
	c.scale(1, sx);
	c.fillText(word, 0, 0);
	c.restore();
	c.textAlign = 'left';
	const dir = [1, -1, 1][i];
	const rot = [24, -24, 20][i] + (1 - e) * 60 * dir;
	c.save();
	c.shadowColor = 'rgba(0,0,0,0.55)';
	c.shadowBlur = 50;
	c.shadowOffsetX = 30;
	c.shadowOffsetY = 50;
	bad(c, a, n, W / 2 + (1 - e) * 900 * dir, H / 2 + 20 - (1 - e) * 500, 1.08, rot);
	c.restore();
	c.restore();
};

/* ---------- 3. Keep the bad knives in 2026 (4 to 6) ---------- */
const sceneKeep = (c: Ctx, a: Assets, t: number) => {
	c.save();
	shake(c, t, [[4.0, 16], [4.5, 20], [5.0, 30]]);
	ground(c, t, 0.13);
	const drop = p(t, 5.55, 6.0);
	const ty = 1900 * drop * drop;
	const names = ['bad-rusty', 'bad-bent', 'bad-chipped'] as const;
	names.forEach((n, i) => {
		const u = t - 4.02 - i * 0.5;
		if (u < 0) return;
		const x = [350, 740, 540][i];
		const yy = [1330, 1350, 1480][i];
		const y = lerp(-900, yy, clamp(inCubic(clamp(u / 0.3)))) - Math.abs(Math.sin(clamp((u - 0.3) / 0.28) * Math.PI)) * 70;
		const rr = [-40, 38, -84][i] + (1 - clamp(u / 0.3)) * 120;
		c.save();
		c.translate(0, ty * (1.1 + i * 0.12));
		c.translate(x, y);
		c.rotate(drop * drop * (i - 1) * 0.9);
		c.translate(-x, -y);
		bad(c, a, n, x, y, 0.62, rr);
		c.restore();
	});
	const lines: [string, string, number][] = [['KEEP THE', WHITE, 4.0], ['BAD KNIVES', WHITE, 4.5], ['IN 2026', RED, 5.0]];
	let y = 240;
	lines.forEach(([s, col, at], i) => {
		const fs = fit(c, s, 930);
		const h = fs * CAP * (i === 0 ? 0.8 : 1);
		y += h + 34;
		const u = t - at;
		if (u < 0) return;
		const k = outExpo(clamp(u / 0.22));
		c.save();
		c.translate(W / 2, y - h / 2 + ty * (1 + i * 0.1));
		c.rotate(drop * drop * [0.35, -0.3, 0.5][i]);
		c.scale(lerp(1.9, 1, k), lerp(1.9, 1, k));
		c.globalAlpha = clamp(u / 0.06);
		anton(c, fs);
		c.scale(1, i === 0 ? 0.8 : 1);
		c.textAlign = 'center';
		c.fillStyle = col;
		c.fillText(s, 0, (fs * CAP) / 2);
		c.restore();
	});
	c.restore();
};

/* ---------- 4. The sharp one, close up (6 to 8) ---------- */
const sceneMacro = (c: Ctx, a: Assets, t: number) => {
	const u = t - 6;
	c.save();
	shake(c, t, [[6.0, 6], [6.5, 6], [7.0, 8]]);
	ground(c, t, 0.05);
	const L = 4200;
	// three honing strokes on the beat, then the blade leaves upward
	const i = Math.min(2, Math.floor(u / 0.5));
	const v = clamp((u - i * 0.5) / 0.46);
	const dir = i % 2 === 0 ? 1 : -1;
	const s = inOut(v);
	const tipX = i < 2 ? lerp(-900 * dir - 1000, 500 * dir - 1000, s) : lerp(-1900, -430, outExpo(v));
	const lineY = 1420;
	const exit = inCubic(p(t, 7.7, 7.98));
	const lift = outCubic(p(t, 7.4, 7.7)) * 46;
	const tilt = lerp(3, -2, i < 2 ? s : outExpo(v)) * dir - exit * 40;
	const deg = 90 + tilt;
	const kx = tipX - exit * 500;
	const ky = lineY - 545 - lift - exit * 2600;
	knife(c, a, 'chef', kx, ky, L, deg);
	const at = i < 2 ? lerp(0.2, 0.6, s) : lerp(0.05, 0.5, p(t, 7.1, 7.7));
	glint(c, a, 'chef', kx, ky, L, deg, at, 0.95);
	// the stone hides whatever sinks below the honing line
	const g = c.createLinearGradient(0, lineY, 0, lineY + 420);
	g.addColorStop(0, '#5E1013');
	g.addColorStop(0.12, '#2C0A0C');
	g.addColorStop(1, INK);
	c.fillStyle = g;
	c.fillRect(-60, lineY, W + 120, H - lineY + 60);
	c.fillStyle = RED;
	c.fillRect(-60, lineY, W + 120, 5);
	if (u < 1.46)
		for (let k = 0; k < 14; k++) {
			const tt = 6 + i * 0.5 + 0.06 + k * 0.026;
			sparks(c, t, {t0: tt, x: W / 2 + dir * lerp(-330, 330, k / 13), y: lineY, n: 14, seed: 100 + i * 20 + k, speed: 2300, dir: -Math.PI / 2 + dir * 0.95, spread: 1.0, colors: HOT, size: 7, life: 0.55, g: 2600});
		}
	const tk = outExpo(p(t, 6.05, 6.35));
	const tx = inCubic(p(t, 7.7, 7.9));
	['MEANWHILE,', 'AT GARASUKI'].forEach((l, n) => {
		const fs = 150;
		const y = 390 + n * 160;
		c.save();
		c.beginPath();
		c.rect(0, y - fs * CAP - 6, W, fs * CAP + 12);
		c.clip();
		anton(c, fs);
		c.fillStyle = n ? RED : WHITE;
		c.fillText(l, 75, y + (1 - tk) * 170 - tx * 170);
		c.restore();
	});
	c.restore();
};

/* ---------- 5. One stroke. 6 becomes 7. (8 to 12) ---------- */
const sceneCut = (c: Ctx, a: Assets, t: number) => {
	const slam = t >= 10;
	const pull = inOut(p(t, 10.5, 11.0));
	c.save();
	shake(c, t, [[9.5, 20], [10.0, 46]]);
	ground(c, t, slam ? 0.13 + 0.5 * Math.exp(-(t - 10) * 5) : 0.1 + 0.07 * p(t, 8, 8.5), slam ? '218,31,38' : '255,255,255');
	c.save();
	const S = lerp(1 + 0.02 * p(t, 8, 9.5), 0.8, pull) + (slam ? 0.05 * ring(t - 10, 3.4, 7) : 0) + (t > 11 ? 0.012 * (t - 11) : 0);
	c.translate(W / 2, H / 2 + 105 * pull);
	c.scale(S, S);
	c.translate(-W / 2, -(130 + Y2) / 2);
	const mx = K7.x + Math.sin((K7.deg * Math.PI) / 180) * 480;
	const my = K7.y - Math.cos((K7.deg * Math.PI) / 180) * 480;
	// halves of the 6
	const fall = Math.max(0, t - 9.0);
	if (t < 8.62) c.drawImage(d6(a), 0, 0);
	else if (t < 10.4) {
		for (const side of [1, -1]) {
			// side +1 = left of the blade, -1 = right of it
			const slip = t > 8.62 ? 7 * outExpo(p(t, 8.62, 8.9)) : 0;
			const along = side > 0 ? slip : -slip;
			const dx = Math.cos(CUT) * along + (side > 0 ? -150 * fall - 120 * fall * fall : 330 * fall);
			const dy = Math.sin(CUT) * along + (side > 0 ? -60 * fall : -120 * fall) + 2700 * fall * fall;
			c.save();
			c.translate(dx + mx, dy + my);
			c.rotate((side > 0 ? -1.3 : 1.7) * fall * fall * 1.6);
			c.translate(-mx, -my);
			halfPlane(c, mx, my, CUT, side);
			c.drawImage(d6(a), 0, 0);
			c.restore();
		}
	}
	// remaining digits: steel, then wiped clean to white when the bar lands
	c.drawImage(d202(a, 'steel'), 0, 0);
	if (slam) {
		const w = outExpo(p(t, 10.0, 10.28));
		c.save();
		c.beginPath();
		c.rect(0, 0, W, H * w);
		c.clip();
		c.drawImage(d202(a, WHITE), 0, 0);
		c.restore();
		// bar of the 7
		const b = outExpo(p(t, 9.97, 10.12));
		c.fillStyle = RED;
		const bx = X0 + ADV + 28;
		const bw = ADV - 50;
		c.save();
		c.translate(-(1 - b) * 900, 0);
		c.fillRect(bx, Y2 - F * CAP, bw, 158);
		c.restore();
	}
	// the knife plants itself
	if (t >= 9.3) {
		const k = inCubic(p(t, 9.3, 9.5));
		const back = 2300 * (1 - k);
		const wob = 2.2 * ring(t - 9.5, 11, 6) + 0.7 * ring(t - 10, 13, 6);
		const r = (K7.deg * Math.PI) / 180;
		const x = K7.x + Math.sin(r) * back;
		const y = K7.y - Math.cos(r) * back;
		c.save();
		c.shadowColor = 'rgba(0,0,0,0.6)';
		c.shadowBlur = 34;
		c.shadowOffsetX = 14;
		c.shadowOffsetY = 18;
		knife(c, a, 'chef', x, y, K7.len, K7.deg + (t > 9.5 ? wob : 0));
		c.restore();
		// glint needs screen coordinates
		const gl = t > 10.9 ? p(t, 10.95, 11.45) : p(t, 9.55, 9.95);
		if (gl > 0 && gl < 1) {
			const m = c.getTransform();
			const q = m.transformPoint(new DOMPoint(x, y));
			glint(c, a, 'chef', q.x, q.y, K7.len * m.a, K7.deg + wob, gl * 0.9, 1);
		}
	}
	sparks(c, t, {t0: 9.5, x: K7.x, y: K7.y, n: 70, seed: 41, speed: 1900, dir: -Math.PI / 2, spread: 3, colors: HOT, size: 6, life: 0.8});
	c.restore();
	// the stroke itself: two frames of light, then stillness
	if (t >= 8.5 && t < 8.95) {
		const d = t - 8.5;
		const head = p(d, 0, 0.09);
		c.save();
		const r = CUT;
		c.translate(mx, my + (H / 2 - (130 + Y2) / 2));
		c.rotate(r);
		c.globalCompositeOperation = 'lighter';
		const fade = Math.pow(1 - p(d, 0.05, 0.42), 2);
		const len = 3000;
		const wd = 26 * fade + 1;
		c.fillStyle = `rgba(255,255,255,${0.25 + 0.75 * fade})`;
		c.beginPath();
		c.moveTo(-len / 2, 0);
		c.quadraticCurveTo(-len / 2 + len * head * 0.6, -wd, -len / 2 + len * head, 0);
		c.quadraticCurveTo(-len / 2 + len * head * 0.6, wd, -len / 2, 0);
		c.fill();
		c.restore();
		if (d < 0.05) {
			c.fillStyle = `rgba(255,255,255,${0.75 * (1 - d / 0.05)})`;
			c.fillRect(-100, -100, W + 200, H + 200);
		}
	}
	// celebration
	latticeBurst(c, t, {t0: 10.0, x: 760, y: 1010, n: 120, seed: 8, speed: 3600, life: 2.0, colors: PARTY, max: 90});
	sparks(c, t, {t0: 10.0, x: 760, y: 1010, n: 190, seed: 9, speed: 4200, colors: [...HOT, RED], size: 7, life: 1.2});
	[[10.75, 230, 420, 21], [11.0, 860, 620, 22], [11.25, 300, 1240, 23], [11.5, 820, 330, 24]].forEach(([t0, x, y, seed]) => {
		sparks(c, t, {t0, x, y, n: 90, seed, speed: 1900, colors: [WHITE, RED, '#FFB3B5'], size: 5, life: 0.95, g: 700});
		latticeBurst(c, t, {t0, x, y, n: 16, seed: seed + 9, speed: 1300, life: 1.1, colors: PARTY, min: 12, max: 34});
	});
	// headline
	const hk = outExpo(p(t, 10.85, 11.15));
	if (hk > 0) {
		const fs = fit(c, 'HAPPY NEW YEAR', 930 * 0.8 + 60);
		c.save();
		c.beginPath();
		c.rect(0, 190, W, fs * CAP + 14);
		c.clip();
		anton(c, fs);
		c.textAlign = 'center';
		c.fillStyle = WHITE;
		c.fillText('HAPPY NEW YEAR', W / 2, 197 + fs * CAP + (1 - hk) * 200);
		c.restore();
	}
	c.restore();
	if (slam && t < 10.12) {
		c.fillStyle = `rgba(255,255,255,${0.9 * (1 - (t - 10) / 0.12)})`;
		c.fillRect(0, 0, W, H);
	}
};

/* ---------- 6. The message, on three colours (12 to 15.5) ---------- */
/** Text block stacked to fill the frame. Returns nothing; every line fits the same width. */
const block = (c: Ctx, lines: string[], colors: string[], opts: {y: number; h: number; w?: number; t: number; at: number[]}) => {
	const w = opts.w ?? 950;
	const gap = 34;
	const fs = lines.map((l) => fit(c, l, w));
	const nat = fs.map((f) => f * CAP);
	const k = (opts.h - gap * (lines.length - 1)) / nat.reduce((x, y) => x + y, 0);
	let y = opts.y;
	lines.forEach((l, i) => {
		const hh = nat[i] * k;
		y += hh;
		const u = opts.t - opts.at[i];
		if (u >= 0) {
			const e = outExpo(clamp(u / 0.3));
			c.save();
			c.beginPath();
			c.rect(-300, y - hh - 6, W + 600, hh + 12);
			c.clip();
			c.translate(W / 2, y + (1 - e) * hh * 1.05);
			c.scale(1, k);
			anton(c, fs[i]);
			c.textAlign = 'center';
			c.fillStyle = colors[i];
			c.fillText(l, 0, 0);
			c.restore();
		}
		y += gap;
	});
};
const pageStart = (c: Ctx, _a: Assets, t: number) => {
	c.fillStyle = WHITE;
	c.fillRect(-300, -300, W + 600, H + 600);
	block(c, ['START', 'YOUR', '2027'], [INK, INK, RED], {y: 250, h: 1370, t, at: [11.98, 12.25, 12.5]});
};
const pageWay = (c: Ctx, _a: Assets, t: number) => {
	c.fillStyle = RED;
	c.fillRect(-300, -300, W + 600, H + 600);
	const draw = () => block(c, ['WITH A', 'SHARPER', 'WAY'], [INK, WHITE, WHITE], {y: 250, h: 1370, t, at: [12.9, 12.9, 12.9]});
	// the page itself gets sliced and slips along the cut
	const sl = 74 * outExpo(p(t, 13.5, 13.72));
	const ang = -0.32;
	if (sl < 0.5) draw();
	else for (const side of [1, -1]) {
		c.save();
		c.translate((Math.cos(ang) * sl * side) / 2, (Math.sin(ang) * sl * side) / 2);
		halfPlane(c, W / 2, 960, ang, side);
		draw();
		c.restore();
	}
	const d = t - 13.46;
	if (d > 0 && d < 0.4) {
		c.save();
		c.translate(W / 2, 960);
		c.rotate(ang);
		c.fillStyle = `rgba(255,255,255,${1 - d / 0.4})`;
		const hd = p(d, 0, 0.08);
		c.fillRect(-1000, -6 * (1 - d / 0.4), 2000 * hd, 12 * (1 - d / 0.4));
		c.restore();
	}
};
const pageKnife = (c: Ctx, a: Assets, t: number) => {
	ground(c, t, 0.2);
	const lines = {y: 235, h: 560, t, at: [13.9, 13.9]};
	block(c, ['AND A SHARPER', 'KNIFE'], [WHITE, RED], lines);
	const trio: [Good, number, number, number, number, number][] = [
		['petty', 716, 1690, 760, 24, 14.5],
		['kiritsuke', 430, 1700, 940, 24, 14.25],
		['chef', 110, 1710, 1010, 24, 14.05],
	];
	trio.forEach(([k, x, y, len, deg, at]) => {
		const u = t - at;
		if (u < 0) return;
		const e = inCubic(clamp(u / 0.16));
		const r = (deg * Math.PI) / 180;
		const back = 2100 * (1 - e);
		const wob = 1.8 * ring(u - 0.16, 11, 7);
		const xx = x + Math.sin(r) * back;
		const yy = y - Math.cos(r) * back;
		c.save();
		c.shadowColor = 'rgba(0,0,0,0.65)';
		c.shadowBlur = 40;
		c.shadowOffsetX = 24;
		c.shadowOffsetY = 26;
		knife(c, a, k, xx, yy, len, deg + wob);
		c.restore();
		const g = p(t, at + 0.35, at + 0.8);
		if (g > 0 && g < 1) glint(c, a, k, xx, yy, len, deg + wob, g, 0.9);
		sparks(c, t, {t0: at + 0.16, x, y, n: 30, seed: Math.round(x), speed: 1200, dir: -Math.PI / 2, spread: 2.6, colors: HOT, size: 5, life: 0.5});
	});
};
type Page = (c: Ctx, a: Assets, t: number) => void;
/** Diagonal wipe led by a flying knife. */
const slashWipe = (c: Ctx, a: Assets, t: number, t0: number, t1: number, from: Page, to: Page, k: Good, down = true) => {
	const e = inOut(p(t, t0, t1));
	const slope = 0.42;
	const pos = lerp(-500, H + 500, e);
	const y = down ? pos : H - pos;
	from(c, a, t);
	c.save();
	c.beginPath();
	const yl = y + (slope * W) / 2;
	const yr = y - (slope * W) / 2;
	if (down) { c.moveTo(0, -10); c.lineTo(W, -10); c.lineTo(W, yr); c.lineTo(0, yl); }
	else { c.moveTo(0, H + 10); c.lineTo(W, H + 10); c.lineTo(W, yr); c.lineTo(0, yl); }
	c.closePath();
	c.clip();
	to(c, a, t);
	c.restore();
	const x = lerp(W + 700, -1500, e);
	knife(c, a, k, x, y + slope * (W / 2 - x) + 60, 1500, 90 - 22.8);
};
const sceneMessage = (c: Ctx, a: Assets, t: number) => {
	if (t < 12.86) pageStart(c, a, t);
	else if (t < 13.2) slashWipe(c, a, t, 12.86, 13.2, pageStart, pageWay, 'kiritsuke');
	else if (t < 13.86) pageWay(c, a, t);
	else if (t < 14.14) slashWipe(c, a, t, 13.86, 14.14, pageWay, pageKnife, 'petty');
	else pageKnife(c, a, t);
};

/* ---------- 7. The wish (15.5 to 20) ---------- */
const sceneWish = (c: Ctx, a: Assets, t: number) => {
	c.save();
	shake(c, t, [[16.5, 16]]);
	ground(c, t, 0.12 + 0.12 * Math.exp(-Math.max(0, t - 16.5) * 3), '218,31,38');
	zoom(c, 1 + 0.004 * (t - 15.5));
	c.translate(0, 22);
	const line = (s: string, y: number, fs: number, at: number, col: string, font: 'NYAnton' | 'NYManrope' = 'NYAnton') => {
		const e = outExpo(p(t, at, at + 0.4));
		if (e <= 0) return;
		c.save();
		c.beginPath();
		c.rect(0, y - fs * 1.02, W, fs * 1.3);
		c.clip();
		c.font = `${fs}px ${font}`;
		c.textAlign = 'center';
		c.textBaseline = 'alphabetic';
		c.fillStyle = col;
		c.fillText(s, W / 2, y + (1 - e) * fs * 1.3);
		c.restore();
	};
	const f1 = fit(c, 'WE WISH YOU A SHARPER', 920);
	line('WE WISH YOU A SHARPER', 232 + f1 * CAP, f1, 15.62, WHITE);
	// 2027 lockup, the knife is the 7 again
	const f2 = 480;
	const ad = f2 * (1012 / 2048);
	const x0 = (W - ad * 4) / 2;
	const y2 = 262 + f1 * CAP + 104 + f2 * CAP + 60;
	['2', '0', '2'].forEach((ch, i) => {
		const at = 15.8 + i * 0.12;
		const e = outExpo(p(t, at, at + 0.35));
		if (e <= 0) return;
		c.save();
		c.beginPath();
		c.rect(0, y2 - f2 * CAP - 8, W, f2 * CAP + 16);
		c.clip();
		anton(c, f2);
		c.fillStyle = WHITE;
		c.fillText(ch, x0 + i * ad, y2 + (1 - e) * f2);
		c.restore();
	});
	const sc = f2 / F;
	const e7 = outExpo(p(t, 16.3, 16.5));
	if (e7 > 0) {
		c.fillStyle = RED;
		c.save();
		c.beginPath();
		c.rect(x0 + 3 * ad, 0, 600, H);
		c.clip();
		c.fillRect(x0 + 3 * ad + 28 * sc - (1 - e7) * 400, y2 - f2 * CAP, ad - 50 * sc, 158 * sc);
		c.restore();
		const r = (K7.deg * Math.PI) / 180;
		const k = inCubic(p(t, 16.32, 16.5));
		const back = 1300 * (1 - k);
		const kx = x0 + 3 * ad + 84 * sc + Math.sin(r) * back;
		const ky = y2 + 4 - Math.cos(r) * back;
		const wob = 2 * ring(t - 16.5, 11, 6);
		c.save();
		c.shadowColor = 'rgba(0,0,0,0.6)';
		c.shadowBlur = 24;
		c.shadowOffsetX = 10;
		c.shadowOffsetY = 12;
		knife(c, a, 'chef', kx, ky, K7.len * sc, K7.deg + wob);
		c.restore();
		const g = Math.max(p(t, 16.65, 17.1) % 1, p(t, 18.7, 19.2) % 1);
		if (g > 0) glint(c, a, 'chef', kx, ky, K7.len * sc, K7.deg + wob, g, 1);
		sparks(c, t, {t0: 16.5, x: x0 + 3 * ad + 84 * sc, y: y2, n: 50, seed: 77, speed: 1400, dir: -Math.PI / 2, spread: 3, colors: HOT, size: 5, life: 0.6});
	}
	line('To all our clients,', y2 + 128, 62, 16.85, WHITE, 'NYManrope');
	line('family and friends', y2 + 208, 62, 16.95, WHITE, 'NYManrope');
	// logo: six cuts make the mark, then the brush name is wiped on
	const ly = y2 + 370;
	mark(c, W / 2, ly, 128, p(t, 17.5, 18.1));
	const wk = inOut(p(t, 17.75, 18.4));
	if (wk > 0) {
		const ww = 640;
		const hh = (ww * a.wordmark.height) / a.wordmark.width;
		c.save();
		c.beginPath();
		const xx = (W - ww) / 2 + wk * (ww + 160) - 80;
		c.moveTo(0, ly); c.lineTo(xx + 60, ly - 40); c.lineTo(xx - 60, ly + 330); c.lineTo(0, ly + 330);
		c.closePath();
		c.clip();
		c.drawImage(a.wordmark, (W - ww) / 2, ly + 42, ww, hh);
		c.restore();
	}
	const ck = outCubic(p(t, 18.3, 18.7));
	if (ck > 0) {
		c.save();
		c.globalAlpha = ck;
		c.font = '36px NYManrope';
		c.textAlign = 'center';
		c.fillStyle = '#C9C9CB';
		c.fillText('Jal el Dib, Lebanon   |   +961 81 581 693', W / 2, ly + 352);
		c.restore();
	}
	// slow drift of lattice confetti
	const r = rng(55);
	for (let i = 0; i < 26; i++) {
		const x = r() * W;
		const v = 60 + r() * 120;
		const y = ((r() * H + v * (t - 15.5)) % (H + 80)) - 40;
		const sz = 10 + r() * 16;
		const ph = r() * 6;
		const col = r() > 0.4 ? RED : WHITE;
		const edge = Math.abs(x - W / 2) / (W / 2);
		c.save();
		c.globalAlpha = 0.7 * p(t, 16.5, 17.2) * clamp((edge - 0.55) * 3);
		c.translate(x + Math.sin(t + ph) * 14, y);
		c.rotate(ph + t * 0.8);
		c.scale(1, Math.cos(t * 2 + ph));
		mark(c, 0, 0, sz, 9, col);
		c.restore();
	}
	c.restore();
};

const drawAt = (c: Ctx, a: Assets, t: number) => {
	c.setTransform(1, 0, 0, 1, 0, 0);
	c.globalAlpha = 1;
	c.globalCompositeOperation = 'source-over';
	c.textAlign = 'left';
	if (t < 2.5) sceneDull(c, a, t);
	else if (t < 4) sceneLineup(c, a, t);
	else if (t < 6) sceneKeep(c, a, t);
	else if (t < 8) sceneMacro(c, a, t);
	else if (t < 12) sceneCut(c, a, t);
	else if (t < 15.5) sceneMessage(c, a, t);
	else sceneWish(c, a, t);
};
const CUTS = [2.5, 3, 3.5, 4, 6, 8, 12, 15.5];
const SHUTTER = 0.55;

export const NewYearFilm: React.FC<{samples?: number; audio?: boolean}> = ({samples = 9, audio = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const ref = useRef<HTMLCanvasElement>(null);
	const sub = useRef<[HTMLCanvasElement, Ctx] | null>(null);
	const [a, setA] = useState<Assets | null>(null);
	useEffect(() => {
		loadAssets().then(setA);
	}, []);
	const [first] = useState(() => delayRender('first draw'));
	useLayoutEffect(() => {
		if (!a || !ref.current) return;
		const out = ref.current.getContext('2d') as Ctx;
		sub.current ??= canvas();
		const [sc, sx] = sub.current;
		const t = frame / fps;
		const next = CUTS.find((x) => x > t + 1e-6) ?? 99;
		out.setTransform(1, 0, 0, 1, 0, 0);
		for (let i = 0; i < samples; i++) {
			// samples never cross a cut, so hard cuts stay hard
			const tt = Math.min(t + (i / samples) * (SHUTTER / fps), next - 1e-4);
			drawAt(sx, a, tt);
			out.globalAlpha = 1 / (i + 1);
			out.drawImage(sc, 0, 0);
		}
		// grain hides banding in the blacks
		const r = rng(frame + 1);
		const ox = Math.floor(r() * 512);
		const oy = Math.floor(r() * 512);
		out.globalAlpha = 0.07;
		out.globalCompositeOperation = 'overlay';
		for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) out.drawImage(a.grain, x, y);
		out.globalAlpha = 1;
		out.globalCompositeOperation = 'source-over';
		continueRender(first);
	}, [a, frame, fps, samples, first]);
	return (
		<AbsoluteFill style={{backgroundColor: INK}}>
			<canvas ref={ref} width={W} height={H} style={{width: W, height: H}} />
			{audio ? <Audio src={staticFile('newyear/mix.wav')} /> : null}
		</AbsoluteFill>
	);
};
