/**
 * Everyday breakfast offer (re-edit of the Christmas breakfast reel, all seasonal references out).
 *
 * Clips are the camera originals converted with each clip's own Dolby Vision metadata (see
 * scripts/dv_convert.sh), no grading, at their native 24fps:
 *   waiter IMG_6596   toast IMG_6603   omelette IMG_6607   tartine IMG_6610
 *   counter IMG_6614 (red paper tree and snowy branch painted out)
 *   cheers IMG_6620 (red wall bow painted out)
 * waiter.mp4 still has red trees in frame outside 2.0-3.9s and 6.2-8.0s: stay inside those ranges.
 *
 * Voice files are cut from the originals: voice1 skips "It's Christmas time", voice2 skips
 * "or tea" and ends before "bas" and the old spoken price (short room tail), voice3 is the sign-off.
 */
export const FPS = 24;
export const OVERLAP = 9; // frames a shot keeps playing under the next one's transition

export type Enter = 'none' | 'push' | 'zoom' | 'arch';
export type Shot = {clip: string; from: number; frames: number; enter: Enter; scale?: number; origin?: string; punchAt?: number};

export const SHOTS: Shot[] = [
	{clip: 'waiter', from: 48, frames: 40, enter: 'none', scale: 1.02},
	{clip: 'omelette', from: 62, frames: 34, enter: 'push'},
	{clip: 'counter', from: 36, frames: 131, enter: 'zoom', punchAt: 67, origin: '88% 32%'},
	{clip: 'tartine', from: 40, frames: 54, enter: 'push'},
	{clip: 'toast', from: 2, frames: 56, enter: 'push', scale: 1.12, origin: '50% 62%'},
	{clip: 'waiter', from: 149, frames: 43, enter: 'zoom', scale: 1.12, origin: '0% 100%'},
	{clip: 'cheers', from: 0, frames: 50, enter: 'arch', origin: '50% 40%'},
];
export const END_FRAMES = 78;

export const STARTS = SHOTS.map((_, i) => SHOTS.slice(0, i).reduce((n, s) => n + s.frames, 0));
export const END_AT = STARTS[SHOTS.length - 1] + SHOTS[SHOTS.length - 1].frames;
export const DURATION = END_AT + END_FRAMES;

export const VOICE = [
	{src: 'breakfast/voice1.mp3', at: STARTS[2]},
	{src: 'breakfast/voice2.mp3', at: STARTS[2] + 156},
	{src: 'breakfast/voice3.mp3', at: STARTS[6]},
];
