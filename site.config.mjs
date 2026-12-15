// ---------------------------------------------------------------
// SITE SETTINGS: the one place to change the domain.
// SITE_URL: set your final domain here (no trailing slash), or set
// a SITE_URL environment variable in Netlify/Vercel to override it.
// ---------------------------------------------------------------
// On Netlify, URL is set automatically to the site's address (e.g. https://name.netlify.app).
export const SITE_URL = (process.env.SITE_URL || process.env.URL || 'https://thepickleballrules.org').replace(/\/+$/, '');

// STAGING: a temporary copy that must stay out of Google (every page gets noindex).
// On automatically for temporary *.netlify.app and *.hostingersite.com addresses and for Netlify builds without a SITE_URL,
// or force it with STAGING=1. The Hostinger build (GitHub Actions) is never staging.
export const STAGING = process.env.STAGING === '1'
  || /\.(netlify\.app|hostingersite\.com)$/i.test(new URL(SITE_URL).hostname)
  || (!!process.env.NETLIFY && !process.env.SITE_URL);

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
