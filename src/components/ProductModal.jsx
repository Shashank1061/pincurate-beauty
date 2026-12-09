import React, { useState } from 'react';
import { useDialog } from '../hooks/useDialog';
import {
  X,
  ArrowUpRight,
  Heart,
  Pin,
  Link2,
  Check,
  Star,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import {
  buildAffiliateUrl,
  buildPinterestShareUrl,
  buildPinLink,
} from '../utils/affiliate';

export default function ProductModal({
  product,
  settings,
  boards,
  isSaved,
  onToggleSave,
  onClose,
  onOpenInPinStudio,
  creatorMode = false,
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const dialogRef = useDialog(Boolean(product), onClose);

  if (!product) return null;

  const affiliateUrl = buildAffiliateUrl(product, settings);
  const deepLink = buildPinLink(product);
  const boardObj = boards.find((b) => b.id === product.boardId);
  const pinShareUrl = buildPinterestShareUrl({
    url: deepLink,
    media: product.imageUrl,
    description: `${product.title} — ${product.curatorNote}`,
  });

  const handleCopyDeepLink = async () => {
    try {
      await navigator.clipboard.writeText(deepLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1B18]/65 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        tabIndex={-1}
        className="relative w-full max-w-4xl overflow-hidden rounded-[28px] bg-[#FAF7F2] border border-[#E6DDD0] shadow-2xl grid grid-cols-1 md:grid-cols-12 my-auto outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2]/90 hover:bg-white border border-[#E6DDD0] text-[#1F1B18] shadow-xs cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Product Image */}
        <div className="md:col-span-6 bg-[#F3EDE3] relative min-h-[300px] md:min-h-[480px]">
          <img
            src={product.imageUrl}
            alt={`Illustrative artwork for ${product.title}`}
            className="h-full w-full object-cover"
          />
          <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E655E]">Illustrative artwork — not product photography</span>
          {product.badge && (
            <span className="absolute top-4 left-4 rounded-full bg-[#FAF7F2]/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1F1B18] shadow-xs">
              {product.badge}
            </span>
          )}
        </div>

        {/* Product Details */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E655E]">
              <span className="rounded-full bg-[#F3EDE3] border border-[#E6DDD0] px-2.5 py-0.5 font-medium text-[#1F1B18]">
                {boardObj?.name || 'Curated Find'}
              </span>
              {product.asin && (
                <span className="font-mono text-[11px] text-[#6E655E]">
                  ASIN: {product.asin}
                </span>
              )}
            </div>

            <div className="flex items-start justify-between gap-3">
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1B18] leading-tight">
                {product.title}
              </h2>
              <span className="shrink-0 rounded-full bg-[#1F1B18] px-3.5 py-1 text-xs font-bold text-[#FAF7F2]">
                Check latest price
              </span>
            </div>

            {product.rating && (
            <div className="flex items-center gap-2 text-xs text-[#6E655E]">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-[#C79A5B] text-[#C79A5B]"
                  />
                ))}
              </div>
              <span className="font-semibold text-[#1F1B18]">{product.rating || '4.8'}</span>
              <span>({product.reviews || 'Amazon reviews'})</span>
            </div>
            )}

            <div className="rounded-2xl bg-white border border-[#E6DDD0] p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C45C3E]">
                Why We Curated It
              </p>
              <p className="text-sm text-[#1F1B18]/90 leading-relaxed">
                {product.curatorNote}
              </p>
            </div>

            {product.highlights?.length > 0 && (
              <ul className="space-y-1.5 text-xs text-[#6E655E]">
                {product.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#6B7B66]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-4 border-t border-[#E6DDD0]">
            <a
              href={affiliateUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C45C3E] hover:bg-[#A5472C] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors"
            >
              <span>Shop This Find on Amazon</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <p className="text-[11px] leading-snug text-[#6E655E] text-center">
              We do not store a fixed price or rating. Check Amazon.in for the current price, selected variant, availability and customer reviews.
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(product.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isSaved
                    ? 'border-[#C45C3E] bg-[#C45C3E]/10 text-[#C45C3E]'
                    : 'border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] text-[#1F1B18]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#C45C3E]' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <a
                href={pinShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] px-3 py-2 text-xs font-semibold text-[#1F1B18] transition-colors"
              >
                <Pin className="w-3.5 h-3.5 text-[#C45C3E]" />
                <span>Pin It</span>
              </a>

              <button
                type="button"
                onClick={handleCopyDeepLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] px-3 py-2 text-xs font-semibold text-[#1F1B18] transition-colors cursor-pointer"
                title="Copy direct Pinterest destination URL"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#6B7B66]" />
                    <span className="text-[#6B7B66]">Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Pin Link</span>
                  </>
                )}
              </button>
            </div>

            {creatorMode && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenInPinStudio(product);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F3EDE3] hover:bg-[#E6DDD0] px-4 py-2 text-xs font-semibold text-[#1F1B18] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C45C3E]" />
                <span>Design 1000×1500 Pinterest Pin Graphic for This Product</span>
              </button>
            )}

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6E655E]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#6B7B66]" />
              <span>Amazon.in listing • Confirm details before purchase</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
