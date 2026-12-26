import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CREAM, display} from '../brand';
import {Outro} from '../reel/Branding';
import {BOARD_LANDS, BOARD_PHOTO, OUTRO, OVERLAP, type Scene, SCENES, SPEED_RAMP, TOAST_CLINK} from './data';

/** Cheese & Wine reel, 1080x1920 @ 30fps; scenes and wording live in data.ts. */

const STARTS = SCENES.map((_, i) => SCENES.slice(0, i).reduce((n, s) => n + s.length, 0));
const BODY = SCENES.reduce((n, s) => n + s.length, 0);
export const CHEESEWINE_DURATION = BODY + OUTRO;

export const GOLD_LIGHT = '#e2bd84'; // the poster's lighter gold, readable on footage
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const WIPE = 16;

const Words: React.FC<{scene: Scene}> = ({scene}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const exit = interpolate(frame, [scene.length - 7, scene.length], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', left: 80, right: 80, top: scene.top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: exit, textShadow: '0 3px 10px rgba(15,10,6,0.55), 0 6px 44px rgba(15,10,6,0.8)'}}>
			{scene.lines.map((l, i) => {
				const p = spring({frame: frame - scene.at - i * 5, fps, config: {damping: 20, stiffness: 120}});
				return (
					<span
						key={l.text}
						style={{fontFamily: display, fontSize: l.size, lineHeight: 1.06, whiteSpace: 'nowrap', color: l.color === 'cream' ? CREAM : GOLD_LIGHT, opacity: Math.min(1, p * 1.2), transform: `translateY(${(1 - p) * 50}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined}}
					>
						{l.text}
					</span>
				);
			})}
		</div>
	);
};

/** Slow move over the sharpened board photo, from the cold cuts across to the bread. */
const BoardPhoto: React.FC = () => {
	const frame = useCurrentFrame();
	const t = interpolate(frame, [0, 73], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
	const w = interpolate(t, [0, 1], [2300, 2080]); // full photo width on screen
	const h = (w * 2000) / 1125;
	const x = interpolate(t, [0, 1], [0.37, 0.45]);
	return (
		<AbsoluteFill>
			<Img src={staticFile(BOARD_PHOTO)} style={{position: 'absolute', width: w, height: h, maxWidth: 'none', left: 540 - x * w, top: 1160 - 0.712 * h}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(22,17,13,0.92) 0%, rgba(22,17,13,0.84) 26%, rgba(22,17,13,0) 48%, rgba(22,17,13,0) 78%, rgba(22,17,13,0.7) 100%)'}} />
		</AbsoluteFill>
	);
};

/** The firefly's flight line for the wipe: a slanted edge that crosses left to right. */
const SLANT = 420;
const wipeX = (p: number) => interpolate(p, [0, 1], [-SLANT - 60, 1080 + SLANT + 60]);

const FireflyEdge: React.FC<{p: number}> = ({p}) => {
	if (p <= 0 || p >= 1) return null;
	const x = wipeX(p);
	const angle = (Math.atan2(SLANT, 1920) * 180) / Math.PI;
	const headY = interpolate(p, [0, 1], [1500, 420]);
	const headX = x + SLANT / 2 - (headY / 1920) * SLANT;
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: x - 90, top: -200, width: 180, height: 2320, transform: `rotate(${angle}deg)`, mixBlendMode: 'screen', background: 'linear-gradient(90deg, rgba(255,190,100,0) 0%, rgba(255,190,100,0.35) 38%, rgba(255,240,205,0.95) 50%, rgba(255,190,100,0.35) 62%, rgba(255,190,100,0) 100%)'}} />
			<div style={{position: 'absolute', left: headX - 16, top: headY - 16, width: 32, height: 32, borderRadius: '50%', background: '#fffaf0', boxShadow: '0 0 60px 34px rgba(255,214,140,0.9), 0 0 190px 100px rgba(235,165,75,0.5)'}} />
		</AbsoluteFill>
	);
};

const SceneView: React.FC<{index: number}> = ({index}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const scene = SCENES[index];
	const next = SCENES[index + 1];

	const wipe = scene.enter === 'firefly' ? interpolate(frame, [0, WIPE], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)}) : 1;
	const settle = scene.enter === 'zoom' ? spring({frame, fps, config: {damping: 22, stiffness: 130}}) : 1;
	const fade = scene.enter === 'zoom' ? interpolate(frame, [0, 6], [0, 1], clamp) : 1;
	const leave = next?.enter === 'zoom' ? interpolate(frame, [scene.length - 5, scene.length + 6], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
	const punch = index === 0 ? 0.03 * interpolate(frame, [TOAST_CLINK, TOAST_CLINK + 3, TOAST_CLINK + 18], [0, 1, 0], clamp) : 0;
	const scale = 1 + (1 - settle) * 0.22 + leave * 0.22 + punch;
	const blur = (1 - settle) * 12 + leave * 12;
	const x = wipeX(wipe);
	const camera: React.CSSProperties = {transform: `scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined};
	const cover: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover'};

	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: fade, clipPath: wipe < 1 ? `polygon(-10% 0, ${x + SLANT / 2}px 0, ${x - SLANT / 2}px 100%, -10% 100%)` : undefined}}>
				<AbsoluteFill style={camera}>{scene.clip ? <OffthreadVideo muted src={staticFile(`cheesewine/${scene.clip}`)} style={cover} /> : <BoardPhoto />}</AbsoluteFill>
				<Words scene={scene} />
				{scene.front ? (
					<AbsoluteFill style={camera}>
						<OffthreadVideo muted transparent src={staticFile(`cheesewine/${scene.front}`)} style={cover} />
					</AbsoluteFill>
				) : null}
			</AbsoluteFill>
			{scene.enter === 'firefly' ? <FireflyEdge p={wipe} /> : null}
		</AbsoluteFill>
	);
};

/** Warm glow where the glasses touch. */
const ToastSpark: React.FC = () => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 2, 16], [0, 1, 0], clamp);
	const s = interpolate(frame, [0, 16], [0.5, 1.25], clamp);
	return (
		<div style={{position: 'absolute', left: 572 - 260, top: 932 - 260, width: 520, height: 520, opacity: o, transform: `scale(${s})`, mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,240,205,0.85) 0%, rgba(255,190,100,0.4) 16%, rgba(240,150,60,0.12) 40%, rgba(0,0,0,0) 68%)'}}>
			<Img src={staticFile('reel/brand/star.png')} style={{position: 'absolute', left: 160, top: 160, width: 200, height: 200, objectFit: 'contain', transform: `rotate(${frame * 3}deg)`}} />
		</div>
	);
};

