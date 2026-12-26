import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CREAM, display, sans} from '../brand';
import {BRAND} from '../reel/data';

/**
 * The Cheese & Wine offer over the poster photo, framed so the whole platter shows.
 * Post: 1080x1350 feed size. Story: 1080x1920, words clear of what Instagram covers.
 */

const DARK = '23,18,14';
const GOLD_LIGHT = '#d9b680';
const CANDLE = [0.759, 0.494];

const FORMATS = {
	post: {photoW: 1290, photoX: -177, photoY: 344, top: 50, day: 70, title: 142, offer: 38, bottom: 988, price: 104, time: 62, booking: 35, logo: 170},
	/** Reel cover: words stay in y 240 to 1680, what the profile grid shows, with the logo below that. */
	cover: {photoW: 1300, photoX: -180, photoY: 680, top: 262, day: 86, title: 146, offer: 44, bottom: 1334, price: 118, time: 70, booking: 39, logo: 220},
	story: {photoW: 1340, photoX: -190, photoY: 672, top: 236, day: 90, title: 148, offer: 46, bottom: 1350, price: 122, time: 72, booking: 40, logo: 220},
};

export const CheeseWineOffer: React.FC<{format: keyof typeof FORMATS}> = ({format}) => {
	const f = FORMATS[format];
	const h = f.photoW / 2;
	const glow = h * 0.62;
	const c = (a: number) => `rgba(${DARK},${a})`;
	const column: React.CSSProperties = {position: 'absolute', left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', whiteSpace: 'nowrap'};
	return (
		<AbsoluteFill style={{background: c(1)}}>
			<div style={{position: 'absolute', left: f.photoX, top: f.photoY, width: f.photoW, height: h, overflow: 'hidden'}}>
				<Img src={staticFile('cheesewine/table.jpg')} style={{width: '100%', height: '100%', filter: 'brightness(0.98) saturate(1.12) sepia(0.1)'}} />
				<div style={{position: 'absolute', left: CANDLE[0] * f.photoW - glow, top: CANDLE[1] * h - glow, width: 2 * glow, height: 2 * glow, mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,176,84,0.45) 0%, rgba(240,140,50,0.17) 30%, rgba(0,0,0,0) 68%)'}} />
				<AbsoluteFill style={{background: `linear-gradient(180deg, ${c(1)} 0%, ${c(0.55)} 9%, ${c(0)} 24%, ${c(0)} 88%, ${c(1)} 100%)`}} />
			</div>
			<div style={{...column, top: f.top}}>
				<span style={{fontFamily: display, fontSize: f.day, lineHeight: 1, color: CREAM}}>Every Wednesday</span>
				<span style={{fontFamily: display, fontSize: f.title, lineHeight: 1, color: GOLD_LIGHT, marginTop: 18}}>Cheese & Wine</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: f.offer, lineHeight: 1.28, color: CREAM, marginTop: 18}}>
					One bottle of wine and
					<br />
					one cheese board for two
				</span>
			</div>
			<div style={{...column, top: f.bottom}}>
				<span style={{fontFamily: display, fontSize: f.price, lineHeight: 1, color: GOLD_LIGHT}}>$30 per person</span>
				<span style={{fontFamily: display, fontSize: f.time, lineHeight: 1, color: CREAM, marginTop: 10}}>Starting 6 pm</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: f.booking, color: CREAM, marginTop: 12}}>Booking is a must. WhatsApp {BRAND.whatsapp}</span>
				<Img src={staticFile('reel/brand/logo-white.png')} style={{width: f.logo, marginTop: format === 'cover' ? 74 : 16}} />
			</div>
		</AbsoluteFill>
	);
};
