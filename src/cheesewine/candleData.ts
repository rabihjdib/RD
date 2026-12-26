/**
 * "Every Wednesday, Cheese & Wine" reel: camera moves over one still (the poster photo,
 * upscaled 4x to public/cheesewine/table.jpg), one offer line per scene, then the logo outro.
 *
 * A view is [x, y, h]: centre of the frame inside the photo (0..1) and how much of the photo
 * height fills the screen (1 = all of it). Each scene lasts one 2.8 s bar of the music bed:
 *   python3 scripts/make_cafe_music.py --duration 18.2 --outro 14 --bpm 86 --melody-from 1 \
 *     --out public/cheesewine/music/evening-bed.mp3
 * Offer wording follows the client's poster, except the hours: start time only, at their request.
 */

export type View = [x: number, y: number, h: number];
export type Scene = {from: View; to: View; kicker?: string; lines: string[]; size: number; at: 'top' | 'bottom'; sub?: string};

export const BAR = 84; // frames at 30 fps
export const OUTRO = 126;
export const PHOTO = {src: 'cheesewine/table.jpg', ratio: 2};
export const CANDLE: [number, number] = [0.759, 0.494];

export const SCENES: Scene[] = [
	{from: [0.765, 0.36, 0.6], to: [0.765, 0.46, 0.9], lines: ['Every', 'Wednesday'], size: 184, at: 'top', sub: 'Cheese & Wine'},
	{from: [0.845, 0.42, 0.8], to: [0.85, 0.36, 0.64], lines: ['One bottle', 'of wine'], size: 150, at: 'bottom'},
	{from: [0.3, 0.6, 0.62], to: [0.52, 0.66, 0.66], lines: ['One cheese', 'board'], size: 150, at: 'top', sub: 'for two'},
	{from: [0.34, 0.5, 1], to: [0.62, 0.5, 1], lines: ['$30'], size: 270, at: 'top', sub: 'per person'},
	{from: [0.5, 0.5, 0.5], to: [0.56, 0.48, 0.78], kicker: 'Every Wednesday', lines: ['Starting 6 pm'], size: 150, at: 'top'},
];
