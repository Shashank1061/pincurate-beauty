import { describe, expect, it } from 'vitest';
import {
  buildAffiliateUrl,
  buildPinLink,
  buildPinterestShareUrl,
  extractAsin,
  parseNumericPrice,
} from './affiliate';

const settings = { amazonDomain: 'amazon.in', affiliateTag: 'shop-21' };

describe('extractAsin', () => {
  it('accepts a bare ASIN and normalises case', () => {
    expect(extractAsin(' b0c7k9m4l2 ')).toBe('B0C7K9M4L2');
  });
  it('reads /dp/, /gp/product/ and ?asin= URLs', () => {
    expect(extractAsin('https://www.amazon.com/Some-Name/dp/B09N8X7Q3P/ref=x')).toBe('B09N8X7Q3P');
    expect(extractAsin('https://amazon.com/gp/product/B08Q5R2W1V')).toBe('B08Q5R2W1V');
    expect(extractAsin('https://amazon.com/x?asin=B0B4T6Y8N9')).toBe('B0B4T6Y8N9');
  });
  it('returns an empty string when there is no ASIN', () => {
    expect(extractAsin('not an asin')).toBe('');
    expect(extractAsin('')).toBe('');
  });
});

describe('buildAffiliateUrl', () => {
  it('builds a tagged /dp/ link on the configured marketplace', () => {
    const url = new URL(buildAffiliateUrl({ asin: 'B0C7K9M4L2' }, settings));
    expect(url.hostname).toBe('www.amazon.in');
    expect(url.pathname).toBe('/dp/B0C7K9M4L2');
    expect(url.searchParams.get('tag')).toBe('shop-21');
  });
  it('re-homes a pasted amazon URL onto the configured marketplace and tag', () => {
    const url = new URL(
      buildAffiliateUrl({ amazonUrl: 'https://www.amazon.com/x/dp/B09N8X7Q3P?tag=someone-else' }, settings)
    );
    expect(url.hostname).toBe('www.amazon.in');
    expect(url.searchParams.get('tag')).toBe('shop-21');
  });
  it('falls back to a search link when there is no ASIN', () => {
    const url = new URL(buildAffiliateUrl({ title: 'Lamp', searchQuery: 'mushroom lamp' }, settings));
    expect(url.pathname).toBe('/s');
    expect(url.searchParams.get('k')).toBe('mushroom lamp');
  });
});

describe('helpers', () => {
  it('parses prices', () => {
    expect(parseNumericPrice('$1,249.50')).toBe(1249.5);
    expect(parseNumericPrice('free')).toBe(0);
  });
  it('uses the in-app deep link when no site URL is configured', () => {
    expect(buildPinLink({ id: 'walnut-monitor-riser' })).toContain('#find=walnut-monitor-riser');
  });
  it('builds a Pinterest create-pin URL and skips data: images', () => {
    const url = new URL(
      buildPinterestShareUrl({ url: 'https://x.test/p/a/', media: 'data:image/png;base64,AAA', description: 'd' })
    );
    expect(url.searchParams.get('url')).toBe('https://x.test/p/a/');
    expect(url.searchParams.has('media')).toBe(false);
  });
});
