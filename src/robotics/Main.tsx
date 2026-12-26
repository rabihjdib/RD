import {BeatReel, beatReelDuration} from '../beat/BeatReel';
import {ROBOTICS} from './data';

/** Robotics workshop with Mindscape reel; the edit lives in data.ts, the montage in ../beat/BeatReel. */
export const ROBOTICS_DURATION = beatReelDuration(ROBOTICS);
export const RoboticsReel: React.FC = () => <BeatReel config={ROBOTICS} />;
