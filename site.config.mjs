// ---------------------------------------------------------------
// SITE SETTINGS: the one place to change the domain.
// SITE_URL: set your final domain here (no trailing slash), or set
// a SITE_URL environment variable in Netlify/Vercel to override it.
// ---------------------------------------------------------------
export const SITE_URL = (process.env.SITE_URL || 'https://www.example.com').replace(/\/+$/, '');

export const SITE_NAME = 'Pickleball Rules';
export const SITE_TAGLINE = 'Every pickleball rule, explained in plain English with real rally examples.';
export const DEFAULT_OG_IMAGE = '/og/default.png';

// AUTHOR BOX: fill in a REAL coach to show the author box and Person schema
// on every lesson. Leave name empty to hide it (never publish a made-up author).
export const AUTHOR = {
  name: '',          // e.g. 'Jane Smith'
  credentials: '',   // e.g. 'PPR-certified pickleball coach, 8 years teaching'
  bio: '',           // 1-2 sentences in the coach's voice
  url: '/about/',
};
