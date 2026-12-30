import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {Assets, CAP, Ctx, INK, RED, WHITE, anton, halfPlane, knife, loadAssets, mark} from './lib';

/** Garasuki New Year still: one flat red page, the real knife is the 7. Post is 1080x1350, story 1080x1920. */
const LAYOUT = {
	post: {h: 1350, head: 96, size: 172, digits: 500, text: 1004, foot: 1158},
	story: {h: 1920, head: 320, size: 196, digits: 816, text: 1356, foot: 1502},
};
export type GreetingProps = {kind: keyof typeof LAYOUT};
const W = 1080;
const M = 64;

const draw = (c: Ctx, a: Assets, kind: GreetingProps['kind']) => {
	const L = LAYOUT[kind];
	c.fillStyle = RED;
	c.fillRect(0, 0, W, L.h);
	c.globalAlpha = 0.05;
	for (let y = 45; y < L.h + 45; y += 90) for (let x = 45; x < W + 45; x += 90) mark(c, x, y, 44, 9, INK);
	c.globalAlpha = 1;

	// headline, with SHARPER cut clean through
	const l1 = L.head + L.size * CAP;
	const l2 = l1 + L.size * CAP + L.size * 0.16;
	anton(c, L.size);
	c.fillStyle = INK;
	c.fillText('WE WISH YOU', M, l1);
	c.fillStyle = WHITE;
	const cy = l2 - (L.size * CAP) / 2;
	for (const side of [-1, 1]) {
		c.save();
		c.translate(-side * 9, side * 5); // the halves slide along the cut and part by a few pixels
		halfPlane(c, 440, cy, -0.09, side);
		c.fillText('A SHARPER', M, l2);
		c.restore();
	}

	// 2027
	const ad = (W - 2 * M + 24) / 4;
	const f = ad * (2048 / 1012);
	const sc = f / 940;
	const base = L.digits + f * CAP;
	const x7 = M - 8 + 3 * ad;
	anton(c, f);
	c.fillStyle = WHITE;
	['2', '0', '2'].forEach((d, i) => c.fillText(d, M - 8 + i * ad, base));
	c.fillStyle = INK;
	c.fillRect(x7 + 26 * sc, L.digits, ad - 50 * sc, 158 * sc);
	c.save();
	c.shadowColor = 'rgba(40,0,2,0.55)';
	c.shadowBlur = 26;
	c.shadowOffsetX = 12;
	c.shadowOffsetY = 14;
	knife(c, a, 'chef', x7 + 84 * sc, base + 4, 1190 * sc, 17.5);
	c.restore();

	c.font = '54px NYManrope';
	c.fillStyle = WHITE;
	c.fillText('To all our clients, family and friends', M, L.text + 40);

	// signature
	const ww = 400;
	const wh = (ww * a.wordmark.height) / a.wordmark.width;
	mark(c, M + 44, L.foot + wh / 2, 88, 9, INK);
	c.drawImage(a.wordmark, M + 112, L.foot, ww, wh);
	c.font = '32px NYManrope';
	c.textAlign = 'right';
	c.fillText('Jal el Dib, Lebanon', W - M, L.foot + wh / 2 - 8);
	c.fillText('+961 81 581 693', W - M, L.foot + wh / 2 + 36);
	c.textAlign = 'left';
};

export const NewYearGreeting: React.FC<GreetingProps> = ({kind}) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const [a, setA] = useState<Assets | null>(null);
	const [handle] = useState(() => delayRender('greeting'));
	useEffect(() => {
		loadAssets().then(setA);
	}, []);
	useLayoutEffect(() => {
		if (!a || !ref.current) return;
		draw(ref.current.getContext('2d') as Ctx, a, kind);
		continueRender(handle);
	}, [a, kind, handle]);
	return (
		<AbsoluteFill>
			<canvas ref={ref} width={W} height={LAYOUT[kind].h} />
		</AbsoluteFill>
	);
};
