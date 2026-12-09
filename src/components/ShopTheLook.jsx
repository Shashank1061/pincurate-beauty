import React, { useState } from 'react';
import { ArrowUpRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { buildAffiliateUrl } from '../utils/affiliate';

export default function ShopTheLook({ scene, products, settings, onOpenProduct }) {
  const [activePinIndex, setActivePinIndex] = useState(0);

  if (!scene || !scene.hotspots?.length) return null;

  const mappedItems = scene.hotspots.map((hs) => {
    const matched = products.find((p) => p.id === hs.productId);
    return {
      ...hs,
      product: matched || null,
    };
  });

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-[30px] bg-[#F3EDE3] border border-[#E6DDD0] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C45C3E]">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Lookbook
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1B18] mt-1">
              {scene.title}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6E655E] max-w-md">
            {scene.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive Scene Image with Clickable Hotspots */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[3/4] max-h-[540px] w-full overflow-hidden rounded-[24px] bg-[#EAE0D2] border border-[#E6DDD0] shadow-md">
              <img
                src={scene.imageUrl}
                alt={scene.title}
                className="h-full w-full object-cover"
              />

              {mappedItems.map((item, idx) => {
                const isSelected = idx === activePinIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePinIndex(idx)}
                    style={{ left: `${item.x}%`, top: `${item.y}%` }}
                    aria-label={`Inspect ${item.label}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full font-bold text-xs transition-all cursor-pointer shadow-lg ${
                      isSelected
                        ? 'bg-[#C45C3E] text-white scale-115 ring-4 ring-white/80'
                        : 'bg-[#FAF7F2]/95 text-[#1F1B18] hover:scale-110 ring-2 ring-[#1F1B18]/20'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}

              <div className="absolute bottom-3 left-3 rounded-full bg-[#1F1B18]/80 backdrop-blur-xs px-3 py-1.5 text-[11px] font-medium text-[#FAF7F2]">
                Tap any numbered pin to shop that piece
              </div>
            </div>
          </div>

          {/* Right List of Pieces in the Scene */}
          <div className="lg:col-span-6 space-y-3">
            {mappedItems.map((item, idx) => {
              const isSelected = idx === activePinIndex;
              const product = item.product;
              const displayTitle = product?.title || item.label;
              const displayPrice = product?.price || item.price || 'Check latest price';
              const displayNote = product?.curatorNote || item.note;
              const affiliateHref = product
                ? buildAffiliateUrl(product, settings)
                : buildAffiliateUrl({ title: item.label, asin: item.asin }, settings);

              return (
                <div
                  key={item.id}
                  onClick={() => setActivePinIndex(idx)}
                  className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#C45C3E] shadow-md'
                      : 'bg-[#FAF7F2]/75 border-[#E6DDD0] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          isSelected
                            ? 'bg-[#C45C3E] text-white'
                            : 'bg-[#E6DDD0] text-[#1F1B18]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-editorial text-xl font-semibold text-[#1F1B18]">
                            {displayTitle}
                          </h3>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#C45C3E] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#6E655E] mt-1 leading-relaxed">
                          {displayNote}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 font-semibold text-sm text-[#1F1B18]">
                      {displayPrice}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="mt-4 pt-3 border-t border-[#F3EDE3] flex flex-wrap items-center gap-2.5 pl-10">
                      <a
                        href={affiliateHref}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1B18] hover:bg-[#C45C3E] px-4 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors"
                      >
                        <span>Shop on Amazon</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      {product && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenProduct(product);
                          }}
                          className="rounded-full border border-[#E6DDD0] bg-[#FAF7F2] hover:bg-[#F3EDE3] px-4 py-2 text-xs font-medium text-[#1F1B18] transition-colors cursor-pointer"
                        >
                          View Full Details
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
