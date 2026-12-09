/**
 * Utilities for Amazon Associates URL formatting, ASIN extraction,
 * deep-linking from Pinterest Pins, and Pinterest Share URLs.
 */

import { SITE_URL } from '../config';
import { DEFAULT_PRODUCTS } from '../data/defaultCatalog';

export const AMAZON_DOMAINS = [
  { value: 'amazon.com', label: 'Amazon US (amazon.com)' },
  { value: 'amazon.co.uk', label: 'Amazon UK (amazon.co.uk)' },
  { value: 'amazon.ca', label: 'Amazon Canada (amazon.ca)' },
  { value: 'amazon.in', label: 'Amazon India (amazon.in)' },
  { value: 'amazon.de', label: 'Amazon Germany (amazon.de)' },
  { value: 'amazon.com.au', label: 'Amazon Australia (amazon.com.au)' },
];

/**
 * Extracts a 10-character Amazon ASIN from a full Amazon URL or raw ASIN string.
 */
export function extractAsin(input = '') {
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Raw 10-char ASIN (alphanumeric, commonly starts with B0 or digits)
  if (/^[A-Z0-9]{10}$/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }

  // Match /dp/ASIN, /gp/product/ASIN, /product/ASIN, /ASIN/
  const patterns = [
    /\/dp\/([A-Z0-9]{10})/i,
    /\/gp\/product\/([A-Z0-9]{10})/i,
    /\/product\/([A-Z0-9]{10})/i,
    /[?&]asin=([A-Z0-9]{10})/i,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) return match[1].toUpperCase();
  }

  return '';
}

/**
 * Builds a compliant Amazon Affiliate URL using the store's Associate tag and domain.
 * Supports either an ASIN or a full custom URL (preserving path and attaching ?tag=).
 */
export function buildAffiliateUrl(product, settings) {
  const domain = settings?.amazonDomain || 'amazon.in';
  const tag = (settings?.affiliateTag || '').trim();
  const asin = extractAsin(product?.asin || product?.amazonUrl || '');

  let targetUrl;
  if (product?.amazonUrl && /^https?:\/\//i.test(product.amazonUrl)) {
    try {
      const parsed = new URL(product.amazonUrl);
      if (parsed.hostname.includes('amazon.')) {
        if (asin) {
          targetUrl = new URL(`https://www.${domain}/dp/${asin}`);
        } else {
          targetUrl = parsed;
        }
      } else {
        targetUrl = parsed;
      }
    } catch {
      targetUrl = new URL(`https://www.${domain}/s?k=${encodeURIComponent(product?.title || 'curated find')}`);
    }
  } else if (asin) {
    targetUrl = new URL(`https://www.${domain}/dp/${asin}`);
  } else {
    targetUrl = new URL(
      `https://www.${domain}/s?k=${encodeURIComponent(product?.searchQuery || product?.title || 'aesthetic home')}`
    );
  }

  if (tag && targetUrl.hostname.includes('amazon.')) {
    targetUrl.searchParams.set('tag', tag);
  }

  return targetUrl.toString();
}

/**
 * Generates a deep link to a specific product modal so Pinterest Pins
 * can drop visitors straight onto the product they clicked.
 */
export function buildProductDeepLink(productId) {
  if (typeof window === 'undefined') return `#find=${productId}`;
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#find=${encodeURIComponent(productId)}`;
}

/**
 * Generates a deep link to a curated Pinterest board/category filter.
 */
export function buildBoardDeepLink(boardId) {
  if (typeof window === 'undefined') return `#board=${boardId}`;
  const base = `${window.location.origin}${window.location.pathname}`;
  return boardId === 'all' ? base : `${base}#board=${encodeURIComponent(boardId)}`;
}

/**
 * Generates a Pinterest "Create Pin" intent URL.
 */
export function buildPinterestShareUrl({ url, media, description }) {
  const endpoint = new URL('https://www.pinterest.com/pin/create/button/');
  if (url) endpoint.searchParams.set('url', url);
  if (media && !media.startsWith('data:')) {
    let absMedia = media;
    if (!media.startsWith('http') && typeof window !== 'undefined') {
      try {
        absMedia = new URL(media, window.location.href).toString();
      } catch {
        absMedia = media;
      }
    }
    endpoint.searchParams.set('media', absMedia);
  }
  if (description) endpoint.searchParams.set('description', description);
  return endpoint.toString();
}

const PUBLISHED_IDS = new Set(DEFAULT_PRODUCTS.map((p) => p.id));

/**
 * Static, crawlable share page generated at build time for every published product
 * (see plugins/seo.js). Pinterest reads its Open Graph tags for rich Pins, then
 * visitors are redirected into the live storefront.
 */
export function buildSharePageUrl(productId) {
  return `${SITE_URL}/p/${encodeURIComponent(productId)}/`;
}

/**
 * Best destination URL for a Pin: the rich share page when the product is part of the
 * deployed catalog and a site URL is configured, otherwise the in-app #find= deep link.
 */
export function buildPinLink(product) {
  if (SITE_URL && product?.id && PUBLISHED_IDS.has(product.id)) {
    return buildSharePageUrl(product.id);
  }
  return buildProductDeepLink(product?.id || '');
}

/** Extracts a numeric amount from a display string. Returns 0 when none is present. */
export function parseNumericPrice(priceStr = '') {
  const num = parseFloat(String(priceStr).replace(/[^0-9.]/g, ''));
  return Number.isNaN(num) ? 0 : num;
}
