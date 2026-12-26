import type {BeatReelConfig} from '../beat/BeatReel';

/**
 * Robotics workshop with Mindscape, Monday January 4, 2027. Facts come from
 * luciolelebanon.com/journal/robotics-workshop-kids-jounieh/.
 *
 * Hook over kids with real robots, the Luciole x Mindscape card, what the kids do, the
 * event details, then the WhatsApp outro. robotics/r_* clips are cut from @mindscapelb
 * Instagram reels (partner footage, muted); the rest is Luciole's own L'Atelier footage.
 * The Mindscape logo is lifted from the end card of the same reels.
 *
 * Bed: scripts/make_reel_music.py --duration 20.4 --outro 15.4 (0.55 s beats, 28 before the outro).
 */
export const ROBOTICS: BeatReelConfig = {
	id: 'robotics',
	fps: 30,
	beat: 0.55,
	shots: [
		{clip: 'robotics/r_mbot', from: 0, beats: 2, focus: [0.4, 0.6]}, // boy face to face with a robot
		{clip: 'robotics/r_gripper', from: 0, beats: 2}, // a robot arm built by a boy
		{clip: 'robotics/r_windmill', from: 0.2, beats: 2},
		{clip: 'robotics/r_build', from: 0, beats: 2},
		{clip: 'atelier/a_room', from: 1.5, beats: 6, sparkle: true}, // behind the partner card
		{clip: 'robotics/r_blocks', from: 0.05, beats: 2},
		{clip: 'robotics/r_spin', from: 0.2, beats: 2},
		{clip: 'robotics/r_thumbs', from: 0, beats: 2},
		{clip: 'atelier/a_lego', from: 1.0, beats: 8}, // behind the details card
	],
	titles: [
		{shot: 0, beats: 8, kicker: 'Robotics workshop for kids', text: 'Can your child build a robot?', bold: true},
		{shot: 5, beats: 6, kicker: '90 minutes, hands on', text: 'Build it and watch it move', bold: true},
	],
	collab: {shot: 4, beats: 6, kicker: 'In collaboration', logo: 'robotics/brand/mindscape.png', logoWidth: 560, line: 'Robotics comes to Luciole'},
	cards: [
		{
			shot: 8,
			beats: 8,
			kicker: 'Save the date',
			heading: 'Monday, January 4',
			rows: [
				{label: 'Time', value: ['4:30 to 6:00 pm'], plain: true},
				{label: 'Ages', value: ['3 to 12']},
				{label: 'Price', value: ['$30 per child']},
				{label: 'Where', value: ['Luciole, Jounieh Souks']},
			],
		},
	],
	whooshAt: [4, 5, 8],
	sfx: [{shot: 0, offset: 0.1, src: 'reel/sfx/pop.wav', volume: 0.5}],
	titleSfx: {src: 'cafe/sfx/chime.wav', volume: 0.3},
	outro: 5.0,
	outroNote: 'Book now for Monday, January 4',
	music: 'robotics/music/robotics-bed.mp3',
	musicLevels: {body: 0.75, outro: 0.85},
};
