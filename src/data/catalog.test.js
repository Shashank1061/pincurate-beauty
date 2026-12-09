import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BOARDS, DEFAULT_PRODUCTS, DEFAULT_SETTINGS, LOOKBOOK_SCENE } from './defaultCatalog';

const publicDir = path.resolve(__dirname, '../../public');
const localImage = (url) => (url.startsWith('./') ? path.join(publicDir, url.slice(2)) : null);

describe('catalog integrity (catches typos as the catalog grows)', () => {
  it('is configured for Amazon India without a placeholder affiliate tag', () => {
    expect(DEFAULT_SETTINGS.amazonDomain).toBe('amazon.in');
    expect(DEFAULT_SETTINGS.affiliateTag).toBe('');
  });

  it('has unique, URL-safe product ids', () => {
    const ids = DEFAULT_PRODUCTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-z0-9-]+$/));
  });

  it('assigns every product to a real board', () => {
    const boardIds = new Set(BOARDS.map((b) => b.id));
    DEFAULT_PRODUCTS.forEach((p) => expect(boardIds.has(p.boardId), p.id).toBe(true));
  });

  it('uses valid optional ASINs and has a title and curator note', () => {
    DEFAULT_PRODUCTS.forEach((p) => {
      if (p.asin) expect(p.asin, p.id).toMatch(/^[A-Z0-9]{10}$/);
      expect(p.title && p.curatorNote, p.id).toBeTruthy();
    });
  });

  it('points every image at a file that exists in public/', () => {
    const urls = [
      ...DEFAULT_PRODUCTS.map((p) => p.imageUrl),
      ...BOARDS.map((b) => b.coverImage),
      LOOKBOOK_SCENE.imageUrl,
    ];
    urls.forEach((u) => {
      const file = localImage(u);
      if (file) expect(fs.existsSync(file), u).toBe(true);
    });
  });

  it('links lookbook hotspots only to real products', () => {
    const ids = new Set(DEFAULT_PRODUCTS.map((p) => p.id));
    LOOKBOOK_SCENE.hotspots.forEach((h) => {
      if (h.productId) expect(ids.has(h.productId), h.id).toBe(true);
    });
  });
});
