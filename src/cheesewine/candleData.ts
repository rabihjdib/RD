/**
 * "Every Wednesday, Cheese & Wine" reel: two camera moves over the candle and wine glass photo
 * (`table.jpg`, framed to the right of its board so that board never shows), then the client's own
 * footage of the real platter, one offer line per scene, then the logo outro.
 * platter-video.mp4: client clip, honey lid rebranded to Luciole, evening grade, at its filmed
 * speed (faster looked shaky) and stabilised: three moves of 100, 100 and 212 frames, each a
 * smooth path fitted to the handheld one, the last easing to a stop under the outro. `clip` is the frame it starts from.
 *
 * A view is [x, y, h]: centre of the frame inside the photo (0..1) and how much of the photo
 * height fills the screen (1 = all of it). Each scene lasts one 2.8 s bar of the music bed:
 *   python3 scripts/make_cafe_music.py --duration 18.2 --outro 14 --bpm 86 --melody-from 1 \
 *     --out public/cheesewine/music/evening-bed.mp3
 * Offer wording follows the client's poster, except the hours: start time only, at their request.
 */

export type View = [x: number, y: number, h: number];
export type Scene = {clip?: number; from: View; to: View; kicker?: string; lines: string[]; size: number; at: 'top' | 'bottom'; sub?: string};

export const BAR = 84; // frames at 30 fps
export const OUTRO = 126;
export const PHOTO = {src: 'cheesewine/table.jpg', ratio: 2};
export const CLIP = 'cheesewine/platter-video.mp4';
export const CANDLE: [number, number] = [0.759, 0.494];

const STILL: {from: View; to: View} = {from: [0.5, 0.5, 1], to: [0.5, 0.5, 1]}; // footage brings its own camera move

export const SCENES: Scene[] = [
	{from: [0.808, 0.38, 0.6], to: [0.835, 0.46, 0.74], lines: ['Every', 'Wednesday'], size: 184, at: 'top', sub: 'Cheese & Wine'},
	{from: [0.85, 0.42, 0.78], to: [0.85, 0.36, 0.64], lines: ['One bottle', 'of wine'], size: 150, at: 'bottom'},
	{clip: 0, ...STILL, lines: ['One cheese', 'board'], size: 150, at: 'bottom', sub: 'for two'},
	{clip: 100, ...STILL, lines: ['$30'], size: 270, at: 'top', sub: 'per person'},
	{clip: 200, ...STILL, kicker: 'Every Wednesday', lines: ['Starting 6 pm'], size: 150, at: 'top'},
];
