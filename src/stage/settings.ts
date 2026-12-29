/** What the page gives the engine: where the drawings of creatures are, and the letters of the titles. Changed before the first picture. */
export const settings = {
  art: '/token-art',
  /** The page loads them; without them the browser takes the next one. */
  display: "'Cinzel', Georgia, serif",
  body: "'Inter Variable', system-ui, sans-serif",
  /** Of figures. 'auto': sharp, with all their light, but plain without a graphics card. */
  photos: 'auto' as 'auto' | 'sharp' | 'plain',
};
