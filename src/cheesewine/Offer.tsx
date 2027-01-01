import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CREAM, display, sans} from '../brand';
import {BRAND} from '../reel/data';

/**
 * The Cheese & Wine offer over the client's real platter, laid sideways so all of it shows.
 * The post adds a plain bottle and two glasses of red wine (scripts/render_platter_wine.py).
 * Post: 1080x1350 feed size. Story: 1080x1920, words clear of what Instagram covers.
 */

const DARK = '23,18,14';
const GOLD_LIGHT = '#d9b680';
const SLATE = {w: 2880, h: 4800}; // platter.jpg; the photo itself is the centre 2048x2560
const GRADE = 'brightness(1.04) saturate(1.1) sepia(0.06)';

const FORMATS = {
	post: {board: 960, y: 668, h: 680, top: 50, day: 70, title: 142, offer: 38, bottom: 988, price: 104, time: 62, booking: 35, logo: 170},
	/** Reel cover: words stay in y 240 to 1680, what the profile grid shows, with the logo below that. */
	cover: {board: 1030, y: 985, h: 750, top: 262, day: 86, title: 146, offer: 44, bottom: 1334, price: 118, time: 70, booking: 39, logo: 220},
	story: {board: 1040, y: 994, h: 770, top: 236, day: 90, title: 148, offer: 46, bottom: 1350, price: 122, time: 72, booking: 40, logo: 220},
};

export const CheeseWineOffer: React.FC<{format: keyof typeof FORMATS}> = ({format}) => {
	const f = FORMATS[format];
	const scale = f.board / 2560;
	const c = (a: number) => `rgba(${DARK},${a})`;
	const column: React.CSSProperties = {position: 'absolute', left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', whiteSpace: 'nowrap'};
	return (
		<AbsoluteFill style={{background: c(1)}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: f.y - f.h / 2, height: f.h, overflow: 'hidden'}}>
				{format === 'post' ? (
					<Img src={staticFile('cheesewine/platter-wine.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 680, filter: 'brightness(1.05) contrast(1.1) saturate(1.1) sepia(0.06)'}} />
				) : (
					<Img
						src={staticFile('cheesewine/platter.jpg')}
						style={{position: 'absolute', left: 540 - SLATE.w / 2, top: f.h / 2 - SLATE.h / 2, width: SLATE.w, height: SLATE.h, maxWidth: 'none', transform: `rotate(90deg) scale(${scale})`, filter: GRADE}}
					/>
				)}
				{/* The wine render brings its own light; a screen glow would grey the dark bottle. */}
				{format === 'post' ? null : <AbsoluteFill style={{mixBlendMode: 'screen', background: 'radial-gradient(circle at 96% 18%, rgba(255,176,84,0.3) 0%, rgba(240,140,50,0.1) 34%, rgba(0,0,0,0) 62%)'}} />}
				<AbsoluteFill style={{background: `linear-gradient(180deg, ${c(1)} 0%, ${c(0)} 15%, ${c(0)} 86%, ${c(1)} 100%)`}} />
			</div>
			<div style={{...column, top: f.top}}>
				<span style={{fontFamily: display, fontSize: f.day, lineHeight: 1, color: CREAM}}>Every Wednesday</span>
				<span style={{fontFamily: display, fontSize: f.title, lineHeight: 1, color: GOLD_LIGHT, marginTop: 18}}>Cheese & Wine</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: f.offer, lineHeight: 1.28, color: CREAM, marginTop: 18}}>
					One bottle of wine and{format === 'post' ? ' ' : <br />}
					one cheese board for two
				</span>
			</div>
			<div style={{...column, top: f.bottom}}>
				<span style={{fontFamily: display, fontSize: f.price, lineHeight: 1, color: GOLD_LIGHT}}>$30 per person</span>
				<span style={{fontFamily: display, fontSize: f.time, lineHeight: 1, color: CREAM, marginTop: 10}}>Starting 6 pm</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: f.booking, color: CREAM, marginTop: 12}}>Booking is a must. WhatsApp {BRAND.whatsapp}</span>
				<Img src={staticFile('reel/brand/logo-white.png')} style={{width: f.logo, marginTop: format === 'cover' ? 92 : 16}} />
			</div>
		</AbsoluteFill>
	);
};
