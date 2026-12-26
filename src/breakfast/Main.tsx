import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CHARCOAL, CREAM, display, GOLD, sans} from '../brand';
import {DURATION, END_AT, END_FRAMES, OVERLAP, SHOTS, type Shot, STARTS, VOICE} from './data';

export const BREAKFAST_DURATION = DURATION;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const T = OVERLAP;

// --- Transitions ------------------------------------------------------------------------

const Blur: React.FC<{id: string; x?: number; y?: number}> = ({id, x = 0, y = 0}) => (
	<svg width="0" height="0" style={{position: 'absolute'}}>
		<filter id={id} x="-10%" y="-10%" width="120%" height="120%">
			<feGaussianBlur stdDeviation={`${x} ${y}`} />
		</filter>
	</svg>
);

/** The café's own arch: opens from the counter upwards. */
const archPath = (p: number) => {
	const w = 200 + 1500 * p;
	const h = 100 + 2900 * p;
	const l = 540 - w / 2;
	const base = 1920;
	const top = Math.min(base, base - h + w / 2);
	return `M ${l} ${base} L ${l} ${top} A ${w / 2} ${w / 2} 0 0 1 ${l + w} ${top} L ${l + w} ${base} Z`;
};

const ShotView: React.FC<{shot: Shot; index: number}> = ({shot, index}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const next = SHOTS[index + 1]?.enter ?? 'arch';
	const inP = shot.enter === 'none' ? 1 : interpolate(f, [0, T], [0, 1], {...clamp, easing: shot.enter === 'push' ? inOut : out});
	const outP = interpolate(f, [shot.frames, shot.frames + T], [0, 1], {...clamp, easing: next === 'push' ? inOut : out});

	let y = 0;
	let scale = (shot.scale ?? 1) * interpolate(f, [0, shot.frames + T], [1, 1.045], clamp);
	let opacity = 1;
	let blurY = 0;
	let soft = 0;
	if (shot.enter === 'push') {
		y += (1 - inP) * 1920;
		blurY = Math.sin(inP * Math.PI) * 34;
	}
	if (shot.enter === 'zoom') {
		opacity = interpolate(f, [0, T - 1], [0, 1], clamp);
		scale *= 1 + (1 - inP) * 0.16;
		soft = (1 - inP) * 14;
	}
	if (next === 'push') {
		y -= outP * 1920;
		blurY = Math.max(blurY, Math.sin(outP * Math.PI) * 34);
	}
	if (next === 'zoom') scale *= 1 + outP * 0.1;
	if (shot.punchAt) scale *= 1 + 0.13 * spring({frame: f - shot.punchAt, fps, config: {damping: 20, stiffness: 110}});

	const id = `mb-${index}`;
	const filter = blurY > 0.5 ? `url(#${id})` : soft > 0.3 ? `blur(${soft}px)` : undefined;
	const arch = shot.enter === 'arch' && f < T + 7 ? interpolate(f, [0, T + 6], [0, 1], {...clamp, easing: inOut}) : null;

	return (
		<AbsoluteFill>
			<Blur id={id} y={blurY} />
			<AbsoluteFill style={{clipPath: arch === null ? undefined : `path('${archPath(arch)}')`, opacity}}>
				<AbsoluteFill style={{transform: `translateY(${y}px)`, filter}}>
					<AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: shot.origin ?? '50% 50%'}}>
						<OffthreadVideo src={staticFile(`breakfast/${shot.clip}.mp4`)} trimBefore={shot.from} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</AbsoluteFill>
				</AbsoluteFill>
			</AbsoluteFill>
			{arch === null ? null : (
				<svg width="1080" height="1920" style={{position: 'absolute'}}>
					<path d={archPath(arch)} fill="none" stroke={GOLD} strokeWidth={9} />
				</svg>
			)}
		</AbsoluteFill>
	);
};

// --- Text -------------------------------------------------------------------------------

