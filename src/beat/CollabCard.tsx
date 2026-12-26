import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CREAM, display, GOLD, sans} from '../brand';

/**
 * Partner card for a BeatReel: the Luciole and partner logos on a charcoal panel, joined by
 * a gold cross. Partner logos need a transparent background and light lettering.
 */

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const CollabCard: React.FC<{kicker: string; logo: string; logoWidth: number; line: string; frames: number}> = ({kicker, logo, logoWidth, line, frames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = (at: number) => spring({frame: frame - at, fps, config: {damping: 16, stiffness: 150}});
	const exit = interpolate(frame, [frames - 7, frames], [1, 0], clamp);
	const [card, ours, cross, theirs, text] = [0, 5, 11, 16, 24].map(pop);
	return (
		<AbsoluteFill style={{opacity: exit}}>
			<AbsoluteFill style={{background: 'rgba(41,41,41,0.4)', opacity: card}} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				<div
					style={{
						width: 880,
						padding: '56px 40px 60px',
						borderRadius: 40,
						background: 'rgba(41,41,41,0.95)',
						border: `3px solid ${GOLD}`,
						boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						opacity: card,
						transform: `scale(${0.94 + 0.06 * card})`,
					}}
				>
					<span style={{fontFamily: sans, fontWeight: 700, fontSize: 28, letterSpacing: '0.24em', textTransform: 'uppercase', color: GOLD}}>{kicker}</span>
					<Img src={staticFile('reel/brand/logo-white.png')} style={{width: 520, marginTop: 34, opacity: ours, transform: `translateY(${(1 - ours) * -30}px)`}} />
					<svg width={52} height={52} viewBox="0 0 52 52" style={{margin: '30px 0', opacity: cross, transform: `rotate(${(1 - cross) * -90}deg) scale(${cross})`}}>
						<path d="M8 8 44 44M44 8 8 44" stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
					</svg>
					<Img src={staticFile(logo)} style={{width: logoWidth, opacity: theirs, transform: `translateY(${(1 - theirs) * 30}px)`}} />
					<span style={{fontFamily: display, fontSize: 56, lineHeight: 1.15, color: CREAM, marginTop: 40, textAlign: 'center', opacity: text}}>{line}</span>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