const Sfx: React.FC<{at: number; src: string; volume: number}> = ({at, src, volume}) => (
	<Sequence from={at}>
		<Audio src={staticFile(src)} volume={volume} />
	</Sequence>
);

export const CheeseWineReel: React.FC = () => (
	<AbsoluteFill style={{background: '#17130f'}}>
		{SCENES.map((s, i) => (
			<Sequence key={s.lines[0].text + i} from={STARTS[i]} durationInFrames={i === SCENES.length - 1 ? s.length + OUTRO : s.length + (SCENES[i + 1].enter === 'firefly' ? WIPE : OVERLAP)}>
				<SceneView index={i} />
			</Sequence>
		))}
		<Sequence from={TOAST_CLINK} durationInFrames={18}>
			<ToastSpark />
		</Sequence>
		<Sequence from={BODY} durationInFrames={OUTRO}>
			<Outro duration={OUTRO} tagline="Cheese & Wine every Wednesday" note="Booking is a must" noteSize={58} />
		</Sequence>
		{STARTS.slice(1).map((at) => (
			<Sfx key={at} at={at - 3} src="reel/sfx/whoosh.wav" volume={0.22} />
		))}
		<Sfx at={TOAST_CLINK - 1} src="cafe/sfx/clink.wav" volume={0.55} />
		<Sfx at={BOARD_LANDS} src="reel/sfx/pop.wav" volume={0.25} />
		<Sfx at={SPEED_RAMP} src="reel/sfx/whoosh.wav" volume={0.18} />
		<Sfx at={BODY} src="reel/sfx/sparkle.wav" volume={0.35} />
		<Audio src={staticFile('cheesewine/music/evening-bed.mp3')} volume={0.85} />
	</AbsoluteFill>
);
