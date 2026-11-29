import type { GameDefinition } from '../../types/game';
import { TelephoneSketchbookArtwork } from './artwork';
import { getSketchbookCardMeta } from './storage';
import { TelephoneSketchbookGame } from './TelephoneSketchbookGame';

export const telephoneSketchbookGame: GameDefinition = {
  id: 'telephone-sketchbook',
  title: 'Telephone Sketchbook',
  subtitle: 'Pass-the-Surface Draw & Guess',
  description:
    'A laugh-out-loud drawing and guessing chain built for finger, Surface Pen, or mouse. Sketch, guess, pass behind a privacy curtain, and reveal the comic strip!',
  status: 'playable',
  accent: 'coral',
  tags: ['Touch & Pen', '2–6 Players', 'Saved Albums'],
  Artwork: TelephoneSketchbookArtwork,
  Component: TelephoneSketchbookGame,
  getCardMeta: getSketchbookCardMeta,
};
