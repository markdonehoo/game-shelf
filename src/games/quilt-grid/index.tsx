import type { GameDefinition } from '../../types/game';
import { QuiltGridArtwork } from './artwork';
import { getQuiltCardMeta } from './storage';
import { QuiltGridGame } from './QuiltGridGame';

export const quiltGridGame: GameDefinition = {
  id: 'quilt-grid',
  title: 'Quilt Grid',
  subtitle: 'Cozy Nonograms & Pixel Quilts',
  description:
    'Unwind with 36 verified 5×5, 8×8, and 10×10 picture-logic nonograms across Garden, Tea & Kitchen, Vintage Quilts, and US Landmarks—each blooms into a color square in your stitched Quilt Gallery.',
  status: 'playable',
  accent: 'crimson',
  tags: ['36 Quilt Squares', '5×5 to 10×10', 'Drag to Stitch'],
  Artwork: QuiltGridArtwork,
  Component: QuiltGridGame,
  getCardMeta: getQuiltCardMeta,
};
