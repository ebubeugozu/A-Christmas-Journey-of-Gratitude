/**
 * Single configurable content file for "A Christmas Journey of Gratitude".
 *
 * To customize later:
 * - Replace any message text below.
 * - Replace `portrait.src` with a new image path or URL and adjust `aspectRatio`
 *   (width / height) so the full portrait is framed without cropping the head.
 * - Set `audio.src` to a licensed MP3/OGG URL if you wish to use a recorded track.
 *   When `audio.src` is empty, the app plays a gentle, built-in instrumental
 *   Christmas music-box arrangement synthesized in real time via Web Audio API.
 */

export interface GratitudeMessage {
  id: string;
  label: string;
  body: string;
  scriptAccent?: string;
}

export interface JourneyStop {
  id: string;
  label: string;
  /** Scroll progress (0 to 1) where this chapter pauses for comfortable reading. */
  progress: number;
}

export const GIFT_CONTENT = {
  title: 'A Christmas Journey of Gratitude',
  fromName: 'Ebube',
  recipientSalutation: 'Dear Uncle,',

  portrait: {
    src: '/assets/aistudio/file_0000000014ac81f4872546f8e0b697d0_a618cda8.webp',
    alt: 'Portrait of Uncle wearing a traditional red cap, white embroidered attire, and holding a ceremonial leather fan.',
    /** Exact natural width / height ratio (784 / 1340) to avoid cropping his head. */
    aspectRatio: 784 / 1340,
  },

  audio: {
    /**
     * Optional licensed instrumental Christmas audio track (e.g. "/assets/music/silent-night.mp3").
     * Leave empty to use the built-in soft instrumental Web Audio music-box track.
     */
    src: '',
    volume: 0.42,
  },

  scene1Gate: {
    greeting: 'Dear Uncle,',
    lines: [
      'I made something for you this Christmas.',
      'Before the year ends, there are a few things I want you to know.',
    ],
    instruction: 'Swipe up to open the gate',
    buttonLabel: 'Tap to continue',
  },

  scene2Path: [
    {
      id: 'gratitude-1',
      label: 'I',
      body: 'There were times this year when I needed help, and you were there for me. I really appreciate that.',
      scriptAccent: 'Thank you for always showing up',
    },
    {
      id: 'gratitude-2',
      label: 'II',
      body: "Thank you for helping us with our house bills. I know you didn't have to, but you did, and it meant a lot to me.",
      scriptAccent: 'It gave us peace of mind',
    },
    {
      id: 'gratitude-3',
      label: 'III',
      body: 'Thank you for supporting what I do and giving me reasons to keep going.',
      scriptAccent: 'Your belief matters',
    },
    {
      id: 'gratitude-4',
      label: 'IV',
      body: "Sometimes I don't say thank you enough, but I don't take what you do for me for granted.",
      scriptAccent: 'I see it all, and I am grateful',
    },
  ] as GratitudeMessage[],

  scene3Portrait: {
    heading: 'A Moment for You',
    lines: [
      'Uncle, I may not always know the right words to say, but I really appreciate you.',
      "You've done a lot for me this year, and I didn't want this year to end without telling you thank you properly.",
    ],
  },

  scene4Wishes: {
    heading: 'Wishes for You and Your Family',
    lines: [
      'As we go into the new year, I pray that you and your family experience good health, peace, happiness and greater success.',
      'May the coming year be good to you, and may you always have reasons to smile.',
    ],
  },

  scene5Gift: {
    openButtonLabel: 'Open your Christmas gift',
    revealHeading: 'Merry Christmas, Uncle.',
    revealLines: [
      'Thank you for everything.',
      'I appreciate you more than I probably say.',
    ],
    signOff: 'With love,',
    signature: 'Ebube',
    replayLabel: 'Replay the journey',
  },
} as const;

/**
 * Exact scroll progress stops for each reading pause in the continuous journey.
 * Both the 3D camera choreography and the "Tap to continue" buttons reference this array.
 */
export const JOURNEY_STOPS: JourneyStop[] = [
  { id: 'gate', label: 'The Gate', progress: 0.0 },
  { id: 'path-1', label: 'Gratitude I', progress: 0.24 },
  { id: 'path-2', label: 'Gratitude II', progress: 0.34 },
  { id: 'path-3', label: 'Gratitude III', progress: 0.44 },
  { id: 'path-4', label: 'Gratitude IV', progress: 0.54 },
  { id: 'portrait', label: 'For You', progress: 0.67 },
  { id: 'wishes', label: 'Wishes', progress: 0.82 },
  { id: 'gift', label: 'Your Gift', progress: 0.99 },
];

export type ActiveSceneId =
  | 'gate'
  | 'path-1'
  | 'path-2'
  | 'path-3'
  | 'path-4'
  | 'portrait'
  | 'wishes'
  | 'gift';

export function getActiveScene(progress: number): ActiveSceneId {
  if (progress < 0.14) return 'gate';
  if (progress < 0.29) return 'path-1';
  if (progress < 0.39) return 'path-2';
  if (progress < 0.49) return 'path-3';
  if (progress < 0.59) return 'path-4';
  if (progress < 0.75) return 'portrait';
  if (progress < 0.91) return 'wishes';
  return 'gift';
}

export function getActiveStopIndex(progress: number): number {
  const active = getActiveScene(progress);
  return Math.max(0, JOURNEY_STOPS.findIndex((s) => s.id === active));
}
