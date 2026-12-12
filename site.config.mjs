// ---------------------------------------------------------------
// SITE SETTINGS: the one place to change the domain.
// SITE_URL: set your final domain here (no trailing slash), or set
// a SITE_URL environment variable in Netlify/Vercel to override it.
// ---------------------------------------------------------------
export const SITE_URL = (process.env.SITE_URL || 'https://www.example.com').replace(/\/+$/, '');

export const SITE_NAME = 'Pickleball Rules Coach';
export const SITE_TAGLINE = 'Every pickleball rule, taught the way a coach explains it on court.';
// Placeholder contact address: replace before launch.
export const CONTACT_EMAIL = 'hello@example.com';
export const DEFAULT_OG_IMAGE = '/og/default.png';
