import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CREAM, display, sans} from '../brand';
import {BRAND} from '../reel/data';
import {GOLD_LIGHT} from './Main';

/**
 * Second look for the Cheese & Wine offer: the full cheese and cold cuts board from the
 * client's footage, logo on top. Same two sizes as Offer.tsx.
 */

const DARK = '23,18,14';
const RATIO = 16 / 9;
const BOARD: [number, number] = [0.462, 0.655]; // board centre in the photo

const FORMATS = {
	post: {photoW: 1080, boardY: 800, fade: [372, 640, 1010, 1100], top: 48, logo: 170, day: 62, title: 134, offer: 35, bottom: 1086, price: 94, time: 56, booking: 34},
	story: {photoW: 1130, boardY: 1104, fade: [590, 900, 1330, 1430], top: 236, logo: 210, day: 80, title: 146, offer: 40, bottom: 1396, price: 122, time: 76, booking: 40},
};

export const CheeseWineOfferBoard: React.FC<{format: 'post' | 'story'}> = ({format}) => {
	const f = FORMATS[format];
	const c = (a: number) => `rgba(${DARK},${a})`;
	const column: React.CSSProperties = {position: 'absolute', left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', whiteSpace: 'nowrap'};
	return (
		<AbsoluteFill style={{background: c(1)}}>
			<Img src={staticFile('cheesewine/board-and-wine.jpg')} style={{position: 'absolute', left: Math.min(0, 540 - BOARD[0] * f.photoW), top: f.boardY - BOARD[1] * f.photoW * RATIO, width: f.photoW, height: f.photoW * RATIO, maxWidth: 'none'}} />
			<AbsoluteFill style={{background: `linear-gradient(180deg, ${c(1)} ${f.fade[0]}px, ${c(0)} ${f.fade[1]}px, ${c(0)} ${f.fade[2]}px, ${c(1)} ${f.fade[3]}px)`}} />
			<div style={{...column, top: f.top}}>
				<Img src={staticFile('reel/brand/logo-white.png')} style={{width: f.logo}} />
				<span style={{fontFamily: display, fontSize: f.day, lineHeight: 1, color: CREAM, marginTop: f.day * 0.3}}>Every Wednesday</span>
				<span style={{fontFamily: display, fontSize: f.title, lineHeight: 1, color: GOLD_LIGHT, marginTop: 10}}>Cheese & Wine</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: f.offer, color: CREAM, marginTop: 12}}>One bottle of wine and one cheese board for two</span>
			</div>
			<div style={{...column, top: f.bottom}}>
				<span style={{fontFamily: display, fontSize: f.price, lineHeight: 1, color: GOLD_LIGHT}}>$30 per person</span>
				<span style={{fontFamily: display, fontSize: f.time, lineHeight: 1, color: CREAM, marginTop: 10}}>Starting 6 pm</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: f.booking, color: CREAM, marginTop: 14}}>Booking is a must. WhatsApp {BRAND.whatsapp}</span>
			</div>
		</AbsoluteFill>
	);
};
