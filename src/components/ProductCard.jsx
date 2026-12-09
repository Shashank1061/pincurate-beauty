import React from 'react';
import { Heart, ArrowUpRight, Pin, Sparkles } from 'lucide-react';
import {
  buildAffiliateUrl,
  buildPinterestShareUrl,
  buildPinLink,
} from '../utils/affiliate';

const ASPECT_CLASSES = {
  '2/3': 'aspect-[2/3]',
  '3/4': 'aspect-[3/4]',
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
};

export default function ProductCard({
  product,
  settings,
  isSaved,
  onToggleSave,
  onOpenProduct,
  onOpenInPinStudio,
  creatorMode = false,
}) {
  const affiliateUrl = buildAffiliateUrl(product, settings);
  const deepLink = buildPinLink(product);
  const pinShareUrl = buildPinterestShareUrl({
    url: deepLink,
    media: product.imageUrl,
    description: `${product.title} — ${product.curatorNote}`,
  });

  const aspectClass = ASPECT_CLASSES[product.aspectRatio] || 'aspect-[3/4]';

  return (
    <article className="masonry-item group rounded-[22px] bg-white border border-[#E6DDD0] overflow-hidden shadow-2xs hover:shadow-lg hover:border-[#C45C3E]/35 transition-all duration-300">
      {/* Pin Image Container */}
      <div
        onClick={() => onOpenProduct(product)}
        className={`relative ${aspectClass} overflow-hidden bg-[#F3EDE3] cursor-pointer`}
      >
        <img
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#6E655E]">Illustration</span>

        {/* Subtle gradient on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1B18]/45 via-transparent to-[#1F1B18]/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top Badge & Wishlist */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          {product.badge ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2]/92 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1F1B18] shadow-2xs">
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(product.id);
            }}
            aria-label={isSaved ? 'Remove from saved finds' : 'Save find'}
            className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-xs transition-all cursor-pointer shadow-xs ${
              isSaved
                ? 'bg-[#C45C3E] text-white scale-105'
                : 'bg-[#FAF7F2]/90 text-[#1F1B18] hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Floating Pinterest Action Bar on Hover */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0 transition-all duration-300">
          <a
            href={pinShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C45C3E] hover:bg-[#A5472C] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm"
          >
            <Pin className="w-3 h-3" />
            <span>Pin It</span>
          </a>

          {creatorMode && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenInPinStudio(product);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2]/95 hover:bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1F1B18] shadow-sm cursor-pointer"
              title="Design a 2:3 Pinterest Pin for this product"
            >
              <Sparkles className="w-3 h-3 text-[#C45C3E]" />
              <span>Make Pin</span>
            </button>
          )}
        </div>
      </div>

      {/* Editorial Card Body */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            className="text-left cursor-pointer"
          >
            <h3 className="font-editorial text-xl font-semibold text-[#1F1B18] leading-snug group-hover:text-[#C45C3E] transition-colors">
              {product.title}
            </h3>
          </button>
          <span className="shrink-0 rounded-full bg-[#F3EDE3] px-2.5 py-0.5 text-[10px] font-bold text-[#1F1B18]">
            Check price
          </span>
        </div>

        <p className="text-xs text-[#6E655E] leading-relaxed line-clamp-2">
          {product.curatorNote}
        </p>

        {/* Rating + Shop CTA */}
        <div className="flex items-center justify-end pt-2 border-t border-[#F3EDE3]">

          <a
            href={affiliateUrl}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-[#1F1B18] hover:bg-[#C45C3E] px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F2] transition-colors"
          >
            <span>Shop Amazon</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
