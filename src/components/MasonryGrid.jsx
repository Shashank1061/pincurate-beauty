import React, { useState } from 'react';
import ProductCard from './ProductCard';
import { Sparkles, RotateCcw } from 'lucide-react';

export default function MasonryGrid({
  products,
  activeBoardObj,
  settings,
  savedIds,
  onToggleSave,
  onOpenProduct,
  onOpenInPinStudio,
  onResetFilters,
  searchQuery,
  creatorMode = false,
  pageSize = 12,
}) {
  // Paging state is keyed to the current list, so any filter change starts from page one again.
  const [paging, setPaging] = useState({ list: products, count: pageSize });
  let visibleCount = paging.count;
  if (paging.list !== products) {
    visibleCount = pageSize;
    setPaging({ list: products, count: pageSize });
  }
  const setVisibleCount = (updater) =>
    setPaging((prev) => ({ list: products, count: updater(prev.list === products ? prev.count : pageSize) }));

  const visibleProducts = products.slice(0, visibleCount);
  const remaining = products.length - visibleProducts.length;

  return (
    <section id="curated-feed" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 pb-4 border-b border-[#E6DDD0]">
        <div>
          <p className="text-xs font-medium text-[#6E655E]" aria-live="polite">
            Showing <span className="font-bold text-[#1F1B18]">{products.length}</span>{' '}
            {products.length === 1 ? 'curated find' : 'curated finds'}
            {searchQuery ? ` for “${searchQuery}”` : ''}
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F1B18]">
            {activeBoardObj?.name || 'All Curated Finds'}
          </h2>
          {activeBoardObj?.description && (
            <p className="text-xs sm:text-sm text-[#6E655E] mt-0.5">
              {activeBoardObj.description}
            </p>
          )}
        </div>

        {(activeBoardObj?.id !== 'all' || searchQuery) && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] px-3.5 py-1.5 text-xs font-medium text-[#1F1B18] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Show All Pins</span>
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-[#D6C9B8] bg-white/70 p-12 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#C45C3E] mx-auto" />
          <h3 className="font-editorial text-2xl font-semibold text-[#1F1B18]">
            No matching finds in this board yet
          </h3>
          <p className="text-sm text-[#6E655E] max-w-md mx-auto">
            Try clearing your search or price filter, or browse another board.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1B18] px-5 py-2 text-xs font-semibold text-[#FAF7F2] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="pinterest-masonry">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              settings={settings}
              isSaved={savedIds.includes(product.id)}
              onToggleSave={onToggleSave}
              onOpenProduct={onOpenProduct}
              onOpenInPinStudio={onOpenInPinStudio}
              creatorMode={creatorMode}
            />
          ))}
        </div>
      )}

      {remaining > 0 && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + pageSize)}
            className="rounded-full border border-[#E6DDD0] bg-white hover:bg-[#F3EDE3] px-6 py-2.5 text-sm font-semibold text-[#1F1B18] transition-colors cursor-pointer"
          >
            Show {Math.min(pageSize, remaining)} more finds
          </button>
        </div>
      )}
    </section>
  );
}
