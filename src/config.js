/**
 * Runtime configuration. Everything deploy-specific lives in env vars
 * (see .env.example) so the same build artifact logic works on any host.
 */
const env = import.meta.env;

/** Public origin + base path, no trailing slash. e.g. https://shop.example.com */
export const SITE_URL = (env.VITE_SITE_URL || '').replace(/\/+$/, '');

/** Optional form endpoint (Formspree, Buttondown, Mailchimp proxy...). Empty = newsletter hidden. */
export const NEWSLETTER_ENDPOINT = env.VITE_NEWSLETTER_ENDPOINT || '';

const CREATOR_KEY = 'atelier_creator_mode_v1';

/**
 * Creator mode unlocks the Pin & Product Studio. Shoppers never see it.
 * Enable it by opening the site once at `/#studio` (persisted in this browser),
 * or automatically while running `npm run dev`.
 */
export function isCreatorMode() {
  if (env.DEV) return true;
  try {
    if (window.location.hash === '#studio') {
      localStorage.setItem(CREATOR_KEY, '1');
      return true;
    }
    return localStorage.getItem(CREATOR_KEY) === '1';
  } catch {
    return false;
  }
}

export function disableCreatorMode() {
  try {
    localStorage.removeItem(CREATOR_KEY);
  } catch {
    // ignore
  }
}
