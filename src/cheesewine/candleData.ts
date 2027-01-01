/**
 * "Every Wednesday, Cheese & Wine" reel: camera moves over two stills, one offer line per scene,
 * then the logo outro. `table` is the candle and wine glass photo, framed to the right of its
 * board so that board never shows; `platter` is the client's real platter
 * (scripts/prep_cheesewine_platter.py).
 *
 * A view is [x, y, h]: centre of the frame inside the photo (0..1) and how much of the photo
 * height fills the screen (1 = all of it). Each scene lasts one 2.8 s bar of the music bed:
 *   python3 scripts/make_cafe_music.py --duration 18.2 --outro 14 --bpm 86 --melody-from 1 \
 *     --out public/cheesewine/music/evening-bed.mp3
 * Offer wording follows the client's poster, except the hours: start time only, at their request.
 */

export type View = [x: number, y: number, h: number];
export type Scene = {photo: keyof typeof PHOTOS; from: View; to: View; kicker?: string; lines: string[]; size: number; at: 'top' | 'bottom'; sub?: string};

export const BAR = 84; // frames at 30 fps
export const OUTRO = 126;
export const PHOTOS = {table: {src: 'cheesewine/table.jpg', ratio: 2}, platter: {src: 'cheesewine/platter.jpg', ratio: 0.6}};
export const CANDLE: [number, number] = [0.759, 0.494];

export const SCENES: Scene[] = [
	{photo: 'table', from: [0.808, 0.38, 0.6], to: [0.835, 0.46, 0.74], lines: ['Every', 'Wednesday'], size: 184, at: 'top', sub: 'Cheese & Wine'},
	{photo: 'table', from: [0.85, 0.42, 0.78], to: [0.85, 0.36, 0.64], lines: ['One bottle', 'of wine'], size: 150, at: 'bottom'},
	{photo: 'platter', from: [0.43, 0.36, 0.25], to: [0.55, 0.41, 0.28], lines: ['One cheese', 'board'], size: 150, at: 'top', sub: 'for two'},
	{photo: 'platter', from: [0.5, 0.52, 0.3], to: [0.497, 0.475, 0.64], lines: ['$30'], size: 270, at: 'top', sub: 'per person'},
	{photo: 'platter', from: [0.42, 0.6, 0.27], to: [0.54, 0.55, 0.31], kicker: 'Every Wednesday', lines: ['Starting 6 pm'], size: 150, at: 'top'},
];
