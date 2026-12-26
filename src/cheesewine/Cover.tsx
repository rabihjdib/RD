import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CREAM, display, sans} from '../brand';
import {BRAND} from '../reel/data';
import {CANDLE, PHOTO} from './data';

/**
 * Cover for the Cheese & Wine reel. All text sits between y 240 and 1680, the 3:4 area
 * the Instagram profile grid shows.
 */

const DARK = '23,18,14';
const GOLD_LIGHT = '#d9b680';
const PHOTO_H = 1140;
const PHOTO_TOP = 515;
const PHOTO_X = 0.665; // photo point at the horizontal centre

export const CheeseWineCover: React.FC = () => {
	const w = PHOTO_H * PHOTO.ratio;
	const left = 540 - PHOTO_X * w;
	const cx = left + CANDLE[0] * w;
	const cy = PHOTO_TOP + CANDLE[1] * PHOTO_H;
	return (
		<AbsoluteFill style={{background: `rgb(${DARK})`}}>
			<Img src={staticFile(PHOTO.src)} style={{position: 'absolute', left, top: PHOTO_TOP, width: w, height: PHOTO_H, maxWidth: 'none', filter: 'brightness(0.95) saturate(1.12) sepia(0.1)'}} />
			<div style={{position: 'absolute', left: cx - 560, top: cy - 560, width: 1120, height: 1120, mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,176,84,0.5) 0%, rgba(240,140,50,0.2) 30%, rgba(0,0,0,0) 68%)'}} />
			<AbsoluteFill style={{background: `linear-gradient(180deg, rgb(${DARK}) 0%, rgb(${DARK}) 34%, rgba(${DARK},0.75) 42%, rgba(${DARK},0) 54%, rgba(${DARK},0) 60%, rgba(${DARK},0.92) 70.5%, rgb(${DARK}) 78%)`}} />
			<div style={{position: 'absolute', left: 80, right: 80, top: 262, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
				<span style={{fontFamily: display, fontSize: 92, lineHeight: 1, color: CREAM}}>Every Wednesday</span>
				<span style={{fontFamily: display, fontSize: 148, lineHeight: 1, color: GOLD_LIGHT, whiteSpace: 'nowrap', marginTop: 26}}>Cheese & Wine</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: 48, lineHeight: 1.3, color: CREAM, marginTop: 34}}>
					One bottle of wine and
					<br />
					one cheese board for two
				</span>
			</div>
			<div style={{position: 'absolute', left: 80, right: 80, top: 1366, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
				<span style={{fontFamily: display, fontSize: 124, lineHeight: 1, color: GOLD_LIGHT, whiteSpace: 'nowrap'}}>$30 per person</span>
				<span style={{fontFamily: display, fontSize: 72, lineHeight: 1, color: CREAM, marginTop: 14}}>6 to 10 pm</span>
				<span style={{fontFamily: sans, fontWeight: 700, fontSize: 38, color: CREAM, marginTop: 14, whiteSpace: 'nowrap'}}>Booking is a must. WhatsApp {BRAND.whatsapp}</span>
			</div>
			<Img src={staticFile('reel/brand/logo-white.png')} style={{position: 'absolute', left: 415, top: 1722, width: 250}} />
		</AbsoluteFill>
	);
};