const shadow = '0 2px 5px rgba(20,16,12,0.75), 0 4px 18px rgba(20,16,12,0.6)';

/** Letters rise out of a mask one after another. */
const Letters: React.FC<{text: string; delay?: number; step?: number; style?: React.CSSProperties}> = ({text, delay = 0, step = 0.7, style}) => {
	const f = useCurrentFrame();
	let n = 0;
	return (
		<div style={{whiteSpace: 'nowrap', textShadow: shadow, ...style}}>
			{text.split(' ').map((word, w) => (
				<React.Fragment key={w}>
					{w ? ' ' : null}
					<span style={{display: 'inline-block'}}>
						{word.split('').map((c, i) => {
							const p = interpolate(f - delay - n++ * step, [0, 11], [0, 1], {...clamp, easing: out});
							return (
								<span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 0.7}em) rotate(${(1 - p) * 7}deg)`, filter: p < 0.98 ? `blur(${(1 - p) * 9}px)` : undefined}}>
									{c}
								</span>
							);
						})}
					</span>
				</React.Fragment>
			))}
		</div>
	);
};

const Rule: React.FC<{delay: number; width?: number}> = ({delay, width = 220}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - delay, [0, 14], [0, 1], {...clamp, easing: out});
	return <div style={{width: width * p, height: 4, borderRadius: 2, background: GOLD, margin: '22px 0'}} />;
};

/** Positioned text block. No scrim: the footage keeps its original colours, only the letters carry a shadow. */
const Block: React.FC<{y: number; frames: number; children: React.ReactNode}> = ({y, frames, children}) => {
	const f = useCurrentFrame();
	const leave = interpolate(f, [frames - 7, frames], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, top: y, transform: `translateY(-50%) translateY(${-leave * 40}px)`, opacity: 1 - leave, filter: leave > 0.02 ? `blur(${leave * 10}px)` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fffdf6'}}>
				{children}
			</div>
		</AbsoluteFill>
	);
};

const big: React.CSSProperties = {fontFamily: display, fontSize: 118, lineHeight: 1.12};
const small: React.CSSProperties = {fontFamily: sans, fontWeight: 700, fontSize: 50, lineHeight: 1.2};

const At: React.FC<{from: number; frames: number; children: React.ReactNode}> = ({from, frames, children}) => (
	<Sequence from={from} durationInFrames={frames} layout="none">
		{children}
	</Sequence>
);

const TitleLogo: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: f - 9, fps, config: {damping: 17, stiffness: 120}});
	return <Img src={staticFile('reel/brand/logo-white.png')} style={{width: 640, marginTop: 6, opacity: Math.min(1, p * 1.3), transform: `translateY(${(1 - p) * 50}px) scale(${0.88 + 0.12 * p})`, filter: `blur(${Math.max(0, 1 - p) * 12}px) drop-shadow(0 4px 16px rgba(20,16,12,0.55))`}} />;
};

/** Cream arch card, so the price reads on the white table without touching the footage. */
const Price: React.FC<{frames: number}> = ({frames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const card = spring({frame: f, fps, config: {damping: 15, stiffness: 130}});
	const p = spring({frame: f - 4, fps, config: {damping: 11, stiffness: 150, mass: 0.7}});
	const q = interpolate(f, [9, 19], [0, 1], {...clamp, easing: out});
	const leave = interpolate(f, [frames - 7, frames], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	return (
		<div style={{position: 'absolute', left: 250, top: 900, width: 580, height: 620, borderRadius: '290px 290px 28px 28px', background: CREAM, border: `5px solid ${GOLD}`, boxSizing: 'border-box', boxShadow: '0 18px 50px rgba(20,16,12,0.3)', color: CHARCOAL, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 50, opacity: Math.min(1, card * 1.5) * (1 - leave), transform: `translateY(${(1 - card) * 160 + leave * 60}px) scale(${0.85 + 0.15 * card})`}}>
			<div style={{fontFamily: display, fontSize: 270, lineHeight: 1, opacity: Math.min(1, p * 1.6), transform: `scale(${0.55 + 0.45 * p})`}}>$12</div>
			<div style={{width: 160 * q, height: 4, background: GOLD, margin: '26px 0 22px'}} />
			<div style={{fontFamily: sans, fontWeight: 700, fontSize: 56, opacity: q, transform: `translateY(${(1 - q) * 24}px)`}}>per person</div>
		</div>
	);
};

// --- End card ---------------------------------------------------------------------------

const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = interpolate(f, [0, 15], [0, 1], {...clamp, easing: inOut});
	const logo = spring({frame: f - 8, fps, config: {damping: 17, stiffness: 100}});
	const up = (d: number): React.CSSProperties => {
		const q = interpolate(f - d, [0, 13], [0, 1], {...clamp, easing: out});
		return {opacity: q, transform: `translateY(${(1 - q) * 34}px)`};
	};
	const line = interpolate(f, [24, 40], [0, 1], {...clamp, easing: out});
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: CREAM, clipPath: p < 1 ? `path('${archPath(p)}')` : undefined, alignItems: 'center', justifyContent: 'center', color: CHARCOAL, paddingBottom: 90}}>
				<Img src={staticFile('reel/brand/logo-dark.png')} style={{width: 700, opacity: Math.min(1, logo * 1.3), transform: `scale(${0.9 + 0.1 * logo})`}} />
				<div style={{...up(14), fontFamily: display, fontSize: 76, marginTop: 46}}>Breakfast at $12 per person</div>
				<div style={{...up(18), fontFamily: sans, fontWeight: 700, fontSize: 44, marginTop: 18}}>Tuesday to Sunday, 8 to 11 am</div>
				<div style={{width: 240 * line, height: 3, background: GOLD, margin: '48px 0'}} />
				<div style={{...up(26), fontFamily: sans, fontWeight: 700, fontSize: 44}}>Book on WhatsApp</div>
				<div style={{...up(29), fontFamily: sans, fontWeight: 700, fontSize: 76, lineHeight: 1.25}}>81 540 282</div>
				<div style={{...up(33), fontFamily: sans, fontWeight: 700, fontSize: 44, color: '#9a6b3a', marginTop: 14}}>Jounieh Souks</div>
			</AbsoluteFill>
			{p < 1 ? (
				<svg width="1080" height="1920" style={{position: 'absolute'}}>
					<path d={archPath(p)} fill="none" stroke={GOLD} strokeWidth={9} />
				</svg>
			) : null}
		</AbsoluteFill>
	);
};

// --- Reel -------------------------------------------------------------------------------

/** `music` is the bed under public/; the voice ducks it. */
export const BreakfastReel: React.FC<{music?: string; musicVolume?: number}> = ({music = 'cafe/music/cafe-bed.mp3', musicVolume = 0.75}) => {
	const v0 = STARTS[2];
	const v1 = STARTS[4] + 49; // end of voice2's tail
	const s6 = STARTS[6];
	const level = (f: number) => {
		const talk = Math.max(interpolate(f, [v0 - 6, v0, v1, v1 + 18], [0, 1, 1, 0], clamp), interpolate(f, [s6 - 6, s6, s6 + 42, s6 + 54], [0, 1, 1, 0], clamp));
		return musicVolume * (1 - 0.68 * talk) * interpolate(f, [DURATION - 30, DURATION - 1], [1, 0], clamp);
	};
	return (
		<AbsoluteFill style={{background: CREAM}}>
			{SHOTS.map((s, i) => (
				<Sequence key={i} from={STARTS[i]} durationInFrames={s.frames + (i === SHOTS.length - 1 ? 8 : T)}>
					<ShotView shot={s} index={i} />
				</Sequence>
			))}

			<At from={2} frames={42}>
				<Block y={800} frames={42}>
					<Letters text="Breakfast at" style={{...big, fontSize: 128}} />
					<TitleLogo />
				</Block>
			</At>
			<At from={STARTS[2] + 21} frames={44}>
				<Block y={1330} frames={44}>
					<Letters text="Special breakfast" style={big} />
					<Letters text="bundles" delay={8} style={big} />
				</Block>
			</At>
			<At from={STARTS[2] + 79} frames={52}>
				<Block y={1330} frames={52}>
					<Letters text="Tuesday to Sunday" style={{...big, fontSize: 112}} />
					<Rule delay={9} />
					<Letters text="8 to 11 am" delay={11} style={{...small, fontSize: 78}} />
				</Block>
			</At>
			<At from={STARTS[3] + 7} frames={48}>
				<Block y={1290} frames={48}>
					<Letters text="Any dish" style={{...big, fontSize: 140}} />
					<Letters text="from Eggs & More" delay={8} style={{...big, fontSize: 92}} />
				</Block>
			</At>
			<At from={STARTS[4] + 7} frames={50}>
				<Block y={470} frames={50}>
					<Letters text="& any coffee" style={{...big, fontSize: 140}} />
					<Letters text="from our menu" delay={8} style={{...big, fontSize: 92}} />
				</Block>
			</At>
			<At from={STARTS[5] + 4} frames={42}>
				<Price frames={42} />
			</At>
			<At from={STARTS[6] + 10} frames={40}>
				<Block y={1540} frames={40}>
					<Letters text="See you at breakfast" style={{...big, fontSize: 104}} />
				</Block>
			</At>
			<Sequence from={END_AT} durationInFrames={END_FRAMES}>
				<EndCard />
			</Sequence>

			{VOICE.map((v) => (
				<Sequence key={v.src} from={v.at}>
					<Audio src={staticFile(v.src)} />
				</Sequence>
			))}
			<Audio src={staticFile(music)} volume={level} />
			{[1, 3, 4].map((i) => (
				<Sequence key={i} from={STARTS[i] - 2} durationInFrames={14}>
					<Audio src={staticFile('reel/sfx/whoosh.wav')} volume={0.16} />
				</Sequence>
			))}
			<Sequence from={STARTS[5] + 5}>
				<Audio src={staticFile('cafe/sfx/chime.wav')} volume={0.4} />
			</Sequence>
			<Sequence from={END_AT + 6}>
				<Audio src={staticFile('reel/sfx/sparkle.wav')} volume={0.3} />
			</Sequence>
		</AbsoluteFill>
	);
};

/** Cover still: the full table from above (IMG_6603), title on the floor inside the 3:4 grid crop. */
export const BreakfastCover: React.FC = () => (
	<AbsoluteFill>
		<Img src={staticFile('breakfast/cover-ai-zoom.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 256, display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fffdf6'}}>
			<div style={{fontFamily: display, fontSize: 100, lineHeight: 1, textShadow: shadow}}>Breakfast at</div>
			<Img src={staticFile('reel/brand/logo-white.png')} style={{width: 480, marginTop: 0, filter: 'drop-shadow(0 3px 10px rgba(20,16,12,0.6))'}} />
		</div>
		{/* Offer arch over the empty tray, clear of the food and inside the 3:4 grid crop */}
		<div style={{position: 'absolute', left: 392, top: 1296, width: 344, height: 374, borderRadius: '172px 172px 20px 20px', background: CREAM, border: `4px solid ${GOLD}`, boxSizing: 'border-box', boxShadow: '0 12px 34px rgba(20,16,12,0.35)', color: CHARCOAL, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 40}}>
			<div style={{fontFamily: display, fontSize: 172, lineHeight: 1}}>$12</div>
			<div style={{width: 100, height: 3, background: GOLD, margin: '14px 0 12px'}} />
			<div style={{fontFamily: sans, fontWeight: 700, fontSize: 44, lineHeight: 1.2}}>per person</div>
		</div>
	</AbsoluteFill>
);
