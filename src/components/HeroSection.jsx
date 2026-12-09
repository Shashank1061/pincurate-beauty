import React from 'react';
import { ArrowUpRight, Sparkles, Pin } from 'lucide-react';
import { buildAffiliateUrl } from '../utils/affiliate';

export default function HeroSection({
  settings,
  featuredProduct,
  stats,
  creatorMode = false,
  onSelectBoard,
  onOpenProduct,
  onOpenStudio,
}) {
  const quickTags = [
    { label: '#Sunscreens', boardId: 'sunscreen' },
    { label: '#Cleansers', boardId: 'cleansers' },
    { label: '#Serums', boardId: 'serums' },
    { label: '#Moisturisers', boardId: 'moisturisers' },
    { label: '#Haircare', boardId: 'haircare' },
  ];

  const pinterestUrl = `https://www.pinterest.com/${(settings.pinterestHandle || '').replace(/^@/, '')}/`;

  const featuredAffiliateUrl = featuredProduct
    ? buildAffiliateUrl(featuredProduct, settings)
    : '#';

  return (
    <section className="relative overflow-hidden border-b border-[#E6DDD0] editorial-grain">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD0] bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#6E655E] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#C45C3E] motion-safe:animate-pulse" />
              <span>Beauty edits for your everyday routine</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#1F1B18] leading-[1.06]">
              A more considered{' '}
              <span className="italic text-[#C45C3E] font-medium">beauty</span>{' '}
              routine starts here.
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-[#6E655E] leading-relaxed">
              Explore a thoughtful mix of skincare, sun protection and haircare finds from Amazon India. We focus on clear product details and practical notes—not inflated promises or stale prices.
            </p>

            {/* Quick Pinterest Hashtag Board Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E655E] mr-1">
                Trending Boards:
              </span>
              {quickTags.map((tag) => (
                <button
                  key={tag.boardId}
                  type="button"
                  onClick={() => {
                    onSelectBoard(tag.boardId);
                    document.getElementById('curated-feed')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-full bg-[#F3EDE3] hover:bg-[#1F1B18] hover:text-[#FAF7F2] border border-[#E6DDD0] px-3 py-1 text-xs font-medium text-[#1F1B18] transition-colors cursor-pointer"
                >
                  {tag.label}
                </button>
              ))}
            </div>

            {/* Dual CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#curated-feed"
                className="inline-flex items-center gap-2 rounded-full bg-[#1F1B18] hover:bg-[#352F2A] px-6 py-3 text-sm font-semibold text-[#FAF7F2] shadow-sm transition-all"
              >
                <span>Explore Beauty Finds</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              {creatorMode ? (
                <button
                  type="button"
                  onClick={() => onOpenStudio('pin-maker')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C45C3E]/40 bg-white hover:bg-[#F3EDE3] px-5 py-3 text-sm font-semibold text-[#C45C3E] transition-all cursor-pointer"
                >
                  <Pin className="w-4 h-4" />
                  <span>Create Pinterest Pin Graphic</span>
                </button>
              ) : settings.pinterestHandle ? (
                <a
                  href={pinterestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C45C3E]/40 bg-white hover:bg-[#F3EDE3] px-5 py-3 text-sm font-semibold text-[#C45C3E] transition-all"
                >
                  <Pin className="w-4 h-4" />
                  <span>Follow on Pinterest</span>
                </a>
              ) : null}
            </div>

            {/* Catalog stats, computed from the real catalog */}
            <dl className="grid grid-cols-3 gap-4 max-w-md pt-4 border-t border-[#E6DDD0]">
              {[
                stats?.avgRating && { value: `${stats.avgRating}★`, label: 'Avg. Amazon rating' },
                { value: stats?.productCount ?? 0, label: 'Hand-picked finds' },
                { value: stats?.boardCount ?? 0, label: 'Pinterest boards' },
              ]
                .filter(Boolean)
                .map((item) => (
                  <div key={item.label}>
                    <dd className="font-editorial text-2xl font-semibold text-[#1F1B18]">{item.value}</dd>
                    <dt className="text-[11px] text-[#6E655E]">{item.label}</dt>
                  </div>
                ))}
            </dl>
          </div>

          {/* Right Featured 2:3 Pinterest Pin Card */}
          {featuredProduct && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[340px] group">
                {/* Decorative stacked background cards */}
                <div className="absolute -inset-2 rounded-[28px] bg-[#E6DDD0]/60 rotate-3 transition-transform group-hover:rotate-4" />
                <div className="relative overflow-hidden rounded-[24px] bg-white border border-[#E6DDD0] shadow-xl">
                  <div
                    onClick={() => onOpenProduct(featuredProduct)}
                    className="relative aspect-[2/3] overflow-hidden cursor-pointer bg-[#F3EDE3]"
                  >
                    <img
                      src={featuredProduct.imageUrl}
                      alt={featuredProduct.title}
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1B18]/80 via-[#1F1B18]/15 to-transparent" />
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#6E655E]">Illustrative artwork</span>

                    {/* Top badge */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2]/92 backdrop-blur-xs px-3 py-1 text-[11px] font-semibold text-[#1F1B18]">
                        <Sparkles className="w-3 h-3 text-[#C45C3E]" />
                        Featured Beauty Find
                      </span>
                      <span className="rounded-full bg-[#C45C3E] px-3 py-1 text-xs font-bold text-white shadow-xs">
                        Check price
                      </span>
                    </div>

                    {/* Bottom overlay */}
                    <div className="absolute bottom-0 inset-x-0 p-5 text-[#FAF7F2]">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#E6DDD0] mb-1">
                        {featuredProduct.badge || 'Editor’s Pick'}
                      </p>
                      <h2 className="font-editorial text-2xl font-semibold leading-tight mb-3">
                        {featuredProduct.title}
                      </h2>
                      <div className="flex items-center gap-2">
                        <a
                          href={featuredAffiliateUrl}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FAF7F2] hover:bg-[#F3EDE3] px-4 py-2 text-xs font-bold text-[#1F1B18] transition-colors"
                        >
                          <span>Shop on Amazon</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenProduct(featuredProduct);
                          }}
                          className="rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-xs px-3.5 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
