import React from 'react';
import { Search, Heart, Sparkles, X } from 'lucide-react';

export default function Navbar({
  settings,
  boards,
  activeBoard,
  onSelectBoard,
  searchQuery,
  onSearchChange,
  savedCount,
  onOpenSaved,
  onOpenStudio,
  creatorMode = false,
}) {
  return (
    <header role="banner" className="sticky top-0 z-40 border-b border-[#E6DDD0]/80 bg-[#FAF7F2]/92 backdrop-blur-md">
      {/* Amazon Associates Disclosure Strip */}
      <div className="bg-[#1F1B18] text-[#FAF7F2] px-4 py-1.5 text-center text-[11px] sm:text-xs tracking-wide">
        <span className="opacity-85">{settings.disclosureText}</span>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-18 items-center justify-between gap-3">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => onSelectBoard('all')}
            aria-label={`${settings.brandName || 'Home'} — show all finds`}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C45C3E] text-[#FAF7F2] font-editorial text-xl italic font-semibold shadow-sm transition-transform group-hover:scale-105">
              {settings.brandName?.charAt(0) || 'P'}
            </div>
            <div>
              <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1B18] block leading-none">
                {settings.brandName || 'Pincurate'}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E655E] hidden sm:block mt-0.5">
                {settings.pinterestHandle || 'BEAUTY FINDS'} • Amazon India
              </span>
            </div>
          </button>

          {/* Desktop Board Navigation */}
          <nav aria-label="Boards" className="hidden lg:flex items-center gap-1 rounded-full bg-[#F3EDE3] p-1 border border-[#E6DDD0]">
            {boards.map((board) => {
              const active = activeBoard === board.id;
              return (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => onSelectBoard(board.id)}
                  aria-pressed={active}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1F1B18] text-[#FAF7F2] shadow-xs'
                      : 'text-[#6E655E] hover:text-[#1F1B18]'
                  }`}
                >
                  {board.shortName || board.name}
                </button>
              );
            })}
          </nav>

          {/* Search + Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="relative hidden sm:block w-44 md:w-56">
              <Search className="w-3.5 h-3.5 text-[#6E655E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Search finds"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search sunscreen, serum..."
                className="w-full rounded-full bg-[#F3EDE3] border border-[#E6DDD0] pl-8 pr-7 py-1.5 text-xs text-[#1F1B18] placeholder:text-[#6E655E]/70 focus:outline-none focus:border-[#C45C3E] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E655E] hover:text-[#1F1B18] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenSaved}
              aria-label={`Saved finds (${savedCount})`}
              className="relative inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#1F1B18] hover:border-[#C45C3E]/50 hover:bg-[#F3EDE3]/60 transition-colors cursor-pointer"
              title="Saved Finds"
            >
              <Heart className={`w-3.5 h-3.5 ${savedCount > 0 ? 'fill-[#C45C3E] text-[#C45C3E]' : 'text-[#6E655E]'}`} />
              <span className="hidden md:inline">Saved</span>
              {savedCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C45C3E] px-1 text-[10px] font-bold text-white">
                  {savedCount}
                </span>
              )}
            </button>

            {creatorMode && (
              <button
                type="button"
                onClick={() => onOpenStudio('products')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C45C3E] hover:bg-[#A5472C] px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F2] shadow-xs transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Pin & Product Studio</span>
                <span className="sm:hidden">Studio</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="pb-2.5 sm:hidden">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6E655E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search finds"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search beauty finds..."
              className="w-full rounded-full bg-[#F3EDE3] border border-[#E6DDD0] pl-8 pr-8 py-1.5 text-xs text-[#1F1B18] placeholder:text-[#6E655E]/70 focus:outline-none focus:border-[#C45C3E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E655E]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
