import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CREAM, display, sans} from '../brand';
import {Outro} from '../reel/Branding';
import {FireflyField} from '../reel/Effects';
import {BAR, CANDLE, CLIP, OUTRO, PHOTO, type Scene, SCENES} from './candleData';

/** Cheese & Wine reel, 1080x1920 @ 30fps; scenes and wording live in candleData.ts. */

const BODY = SCENES.length * BAR;
export const CANDLE_DURATION = BODY + OUTRO;

const FADE = 10; // crossfade between scenes, frames
const GOLD_LIGHT = '#d9b680'; // the poster's lighter gold, readable on the photo
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = {...clamp, easing: Easing.inOut(Easing.sin)};

const flicker = (f: number) => 0.8 + 0.09 * Math.sin(f / 2.7) + 0.07 * Math.sin(f / 4.3 + 1) + 0.04 * Math.sin(f / 1.6 + 2);

/** The photo framed on a view, night-graded, with live candlelight. `t` is 0..1 through the move. */
const Table: React.FC<{scene: Scene; t: number; light: number; blur: number; frame: number}> = ({scene, t, light, blur, frame}) => {
	const {width, height} = useVideoConfig();
	const [x, y, h] = scene.from.map((a, i) => a + (scene.to[i] - a) * t);
	const photoH = height / h;
	const isTable = scene.clip === undefined;
	const photoW = photoH * PHOTO.ratio;
	// Keep the frame inside the photo.
	const left = Math.min(0, Math.max(width - photoW, width / 2 - x * photoW));
	const top = Math.min(0, Math.max(height - photoH, height / 2 - y * photoH));
	// On the footage the candlelight falls in from off screen, top right.
	const cx = isTable ? left + CANDLE[0] * photoW : width * 1.02;
	const cy = isTable ? top + CANDLE[1] * photoH : height * 0.34;
	const glow = light * flicker(frame) * (isTable ? 1 : 0.22);
	const r = isTable ? photoH * 0.5 : height * 0.62;
	const shade = scene.at === 'top' ? '180deg' : '0deg';
	// Gold words low over pale cheese need a darker, taller shade.
	const [mid, hold, end] = !isTable && scene.at === 'bottom' ? [0.84, 43, 62] : [0.68, 30, 54];
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#17130f'}}>
			{isTable ? (
				<Img
					src={staticFile(PHOTO.src)}
					style={{
						position: 'absolute',
						left: 0,
						top: 0,
						width: 2400,
						height: 1200,
						maxWidth: 'none',
						transformOrigin: '0 0',
						transform: `translate(${left}px, ${top}px) scale(${photoH / 1200})`,
						filter: `brightness(${0.45 + 0.43 * light}) saturate(1.1) sepia(0.12) blur(${blur}px)`,
					}}
				/>
			) : (
				<OffthreadVideo muted src={staticFile(CLIP)} startFrom={scene.clip} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `brightness(1.14)${blur > 0.05 ? ` blur(${blur}px)` : ''}`}} />
			)}
			<div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, opacity: glow, mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,176,84,0.62) 0%, rgba(240,140,50,0.24) 28%, rgba(200,100,30,0.08) 50%, rgba(0,0,0,0) 70%)'}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 52%, rgba(20,14,10,0) 45%, rgba(20,14,10,0.6) 100%)'}} />
			<AbsoluteFill style={{background: `linear-gradient(${shade}, rgba(22,17,13,0.86) 0%, rgba(22,17,13,${mid}) ${hold}%, rgba(22,17,13,0) ${end}%)`}} />
		</AbsoluteFill>
	);
};

