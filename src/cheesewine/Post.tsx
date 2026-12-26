import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CREAM, display, sans} from '../brand';
import {BRAND} from '../reel/data';
import {BOARD_PHOTO} from './data';
import {GOLD_LIGHT} from './Main';

/** Instagram feed post, 1080x1350 (4:5). The profile grid trims about 34 px off each side. */

const DARK = '23,18,14';
const PHOTO_W = 1460;
const PHOTO_H = (PHOTO_W * 2000) / 1125;

export const CheeseWinePost: React.FC = () => (
	<AbsoluteFill style={{background: `rgb(${DARK})`}}>
		<Img src={staticFile(BOARD_PHOTO)} style={{position: 'absolute', left: 540 - 0.425 * PHOTO_W, top: 800 - 0.712 * PHOTO_H, width: PHOTO_W, height: PHOTO_H, maxWidth: 'none'}} />
		<AbsoluteFill style={{background: `linear-gradient(180deg, rgb(${DARK}) 0%, rgb(${DARK}) 29%, rgba(${DARK},0.7) 37%, rgba(${DARK},0) 46%, rgba(${DARK},0) 71%, rgba(${DARK},0.9) 79%, rgb(${DARK}) 86%)`}} />
		<div style={{position: 'absolute', left: 70, right: 70, top: 62, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
			<Img src={staticFile('reel/brand/logo-white.png')} style={{width: 190}} />
			<span style={{fontFamily: display, fontSize: 70, lineHeight: 1, color: CREAM, marginTop: 24}}>Every Wednesday</span>
			<span style={{fontFamily: display, fontSize: 142, lineHeight: 1, color: GOLD_LIGHT, whiteSpace: 'nowrap', marginTop: 12}}>Cheese & Wine</span>
			<span style={{fontFamily: sans, fontWeight: 700, fontSize: 36, color: CREAM, marginTop: 14, whiteSpace: 'nowrap'}}>One bottle of wine and one cheese board for two</span>
		</div>
		<div style={{position: 'absolute', left: 70, right: 70, bottom: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
			<span style={{fontFamily: display, fontSize: 104, lineHeight: 1, color: GOLD_LIGHT, whiteSpace: 'nowrap'}}>$30 per person</span>
			<span style={{fontFamily: display, fontSize: 62, lineHeight: 1, color: CREAM, marginTop: 10}}>Starting 6 pm</span>
			<span style={{fontFamily: sans, fontWeight: 700, fontSize: 36, color: CREAM, marginTop: 16, whiteSpace: 'nowrap'}}>Booking is a must. WhatsApp {BRAND.whatsapp}</span>
		</div>
	</AbsoluteFill>
);
