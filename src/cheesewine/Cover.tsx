import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CREAM, display, sans} from '../brand';
import {BRAND} from '../reel/data';
import {BOARD_PHOTO} from './data';
import {GOLD_LIGHT} from './Main';

/**
 * Cover for the Cheese & Wine reel. All text sits between y 240 and 1680, the 3:4 area
 * the Instagram profile grid shows.
 */

const DARK = '23,18,14';
const PHOTO_W = 1440;
const PHOTO_H = (PHOTO_W * 2000) / 1125;
const PHOTO_X = 0.425; // photo point at the horizontal centre
const BOARD_Y = 0.712; // board centre in the photo, placed at y 1085

export const CheeseWineCover: React.FC = () => (
	<AbsoluteFill style={{background: `rgb(${DARK})`}}>
		<Img src={staticFile(BOARD_PHOTO)} style={{position: 'absolute', left: 540 - PHOTO_X * PHOTO_W, top: 1085 - BOARD_Y * PHOTO_H, width: PHOTO_W, height: PHOTO_H, maxWidth: 'none'}} />
		<AbsoluteFill style={{background: `linear-gradient(180deg, rgb(${DARK}) 0%, rgb(${DARK}) 33%, rgba(${DARK},0.72) 39%, rgba(${DARK},0) 47%, rgba(${DARK},0) 64%, rgba(${DARK},0.9) 71%, rgb(${DARK}) 78%)`}} />
		<div style={{position: 'absolute', left: 80, right: 80, top: 262, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
			<span style={{fontFamily: display, fontSize: 92, lineHeight: 1, color: CREAM}}>Every Wednesday</span>
			<span style={{fontFamily: display, fontSize: 148, lineHeight: 1, color: GOLD_LIGHT, whiteSpace: 'nowrap', marginTop: 24}}>Cheese & Wine</span>
			<span style={{fontFamily: sans, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: CREAM, marginTop: 26}}>
				One bottle of wine and
				<br />
				one cheese board for two
			</span>
		</div>
		<div style={{position: 'absolute', left: 80, right: 80, top: 1382, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
			<span style={{fontFamily: display, fontSize: 124, lineHeight: 1, color: GOLD_LIGHT, whiteSpace: 'nowrap'}}>$30 per person</span>
			<span style={{fontFamily: display, fontSize: 72, lineHeight: 1, color: CREAM, marginTop: 14}}>Starting 6 pm</span>
			<span style={{fontFamily: sans, fontWeight: 700, fontSize: 38, color: CREAM, marginTop: 14, whiteSpace: 'nowrap'}}>Booking is a must. WhatsApp {BRAND.whatsapp}</span>
		</div>
		<Img src={staticFile('reel/brand/logo-white.png')} style={{position: 'absolute', left: 415, top: 1722, width: 250}} />
	</AbsoluteFill>
);