const Words: React.FC<{scene: Scene; lead: number}> = ({scene, lead}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const exit = interpolate(frame, [BAR - 8, BAR], [1, 0], clamp);
	const at = (delay: number) => spring({frame: frame + lead - delay, fps, config: {damping: 20, stiffness: 120}});
	const rise = (p: number, d = 46): React.CSSProperties => ({opacity: Math.min(1, p * 1.2), transform: `translateY(${(1 - p) * d}px)`});
	const first = scene.kicker ? 6 : 2;
	return (
		<AbsoluteFill
			style={{
				paddingLeft: 84,
				paddingRight: 84,
				paddingTop: scene.at === 'top' ? 270 : 0,
				paddingBottom: scene.at === 'bottom' ? 440 : 0,
				justifyContent: scene.at === 'top' ? 'flex-start' : 'flex-end',
				opacity: exit,
				textShadow: '0 4px 30px rgba(15,10,6,0.55)',
			}}
		>
			{scene.kicker ? <span style={{fontFamily: sans, fontWeight: 700, fontSize: 50, color: CREAM, marginBottom: 14, ...rise(at(2), 24)}}>{scene.kicker}</span> : null}
			{scene.lines.map((l, i) => (
				<span key={l} style={{fontFamily: display, fontSize: scene.size, lineHeight: 1, color: GOLD_LIGHT, whiteSpace: 'nowrap', ...rise(at(first + i * 5))}}>
					{l}
				</span>
			))}
			{scene.sub ? (
				<span style={{fontFamily: display, fontSize: 100, lineHeight: 1.1, color: CREAM, marginTop: 20, ...rise(at(lead + 18), 30)}}>
					{scene.sub}
				</span>
			) : null}
		</AbsoluteFill>
	);
};

/** One firefly drifts in and lights the candle at IGNITE. */
const IGNITE = 24;
const Firefly: React.FC = () => {
	const frame = useCurrentFrame();
	if (frame > IGNITE + 4) return null;
	const p = interpolate(frame, [0, IGNITE], [0, 1], ease);
	const x = interpolate(p, [0, 1], [120, 276]) + Math.sin(p * 9) * 40 * (1 - p);
	const y = interpolate(p, [0, 1], [1480, 1290]) + Math.sin(p * 6) * 90 * (1 - p);
	const fade = interpolate(frame, [IGNITE, IGNITE + 4], [1, 0], clamp);
	return <div style={{position: 'absolute', left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: '50%', background: '#fff6df', opacity: fade, boxShadow: '0 0 34px 18px rgba(255,205,120,0.8), 0 0 110px 50px rgba(230,160,70,0.4)'}} />;
};

const SceneView: React.FC<{index: number}> = ({index}) => {
	const frame = useCurrentFrame();
	const scene = SCENES[index];
	const isLast = index === SCENES.length - 1;
	const length = isLast ? BAR + OUTRO : BAR + FADE;
	const t = interpolate(frame, [0, BAR + FADE], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	const light = index === 0 ? interpolate(frame, [0, IGNITE, IGNITE + 14], [0.12, 0.3, 1], ease) : 1;
	const blur = index === 0 ? 0 : interpolate(frame, [0, 14], [9, 0], clamp);
	return (
		<AbsoluteFill style={{opacity: index === 0 ? 1 : interpolate(frame, [0, FADE], [0, 1], clamp)}}>
			<Table scene={scene} t={t} light={light} blur={blur} frame={frame + index * BAR} />
			{index === 0 ? <Firefly /> : null}
			<Sequence durationInFrames={isLast ? BAR : length} layout="none">
				{/* The opening title is already on screen at frame 0, for the hook. */}
				<Words scene={scene} lead={index === 0 ? 16 : 0} />
			</Sequence>
		</AbsoluteFill>
	);
};

export const CheeseWineCandleReel: React.FC = () => (
	<AbsoluteFill style={{background: '#17130f'}}>
		{SCENES.map((s, i) => (
			<Sequence key={s.lines.join()} from={i * BAR} durationInFrames={i === SCENES.length - 1 ? BAR + OUTRO : BAR + FADE}>
				<SceneView index={i} />
			</Sequence>
		))}
		<Sequence from={IGNITE} durationInFrames={BODY - IGNITE}>
			<FireflyField duration={BODY - IGNITE} count={9} seed="cheesewine" />
		</Sequence>
		<Sequence from={BODY} durationInFrames={OUTRO}>
			<Outro duration={OUTRO} tagline="Cheese & Wine every Wednesday" note="Booking is a must" noteSize={58} />
			<Audio src={staticFile('reel/sfx/sparkle.wav')} volume={0.35} />
		</Sequence>
		<Sequence from={IGNITE - 2}>
			<Audio src={staticFile('reel/sfx/sparkle.wav')} volume={0.4} />
		</Sequence>
		<Sequence from={BAR + 4}>
			<Audio src={staticFile('cafe/sfx/clink.wav')} volume={0.35} />
		</Sequence>
		<Audio src={staticFile('cheesewine/music/evening-bed.mp3')} volume={0.85} />
	</AbsoluteFill>
);
