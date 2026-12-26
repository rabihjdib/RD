/**
 * "Every Wednesday, Cheese & Wine" reel. Clips and the board photo are the client's own
 * AI-generated visuals, prepared by scripts/prep_cheesewine_clips.py: graded for evening, shaded
 * where the words sit, retimed 24 -> 30 fps, and muted. `front` is the couple cut out, so the
 * title sits on the wall behind them.
 *
 * Cuts land on half bars (42 frames) of the music bed, whose bar is 2.8 s:
 *   python3 scripts/make_cafe_music.py --duration 18.2 --outro 14 --bpm 86 --melody-from 1 \
 *     --out public/cheesewine/music/evening-bed.mp3
 * Offer wording follows the client's poster, except the hours: start time only, at their request. $30 is per person.
 */

export type Line = {text: string; size: number; color?: 'gold' | 'cream'};
export type Scene = {
	clip?: string;
	front?: string;
	/** Frames on screen before the next scene starts. */
	length: number;
	enter?: 'firefly' | 'zoom';
	lines: Line[];
	/** Top of the text block, px. */
	top: number;
	/** Frame the words start to appear. */
	at: number;
};

export const OUTRO = 126;
export const OVERLAP = 10; // each scene keeps playing under the next one's entrance

export const SCENES: Scene[] = [
	{clip: 'toast.mp4', front: 'toast-front.webm', length: 84, top: 222, at: -14, lines: [{text: 'Every Wednesday', size: 108, color: 'cream'}, {text: 'Cheese & Wine', size: 140}]},
	{clip: 'board.mp4', length: 126, enter: 'firefly', top: 240, at: 52, lines: [{text: 'One cheese', size: 132}, {text: 'board for two', size: 132}]},
	{clip: 'wine.mp4', length: 84, enter: 'zoom', top: 1230, at: 6, lines: [{text: 'One bottle', size: 140}, {text: 'of wine', size: 140}]},
	{clip: 'laugh.mp4', length: 63, enter: 'zoom', top: 1190, at: 4, lines: [{text: '$30', size: 230}, {text: 'per person', size: 100, color: 'cream'}]},
	{length: 63, enter: 'firefly', top: 262, at: 4, lines: [{text: 'Every Wednesday', size: 96, color: 'cream'}, {text: 'Starting 6 pm', size: 150}]},
];

/** Frames, from the reel's start, that carry a sound. */
export const TOAST_CLINK = 54;
export const BOARD_LANDS = 84 + 32;
export const SPEED_RAMP = 84 + 42;

export const BOARD_PHOTO = 'cheesewine/board-for-two.jpg';
